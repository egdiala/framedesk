import { graphql } from "@/graphql/generated";

export const WorkspacePermissionsQuery = graphql(`
  query WorkspacePermissions($workspaceId: ID!) {
    workspacePermissions(workspaceId: $workspaceId) {
      workspaceId
      role
      canEdit
      canPublish
      canUnpublish
    }
  }
`);
