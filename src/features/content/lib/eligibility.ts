import { can, type Permissions, ROLE_LABEL } from "@/features/permissions/lib/can";
import type { Content } from "../types";

// Names the role for context but never branches on it, so new roles need no copy changes.
function noPermission(perms: Permissions | undefined, action: string) {
  return perms ? `Your role (${ROLE_LABEL[perms.role]}) can't ${action} in this workspace` : "Checking your permissions…";
}

export type PublishAction = "publish" | "unpublish";

export type IneligibleCode =
  | "NO_PERMISSION"
  | "PROCESSING"
  | "PROCESSING_FAILED"
  | "ALREADY_PUBLISHED"
  | "ALREADY_DRAFT";

export type Eligibility = { allowed: true } | { allowed: false; reason: string; code: IneligibleCode };

/**
 * The one place the UI decides whether publish/unpublish is offered, and why not.
 * Drives the disabled state and the tooltip copy. The server enforces the same rules on its own.
 * The item's own state is checked before permission: it is true for everyone, so it is the more
 * useful explanation (a video still processing can't be published by anyone yet).
 */
export function getPublishEligibility(
  item: Pick<Content, "publicationStatus" | "processingStatus" | "processingProgress">,
  perms: Permissions | undefined,
  action: PublishAction,
): Eligibility {
  if (action === "publish") {
    if (item.publicationStatus === "PUBLISHED") {
      return { allowed: false, code: "ALREADY_PUBLISHED", reason: "Already published" };
    }
    if (item.processingStatus === "PROCESSING") {
      return {
        allowed: false,
        code: "PROCESSING",
        reason: `Still processing (${item.processingProgress ?? 0}%). You can publish once it's ready.`,
      };
    }
    if (item.processingStatus === "FAILED") {
      return {
        allowed: false,
        code: "PROCESSING_FAILED",
        reason: "Processing failed, so this can't be published. Re-upload the media first.",
      };
    }
    if (!can(perms, "publish")) {
      return { allowed: false, code: "NO_PERMISSION", reason: noPermission(perms, "publish") };
    }
    return { allowed: true };
  }

  if (item.publicationStatus === "DRAFT") {
    return { allowed: false, code: "ALREADY_DRAFT", reason: "Not published yet" };
  }
  if (!can(perms, "unpublish")) {
    return { allowed: false, code: "NO_PERMISSION", reason: noPermission(perms, "unpublish") };
  }
  return { allowed: true };
}
