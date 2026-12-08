"use client";

import { Check, Plus } from "lucide-react";
import Link from "next/link";
import {
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuLinkItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu";
import { useWorkspaces } from "@/features/workspaces/api/queries";
import { WorkspaceLogo } from "@/features/workspaces/components/workspace-logo";
import { scenarioHref } from "@/lib/scenario-href";
import { notInDemo } from "../lib/not-in-demo";

/** The active organization; hovering its row opens every organization to switch to. */
export function OrganizationSubmenu({ workspaceId, onNavigate }: { workspaceId: string; onNavigate?: () => void }) {
  const { data: workspaces } = useWorkspaces();
  const current = workspaces?.find((ws) => ws.id === workspaceId);

  return (
    <DropdownMenuGroup>
      <DropdownMenuLabel>Workspace</DropdownMenuLabel>
      <DropdownMenuSub>
        <DropdownMenuSubTrigger openOnHover className="gap-2">
          {current ? (
            <>
              <WorkspaceLogo id={current.id} name={current.name} />
              <span className="min-w-0 flex-1 truncate">{current.name}</span>
            </>
          ) : (
            <span className="h-5 flex-1" aria-label="Loading organization" />
          )}
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent sideOffset={6} className="max-w-64 min-w-52">
          <DropdownMenuGroup>
            {workspaces?.map((ws) => {
              const active = ws.id === workspaceId;
              return (
                <DropdownMenuLinkItem
                  key={ws.id}
                  closeOnClick
                  className="gap-2"
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  render={<Link href={scenarioHref(`/w/${ws.id}`)} />}
                >
                  <WorkspaceLogo id={ws.id} name={ws.name} />
                  <span className="min-w-0 flex-1 truncate" title={ws.name}>
                    {ws.name}
                  </span>
                  {active && <Check className="text-muted-foreground" aria-hidden />}
                </DropdownMenuLinkItem>
              );
            })}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="gap-2" onClick={() => notInDemo("Creating workspaces")}>
            <span className="grid size-5 place-items-center rounded-md border border-dashed text-muted-foreground">
              <Plus className="size-3" aria-hidden />
            </span>
            New Workspace
          </DropdownMenuItem>
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    </DropdownMenuGroup>
  );
}
