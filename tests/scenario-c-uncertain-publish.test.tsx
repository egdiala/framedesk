import { screen, waitFor, within } from "@testing-library/react";
import { delay, http } from "msw";
import { publishSettings } from "@/features/content/api/use-publish-action";
import { db, HARBOR } from "@/mocks/db";
import { requestLog } from "@/mocks/handlers";
import { server } from "@/mocks/node";
import { scenarios, setLatency } from "@/mocks/scenarios";
import { renderApp } from "./test-utils";

describe("Scenario C: publish succeeds on the server but the client times out", () => {
  it("shows Confirming…, reconciles from the server, and never resends the mutation", async () => {
    scenarios.set("publish-timeout", true);
    setLatency({ publishResponse: 400 }); // server commits, then replies late
    publishSettings.timeoutMs = 100; // client gives up first

    // Slow the reconcile read down a little so the "Confirming…" state is observable.
    let slowDetail = false;
    server.use(
      http.post("*/graphql", async ({ request }) => {
        const { operationName } = (await request.clone().json()) as { operationName?: string };
        if (slowDetail && operationName === "ContentDetail") await delay(250);
        // No return: fall through to the real mock handler.
      }),
    );

    const { user } = renderApp(`/w/${HARBOR}?item=hd_02`);
    const dialog = await screen.findByRole("dialog");
    slowDetail = true;
    await user.click(await within(dialog).findByRole("button", { name: "Publish" }));

    const confirming = await within(dialog).findByRole("button", { name: "Confirming…" });
    expect(confirming).toHaveAttribute("data-disabled");
    // Never claim success before the server confirms it.
    expect(within(dialog).queryByText("Published")).not.toBeInTheDocument();

    expect(await within(dialog).findByRole("button", { name: "Published" })).toBeInTheDocument();
    expect(db.find(HARBOR, "hd_02")?.publicationStatus).toBe("PUBLISHED");
    // The truth came from a read, not a retry: exactly one publish request.
    expect(requestLog.filter((op) => op === "PublishContent")).toHaveLength(1);
  });

  it("reports 'not published' and reuses the same idempotency key when the server shows no change", async () => {
    publishSettings.timeoutMs = 100;
    const keys: string[] = [];
    let dropFirst = true;
    server.use(
      http.post("*/graphql", async ({ request }) => {
        const body = (await request.clone().json()) as { operationName?: string; variables?: { idempotencyKey?: string } };
        if (body.operationName !== "PublishContent") return;
        keys.push(body.variables?.idempotencyKey ?? "");
        if (dropFirst) {
          dropFirst = false;
          await delay(300); // never reaches the server's resolver: times out with nothing applied
          return new Response(null, { status: 504 });
        }
      }),
    );

    const { user } = renderApp(`/w/${HARBOR}?item=hd_02`);
    const dialog = await screen.findByRole("dialog");
    await user.click(await within(dialog).findByRole("button", { name: "Publish" }));

    expect(await within(dialog).findByText("Not published. Try again.")).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Try again" }));

    await waitFor(() => expect(db.find(HARBOR, "hd_02")?.publicationStatus).toBe("PUBLISHED"));
    expect(keys).toHaveLength(2);
    expect(keys[1]).toBe(keys[0]);
  });
});
