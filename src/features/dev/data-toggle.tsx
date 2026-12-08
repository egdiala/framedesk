"use client";

import { useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { morph } from "@/lib/motion";
import { db } from "@/mocks/db";
import { type Dataset, DATASETS } from "@/mocks/datasets";
import { COLLAPSE_DELAY_MS, DATASET_LABELS } from "./constants";
import { useAutoCollapse } from "./hooks/use-auto-collapse";

/** Content swaps inside the morphing shell; a touch of blur makes the crossfade read as one shape. */
const swap = {
  initial: { opacity: 0, filter: "blur(2px)" },
  animate: { opacity: 1, filter: "blur(0px)", transition: { duration: 0.15, delay: 0.05 } },
  exit: { opacity: 0, filter: "blur(2px)", transition: { duration: 0.08 } },
};

/**
 * break-ui stress toggle. Dev only (see AppProviders); plain chrome, not part of the design.
 * Rests as a small pill and opens into the dataset switcher on hover, tap or Enter.
 */
export function DataToggle() {
  const queryClient = useQueryClient();
  const [active, setActive] = useState<Dataset>(db.dataset);
  const { expanded, expand, collapse, cancel, scheduleCollapse } = useAutoCollapse(COLLAPSE_DELAY_MS);
  const shell = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);

  // Keyboard open/close swaps the focused element out, so focus follows to its replacement:
  // the selected option on open, the pill on close.
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    shell.current?.querySelector<HTMLElement>(expanded ? "[aria-pressed=true]" : "[data-pill]")?.focus();
  }, [expanded]);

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
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))] z-[45] flex justify-center">
      <motion.div
        ref={shell}
        layout
        transition={morph}
        style={{ borderRadius: 999, fontFamily: "system-ui, sans-serif" }}
        onPointerEnter={(e) => e.pointerType === "mouse" && expand()}
        onPointerLeave={() => {
          // Keyboard users inside the switcher keep it open; the timer starts when they tab out.
          if (!shell.current?.querySelector(":focus-visible")) scheduleCollapse();
        }}
        onFocus={cancel}
        onBlur={(e) => {
          if (!shell.current?.contains(e.relatedTarget)) scheduleCollapse();
        }}
        onKeyDown={(e) => {
          if (e.key !== "Escape" || !expanded) return;
          moveFocus.current = true;
          collapse();
        }}
        className="pointer-events-auto overflow-hidden bg-neutral-200 p-0.5 text-[11px] whitespace-nowrap shadow-sm"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {expanded ? (
            <motion.div key="switcher" layout="position" {...swap}>
              <ToggleGroup
                aria-label="Fixture data (dev only)"
                value={[active]}
                // Single choice: pressing the active item again would empty the group, so ignore that.
                onValueChange={([value]) => {
                  const next = DATASETS.find((d) => d === value);
                  if (next) select(next);
                }}
                spacing={0.5}
                size="sm"
              >
                {DATASETS.map((d) => (
                  <ToggleGroupItem
                    key={d}
                    value={d}
                    className="h-6 rounded-full! px-2.5 text-[11px] text-neutral-600 hover:bg-transparent hover:text-neutral-900 aria-pressed:bg-white aria-pressed:text-neutral-900 aria-pressed:shadow-sm"
                  >
                    {DATASET_LABELS[d]}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </motion.div>
          ) : (
            <motion.button
              key="pill"
              data-pill
              layout="position"
              {...swap}
              type="button"
              aria-label={`Fixture data (dev only): ${DATASET_LABELS[active]}`}
              aria-expanded={false}
              onClick={(e) => {
                // detail is 0 for keyboard-initiated clicks.
                moveFocus.current = e.detail === 0;
                expand();
              }}
              className="block rounded-full px-3 py-1 font-medium tracking-widest text-neutral-600"
            >
              •••
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
