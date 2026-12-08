"use client";

import { type ReactNode, useEffect, useState } from "react";
import { parseScenarios, scenarios } from "@/mocks/scenarios";

let started: Promise<unknown> | undefined;

/** The mock is the backend in every environment (dev, tests, deployed preview), so wait for it. */
function startMock() {
  started ??= import("@/mocks/browser").then(({ worker }) => {
    scenarios.replace(parseScenarios(new URLSearchParams(window.location.search).get("scenario")));
    return worker.start({ onUnhandledFrame: "bypass", quiet: true });
  });
  return started;
}

export function MockProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    startMock().then(
      () => setReady(true),
      (e: unknown) => setError(e instanceof Error ? e.message : "Failed to start the mock backend"),
    );
  }, []);

  if (error) {
    return (
      <p role="alert" className="p-8 text-sm text-destructive">
        The demo backend couldn&apos;t start: {error}
      </p>
    );
  }
  return ready ? children : null;
}
