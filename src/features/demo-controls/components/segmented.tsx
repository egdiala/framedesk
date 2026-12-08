"use client";

import { motion } from "motion/react";
import { useId } from "react";
import { snappy } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** A compact radiogroup with a sliding indicator. */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
  optionLabel,
}: {
  value: T;
  options: readonly T[];
  onChange: (v: T) => void;
  label: string;
  optionLabel: (v: T) => string;
}) {
  const id = useId();
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-flow-col gap-0.5 rounded-full bg-muted p-0.5">
      {options.map((option) => {
        const checked = option === value;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={checked}
            onClick={() => onChange(option)}
            className={cn(
              "relative h-7 rounded-full px-2.5 text-xs font-medium transition-colors",
              checked ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {checked && (
              <motion.span
                layoutId={`${id}-indicator`}
                transition={snappy}
                className="absolute inset-0 rounded-full bg-background shadow-sm"
              />
            )}
            <span className="relative">{optionLabel(option)}</span>
          </button>
        );
      })}
    </div>
  );
}
