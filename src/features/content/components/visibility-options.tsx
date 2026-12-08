"use client";

import { Field, FieldContent, FieldDescription, FieldLabel, FieldLegend, FieldSet, FieldTitle } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { VISIBILITIES } from "../lib/filters";
import type { Visibility } from "../types";
import { VISIBILITY_META } from "./labels";

/** Visibility as three choice cards: icon, label and what it means, one selectable at a time. */
export function VisibilityOptions({ value, onChange }: { value: Visibility; onChange: (value: Visibility) => void }) {
  return (
    <FieldSet className="gap-1.5">
      <FieldLegend variant="label" className="text-xs text-muted-foreground">
        Visibility
      </FieldLegend>
      <RadioGroup
        value={value}
        onValueChange={(next) => {
          const visibility = VISIBILITIES.find((v) => v === next);
          if (visibility) onChange(visibility);
        }}
        className="grid-cols-3"
      >
        {VISIBILITIES.map((v) => {
          const { label, Icon, hint } = VISIBILITY_META[v];
          return (
            <FieldLabel key={v} htmlFor={`visibility-${v}`} className="rounded-xl">
              <Field orientation="horizontal" className="gap-2">
                <FieldContent>
                  <FieldTitle className="gap-1.5">
                    <Icon className="size-3.5" aria-hidden /> {label}
                  </FieldTitle>
                  <FieldDescription className="text-xs">{hint}</FieldDescription>
                </FieldContent>
                <RadioGroupItem value={v} id={`visibility-${v}`} />
              </Field>
            </FieldLabel>
          );
        })}
      </RadioGroup>
    </FieldSet>
  );
}
