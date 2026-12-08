import type { ContentFilter } from "@/graphql/generated/graphql";
import type { Content, ContentType, ProcessingStatus, PublicationStatus, Visibility } from "../types";

export const CONTENT_TYPES: readonly ContentType[] = ["VIDEO", "ARTICLE", "PODCAST", "IMAGE"];
export const STATUSES: readonly PublicationStatus[] = ["DRAFT", "PUBLISHED"];
export const VISIBILITIES: readonly Visibility[] = ["PUBLIC", "UNLISTED", "PRIVATE"];
export const PROCESSING: readonly ProcessingStatus[] = ["PROCESSING", "READY", "FAILED"];

export type SortKey = "updated" | "title";
export const SORTS: Record<SortKey, string> = { updated: "Last updated", title: "Title A–Z" };

export type FilterState = {
  types: ContentType[];
  statuses: PublicationStatus[];
  visibilities: Visibility[];
  processing: ProcessingStatus[];
};

/** What the server filters on. Part of the query key, so it must be canonical. */
export type ContentListParams = { search: string; filter: FilterState };

export const EMPTY_FILTERS: FilterState = { types: [], statuses: [], visibilities: [], processing: [] };

function pick<T extends string>(raw: string | null, allowed: readonly T[]): T[] {
  if (!raw) return [];
  const wanted = new Set(raw.split(","));
  // Iterate the allowed list so the order is canonical: same filters → same query key.
  return allowed.filter((v) => wanted.has(v));
}

export function parseFilters(params: URLSearchParams): FilterState {
  return {
    types: pick(params.get("type"), CONTENT_TYPES),
    statuses: pick(params.get("status"), STATUSES),
    visibilities: pick(params.get("visibility"), VISIBILITIES),
    processing: pick(params.get("processing"), PROCESSING),
  };
}

export const FILTER_PARAM: Record<keyof FilterState, string> = {
  types: "type",
  statuses: "status",
  visibilities: "visibility",
  processing: "processing",
};

export function activeFilterCount(f: FilterState) {
  return f.types.length + f.statuses.length + f.visibilities.length + f.processing.length;
}

export function toGraphQLFilter(f: FilterState): ContentFilter | undefined {
  if (activeFilterCount(f) === 0) return undefined;
  const out: ContentFilter = {};
  if (f.types.length) out.types = f.types;
  if (f.statuses.length) out.statuses = f.statuses;
  if (f.visibilities.length) out.visibilities = f.visibilities;
  if (f.processing.length) out.processing = f.processing;
  return out;
}

/** Sorting is presentation only: done on the client, never part of the query key. */
export function sortContent(items: readonly Content[], sort: SortKey): Content[] {
  const copy = [...items];
  if (sort === "title") return copy.sort((a, b) => a.title.localeCompare(b.title));
  return copy.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

/** Mirrors the server's filter, used to decide whether an edited item still belongs in a cached list. */
export function matchesParams(item: Content, { search, filter }: ContentListParams): boolean {
  const q = search.trim().toLowerCase();
  if (q && !`${item.title} ${item.description ?? ""}`.toLowerCase().includes(q)) return false;
  if (filter.types.length && !filter.types.includes(item.type)) return false;
  if (filter.statuses.length && !filter.statuses.includes(item.publicationStatus)) return false;
  if (filter.visibilities.length && !filter.visibilities.includes(item.visibility)) return false;
  if (filter.processing.length && !filter.processing.includes(item.processingStatus)) return false;
  return true;
}
