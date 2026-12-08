"use client";

import { useForm } from "@tanstack/react-form";
import { useRef } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { describeError, isForbidden } from "@/graphql/errors";
import { cn } from "@/lib/utils";
import { useUpdateMetadata } from "../api/mutations";
import { VISIBILITIES } from "../lib/filters";
import type { Content, Visibility } from "../types";
import { VISIBILITY_META } from "./labels";

const schema = z.object({
  title: z.string().trim().min(1, "Give it a title").max(120, "Keep the title under 120 characters"),
  description: z.string().max(500, "Keep the description under 500 characters"),
  visibility: z.enum(["PUBLIC", "UNLISTED", "PRIVATE"]),
});

type Values = z.input<typeof schema>;

function errorText(errors: readonly unknown[]): string | undefined {
  const first = errors[0];
  if (!first) return undefined;
  if (typeof first === "string") return first;
  if (typeof first === "object" && "message" in first && typeof first.message === "string") return first.message;
  return undefined;
}

const inputClass =
  "w-full rounded-xl border bg-background px-3 py-2 text-base outline-none transition-colors focus-visible:border-foreground/40 aria-invalid:border-failed md:text-sm";

export function EditMetadataForm({
  item,
  canEdit,
  workspaceName,
  onDone,
}: {
  item: Content;
  canEdit: boolean;
  workspaceName: string;
  onDone: () => void;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const mutation = useUpdateMetadata(item.workspaceId, item.id);

  const form = useForm({
    defaultValues: {
      title: item.title,
      description: item.description ?? "",
      visibility: item.visibility,
    } satisfies Values as Values,
    validators: { onChange: schema, onSubmit: schema },
    onSubmit: async ({ value }) => {
      try {
        await mutation.mutateAsync({ title: value.title.replace(/\s+/g, " ").trim(), description: value.description.trim(), visibility: value.visibility });
        toast.success("Changes saved");
        onDone();
      } catch {
        // The error is shown inline by the form; values are kept so nothing typed is lost.
      }
    },
    onSubmitInvalid: () => {
      formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
    },
  });

  const formError = mutation.error
    ? isForbidden(mutation.error)
      ? `Your role in ${workspaceName} no longer allows editing. Your changes weren't saved.`
      : describeError(mutation.error)
    : !canEdit
      ? `Your role in ${workspaceName} no longer allows editing.`
      : null;

  return (
    <form
      ref={formRef}
      noValidate
      aria-label="Edit details"
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.Field name="title">
        {(field) => {
          const error = field.state.meta.isTouched ? errorText(field.state.meta.errors) : undefined;
          return (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="edit-title" className="text-xs font-medium text-muted-foreground">
                Title
              </label>
              <input
                id="edit-title"
                autoFocus
                className={inputClass}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                aria-invalid={!!error}
                aria-describedby={error ? "edit-title-error" : undefined}
                maxLength={140}
              />
              {/* Always present so an error doesn't push the fields below it down. */}
              <p id="edit-title-error" className="min-h-4 text-xs leading-4 text-failed">
                {error}
              </p>
            </div>
          );
        }}
      </form.Field>

      <form.Field name="description">
        {(field) => {
          const error = errorText(field.state.meta.errors);
          const length = field.state.value.length;
          return (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between">
                <label htmlFor="edit-description" className="text-xs font-medium text-muted-foreground">
                  Description
                </label>
                <span className={cn("tabular text-xs", length > 500 ? "text-failed" : "text-muted-foreground")} aria-live="polite">
                  {length}/500
                </span>
              </div>
              <textarea
                id="edit-description"
                rows={4}
                className={cn(inputClass, "resize-none")}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                aria-invalid={!!error}
                aria-describedby={error ? "edit-description-error" : undefined}
              />
              {/* Always present so an error doesn't push the fields below it down. */}
              <p id="edit-description-error" className="min-h-4 text-xs leading-4 text-failed">
                {error}
              </p>
            </div>
          );
        }}
      </form.Field>

      <form.Field name="visibility">
        {(field) => (
          <fieldset className="flex flex-col gap-1.5">
            <legend className="mb-1.5 text-xs font-medium text-muted-foreground">Visibility</legend>
            <div className="grid grid-cols-3 gap-2">
              {VISIBILITIES.map((v: Visibility) => {
                const { label, Icon, hint } = VISIBILITY_META[v];
                const checked = field.state.value === v;
                return (
                  <label
                    key={v}
                    className={cn(
                      "flex cursor-pointer flex-col gap-1 rounded-xl border p-2.5 text-sm transition-colors has-focus-visible:outline-2 has-focus-visible:outline-ring",
                      checked ? "border-foreground bg-foreground/[0.03]" : "hover:bg-muted/60",
                    )}
                  >
                    <input
                      type="radio"
                      name="visibility"
                      value={v}
                      checked={checked}
                      onChange={() => field.handleChange(v)}
                      className="sr-only"
                    />
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Icon className="size-3.5" aria-hidden /> {label}
                    </span>
                    <span className="text-xs text-muted-foreground">{hint}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}
      </form.Field>

      {formError && (
        <p role="alert" className="rounded-xl bg-failed-soft px-3 py-2.5 text-sm text-failed">
          {formError}
        </p>
      )}

      <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting, s.isDefaultValue] as const}>
        {([canSubmit, isSubmitting, pristine]) => (
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" className="h-9 rounded-full px-4" onClick={onDone} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" className="h-9 rounded-full px-4" disabled={!canSubmit || isSubmitting || pristine || !canEdit}>
              {isSubmitting ? "Saving…" : "Save changes"}
            </Button>
          </div>
        )}
      </form.Subscribe>
    </form>
  );
}
