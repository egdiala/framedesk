"use client";

import { Check } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { scenarioHref } from "@/lib/scenario-href";
import { smooth } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useWorkspaces } from "../api/queries";

const INITIAL_TINT: Record<string, string> = {
  ws_harbor: "bg-[oklch(0.42_0.08_240)]",
  ws_kilo: "bg-[oklch(0.45_0.1_30)]",
};

export function WorkspaceSwitcher({
  currentId,
  layoutGroup,
  onNavigate,
}: {
  currentId: string;
  /** Distinct per instance so desktop and mobile indicators don't share a layoutId. */
  layoutGroup: string;
  onNavigate?: () => void;
}) {
  const { data, isPending, isError } = useWorkspaces();
  if (isPending) {
    // Same row height and count as the seeded list, so the Library section doesn't jump down.
    return (
      <ul className="flex flex-col gap-0.5" aria-busy="true" aria-label="Loading workspaces">
        {[0, 1].map((i) => (
          <li key={i} className="flex h-9 items-center gap-2.5 px-2">
            <span className="size-5 rounded-md bg-muted" />
            <span className="h-3 w-24 rounded bg-muted" />
          </li>
        ))}
      </ul>
    );
  }
  if (isError) return <p className="px-2 text-sm text-failed">Couldn&apos;t load workspaces</p>;

  return (
    <ul className="flex flex-col gap-0.5">
      {data.map((ws) => {
        const active = ws.id === currentId;
        return (
          <li key={ws.id} className="relative">
            {active && (
              <motion.span
                layoutId={`${layoutGroup}-ws-active`}
                transition={smooth}
                className="absolute inset-0 rounded-lg bg-background shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04)]"
              />
            )}
            <Link
              href={scenarioHref(`/w/${ws.id}`)}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex h-9 items-center gap-2.5 rounded-lg px-2 text-sm transition-colors",
                active ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span
                aria-hidden
                className={cn("grid size-5 place-items-center rounded-md text-[11px] font-semibold text-white", INITIAL_TINT[ws.id] ?? "bg-foreground")}
              >
                {ws.name.charAt(0)}
              </span>
              <span className="min-w-0 flex-1 truncate" title={ws.name}>{ws.name}</span>
              {active && <Check className="size-3.5" aria-hidden />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
