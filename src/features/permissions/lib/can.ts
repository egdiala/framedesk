import type { WorkspacePermissionsQuery } from "@/graphql/generated/graphql";

export type Permissions = WorkspacePermissionsQuery["workspacePermissions"];
export type Capability = "edit" | "publish" | "unpublish";

const FLAG: Record<Capability, keyof Pick<Permissions, "canEdit" | "canPublish" | "canUnpublish">> = {
  edit: "canEdit",
  publish: "canPublish",
  unpublish: "canUnpublish",
};

/**
 * The only permission check in the UI. It reads capabilities the server sent, never role names,
 * and denies while permissions are unknown. It is UX only: the server authorises every mutation.
 */
export function can(perms: Permissions | undefined, capability: Capability): boolean {
  return perms?.[FLAG[capability]] ?? false;
}

export const ROLE_LABEL: Record<Permissions["role"], string> = {
  OWNER: "Owner",
  EDITOR: "Editor",
  VIEWER: "Viewer",
};
