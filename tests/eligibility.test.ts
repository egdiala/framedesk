import { getPublishEligibility } from "@/features/content/lib/eligibility";
import type { Permissions } from "@/features/permissions/lib/can";

const owner: Permissions = { workspaceId: "w", role: "OWNER", canEdit: true, canPublish: true, canUnpublish: true };
const editor: Permissions = { workspaceId: "w", role: "EDITOR", canEdit: true, canPublish: false, canUnpublish: false };

const draft = { publicationStatus: "DRAFT", processingStatus: "READY", processingProgress: null } as const;
const published = { ...draft, publicationStatus: "PUBLISHED" } as const;

describe("getPublishEligibility", () => {
  it("allows an owner to publish a ready draft", () => {
    expect(getPublishEligibility(draft, owner, "publish")).toEqual({ allowed: true });
  });

  it("blocks a processing item for everyone and says how far along it is", () => {
    const result = getPublishEligibility(
      { ...draft, processingStatus: "PROCESSING", processingProgress: 40 },
      owner,
      "publish",
    );
    expect(result).toMatchObject({ allowed: false, code: "PROCESSING" });
    expect(!result.allowed && result.reason).toMatch(/40%/);
  });

  it("blocks an item whose processing failed", () => {
    expect(getPublishEligibility({ ...draft, processingStatus: "FAILED" }, owner, "publish")).toMatchObject({
      allowed: false,
      code: "PROCESSING_FAILED",
    });
  });

  it("decides on capabilities, not role names", () => {
    expect(getPublishEligibility(draft, editor, "publish")).toMatchObject({ code: "NO_PERMISSION" });
    // A hypothetical role that may publish: the function only looks at the flag.
    expect(getPublishEligibility(draft, { ...editor, canPublish: true }, "publish")).toEqual({ allowed: true });
  });

  it("denies while permissions are still unknown", () => {
    expect(getPublishEligibility(draft, undefined, "publish")).toMatchObject({ allowed: false, code: "NO_PERMISSION" });
  });

  it("does not offer a no-op", () => {
    expect(getPublishEligibility(published, owner, "publish")).toMatchObject({ code: "ALREADY_PUBLISHED" });
    expect(getPublishEligibility(draft, owner, "unpublish")).toMatchObject({ code: "ALREADY_DRAFT" });
  });

  it("checks the unpublish capability separately", () => {
    expect(getPublishEligibility(published, owner, "unpublish")).toEqual({ allowed: true });
    expect(getPublishEligibility(published, editor, "unpublish")).toMatchObject({ code: "NO_PERMISSION" });
  });
});
