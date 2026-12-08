/**
 * Demo/failure scenarios the mock backend can simulate. Read from `?scenario=` on load and
 * toggled from the demo tray. The mock runs in the same JS realm as the app, so a module-level
 * store is the simplest shared channel between "client" and "server".
 */
export const SCENARIOS = ["slow-a", "publish-timeout", "thumbnail-error", "update-fails"] as const;
export type Scenario = (typeof SCENARIOS)[number];

export const SCENARIO_LABELS: Record<Scenario, { title: string; detail: string }> = {
  "slow-a": { title: "Slow Harbor Daily", detail: "Harbor Daily's content takes 3s. Switch workspace while it loads (A)." },
  "publish-timeout": { title: "Publish times out", detail: "Server commits, then replies after 8s; client gives up at 5s (C)." },
  "thumbnail-error": { title: "Thumbnail failure", detail: "One thumbnail field errors: a partial response." },
  "update-fails": { title: "Saving fails", detail: "Metadata updates return a server error." },
};

/** Latencies in ms. Tests shrink these with `setLatency`. */
export const latency = {
  base: 350,
  slowA: 3000,
  publishResponse: 8000,
};

export function setLatency(next: Partial<typeof latency>) {
  Object.assign(latency, next);
}

const active = new Set<Scenario>();
const listeners = new Set<() => void>();
let snapshot: readonly Scenario[] = [];

function emit() {
  snapshot = SCENARIOS.filter((s) => active.has(s));
  listeners.forEach((l) => l());
}

export const scenarios = {
  has: (s: Scenario) => active.has(s),
  set(s: Scenario, on: boolean) {
    if (on) active.add(s);
    else active.delete(s);
    emit();
  },
  replace(next: Iterable<Scenario>) {
    active.clear();
    for (const s of next) active.add(s);
    emit();
  },
  list: () => snapshot,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
};

export function parseScenarios(param: string | null): Scenario[] {
  if (!param) return [];
  return param
    .split(",")
    .map((s) => s.trim())
    .filter((s): s is Scenario => (SCENARIOS as readonly string[]).includes(s));
}
