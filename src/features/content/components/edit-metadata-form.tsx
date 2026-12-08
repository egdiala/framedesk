"use client";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { firstErrorMessage } from "@/lib/form-errors";
import { cn } from "@/lib/utils";
import { DESCRIPTION_MAX, TITLE_INPUT_MAX } from "../constants/edit-metadata";
import { useEditMetadataForm } from "../hooks/use-edit-metadata-form";
import type { Content } from "../types";
import { FieldMessage } from "./field-message";
import { VisibilityOptions } from "./visibility-options";

export function EditMetadataForm(props: {
  item: Content;
  canEdit: boolean;
  workspaceName: string;
  onDone: () => void;
}) {
  const { form, formRef, formError } = useEditMetadataForm(props);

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
          const error = field.state.meta.isTouched ? firstErrorMessage(field.state.meta.errors) : undefined;
          return (
            <Field data-invalid={!!error} className="gap-1.5">
              <FieldLabel htmlFor="edit-title" className="text-xs text-muted-foreground">
                Title
              </FieldLabel>
              <Input
                id="edit-title"
                autoFocus
                className="h-9"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                aria-invalid={!!error}
                aria-describedby={error ? "edit-title-error" : undefined}
                maxLength={TITLE_INPUT_MAX}
              />
              <FieldMessage id="edit-title-error" error={error} />
            </Field>
          );
        }}
      </form.Field>

      <form.Field name="description">
        {(field) => {
          const error = firstErrorMessage(field.state.meta.errors);
          const length = field.state.value.length;
          return (
            <Field data-invalid={!!error} className="gap-1.5">
              <div className="flex items-baseline justify-between">
                <FieldLabel htmlFor="edit-description" className="text-xs text-muted-foreground">
                  Description
                </FieldLabel>
                <span
                  className={cn("tabular text-xs", length > DESCRIPTION_MAX ? "text-destructive" : "text-muted-foreground")}
                  aria-live="polite"
                >
                  {length}/{DESCRIPTION_MAX}
                </span>
              </div>
              <Textarea
                id="edit-description"
                rows={4}
                className="field-sizing-fixed resize-none"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                aria-invalid={!!error}
                aria-describedby={error ? "edit-description-error" : undefined}
              />
              <FieldMessage id="edit-description-error" error={error} />
            </Field>
          );
        }}
      </form.Field>

      <form.Field name="visibility">
        {(field) => <VisibilityOptions value={field.state.value} onChange={field.handleChange} />}
      </form.Field>

      {formError && (
        <p role="alert" className="rounded-xl bg-failed-soft px-3 py-2.5 text-sm text-failed">
          {formError}
        </p>
      )}

      <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting, s.isDefaultValue] as const}>
        {([canSubmit, isSubmitting, pristine]) => (
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" className="h-9 rounded-full px-4" onClick={props.onDone} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button
              type="submit"
              className="h-9 rounded-full px-4"
              disabled={!canSubmit || isSubmitting || pristine || !props.canEdit}
            >
              {isSubmitting ? "Saving…" : "Save changes"}
            </Button>
          </div>
        )}
      </form.Subscribe>
    </form>
  );
}
