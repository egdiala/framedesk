import type { QueryClient } from "@tanstack/react-query";
import type { Content } from "../types";
import { contentKeys } from "./keys";
import type { ContentList } from "./queries";

/**
 * Write a server-confirmed item into every cache that holds it, in its own workspace only.
 * No normalised cache, so list/detail consistency is done here, explicitly, in one place.
 */
export async function writeConfirmedContent(queryClient: QueryClient, item: Content) {
  const ws = item.workspaceId;
  // Cancel in-flight list fetches first so a response that started before the write can't overwrite it.
  await queryClient.cancelQueries({ queryKey: contentKeys.lists(ws) });
  queryClient.setQueryData(contentKeys.detail(ws, item.id), item);
  replaceInLists(queryClient, item);
  // The change may move the item in or out of a filtered list, so let the server re-decide.
  // Not awaited: the confirmed item is already on screen; this only re-checks list membership.
  void queryClient.invalidateQueries({ queryKey: contentKeys.lists(ws) });
}

/** Swap a fresh copy of an item into every cached list of its workspace, without refetching. */
export function replaceInLists(queryClient: QueryClient, item: Content) {
  queryClient.setQueriesData<ContentList>({ queryKey: contentKeys.lists(item.workspaceId) }, (list) =>
    list ? { ...list, items: list.items.map((c) => (c.id === item.id ? item : c)) } : list,
  );
}
