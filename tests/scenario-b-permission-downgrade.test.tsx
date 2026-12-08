import { screen, waitFor, within } from "@testing-library/react";
import { db, HARBOR } from "@/mocks/db";
import { requestLog } from "@/mocks/handlers";
import { renderApp } from "./test-utils";

const count = (op: string) => requestLog.filter((o) => o === op).length;

describe("Scenario B: role drops from Owner to Editor while the item is open", () => {
  it("handles the server's rejection without a false success, and adapts the UI", async () => {
    const { user } = renderApp(`/w/${HARBOR}?item=hd_02`);
    const dialog = await screen.findByRole("dialog");
    const publish = await within(dialog).findByRole("button", { name: "Publish" });
    expect(publish).not.toHaveAttribute("data-disabled");
    const permissionReads = count("WorkspacePermissions");

    // Access is revoked elsewhere: the server changes, the client is not told.
    db.setRole(HARBOR, "EDITOR");
    await user.click(publish);

    expect(await within(dialog).findByRole("alert")).toHaveTextContent("Your role in Harbor Daily changed");
    // Permissions are re-read from the server, and the button disables with its reason.
    await waitFor(() => expect(count("WorkspacePermissions")).toBeGreaterThan(permissionReads));
    await waitFor(() => expect(within(dialog).getByRole("button", { name: "Publish" })).toHaveAttribute("data-disabled"));
    expect(within(dialog).getByText("Your role (Editor) can't publish in this workspace")).toBeInTheDocument();

    // No false success: still a draft on the server and on screen.
    expect(db.find(HARBOR, "hd_02")?.publicationStatus).toBe("DRAFT");
    expect(within(dialog).queryByText("Published")).not.toBeInTheDocument();
    // The role badge in the shell reflects the new role.
    expect(screen.getAllByText("Editor").length).toBeGreaterThan(0);
  });
});
