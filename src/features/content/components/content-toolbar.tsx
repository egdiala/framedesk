"use client";

import { ArrowDownUp, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { titleCase } from "@/lib/format";
import { snappy } from "@/lib/motion";
import type { useContentSearchParams } from "../hooks/use-content-search-params";
import { CONTENT_TYPES, PROCESSING, type SortKey, SORTS, STATUSES, VISIBILITIES } from "../lib/filters";
import { FilterPopover } from "./filter-popover";
import { TYPE_META, VISIBILITY_META } from "./labels";

const SEARCH_DEBOUNCE_MS = 250;

type Props = { params: ReturnType<typeof useContentSearchParams>; updating: boolean };

export function ContentToolbar({ params, updating }: Props) {
  const { search, setSearch, filter, setFilter, sort, setSort, hasActiveFilters, clearFilters } = params;
  const [draft, setDraft] = useState(search);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep the input in step when the URL changes from elsewhere (clear filters, back button).
  const [lastSearch, setLastSearch] = useState(search);
  if (search !== lastSearch) {
    setLastSearch(search);
    setDraft(search);
  }

  // Debounced: each term gets its own cache entry, so a slow older response can never overwrite a newer one.
  useEffect(() => {
    if (draft.trim() === search) return;
    const t = setTimeout(() => setSearch(draft), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [draft, search, setSearch]);

  // "/" focuses search, unless the user is already typing somewhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (e.key !== "/" || e.metaKey || e.ctrlKey) return;
      if (target?.closest("input, textarea, [contenteditable=true], [role=dialog]")) return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
      <div className="relative lg:w-64 lg:shrink-0">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <input
          ref={inputRef}
          type="search"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape" && draft) {
              e.preventDefault();
              setDraft("");
            }
          }}
          placeholder="Search content"
          aria-label="Search content"
          className="h-9 w-full rounded-full border bg-background pr-9 pl-9 text-base outline-none placeholder:text-muted-foreground focus-visible:border-foreground/40 md:text-sm [&::-webkit-search-cancel-button]:hidden"
        />
        <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded border bg-muted px-1.5 font-mono text-[11px] text-muted-foreground lg:block">
          /
        </kbd>
      </div>

      <div className="flex flex-wrap items-center gap-2 lg:min-w-0 lg:flex-1">
        <FilterPopover label="Type" options={CONTENT_TYPES} selected={filter.types} onChange={(v) => setFilter("types", v)} optionLabel={(t) => TYPE_META[t].label} />
        <FilterPopover label="Status" options={STATUSES} selected={filter.statuses} onChange={(v) => setFilter("statuses", v)} optionLabel={titleCase} />
        <FilterPopover label="Visibility" options={VISIBILITIES} selected={filter.visibilities} onChange={(v) => setFilter("visibilities", v)} optionLabel={(v) => VISIBILITY_META[v].label} />
        <FilterPopover label="Processing" options={PROCESSING} selected={filter.processing} onChange={(v) => setFilter("processing", v)} optionLabel={titleCase} />
        <AnimatePresence initial={false}>
          {hasActiveFilters && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={snappy}>
              <Button variant="ghost" size="sm" className="h-8 rounded-full px-3 text-[13px]" onClick={clearFilters}>
                <X aria-hidden /> Clear filters
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-3 lg:ml-auto lg:min-h-9 lg:shrink-0 lg:flex-row-reverse">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="ghost" size="sm" className="h-8 rounded-full px-3 text-[13px] text-muted-foreground" />}
          >
            <ArrowDownUp aria-hidden /> Sort: <span className="text-foreground">{SORTS[sort]}</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuRadioGroup value={sort} onValueChange={(v) => setSort(v as SortKey)}>
              {(Object.keys(SORTS) as SortKey[]).map((key) => (
                <DropdownMenuRadioItem key={key} value={key}>
                  {SORTS[key]}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <span aria-live="polite" className="min-w-16 text-xs text-muted-foreground lg:text-right">
          {updating ? "Updating…" : ""}
        </span>
      </div>
    </div>
  );
}
