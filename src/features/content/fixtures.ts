import type { Content } from "./types";

/** Skullet measures these to draw a first-load skeleton the same shape as the real rows. */
const sample = (i: number): Content => ({
  id: `sample_${i}`,
  workspaceId: "sample",
  title: ["Port expansion vote delayed again", "Morning briefing", "Behind the scenes: the set"][i % 3] ?? "Title",
  description: null,
  thumbnailUrl: "data:image/gif;base64,R0lGODlhAQABAAAAACw=",
  type: "ARTICLE",
  publicationStatus: i % 2 ? "DRAFT" : "PUBLISHED",
  visibility: "PUBLIC",
  processingStatus: "READY",
  processingProgress: null,
  updatedAt: "2026-12-01T00:00:00.000Z",
});

export const SAMPLE_ITEMS: Content[] = Array.from({ length: 12 }, (_, i) => sample(i));
export const SAMPLE_ITEM: Content = { ...sample(0), description: "A short description of this piece of content." };
