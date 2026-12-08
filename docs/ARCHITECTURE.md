# Architecture

## Shape of the app

```
src/
  app/                 thin routes: / redirects, /w layout (shell), /w/[workspaceId] page
  providers/           client-only root: MSW worker → QueryClient → Skullet → MotionConfig → Tooltip/Toaster
  mocks/               the "backend": schema.graphql, seeded db, resolvers (all rules), MSW handler, scenarios
  graphql/             fetcher.ts (the only network path), errors.ts (error model), generated/ (codegen)
  features/
    content/           api/ (keys, queries, mutations, cache writes, publish state machine), lib/ (eligibility, filters), components/
    permissions/       api/, lib/can.ts, RoleBadge
    workspaces/        api/, WorkspaceSwitcher
    demo-controls/     the tray that changes the server under you
```

There is one path for each concern, so each is easy to explain and to change:

| Concern | The one place |
|---|---|
| Network | `gqlRequest()` in `src/graphql/fetcher.ts` |
| Permission checks in the UI | `can()` in `features/permissions/lib/can.ts` |
| Publish/unpublish decisions in the UI | `getPublishEligibility()` in `features/content/lib/eligibility.ts` |
| Query keys | `features/*/api/keys.ts` |
| Writing a confirmed item into the cache | `writeConfirmedContent()` in `features/content/api/cache.ts` |
| Authorisation and business rules | `src/mocks/resolvers.ts` (the server) |

## Why TanStack Query rather than Apollo or urql

The brief allows "another suitable GraphQL client". TanStack Query plus GraphQL Code Generator's typed documents and a small fetcher gives:

- **Explicit cache keys**, so workspace isolation is a property of the key (see below), not something to remember.
- **First-class cancellation:** the query's `AbortSignal` goes into `fetch`.
- **An error model I own:** partial data is returned to the caller, not swallowed or thrown.

**Trade-off:** there is no normalised cache. When a mutation returns an item, Apollo would update every query holding that `Content:id` automatically. Here `writeConfirmedContent()` does it by hand:
1. Cancel in-flight list fetches.
2. Set the detail entry.
3. Replace the item inside every cached list *for that workspace*.
4. Invalidate those lists, because an edit can move an item in or out of a filtered view.

That is four lines in one place today. If the data model became relational (authors, collections, shared assets) a normalised cache would earn its keep.

## Query keys: isolation by construction

```ts
["workspaces"]
["ws", wsId, "permissions"]
["ws", wsId, "content", "list", { search, filter }]
["ws", wsId, "content", "detail", id]
```

The workspace is always the second segment, so each workspace's data lives in its own entries:
- `cancelQueries({ queryKey: ["ws", prev] })` on a switch stops only the old workspace's requests.
- Every invalidation after a mutation is scoped to the item's own workspace.
- Workspace A's late response can only land in A's own cache entry. It can't overwrite B's view, because B renders a different key (scenario A).

Two details make this hold in practice:
- `placeholderData` keeps the previous list **only within the same workspace** (`prevQuery.queryKey[1] === ws`). The default "keep previous data" would briefly show A's items under B's header. The scenario A tests fail if this guard is removed.
- Filter arrays are canonicalised (fixed order) before they go into the key. The same filters always produce the same key, and debounced search terms each get their own entry, so an out-of-order search response can't overwrite a newer one.

## State split

| Kind | Where | Examples |
|---|---|---|
| Server state | TanStack Query | workspaces, permissions, lists, details |
| URL state | `useContentSearchParams()` | workspace (route), `q`, filters, sort, open `item`, `scenario` |
| Local UI state | component state / TanStack Form | form drafts, edit mode, open popovers, the demo tray |

No global client store is needed: everything shared is either server state or in the URL. Putting view state in the URL means a filtered view, an open item or a failure scenario can be shared as a link, and back/forward works.

## Error model

`gqlRequest()` either returns `{ data, partialErrors }` or throws a `GqlError` with one of four kinds. The UI responds differently to each:

| Kind | Meaning | Typical response |
|---|---|---|
| `network` | didn't reach the server, or can't tell | for mutations: outcome **unknown** |
| `timeout` | our deadline passed; the server may still have done it | for mutations: outcome **unknown** |
| `http` | non-2xx or unreadable body | retryable error |
| `graphql` | errors and **no** usable data; carries `extensions.code` | `FORBIDDEN`, `NOT_PUBLISHABLE`, `NOT_FOUND`, `BAD_USER_INPUT` |

- `data` together with `errors` is a **partial response**, returned to the caller. The list renders, shows a `PartialDataBanner`, and the failed thumbnail falls back to a placeholder.
- The caller's own abort is re-thrown untouched, so TanStack Query treats it as a cancellation rather than an error.
- The mock executes the real schema (`graphql()` over `@graphql-tools/schema`), so partial responses come from a resolver that genuinely throws on a nullable field. They aren't hand-written JSON.

## Permissions: capabilities from the server, checks as UX only

