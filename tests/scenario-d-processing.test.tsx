import { screen, within } from "@testing-library/react";
import { PublishContentMutation } from "@/features/content/api/operations";
import { gqlRequest } from "@/graphql/fetcher";
import { GqlError } from "@/graphql/errors";
import { db, KILO } from "@/mocks/db";
import { renderApp } from "./test-utils";

describe("Scenario D: a video that is still processing", () => {
  it("disables Publish and explains why, even for an Owner", async () => {
    db.setRole(KILO, "OWNER"); // rule out permissions as the reason
    renderApp(`/w/${KILO}?item=ks_01`);

    const dialog = await screen.findByRole("dialog");
    const publish = await within(dialog).findByRole("button", { name: "Publish" });
    expect(publish).toHaveAttribute("data-disabled");
    expect(within(dialog).getByText(/Still processing \(\d+%\)/)).toBeInTheDocument();
  });

  it("is rejected by the server too: the frontend check is not the safeguard", async () => {
    db.setRole(KILO, "OWNER");
    const request = gqlRequest(PublishContentMutation, { workspaceId: KILO, id: "ks_01", idempotencyKey: "direct" });
    await expect(request).rejects.toMatchObject({ kind: "graphql", code: "NOT_PUBLISHABLE" } satisfies Partial<GqlError>);
    expect(db.find(KILO, "ks_01")?.publicationStatus).toBe("DRAFT");
  });
});
