"use client";

import { CircleDashed } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { MorphText } from "@/components/morph-text";
import { cn } from "@/lib/utils";
import type { PublicationStatus } from "../types";

const STYLE: Record<PublicationStatus, string> = {
  PUBLISHED: "bg-published-soft text-published",
  DRAFT: "bg-draft-soft text-draft",
};
const LABEL: Record<PublicationStatus, string> = { PUBLISHED: "Published", DRAFT: "Draft" };

/** Colour is never the only signal: every status has an icon and a label. */
export function StatusBadge({
  status,
  celebrate = false,
  morph = false,
}: {
  status: PublicationStatus;
  /** The one rare delight moment: a check draws itself after a confirmed publish. */
  celebrate?: boolean;
  morph?: boolean;
}) {
  const reduced = useReducedMotion();
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full pr-2.5 pl-2 text-xs font-medium transition-colors duration-200",
        STYLE[status],
      )}
    >
      {status === "PUBLISHED" ? (
        <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
          <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <motion.path
            d="M5.25 8.25 7.1 10l3.65-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={celebrate && !reduced ? { pathLength: 0 } : false}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.45, ease: [0.65, 0, 0.35, 1], delay: 0.1 }}
          />
        </svg>
      ) : (
        <CircleDashed className="size-3.5" aria-hidden />
      )}
      {morph ? <MorphText>{LABEL[status]}</MorphText> : LABEL[status]}
    </span>
  );
}
