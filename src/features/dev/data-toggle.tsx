"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { db } from "@/mocks/db";
import { type Dataset, DATASETS } from "@/mocks/datasets";

const LABELS: Record<Dataset, string> = { demo: "Demo data", worst: "Worst case", empty: "Empty", one: "One", huge: "1,200 rows" };

export function readDatasetParam(): Dataset {
  const raw = new URLSearchParams(window.location.search).get("data");
  return (DATASETS as readonly string[]).includes(raw ?? "") ? (raw as Dataset) : "demo";
}

/** break-ui stress toggle. Dev only (see AppProviders); plain chrome, not part of the design. */
export function DataToggle() {
  const queryClient = useQueryClient();
  const [active, setActive] = useState<Dataset>(db.dataset);

  function select(next: Dataset) {
    setActive(next);
    db.reset(next);
    const url = new URL(window.location.href);
    if (next === "demo") url.searchParams.delete("data");
    else url.searchParams.set("data", next);
    url.searchParams.delete("item");
    window.history.replaceState(window.history.state, "", url);
    void queryClient.resetQueries();
  }

  return (
    <div
      role="radiogroup"
      aria-label="Fixture data (dev only)"
      style={{ fontFamily: "system-ui, sans-serif" }}
      className="fixed bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))] left-1/2 z-[60] flex whitespace-nowrap -translate-x-1/2 gap-0.5 rounded-full bg-neutral-200 p-0.5 text-[11px] shadow-sm"
    >
      {DATASETS.map((d) => (
        <button
          key={d}
          type="button"
          role="radio"
          aria-checked={active === d}
          onClick={() => select(d)}
          className={active === d ? "rounded-full bg-white px-2.5 py-1 font-medium text-neutral-900 shadow-sm" : "rounded-full px-2.5 py-1 text-neutral-600"}
        >
          {LABELS[d]}
        </button>
      ))}
    </div>
  );
}
