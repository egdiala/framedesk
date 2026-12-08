import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { vi } from "vitest";
import { publishSettings } from "@/features/content/api/use-publish-action";
import { db } from "@/mocks/db";
import { requestLog } from "@/mocks/handlers";
import { server } from "@/mocks/node";
import { scenarios, setLatency } from "@/mocks/scenarios";

vi.mock("next/navigation", async () => (await import("./navigation-mock")).navigationModule);
vi.mock("next/link", async () => ({ default: (await import("./navigation-mock")).MockLink }));

// jsdom gaps. Reduced motion makes Motion and Torph render plain, synchronous output.
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: query.includes("prefers-reduced-motion"),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }),
});
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));

beforeEach(() => {
  db.reset();
  scenarios.replace([]);
  requestLog.length = 0;
  // Tiny real delays instead of fake timers: more reliable with MSW.
  setLatency({ base: 5, slowA: 150, publishResponse: 300 });
  publishSettings.timeoutMs = 5000;
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
});

afterAll(() => server.close());
