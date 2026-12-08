import type { Dataset } from "@/mocks/datasets";

export const DATASET_LABELS: Record<Dataset, string> = {
  demo: "Demo data",
  worst: "Worst case",
  empty: "Empty",
  one: "One",
  huge: "1,200 rows",
};

/** How long the switcher stays open after the pointer leaves it. */
export const COLLAPSE_DELAY_MS = 3000;
