# FrameDesk

Content management for media teams: two workspaces, search and filters, item details, metadata editing, and publish/unpublish under workspace-scoped permissions. The GraphQL backend is mocked in the browser, with realistic latency, partial responses and failure scenarios.

Built for the Circo Senior Frontend Engineer take-home.

## Quick start

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm test         # Vitest + Testing Library + msw/node
pnpm typecheck
pnpm lint
pnpm codegen      # regenerate typed documents from src/mocks/schema.graphql
```

Requires Node 22+ and pnpm. No backend or environment variables are needed: the mock backend is a service worker (`public/mockServiceWorker.js`) that runs in every environment, the production build included.

Deployed preview: _not deployed yet (see "Not completed")._

## Demo controls

The **Demo controls** pill (bottom right) opens a tray with:

- **Roles:** Owner / Editor / Viewer per workspace, in two modes.
  - *Switch role* updates the server and tells the app. The UI adapts without a reload.
  - *Server only* updates the server without telling the app, as if access were revoked elsewhere. Use this for scenario B.
- **Scenarios:** each toggle is mirrored to `?scenario=`, so a link reproduces it (for example `/w/ws_harbor?scenario=slow-a,publish-timeout`).
- **Reset demo data:** restores the seed and refetches.

Default roles: **Owner** in Harbor Daily, **Editor** in Kilo Studios. This shows that permissions are scoped to the workspace.

Add `?devtools` to the URL to show TanStack Query Devtools.

In development only, a small **•••** pill at the bottom centre opens on hover into a fixture switcher: *Demo data*, *Worst case* (long, RTL, emoji and broken data), *Empty*, *One* and *1,200 rows*. It's mirrored to `?data=` (`worst`, `empty`, `one`, `huge`), so a link reproduces it.

## Reproducing the failure scenarios

| Scenario | Steps | Automated test |
|---|---|---|
| **A**: late response from the previous workspace | Turn on *Slow Harbor Daily* (or open `/w/ws_harbor?scenario=slow-a`). Reload, then switch to Kilo Studios straight away (account menu at the bottom of the sidebar → Organization). Kilo's content appears; Harbor's never flashes in. | `tests/scenario-a-workspace-race.test.tsx` |
| **B**: role drops while the item is open | In Harbor Daily (Owner), open *Morning briefing*. In Demo controls choose *Server only*, then Harbor Daily → *Editor*. Click **Publish**: the server rejects it, a toast and an inline message explain, permissions are refetched, your role (under your name in the account menu) changes to Editor, Publish disables with its reason, and the item stays Draft. | `tests/scenario-b-permission-downgrade.test.tsx` |
| **C**: publish commits but the client times out | Turn on *Publish times out*. Publish a draft: **Publishing…** for 5s, then **Confirming…** while the app reads the item back, then **Published**. The network tab shows one publish request. | `tests/scenario-c-uncertain-publish.test.tsx` |
| **D**: video still processing | In Kilo Studios set your role to *Owner* (so permission isn't the reason), then open *Season 2 Trailer*. Publish is disabled with "Still processing (N%)". Progress advances while the sheet is open, and Publish enables at 100%. | `tests/scenario-d-processing.test.tsx` |
| Workspace isolation | Open `/w/ws_kilo?item=hd_02` (a Harbor item id under Kilo): "Item not found in this workspace" and the sheet closes. Open `/w/ws_nope`: "Workspace not found". With `?devtools`, every query key carries the workspace id. | `tests/scenario-a-workspace-race.test.tsx` |
| Partial response | Turn on *Thumbnail failure*. The list still renders, one thumbnail shows a placeholder (with a tooltip), and a non-blocking banner explains. | `tests/fetcher.test.ts` |
| Mutation failure | Turn on *Saving fails*, then edit an item and save. The form keeps your values and shows a form-level error. | Manual |

## Docs

- [Architecture: decisions and trade-offs](docs/ARCHITECTURE.md)
- [Design notes](docs/DESIGN_NOTES.md)
- [AI assistance disclosure](docs/AI_USAGE.md)

## Not completed

- **Deployed preview.** The production build runs locally with the mock (checked with `pnpm build && pnpm start`), but it hasn't been pushed to Vercel. That needs an account login.
- **Dark mode.** The tokens are light-only.
- **End-to-end tests.** The scenario tests use jsdom. A Playwright suite would also cover real layout, focus and the service worker.
- **Bulk actions, server-side pagination and list virtualisation.** Out of scope for ~12 items per workspace. The list renders 60 rows at a time with **Show more** (checked against 1,200 rows with `?data=huge`); real pagination belongs on the server.
- **Skullet skeletons** are slightly taller or shorter than the real content in a few places (dev-only warnings about a few pixels of shift). A fuller `sample` would remove them.
