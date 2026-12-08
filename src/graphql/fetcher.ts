import type { TypedDocumentNode } from "@graphql-typed-document-node/core";
import { type DocumentNode, type GraphQLFormattedError, Kind, print } from "graphql";
import { errorCode, GqlError } from "./errors";

export const GRAPHQL_PATH = "/graphql";
export const DEFAULT_TIMEOUT_MS = 15_000;

export type RequestOptions = { signal?: AbortSignal; timeoutMs?: number };
export type GqlResult<TData> = { data: TData; partialErrors: GraphQLFormattedError[] };

type GraphQLResponseBody<TData> = { data?: TData | null; errors?: GraphQLFormattedError[] };

function operationName(doc: DocumentNode): string | undefined {
  for (const def of doc.definitions) {
    if (def.kind === Kind.OPERATION_DEFINITION) return def.name?.value;
  }
  return undefined;
}

/** Combine abort signals by hand: `AbortSignal.any` is missing in some runtimes (jsdom). */
export function combineSignals(...signals: (AbortSignal | undefined)[]): AbortSignal {
  const controller = new AbortController();
  for (const signal of signals) {
    if (!signal) continue;
    if (signal.aborted) {
      controller.abort(signal.reason);
      break;
    }
    signal.addEventListener("abort", () => controller.abort(signal.reason), { once: true });
  }
  return controller.signal;
}

function endpoint() {
  // Absolute URL so Node's fetch (tests) and the browser resolve it the same way.
  return new URL(GRAPHQL_PATH, globalThis.location?.origin ?? "http://localhost").toString();
}

/**
 * The single path for every network call.
 * Returns data (with any partial errors) when the server sent usable data; throws GqlError otherwise.
 * A caller's own abort is re-thrown untouched so TanStack Query treats it as a cancellation.
 */
export async function gqlRequest<TData, TVars>(
  doc: TypedDocumentNode<TData, TVars>,
  variables: TVars,
  { signal, timeoutMs = DEFAULT_TIMEOUT_MS }: RequestOptions = {},
): Promise<GqlResult<TData>> {
  const timeout = new AbortController();
  const timer = setTimeout(() => timeout.abort(new DOMException("Timed out", "TimeoutError")), timeoutMs);

  let response: Response;
  try {
    response = await fetch(endpoint(), {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ query: print(doc), variables, operationName: operationName(doc) }),
      signal: combineSignals(signal, timeout.signal),
    });
  } catch (cause) {
    if (timeout.signal.aborted) throw new GqlError("timeout", "Request timed out", { cause });
    if (signal?.aborted) throw cause;
    throw new GqlError("network", "Network request failed", { cause });
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    throw new GqlError("http", `HTTP ${response.status}`, { status: response.status });
  }

  let body: GraphQLResponseBody<TData>;
  try {
    body = (await response.json()) as GraphQLResponseBody<TData>;
  } catch (cause) {
    throw new GqlError("http", "Invalid JSON response", { status: response.status, cause });
  }

  const errors = body.errors ?? [];
  if (body.data == null) {
    const first = errors[0];
    throw new GqlError("graphql", first?.message ?? "Empty response", {
      code: first ? errorCode(first) : undefined,
      errors,
    });
  }

  // data + errors is a partial response: callers decide what "partial" means for them.
  return { data: body.data, partialErrors: errors };
}
