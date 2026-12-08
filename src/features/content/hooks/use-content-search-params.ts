"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import {
  activeFilterCount,
  type ContentListParams,
  EMPTY_FILTERS,
  FILTER_PARAM,
  type FilterState,
  parseFilters,
  type SortKey,
} from "../lib/filters";

/**
 * URL is the store for view state: search, filters, sort and the open item. A view (or a failure
 * scenario) can be shared and reproduced from a link, and back/forward just works.
 */
export function useContentSearchParams() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const search = searchParams.get("q") ?? "";
  const filterKey = ["type", "status", "visibility", "processing"].map((k) => searchParams.get(k)).join("|");
  // Memoised on the raw strings so the object identity (and the query key) is stable.
  // eslint-disable-next-line react-hooks/exhaustive-deps -- filterKey captures every input of parseFilters
  const filter = useMemo(() => parseFilters(searchParams), [filterKey]);
  const sort: SortKey = searchParams.get("sort") === "title" ? "title" : "updated";
  const item = searchParams.get("item");

  const listParams: ContentListParams = useMemo(() => ({ search, filter }), [search, filter]);

  const update = useCallback(
    (mutate: (p: URLSearchParams) => void) => {
      const next = new URLSearchParams(window.location.search);
      mutate(next);
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router],
  );

  const setParam = (p: URLSearchParams, key: string, value: string | null) =>
    value ? p.set(key, value) : p.delete(key);

  return {
    search,
    filter,
    sort,
    item,
    listParams,
    hasActiveFilters: activeFilterCount(filter) > 0 || search.length > 0,
    setSearch: useCallback((q: string) => update((p) => setParam(p, "q", q.trim() || null)), [update]),
    setFilter: useCallback(
      <K extends keyof FilterState>(key: K, values: FilterState[K]) =>
        update((p) => setParam(p, FILTER_PARAM[key], values.length ? values.join(",") : null)),
      [update],
    ),
    clearFilters: useCallback(
      () =>
        update((p) => {
          p.delete("q");
          for (const key of Object.keys(EMPTY_FILTERS) as (keyof FilterState)[]) p.delete(FILTER_PARAM[key]);
        }),
      [update],
    ),
    setSort: useCallback((s: SortKey) => update((p) => setParam(p, "sort", s === "updated" ? null : s)), [update]),
    openItem: useCallback((id: string | null) => update((p) => setParam(p, "item", id)), [update]),
  };
}
