"use client";

import { useReducedMotion } from "motion/react";
import { TextMorph } from "torph/react";

/**
 * Text that changes in place (status, counts, labels). Falls back to plain text under reduced
 * motion. Torph documents no accessibility behaviour, so pass `announce` to mirror the final
 * value into a polite live region.
 */
export function MorphText({
  children,
  className,
  announce = false,
}: {
  children: string;
  className?: string;
  announce?: boolean;
}) {
  const reduced = useReducedMotion();
  return (
    <>
      <span aria-hidden={announce || undefined} className="contents">
        {reduced ? (
          <span className={className}>{children}</span>
        ) : (
          <TextMorph as="span" className={className}>
            {children}
          </TextMorph>
        )}
      </span>
      {announce && (
        <span aria-live="polite" className="sr-only">
          {children}
        </span>
      )}
    </>
  );
}
