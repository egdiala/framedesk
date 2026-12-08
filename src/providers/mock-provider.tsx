"use client";

import { type ReactNode, useEffect, useState } from "react";
import { parseScenarios, scenarios } from "@/mocks/scenarios";
import { readDatasetParam } from "@/features/dev/lib/read-dataset-param";

let started: Promise<unknown> | undefined;

/** The mock is the backend in every environment (dev, tests, deployed preview), so wait for it. */
function startMock() {
  started ??= Promise.all([import("@/mocks/browser"), import("@/mocks/db")]).then(([{ worker }, { db }]) => {
    if (process.env.NODE_ENV !== "production") db.reset(readDatasetParam());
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
