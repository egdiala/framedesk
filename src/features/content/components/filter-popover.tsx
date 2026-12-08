"use client";

import { ChevronDown } from "lucide-react";
import { motion } from "motion/react";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { snappy } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** A multi-select filter shown as a pill. The pill names the active value, so state is visible without opening it. */
export function FilterPopover<T extends string>({
  label,
  options,
  selected,
  onChange,
  optionLabel,
}: {
  label: string;
  options: readonly T[];
  selected: readonly T[];
  onChange: (next: T[]) => void;
  optionLabel: (value: T) => string;
}) {
  const active = selected.length > 0;
  const first = selected[0];
  const summary = selected.length === 1 && first ? optionLabel(first) : `${selected.length}`;

  return (
    <Popover>
      <PopoverTrigger
        render={
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            transition={snappy}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-colors aria-expanded:bg-muted",
              active ? "border-foreground/80 bg-foreground/[0.03] text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          />
        }
        aria-label={active ? `${label}: ${selected.map(optionLabel).join(", ")}` : `Filter by ${label.toLowerCase()}`}
      >
        {label}
        {active && (
          <>
            <span aria-hidden className="h-3.5 w-px bg-border" />
            <span className="tabular text-foreground">{summary}</span>
          </>
        )}
        <ChevronDown className="size-3.5 opacity-60" aria-hidden />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-52 gap-0 rounded-xl p-1.5">
        <fieldset>
          <legend className="px-2 pt-1 pb-1.5 text-xs font-medium text-muted-foreground">{label}</legend>
          {options.map((option) => {
            const checked = selected.includes(option);
            return (
              <label
                key={option}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-muted"
              >
                <Checkbox
                  checked={checked}
                  onCheckedChange={(next) =>
                    onChange(next ? options.filter((o) => o === option || selected.includes(o)) : selected.filter((o) => o !== option))
                  }
                />
                {optionLabel(option)}
              </label>
            );
          })}
        </fieldset>
      </PopoverContent>
    </Popover>
  );
}
