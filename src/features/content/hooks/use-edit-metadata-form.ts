"use client";

import { useForm } from "@tanstack/react-form";
import { useRef } from "react";
import { toast } from "sonner";
import { describeError, isForbidden } from "@/graphql/errors";
import { useUpdateMetadata } from "../api/mutations";
import type { Content } from "../types";
import { type EditMetadataValues, editMetadataSchema } from "../validations/edit-metadata";

/**
 * Form state, submission and the form-level error for editing an item's metadata.
 * On failure the values are kept, so nothing typed is lost, and the error shows inline.
 */
export function useEditMetadataForm({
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

  const defaultValues: EditMetadataValues = {
    title: item.title,
    description: item.description ?? "",
    visibility: item.visibility,
  };

  const form = useForm({
    defaultValues,
    validators: { onChange: editMetadataSchema, onSubmit: editMetadataSchema },
    onSubmit: async ({ value }) => {
      try {
        await mutation.mutateAsync(editMetadataSchema.parse(value));
        toast.success("Changes saved");
        onDone();
      } catch {
        // Shown inline through `formError`.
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

  return { form, formRef, formError };
}
