import type { ContentListParams } from "../lib/filters";

/**
 * Workspace id is always the second key segment. That gives isolation for free:
 * cancel, invalidate or clear ["ws", id] and nothing from another workspace is touched.
 */
export const contentKeys = {
  all: (ws: string) => ["ws", ws, "content"] as const,
  lists: (ws: string) => [...contentKeys.all(ws), "list"] as const,
  list: (ws: string, params: ContentListParams) => [...contentKeys.lists(ws), params] as const,
  detail: (ws: string, id: string) => [...contentKeys.all(ws), "detail", id] as const,
};
