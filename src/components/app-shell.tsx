"use client";

import { useQueryClient } from "@tanstack/react-query";
import { FlaskConical, LayoutGrid, Menu } from "lucide-react";
import { useParams } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { DemoControlsTray } from "@/features/demo-controls/demo-controls-tray";
import { RoleBadge } from "@/features/permissions/components/role-badge";
import { workspaceKeys } from "@/features/workspaces/api/keys";
import { WorkspaceSwitcher } from "@/features/workspaces/components/workspace-switcher";
import { Wordmark } from "./wordmark";

function SidebarSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-1.5">
      <h2 className="px-2 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">{title}</h2>
      {children}
    </section>
  );
}

function SidebarBody({ workspaceId, layoutGroup, onNavigate, onOpenDemo }: {
  workspaceId: string;
  layoutGroup: string;
  onNavigate?: () => void;
  onOpenDemo: () => void;
}) {
  return (
    <div className="flex h-full flex-col gap-7 p-3 pt-5">
      <div className="px-2"><Wordmark /></div>
      <SidebarSection title="Workspaces">
        <WorkspaceSwitcher currentId={workspaceId} layoutGroup={layoutGroup} onNavigate={onNavigate} />
      </SidebarSection>
      <SidebarSection title="Library">
        <span aria-current="page" className="flex h-9 items-center gap-2.5 rounded-lg px-2 text-sm font-medium">
          <LayoutGrid className="size-4 text-muted-foreground" aria-hidden /> Content
        </span>
      </SidebarSection>
      <div className="mt-auto flex flex-col gap-3 border-t pt-4">
        <div className="flex items-center gap-2.5 px-2">
          <span aria-hidden className="grid size-8 place-items-center rounded-full bg-muted text-xs font-semibold">DU</span>
          <span className="min-w-0 flex-1 truncate text-sm font-medium">Demo user</span>
          <RoleBadge workspaceId={workspaceId} />
        </div>
        <Button variant="ghost" className="h-9 justify-start rounded-lg px-2 text-muted-foreground" onClick={onOpenDemo}>
          <FlaskConical aria-hidden /> Demo controls
        </Button>
      </div>
    </div>
  );
}

/** Persists across workspace switches (it lives above the [workspaceId] segment). */
export function AppShell({ children }: { children: ReactNode }) {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const queryClient = useQueryClient();
  const [demoOpen, setDemoOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);

  // Leaving a workspace cancels everything still in flight for it. Its late responses can't
  // reach the new view anyway (different keys), but there is no reason to keep waiting for them.
  const previous = useRef(workspaceId);
  useEffect(() => {
    if (previous.current !== workspaceId) {
      void queryClient.cancelQueries({ queryKey: workspaceKeys.scope(previous.current) });
      previous.current = workspaceId;
    }
  }, [queryClient, workspaceId]);

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[240px_1fr]">
      <aside className="sticky top-0 hidden h-dvh border-r bg-surface md:block">
        <SidebarBody workspaceId={workspaceId} layoutGroup="desktop" onOpenDemo={() => setDemoOpen(true)} />
      </aside>

      <header className="sticky top-0 z-30 flex h-[calc(3.5rem+env(safe-area-inset-top,0px))] items-center justify-between border-b bg-background/90 pt-[env(safe-area-inset-top,0px)] pr-[max(1rem,env(safe-area-inset-right,0px))] pl-[max(1rem,env(safe-area-inset-left,0px))] backdrop-blur md:hidden">
        <Wordmark />
        <div className="flex items-center gap-2">
          <RoleBadge workspaceId={workspaceId} />
          <Button variant="ghost" size="icon" aria-label="Open navigation" onClick={() => setNavOpen(true)}>
            <Menu />
          </Button>
        </div>
      </header>
      <Sheet open={navOpen} onOpenChange={setNavOpen}>
        <SheetContent side="left" className="w-72 overscroll-contain bg-surface p-0 pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)]">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SidebarBody
            workspaceId={workspaceId}
            layoutGroup="mobile"
            onNavigate={() => setNavOpen(false)}
            onOpenDemo={() => {
              setNavOpen(false);
              setDemoOpen(true);
            }}
          />
        </SheetContent>
      </Sheet>

      <main className="min-w-0">{children}</main>
      <DemoControlsTray open={demoOpen} onOpenChange={setDemoOpen} />
    </div>
  );
}
