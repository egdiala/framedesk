"use client";

import { ShieldCheck } from "lucide-react";
import { MorphText } from "@/components/morph-text";
import { ROLE_LABEL } from "../lib/can";
import { usePermissions } from "../api/queries";

export function RoleBadge({ workspaceId }: { workspaceId: string }) {
  const { data } = usePermissions(workspaceId);
  return (
    <span className="inline-flex h-6 items-center gap-1 rounded-full bg-muted px-2 text-xs font-medium text-foreground">
      <ShieldCheck className="size-3.5 text-muted-foreground" aria-hidden />
      <span className="sr-only">Your role: </span>
      <span className="grid">
        {Object.values(ROLE_LABEL).map((l) => (
          <span key={l} aria-hidden className="invisible col-start-1 row-start-1">{l}</span>
        ))}
        <span className="col-start-1 row-start-1">
          <MorphText announce>{data ? ROLE_LABEL[data.role] : ""}</MorphText>
        </span>
      </span>
    </span>
  );
}
