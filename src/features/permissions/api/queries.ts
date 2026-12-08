import { useQuery } from "@tanstack/react-query";
import { gqlRequest } from "@/graphql/fetcher";
import { permissionKeys } from "./keys";
import { WorkspacePermissionsQuery } from "./operations";

export function usePermissions(workspaceId: string) {
  return useQuery({
    queryKey: permissionKeys.detail(workspaceId),
    queryFn: async ({ signal }) =>
      (await gqlRequest(WorkspacePermissionsQuery, { workspaceId }, { signal })).data.workspacePermissions,
    staleTime: 10_000,
  });
}
