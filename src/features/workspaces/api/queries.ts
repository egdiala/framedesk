import { useQuery } from "@tanstack/react-query";
import { gqlRequest } from "@/graphql/fetcher";
import { workspaceKeys } from "./keys";
import { WorkspacesQuery } from "./operations";

export function useWorkspaces() {
  return useQuery({
    queryKey: workspaceKeys.all,
    queryFn: async ({ signal }) => (await gqlRequest(WorkspacesQuery, {}, { signal })).data.workspaces,
    staleTime: Infinity,
  });
}
