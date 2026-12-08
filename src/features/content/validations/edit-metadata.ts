import { z } from "zod";
import { DESCRIPTION_MAX, TITLE_MAX } from "../constants/edit-metadata";

/**
 * Validates while typing and normalises on parse: titles are single-line (whitespace collapses,
 * matching the resolver) and descriptions are trimmed.
 */
export const editMetadataSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Give it a title")
    .max(TITLE_MAX, `Keep the title under ${TITLE_MAX} characters`)
    .transform((title) => title.replace(/\s+/g, " ")),
  description: z
    .string()
    .max(DESCRIPTION_MAX, `Keep the description under ${DESCRIPTION_MAX} characters`)
    .transform((description) => description.trim()),
  visibility: z.enum(["PUBLIC", "UNLISTED", "PRIVATE"]),
});

/** What the form holds while editing. */
export type EditMetadataValues = z.input<typeof editMetadataSchema>;
