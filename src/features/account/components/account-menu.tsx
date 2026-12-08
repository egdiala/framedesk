"use client";

import { ChevronsUpDown, LogOut, Settings, UserRound } from "lucide-react";
import { MorphText } from "@/components/morph-text";
import { Avatar, AvatarBadge, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePermissions } from "@/features/permissions/api/queries";
import { ROLE_LABEL } from "@/features/permissions/lib/can";
import { useWorkspaces } from "@/features/workspaces/api/queries";
import { WorkspaceLogo } from "@/features/workspaces/components/workspace-logo";
import { CURRENT_USER } from "../constants";
import { notInDemo } from "../lib/not-in-demo";
import { OrganizationSubmenu } from "./organization-submenu";

/**
 * The sidebar's account row: who you are, your role in the current organization, and a menu for
 * your profile, switching organizations and signing out. Opens upward from the row.
 */
export function AccountMenu({ workspaceId, onNavigate }: { workspaceId: string; onNavigate?: () => void }) {
  const { data: workspaces } = useWorkspaces();
  const { data: permissions } = usePermissions(workspaceId);
  const current = workspaces?.find((ws) => ws.id === workspaceId);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex w-full items-center gap-2.5 rounded-lg p-2 text-left outline-none transition-[background-color,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-muted/70 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.98] data-popup-open:bg-muted/70">
        <Avatar aria-hidden>
          <AvatarFallback className="bg-foreground text-xs font-semibold text-background">{CURRENT_USER.initials}</AvatarFallback>
          {current && (
            <AvatarBadge className="-right-0.5 -bottom-0.5 size-4 bg-transparent ring-surface">
              <WorkspaceLogo id={current.id} name={current.name} className="size-4 rounded-[5px] text-[9px]" />
            </AvatarBadge>
          )}
        </Avatar>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-medium">{CURRENT_USER.name}</span>
          {/* Fixed line height so the row doesn't grow when the role arrives. */}
          <span className="h-4 truncate text-xs leading-4 text-muted-foreground">
            <span className="sr-only">Your role: </span>
            <MorphText announce>{permissions ? ROLE_LABEL[permissions.role] : ""}</MorphText>
          </span>
        </span>
        <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      </DropdownMenuTrigger>

      <DropdownMenuContent side="top" sideOffset={8} className="min-w-56">
        <DropdownMenuGroup>
          <DropdownMenuItem className="gap-2" onClick={() => notInDemo("Profiles")}>
            <UserRound className="text-muted-foreground" aria-hidden /> My profile
          </DropdownMenuItem>
          <DropdownMenuItem className="gap-2" onClick={() => notInDemo("Settings")}>
            <Settings className="text-muted-foreground" aria-hidden /> Settings
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <OrganizationSubmenu workspaceId={workspaceId} onNavigate={onNavigate} />
        <DropdownMenuSeparator />
        <DropdownMenuItem className="gap-2" onClick={() => notInDemo("Signing out")}>
          <LogOut className="text-muted-foreground" aria-hidden /> Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
