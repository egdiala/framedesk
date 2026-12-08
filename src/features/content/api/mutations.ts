import { useMutation, useQueryClient } from "@tanstack/react-query";
import { gqlRequest } from "@/graphql/fetcher";
import { isForbidden } from "@/graphql/errors";
import { permissionKeys } from "@/features/permissions/api/keys";
import type { Visibility } from "../types";
import { writeConfirmedContent } from "./cache";
import { UpdateContentMetadataMutation } from "./operations";

export type MetadataInput = { title: string; description: string; visibility: Visibility };

/** Pessimistic: the form shows a saving state and the cache only changes once the server confirms. */
export function useUpdateMetadata(workspaceId: string, id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: MetadataInput) =>
      (
        await gqlRequest(UpdateContentMetadataMutation, {
          input: { workspaceId, id, ...input, description: input.description || null },
        })
      ).data.updateContentMetadata,
    onSuccess: (item) => writeConfirmedContent(queryClient, item),
    onError: (error) => {
      if (isForbidden(error)) {
        void queryClient.invalidateQueries({ queryKey: permissionKeys.detail(workspaceId) });
      }
    },
  });
}
