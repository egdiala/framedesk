import { screen, waitFor, within } from "@testing-library/react";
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

  it("keeps the list behind the sheet in step while only the sheet polls", async () => {
    db.setRole(KILO, "OWNER");
    renderApp(`/w/${KILO}?item=ks_01`);

    const dialog = await screen.findByRole("dialog");
    await waitFor(() => expect(within(dialog).getByRole("button", { name: "Publish" })).not.toHaveAttribute("data-disabled"), {
      timeout: 12_000,
    });
    const row = screen.getAllByRole("row", { hidden: true }).find((r) => r.textContent?.includes("Season 2 Trailer"));
    expect(row).toHaveTextContent("Ready");
  }, 15_000);

  it("is rejected by the server too: the frontend check is not the safeguard", async () => {
    db.setRole(KILO, "OWNER");
    const request = gqlRequest(PublishContentMutation, { workspaceId: KILO, id: "ks_01", idempotencyKey: "direct" });
    await expect(request).rejects.toMatchObject({ kind: "graphql", code: "NOT_PUBLISHABLE" } satisfies Partial<GqlError>);
    expect(db.find(KILO, "ks_01")?.publicationStatus).toBe("DRAFT");
  });
});
