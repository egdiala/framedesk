import { http, HttpResponse, delay } from "msw";
import { ContentDetailQuery, PublishContentMutation, WorkspaceContentQuery } from "@/features/content/api/operations";
import { gqlRequest } from "@/graphql/fetcher";
import { GqlError } from "@/graphql/errors";
import { HARBOR, KILO } from "@/mocks/db";
import { server } from "@/mocks/node";
import { scenarios } from "@/mocks/scenarios";

async function catchError(p: Promise<unknown>): Promise<GqlError> {
  try {
    await p;
  } catch (e) {
    if (e instanceof GqlError) return e;
    throw e;
  }
  throw new Error("Expected the request to fail");
}

describe("gqlRequest error classification", () => {
  it("returns data with no partial errors on success", async () => {
    const { data, partialErrors } = await gqlRequest(WorkspaceContentQuery, { workspaceId: KILO });
    expect(data.workspaceContent).toHaveLength(12);
    expect(partialErrors).toEqual([]);
  });

  it("returns data and errors together for a partial response", async () => {
    scenarios.set("thumbnail-error", true);
    const { data, partialErrors } = await gqlRequest(WorkspaceContentQuery, { workspaceId: HARBOR });
    expect(data.workspaceContent).toHaveLength(12);
    expect(data.workspaceContent.find((c) => c.id === "hd_03")?.thumbnailUrl).toBeNull();
    expect(partialErrors).toHaveLength(1);
  });

  it("throws a graphql error carrying the server's code when there is no data", async () => {
    const error = await catchError(
      gqlRequest(PublishContentMutation, { workspaceId: KILO, id: "ks_03", idempotencyKey: "k1" }),
    );
    expect(error.kind).toBe("graphql");
    expect(error.code).toBe("FORBIDDEN");
  });

  it("classifies a non-2xx response as http", async () => {
    server.use(http.post("*/graphql", () => new HttpResponse("nope", { status: 502 })));
    const error = await catchError(gqlRequest(ContentDetailQuery, { workspaceId: HARBOR, id: "hd_01" }));
    expect(error.kind).toBe("http");
    expect(error.status).toBe(502);
  });

  it("classifies a failed fetch as network", async () => {
    server.use(http.post("*/graphql", () => HttpResponse.error()));
    const error = await catchError(gqlRequest(ContentDetailQuery, { workspaceId: HARBOR, id: "hd_01" }));
    expect(error.kind).toBe("network");
  });

  it("classifies our own deadline as timeout", async () => {
    server.use(
      http.post("*/graphql", async () => {
        await delay(200);
        return HttpResponse.json({ data: { content: null } });
      }),
    );
    const error = await catchError(
      gqlRequest(ContentDetailQuery, { workspaceId: HARBOR, id: "hd_01" }, { timeoutMs: 30 }),
    );
    expect(error.kind).toBe("timeout");
  });

  it("re-throws a caller abort untouched so the query layer treats it as a cancellation", async () => {
    const controller = new AbortController();
    const request = gqlRequest(ContentDetailQuery, { workspaceId: HARBOR, id: "hd_01" }, { signal: controller.signal });
    controller.abort();
    await expect(request).rejects.not.toBeInstanceOf(GqlError);
  });
});
