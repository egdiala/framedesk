import type { GraphQLFormattedError } from "graphql";

/**
 * Four ways a request can fail, because the UI must react differently to each:
 * - network: never reached the server (or we can't tell)
 * - timeout: we gave up waiting; the server may still have done the work
 * - http: the server answered with a non-2xx or unreadable body
 * - graphql: the server answered with errors and no usable data
 */
export type GqlErrorKind = "network" | "timeout" | "http" | "graphql";

export type ServerErrorCode =
  | "FORBIDDEN"
  | "NOT_PUBLISHABLE"
  | "NOT_FOUND"
  | "BAD_USER_INPUT"
  | "INTERNAL_SERVER_ERROR";

export class GqlError extends Error {
  readonly kind: GqlErrorKind;
  readonly code?: string;
  readonly errors: readonly GraphQLFormattedError[];
  readonly status?: number;

  constructor(
    kind: GqlErrorKind,
    message: string,
    opts: { code?: string; errors?: readonly GraphQLFormattedError[]; status?: number; cause?: unknown } = {},
  ) {
    super(message, { cause: opts.cause });
    this.name = "GqlError";
    this.kind = kind;
    this.code = opts.code;
    this.errors = opts.errors ?? [];
    this.status = opts.status;
  }
}

export const isGqlError = (e: unknown): e is GqlError => e instanceof GqlError;
export const hasCode = (e: unknown, code: ServerErrorCode) => isGqlError(e) && e.code === code;
export const isForbidden = (e: unknown) => hasCode(e, "FORBIDDEN");
export const isNotPublishable = (e: unknown) => hasCode(e, "NOT_PUBLISHABLE");
export const isNotFound = (e: unknown) => hasCode(e, "NOT_FOUND");

/** The outcome is unknown: the server may or may not have applied the request. */
export const isUncertain = (e: unknown) => isGqlError(e) && (e.kind === "timeout" || e.kind === "network");

export function errorCode(error: GraphQLFormattedError): string | undefined {
  const code = error.extensions?.code;
  return typeof code === "string" ? code : undefined;
}

/** Plain-language copy for an error, for toasts and inline messages. */
export function describeError(e: unknown): string {
  if (!isGqlError(e)) return "Something went wrong. Try again.";
  switch (e.kind) {
    case "network":
      return "Can't reach FrameDesk. Check your connection and try again.";
    case "timeout":
      return "The server took too long to respond.";
    case "http":
      return `The server returned an error${e.status ? ` (${e.status})` : ""}. Try again.`;
    case "graphql":
      return e.message;
  }
}
