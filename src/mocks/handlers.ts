import { graphql } from "graphql";
import { delay, http, HttpResponse } from "msw";
import { db, HARBOR } from "./db";
import { schema } from "./executable-schema";
import { latency, scenarios } from "./scenarios";

type GraphQLBody = {
  query: string;
  variables?: Record<string, unknown>;
  operationName?: string;
};

/** Counts requests per operation so tests can assert "exactly one publish was sent". */
export const requestLog: string[] = [];

export const handlers = [
  http.post("*/graphql", async ({ request }) => {
    const { query, variables, operationName } = (await request.json()) as GraphQLBody;
    requestLog.push(operationName ?? "anonymous");

    const slowA =
      scenarios.has("slow-a") && operationName === "WorkspaceContent" && variables?.workspaceId === HARBOR;
    await delay(slowA ? latency.slowA : latency.base);

    // Executing the real schema means partial responses (data + errors) are genuine, not faked.
    const result = await graphql({
      schema,
      source: query,
      variableValues: variables,
      operationName,
      contextValue: { db, scenarios },
    });

    // Scenario C: the publish is already committed above; only the response is late.
    if (operationName === "PublishContent" && scenarios.has("publish-timeout")) {
      await delay(latency.publishResponse);
    }

    return HttpResponse.json(result);
  }),
];
