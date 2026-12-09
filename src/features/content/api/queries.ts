import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import type { GraphQLFormattedError } from "graphql";
import { gqlRequest } from "@/graphql/fetcher";
import { type ContentListParams, toGraphQLFilter } from "../lib/filters";
import type { Content } from "../types";
import { replaceInLists } from "./cache";
import { contentKeys } from "./keys";
import { ContentDetailQuery, WorkspaceContentQuery } from "./operations";

export type ContentList = { items: Content[]; partialErrors: GraphQLFormattedError[] };

const POLL_MS = 2000;
const isProcessing = (c: Content | null | undefined) => c?.processingStatus === "PROCESSING";

export function contentListQueryFn(workspaceId: string, params: ContentListParams) {
  return async ({ signal }: { signal: AbortSignal }): Promise<ContentList> => {
    const { data, partialErrors } = await gqlRequest(
      WorkspaceContentQuery,
      { workspaceId, search: params.search || undefined, filter: toGraphQLFilter(params.filter) },
      { signal },
    );
    return { items: data.workspaceContent, partialErrors };
  };
}

export function useContentList(workspaceId: string, params: ContentListParams, { poll = true } = {}) {
  return useQuery({
    queryKey: contentKeys.list(workspaceId, params),
    queryFn: contentListQueryFn(workspaceId, params),
    staleTime: 30_000,
    // Keep the previous list only while filtering inside the same workspace. Across workspaces
    // that would show workspace A's items under workspace B's name.
    placeholderData: (prev, prevQuery) =>
      prevQuery?.queryKey[1] === workspaceId ? prev : undefined,
    // Poll only while something visible is still processing.
    refetchInterval: (query) => (poll && query.state.data?.items.some(isProcessing) ? POLL_MS : false),
  });
}

export function contentDetailQueryFn(workspaceId: string, id: string) {
  return async ({ signal }: { signal?: AbortSignal }): Promise<Content | null> =>
    (await gqlRequest(ContentDetailQuery, { workspaceId, id }, { signal })).data.content;
}

export function contentDetailOptions(workspaceId: string, id: string) {
  return {
    queryKey: contentKeys.detail(workspaceId, id),
    queryFn: contentDetailQueryFn(workspaceId, id),
    staleTime: 30_000,
  };
}

export function useContentDetail(workspaceId: string, id: string | null) {
  const queryClient = useQueryClient();
  const query = useQuery({
    ...contentDetailOptions(workspaceId, id ?? ""),
    enabled: id !== null,
    refetchInterval: (query) => (isProcessing(query.state.data) ? POLL_MS : false),
  });

  // While the sheet is open it is the only poller (the list pauses, because each read advances
  // processing in the mock), so each fresh copy is pushed into the lists behind it.
  const item = query.data;
  const wasProcessing = useRef(false);
  useEffect(() => {
    if (!item) return;
    replaceInLists(queryClient, item);
    // Finishing can move the item in or out of a "Processing" filter: let the server re-decide once.
    if (wasProcessing.current && !isProcessing(item)) {
      void queryClient.invalidateQueries({ queryKey: contentKeys.lists(item.workspaceId) });
    }
    wasProcessing.current = isProcessing(item);
  }, [item, queryClient]);

  return query;
}
