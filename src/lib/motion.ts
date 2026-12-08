import type { Transition } from "motion/react";

/** Presses, chips, badges. */
export const snappy: Transition = { type: "spring", visualDuration: 0.2, bounce: 0.1 };
/** Sheets, trays, layout changes. */
export const smooth: Transition = { type: "spring", visualDuration: 0.35, bounce: 0.15 };

/** Above this many rows, list enter/exit animation is skipped: it costs more than it tells. */
export const ANIMATE_LIST_MAX = 40;
