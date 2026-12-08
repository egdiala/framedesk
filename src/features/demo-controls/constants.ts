import type { Role } from "@/graphql/generated/graphql";

export const ROLES: Role[] = ["OWNER", "EDITOR", "VIEWER"];

/** Whether a role change is announced to the app or happens on the server alone. */
export type Mode = "notify" | "silent";

/** Panel content fades in once the shape has mostly opened, and gets out of the way fast on close. */
export const fade = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.15, delay: 0.1 } },
  exit: { opacity: 0, transition: { duration: 0.08 } },
};
