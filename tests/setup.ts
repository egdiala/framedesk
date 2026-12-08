import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { db } from "@/mocks/db";
import { requestLog } from "@/mocks/handlers";
import { server } from "@/mocks/node";
import { scenarios, setLatency } from "@/mocks/scenarios";

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));

beforeEach(() => {
  db.reset();
  scenarios.replace([]);
  requestLog.length = 0;
  // Tiny real delays instead of fake timers: more reliable with MSW.
  setLatency({ base: 5, slowA: 150, publishResponse: 200 });
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
});

afterAll(() => server.close());
