"use client";

import { AnimatePresence, motion } from "motion/react";
import { ANIMATE_LIST_MAX } from "@/lib/motion";
import { formatRelative } from "@/lib/format";
import type { Content } from "../types";
import type { OpenItem } from "./content-table";
import { TYPE_META } from "./labels";
import { ProcessingIndicator } from "./processing-indicator";
import { StatusBadge } from "./status-badge";
import { Thumbnail } from "./thumbnail";

/** Below 768px the table becomes cards: same data, one tap target per item. */
export function ContentCardList({ items, onOpen }: { items: Content[]; onOpen: OpenItem }) {
  const animate = items.length <= ANIMATE_LIST_MAX;
  return (
    <ul className="flex flex-col gap-2" aria-label="Content in this workspace">
      <AnimatePresence initial={false}>
        {items.map((item) => {
          const { label, Icon } = TYPE_META[item.type];
          return (
            <motion.li
              key={item.id}
              initial={animate ? { opacity: 0 } : false}
              animate={{ opacity: 1 }}
              exit={animate ? { opacity: 0 } : undefined}
              transition={{ duration: 0.15 }}
            >
              <button
                type="button"
                data-row-id={item.id}
                onClick={(e) => onOpen(item.id, e.currentTarget)}
                className="flex w-full items-center gap-3 rounded-2xl border bg-background p-3 text-left transition-colors active:bg-muted/60"
              >
                <Thumbnail item={item} className="size-14" />
                <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <span dir="auto" title={item.title} className="truncate text-sm font-medium">{item.title}</span>
                  <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
                    <StatusBadge status={item.publicationStatus} />
                    <span className="inline-flex items-center gap-1">
                      <Icon className="size-3.5" aria-hidden /> {label}
                    </span>
                    {item.processingStatus !== "READY" && <ProcessingIndicator item={item} />}
                    <span className="tabular">{formatRelative(item.updatedAt)}</span>
                  </span>
                </span>
              </button>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );
}
