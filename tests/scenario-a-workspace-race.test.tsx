import { screen, waitFor } from "@testing-library/react";
import { HARBOR } from "@/mocks/db";
import { requestLog } from "@/mocks/handlers";
import { latency, scenarios } from "@/mocks/scenarios";
import { renderApp } from "./test-utils";

const HARBOR_TITLES = ["Port expansion vote delayed again", "Storm damage: what insurers will cover", "Weekend markets guide"];

// Role queries count only what a user or screen reader can perceive. The table and mobile cards are
// both in the DOM (CSS picks one), and Skullet briefly keeps outgoing rows in an inert, aria-hidden
// layer to measure the skeleton shape (drawn as bars, never text), so plain text queries would mislead.
const visible = (title: string) => screen.queryAllByRole("button", { name: title });

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe("Scenario A: switching workspace while the previous one is still loading", () => {
  it("never shows Workspace A's late response in Workspace B", async () => {
    scenarios.set("slow-a", true);
    const { user } = renderApp(`/w/${HARBOR}`);

    // Harbor's content request is in flight (and slow). Switch before it lands.
    await waitFor(() => expect(requestLog).toContain("WorkspaceContent"));
    await user.click(await screen.findByRole("link", { name: /Kilo Studios/ }));

    expect((await screen.findAllByText("Season 2 Trailer")).length).toBeGreaterThan(0);
    expect(screen.getByRole("heading", { name: "Content" })).toBeInTheDocument();

    // Wait until well after Harbor's response would have arrived, checking along the way.
    for (let elapsed = 0; elapsed < latency.slowA * 2; elapsed += 50) {
      for (const title of HARBOR_TITLES) expect(visible(title)).toHaveLength(0);
      await sleep(50);
    }
    expect(screen.getAllByText("Season 2 Trailer").length).toBeGreaterThan(0);
  });

  it("keeps no placeholder data across workspaces while the new one loads", async () => {
    const { user } = renderApp(`/w/${HARBOR}`);
    expect((await screen.findAllByText(HARBOR_TITLES[0] ?? "")).length).toBeGreaterThan(0);

        await user.click(await screen.findByRole("link", { name: /Kilo Studios/ }));

    // While Kilo loads, Harbor's rows must already be gone (no placeholder carry-over).
    for (const title of HARBOR_TITLES) expect(visible(title)).toHaveLength(0);
    expect((await screen.findAllByText("Season 2 Trailer")).length).toBeGreaterThan(0);
  });
});
