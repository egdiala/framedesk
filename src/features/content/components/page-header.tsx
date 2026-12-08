"use client";

import { MorphText } from "@/components/morph-text";
import type { Content } from "../types";

function Stat({ label, value, tone }: { label: string; value: number | null; tone: string }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span aria-hidden className={`size-1.5 rounded-full ${tone}`} />
        {label}
      </dt>
      <dd className="tabular text-2xl font-semibold tracking-tight">
        <MorphText>{value === null ? "–" : String(value)}</MorphText>
      </dd>
    </div>
  );
}

export function PageHeader({ workspaceName, items }: { workspaceName: string | undefined; items: Content[] | undefined }) {
  const count = (predicate: (c: Content) => boolean) => (items ? items.filter(predicate).length : null);
  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="flex min-w-0 flex-col gap-1.5">
        <p className="h-4 truncate text-xs leading-4 font-medium tracking-wider text-muted-foreground uppercase" title={workspaceName}>
          <MorphText>{workspaceName ?? " "}</MorphText>
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">Content</h1>
        <p className="text-sm text-muted-foreground">Review, edit and publish everything in this workspace.</p>
      </div>
      <dl className="flex gap-8" aria-label="Summary">
        <Stat label="Published" value={count((c) => c.publicationStatus === "PUBLISHED")} tone="bg-published" />
        <Stat label="Drafts" value={count((c) => c.publicationStatus === "DRAFT")} tone="bg-draft" />
        <Stat label="Processing" value={count((c) => c.processingStatus === "PROCESSING")} tone="bg-processing" />
      </dl>
    </div>
  );
}
