"use client";

import { CircleAlert, Inbox, SearchX, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

function StateFrame({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
      <div className="mb-4 grid size-10 place-items-center rounded-xl bg-muted text-muted-foreground">{icon}</div>
      <p className="text-sm font-medium">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-pretty text-muted-foreground">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function EmptyState({ filtered, onClear }: { filtered: boolean; onClear: () => void }) {
  return filtered ? (
    <StateFrame
      icon={<SearchX className="size-5" aria-hidden />}
      title="No content matches"
      body="Try a different search, or clear the filters to see everything in this workspace."
      action={
        <Button variant="outline" className="rounded-full px-4" onClick={onClear}>
          Clear filters
        </Button>
      }
    />
  ) : (
    <StateFrame
      icon={<Inbox className="size-5" aria-hidden />}
      title="No content yet"
      body="Content added to this workspace will appear here."
    />
  );
}

export function ErrorState({ message, onRetry, retrying }: { message: string; onRetry: () => void; retrying: boolean }) {
  return (
    <div role="alert">
      <StateFrame
        icon={<CircleAlert className="size-5" aria-hidden />}
        title="Couldn't load content"
        body={message}
        action={
          <Button variant="outline" className="rounded-full px-4" onClick={onRetry} disabled={retrying}>
            {retrying ? "Retrying…" : "Try again"}
          </Button>
        }
      />
    </div>
  );
}

export function PartialDataBanner({ count }: { count: number }) {
  return (
    <div
      role="status"
      className="mb-3 flex items-start gap-2.5 rounded-xl bg-processing-soft px-3.5 py-2.5 text-sm text-processing"
    >
      <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
      <p>
        <span className="font-medium">Some details couldn&apos;t be loaded.</span>{" "}
        {count === 1 ? "One field is" : `${count} fields are`} shown as a placeholder. Everything else is up to date.
      </p>
    </div>
  );
}