- The server sends `WorkspacePermissions { role, canEdit, canPublish, canUnpublish }`. Components only call `can(perms, "publish")`. **The UI never branches on role names.**
- "Add a Reviewer role" or "let Editors unpublish" is a change to the `CAPABILITIES` table in `resolvers.ts` (plus the demo role switcher). No components change. The no-permission copy names the role but is built from the capability, so it stays correct.
- Every mutation re-reads the role **on the server** and throws `FORBIDDEN` if it isn't allowed. The frontend check only hides or disables things.
- On `FORBIDDEN` the client:
  - invalidates permissions and the item;
  - shows a toast and an inline message;
  - lets the button morph to disabled with its reason.

  The UI never shows a false success (scenario B).
- `getPublishEligibility()` combines item state and capability into one decision with a reason, and is unit-tested. It checks the item's state (processing or failed) before permission, because that reason applies to everyone. The server enforces the same rules independently (scenario D's second test calls the mutation directly).

## Publishing: no optimism, and an explicit "unknown" state

Publish and unpublish are **not** optimistic. The server can reject them (permissions, processing) or apply them without the client hearing back. An optimistic "Published" would then be a lie that has to be walked back.

`usePublishAction()` is a small reducer:

```
idle → pending → success | failed | unknown
unknown → reconciling → success | failed | unknown
```

- **Idempotency:** each user intent gets one `crypto.randomUUID()` key. A manual retry of the same intent (from `failed` or `unknown`) **reuses** the key. The server keeps a `Map<key, result>`, so a duplicate is a no-op. A test asserts that the retry sends the same key.
- **Timeout or network error ⇒ `unknown`, never `failed`.** The button shows "Confirming…" while the hook reads the item back with `fetchQuery`:
  - The server says PUBLISHED → `success`, the caches are written, and the badge draws its check.
  - The server says DRAFT → `failed` ("Not published. Try again."), and the retry reuses the key.
  - The read fails → stays `unknown`, with a **Check status** link.
- **It never re-sends the mutation automatically.** Mutation retries are 0 globally. The scenario C test asserts exactly one publish request.
- The button is disabled through `pending`, `unknown` and `reconciling`, and "Published" only appears after the server has confirmed it.

Metadata edits are **pessimistic** for the same reason: the form shows "Saving…", and on failure keeps its values and shows a form-level error (mapping `FORBIDDEN` to a permission message).

## The mock backend

- **MSW** intercepts `POST */graphql` in the browser (service worker) and in tests (`msw/node`). The same handler runs in both, so tests exercise the real transport, resolvers and fetcher.
- **Deterministic seed:**
  - fixed ids (`hd_01`, `ks_01`), fixed ISO dates and fixed latencies (350ms base);
  - generated SVG thumbnails, so there are no network assets;
  - `db.reset()` for tests and the demo tray.
- **Processing** advances +20% per read of the item and becomes READY at 100. It's time-free, so it behaves the same in the browser and in tests. While the detail sheet is open, only the sheet polls, so each 2-second tick advances progress once.
- **Scenarios** are a tiny module-level store, read from `?scenario=` on load and toggled from the tray. The handler applies them:
  - `slow-a`: 3s on Harbor's list.
  - `publish-timeout`: commit, then reply after 8s (the client gives up at 5s).
  - `thumbnail-error`: one resolver throws, giving a partial response.
  - `update-fails`: the metadata mutation returns a server error.
- Because the backend lives in the browser, the app renders client-only (`next/dynamic` with `ssr: false` at the root). This also keeps `msw/browser` out of the server bundle.

## Testing strategy

Meaningful over coverage. The tests render the real screen (shell + content + sheet) against the real mock over `msw/node`, with **real timers and tiny injected delays** (5ms base latency, a 100ms client timeout against a 300–400ms server reply). Each test gets a fresh `QueryClient` (no retries) and `db.reset()`.

| Test | Guards |
|---|---|
| Scenario A (2) | No previous-workspace data, late or placeholder, is ever perceivable in the new workspace |
| Scenario B | Server rejection → message, permissions refetched, button disabled with reason, still Draft |
| Scenario C (2) | Confirming → reconciled Published with exactly one request; "not published" path reuses the idempotency key |
| Scenario D (2) | Disabled with progress reason; the server also refuses |
| `eligibility.test.ts` | Every eligibility branch; capability-not-role behaviour |
| `fetcher.test.ts` | Success, partial, graphql (with code), http, network, timeout, caller abort |

I checked that the tests catch real regressions: removing the `placeholderData` workspace guard makes both scenario A tests fail.

## Trade-offs and what I'd do next

- **Live permission changes:** a subscription (or a short permissions `staleTime` plus focus refetch, which is what this has) so a role change lands before the user acts. Today scenario B is handled reactively, on the rejection.
- **Optimistic UI where it's safe:** metadata edits could be optimistic with rollback. Publishing should stay confirmed-only.
- **Playwright e2e** against the real service worker, plus visual checks at 375/768/1280.
- **List virtualisation and server-side pagination** once workspaces hold hundreds of items.
- **A normalised cache** (Apollo/urql Graphcache) if the domain grows relational.
