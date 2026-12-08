import { GraphQLError } from "graphql";
import type {
  ContentDetailQueryVariables as QueryContentArgs,
  ContentFilter,
  PublishContentMutationVariables as MutationPublishContentArgs,
  Role,
  UnpublishContentMutationVariables as MutationUnpublishContentArgs,
  UpdateContentMetadataMutationVariables as MutationUpdateContentMetadataArgs,
  WorkspaceContentQueryVariables as QueryWorkspaceContentArgs,
  WorkspacePermissionsQueryVariables as QueryWorkspacePermissionsArgs,
} from "@/graphql/generated/graphql";
import { BROKEN_THUMBNAIL_ID, type ContentRecord, type Db } from "./db";
import { scenarios } from "./scenarios";

export type MockContext = { db: Db; scenarios: typeof scenarios };

/**
 * The backend's capability table. The UI only ever reads the resulting booleans, so adding a
 * role or changing who can unpublish is a change to this table alone.
 */
export const CAPABILITIES: Record<Role, { canEdit: boolean; canPublish: boolean; canUnpublish: boolean }> = {
  OWNER: { canEdit: true, canPublish: true, canUnpublish: true },
  EDITOR: { canEdit: true, canPublish: false, canUnpublish: false },
  VIEWER: { canEdit: false, canPublish: false, canUnpublish: false },
};

export type ErrorCode = "FORBIDDEN" | "NOT_PUBLISHABLE" | "NOT_FOUND" | "BAD_USER_INPUT" | "INTERNAL_SERVER_ERROR";

function fail(code: ErrorCode, message: string): never {
  throw new GraphQLError(message, { extensions: { code } });
}

function requireWorkspace(db: Db, workspaceId: string) {
  const ws = db.workspace(workspaceId);
  if (!ws) fail("NOT_FOUND", "Workspace not found");
  return ws;
}

function requireContent(db: Db, workspaceId: string, id: string) {
  const item = db.find(workspaceId, id);
  if (!item) fail("NOT_FOUND", "Content not found in this workspace");
  return item;
}

/** Authorisation reads the role from the server's own store, never from the request. */
function authorise(db: Db, workspaceId: string, capability: keyof (typeof CAPABILITIES)[Role]) {
  const ws = requireWorkspace(db, workspaceId);
  if (!CAPABILITIES[db.role(workspaceId)][capability]) {
    const action = { canEdit: "edit content", canPublish: "publish", canUnpublish: "unpublish" }[capability];
    fail("FORBIDDEN", `Your role in ${ws.name} doesn't allow you to ${action}.`);
  }
}

/** Processing advances deterministically: each read moves it on by 20%, READY at 100. */
function readAndAdvance(db: Db, item: ContentRecord): ContentRecord {
  if (item.processingStatus !== "PROCESSING") return item;
  const progress = Math.min(100, (item.processingProgress ?? 0) + 20);
  db.update(item.id, progress >= 100
    ? { processingStatus: "READY", processingProgress: null }
    : { processingProgress: progress });
  return item; // this read sees the value before the advance
}

function matches(item: ContentRecord, search?: string | null, filter?: ContentFilter | null) {
  if (search) {
    const q = search.trim().toLowerCase();
    const haystack = `${item.title} ${item.description ?? ""}`.toLowerCase();
    if (q && !haystack.includes(q)) return false;
  }
  if (filter?.types?.length && !filter.types.includes(item.type)) return false;
  if (filter?.statuses?.length && !filter.statuses.includes(item.publicationStatus)) return false;
  if (filter?.visibilities?.length && !filter.visibilities.includes(item.visibility)) return false;
  if (filter?.processing?.length && !filter.processing.includes(item.processingStatus)) return false;
  return true;
}

function setPublication(
  ctx: MockContext,
  args: MutationPublishContentArgs | MutationUnpublishContentArgs,
  action: "publish" | "unpublish",
) {
  const { db } = ctx;
  authorise(db, args.workspaceId, action === "publish" ? "canPublish" : "canUnpublish");

  // A repeated key returns the stored result without applying the change again.
  const previous = db.idempotent.get(args.idempotencyKey);
  if (previous) {
    if (previous.action !== action) fail("BAD_USER_INPUT", "Idempotency key reused for a different action");
    return previous.content;
  }

  const item = requireContent(db, args.workspaceId, args.id);
  const target = action === "publish" ? "PUBLISHED" : "DRAFT";
  let result = item;
  if (item.publicationStatus !== target) {
    if (action === "publish" && item.processingStatus !== "READY") {
      fail(
        "NOT_PUBLISHABLE",
        item.processingStatus === "FAILED"
          ? "Processing failed for this item, so it can't be published. Re-upload the media first."
          : `This item is still processing (${item.processingProgress ?? 0}%). Publish it once processing finishes.`,
      );
    }
    result = db.update(item.id, { publicationStatus: target, updatedAt: db.now().toISOString() });
  }
  db.idempotent.set(args.idempotencyKey, { action, content: result });
  return result;
}

export const resolvers = {
  Query: {
    workspaces: (_: unknown, __: unknown, { db }: MockContext) => db.workspaces(),

    workspacePermissions: (_: unknown, { workspaceId }: QueryWorkspacePermissionsArgs, { db }: MockContext) => {
      requireWorkspace(db, workspaceId);
      const role = db.role(workspaceId);
      return { workspaceId, role, ...CAPABILITIES[role] };
    },

    workspaceContent: (_: unknown, args: QueryWorkspaceContentArgs, { db }: MockContext) => {
      requireWorkspace(db, args.workspaceId);
      return db
        .contentIn(args.workspaceId)
        .filter((item) => matches(item, args.search, args.filter))
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .map((item) => readAndAdvance(db, item));
    },

    content: (_: unknown, args: QueryContentArgs, { db }: MockContext) => {
      requireWorkspace(db, args.workspaceId);
      const item = db.find(args.workspaceId, args.id);
      return item ? readAndAdvance(db, item) : null;
    },
  },

  Mutation: {
    updateContentMetadata: (_: unknown, { input }: MutationUpdateContentMetadataArgs, ctx: MockContext) => {
      const { db } = ctx;
      authorise(db, input.workspaceId, "canEdit");
      const item = requireContent(db, input.workspaceId, input.id);
      if (ctx.scenarios.has("update-fails")) {
        fail("INTERNAL_SERVER_ERROR", "The content service couldn't save your changes. Try again in a moment.");
      }
      const title = input.title.replace(/\s+/g, " ").trim();
      if (title.length < 1 || title.length > 120) fail("BAD_USER_INPUT", "Title must be 1–120 characters");
      if ((input.description?.length ?? 0) > 500) fail("BAD_USER_INPUT", "Description must be 500 characters or fewer");
      return db.update(item.id, {
        title,
        description: input.description?.trim() || null,
        visibility: input.visibility,
        updatedAt: db.now().toISOString(),
      });
    },
    publishContent: (_: unknown, args: MutationPublishContentArgs, ctx: MockContext) =>
      setPublication(ctx, args, "publish"),
    unpublishContent: (_: unknown, args: MutationUnpublishContentArgs, ctx: MockContext) =>
      setPublication(ctx, args, "unpublish"),
  },

  Content: {
    thumbnailUrl: (item: ContentRecord, _: unknown, ctx: MockContext) => {
      if (item.id === BROKEN_THUMBNAIL_ID && ctx.scenarios.has("thumbnail-error")) {
        throw new GraphQLError("Thumbnail service unavailable", { extensions: { code: "INTERNAL_SERVER_ERROR" } });
      }
      return item.thumbnailUrl;
    },
  },
};
