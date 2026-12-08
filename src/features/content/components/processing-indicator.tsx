"use client";

import { CircleAlert, CircleCheck } from "lucide-react";
import { motion } from "motion/react";
import { smooth } from "@/lib/motion";
import type { Content } from "../types";

export function ProcessingIndicator({
  item,
}: {
  item: Pick<Content, "processingStatus" | "processingProgress">;
}) {
  if (item.processingStatus === "READY") {
    return (
      <span className="inline-flex h-5 items-center gap-1.5 text-muted-foreground">
        <CircleCheck className="size-3.5" aria-hidden />
        Ready
      </span>
    );
  }
  if (item.processingStatus === "FAILED") {
    return (
      <span className="inline-flex h-5 items-center gap-1.5 font-medium text-failed">
        <CircleAlert className="size-3.5" aria-hidden />
        Failed
      </span>
    );
  }
  const progress = Math.min(100, Math.max(0, Math.round(item.processingProgress ?? 0)));
  return (
    <span className="inline-flex h-5 items-center gap-2 text-processing">
      <span
        role="progressbar"
        aria-label="Processing"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
        className="relative h-1.5 w-16 overflow-hidden rounded-full bg-processing-soft"
      >
        <motion.span
          className="absolute inset-y-0 left-0 w-full origin-left rounded-full bg-processing"
          initial={false}
          animate={{ scaleX: progress / 100 }}
          transition={smooth}
        />
      </span>
      <span className="tabular text-xs font-medium">{progress}%</span>
    </span>
  );
}
