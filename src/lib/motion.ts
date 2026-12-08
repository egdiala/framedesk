import type { Transition } from "motion/react";

/** Presses, chips, badges. */
export const snappy: Transition = { type: "spring", visualDuration: 0.2, bounce: 0.1 };
/** Sheets, trays, layout changes. */
export const smooth: Transition = { type: "spring", visualDuration: 0.35, bounce: 0.15 };
/** Shared-layout morphs (pill -> panel). No bounce: overshoot stretches the text inside. */
export const morph: Transition = { type: "spring", visualDuration: 0.3, bounce: 0 };
/** Anything that must not overshoot: measured heights, progress. Strong ease-out. */
export const settle: Transition = { type: "tween", duration: 0.25, ease: [0.23, 1, 0.32, 1] };
