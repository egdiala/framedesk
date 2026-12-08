"use client";

import { useQueryClient } from "@tanstack/react-query";
import { FlaskConical, RotateCcw, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { useId, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { permissionKeys } from "@/features/permissions/api/keys";
import { ROLE_LABEL } from "@/features/permissions/lib/can";
import { useWorkspaces } from "@/features/workspaces/api/queries";
import type { Role } from "@/graphql/generated/graphql";
// The tray is a stand-in for "someone else changed something on the server". It is the only
// UI that touches the mock directly; the app itself only talks to the backend over GraphQL.
import { db } from "@/mocks/db";
import { type Scenario, SCENARIO_LABELS, SCENARIOS, scenarios } from "@/mocks/scenarios";
import { morph, snappy } from "@/lib/motion";
import { cn } from "@/lib/utils";

const ROLES: Role[] = ["OWNER", "EDITOR", "VIEWER"];
type Mode = "notify" | "silent";

/** Panel content fades in once the shape has mostly opened, and gets out of the way fast on close. */
const fade = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.15, delay: 0.1 } },
  exit: { opacity: 0, transition: { duration: 0.08 } },
};

function useScenarioList() {
  return useSyncExternalStore(scenarios.subscribe, scenarios.list, scenarios.list);
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
  optionLabel,
}: {
  value: T;
  options: readonly T[];
  onChange: (v: T) => void;
  label: string;
  optionLabel: (v: T) => string;
}) {
  const id = useId();
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-flow-col gap-0.5 rounded-full bg-muted p-0.5">
      {options.map((option) => {
        const checked = option === value;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={checked}
            onClick={() => onChange(option)}
            className={cn(
              "relative h-7 rounded-full px-2.5 text-xs font-medium transition-colors",
              checked ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {checked && (
              <motion.span
                layoutId={`${id}-indicator`}
                transition={snappy}
                className="absolute inset-0 rounded-full bg-background shadow-sm"
              />
            )}
            <span className="relative">{optionLabel(option)}</span>
          </button>
        );
      })}
    </div>
  );
}

export function DemoControlsTray({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const workspaces = useWorkspaces();
  const active = useScenarioList();
  const [mode, setMode] = useState<Mode>("notify");
  // Mirrors the server's roles so the control shows the truth even when the app hasn't been told.
  const [serverRoles, setServerRoles] = useState<Record<string, Role>>({});
  const roleOf = (ws: string) => serverRoles[ws] ?? db.role(ws);

  function changeRole(ws: string, role: Role) {
    db.setRole(ws, role);
    setServerRoles((r) => ({ ...r, [ws]: role }));
    if (mode === "notify") {
      void queryClient.invalidateQueries({ queryKey: permissionKeys.detail(ws) });
    } else {
      toast("Role changed on the server only", { description: "The app hasn't been told. Try an action it still thinks is allowed." });
    }
  }

  function toggleScenario(s: Scenario, on: boolean) {
    scenarios.set(s, on);
    const params = new URLSearchParams(window.location.search);
    const list = scenarios.list();
    if (list.length) params.set("scenario", list.join(","));
    else params.delete("scenario");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  async function reset() {
    db.reset();
    setServerRoles({});
    await queryClient.resetQueries();
    toast("Demo data reset");
  }

  return (
    // The pill stays mounted and the panel opens over it, sharing one layoutId, so Motion morphs
    // one shape into the other instead of swapping two elements.
    <div className="fixed right-[max(1rem,env(safe-area-inset-right,0px))] bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] z-40">
      <motion.button
        layoutId="demo-tray"
        transition={morph}
        type="button"
        whileTap={{ scale: 0.97 }}
        onClick={() => onOpenChange(true)}
        aria-expanded={open}
        aria-hidden={open || undefined}
        tabIndex={open ? -1 : undefined}
        style={{ borderRadius: 20 }}
        className="inline-flex h-10 items-center gap-2 border bg-popover px-4 text-sm font-medium shadow-[0_8px_24px_-10px_rgb(0_0_0/0.3)]"
      >
        {/* layout="position" opts these into Motion's scale correction, so they don't stretch with the shape. */}
        <motion.span layout="position" transition={morph} className="grid">
          <FlaskConical className="size-4" aria-hidden />
        </motion.span>
        <motion.span layoutId="demo-tray-label" transition={morph} className="whitespace-nowrap">
          Demo controls
        </motion.span>
        {active.length > 0 && (
          <motion.span
            layout="position"
            transition={morph}
            className="tabular grid size-5 place-items-center rounded-full bg-foreground text-[11px] text-background"
          >
            {active.length}
          </motion.span>
        )}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.section
            layoutId="demo-tray"
            transition={morph}
            aria-label="Demo controls"
            style={{ borderRadius: 16 }}
            className="absolute right-0 bottom-0 w-[min(22rem,calc(100vw-2rem))] overflow-hidden border bg-popover shadow-[0_12px_40px_-12px_rgb(0_0_0/0.25)]"
          >
            <header className="flex items-start justify-between border-b px-4 py-3">
              <div className="flex flex-col">
                {/* Sized to its text, like the pill's label, so the morph moves it without stretching it. */}
                <motion.h2 layoutId="demo-tray-label" transition={morph} className="w-fit text-sm font-medium whitespace-nowrap">
                  Demo controls
                </motion.h2>
                <motion.p {...fade} className="text-xs text-muted-foreground">
                  Simulate the server changing under you.
                </motion.p>
              </div>
              <motion.div {...fade}>
                <Button variant="ghost" size="icon-sm" aria-label="Close demo controls" onClick={() => onOpenChange(false)}>
                  <X />
                </Button>
              </motion.div>
            </header>

            <motion.div {...fade} className="flex max-h-[70dvh] flex-col gap-5 overflow-y-auto overscroll-contain p-4">
                <section className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Roles</h3>
                    <Segmented
                      label="How role changes reach the app"
                      value={mode}
                      options={["notify", "silent"] as const}
                      onChange={setMode}
                      optionLabel={(m) => (m === "notify" ? "Switch role" : "Server only")}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {mode === "notify"
                      ? "The app is told and updates straight away."
                      : "Changes the server without telling the app, as if access were revoked elsewhere."}
                  </p>
                  {workspaces.data?.map((ws) => (
                    <div key={ws.id} className="flex items-center justify-between gap-3">
                      <span className="truncate text-sm">{ws.name}</span>
                      <Segmented
                        label={`Role in ${ws.name}`}
                        value={roleOf(ws.id)}
                        options={ROLES}
                        onChange={(role) => changeRole(ws.id, role)}
                        optionLabel={(r) => ROLE_LABEL[r]}
                      />
                    </div>
                  ))}
                </section>

                <section className="flex flex-col gap-2">
                  <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Scenarios</h3>
                  {SCENARIOS.map((s) => (
                    <label key={s} className="flex cursor-pointer items-start gap-3 rounded-xl p-2 hover:bg-muted/60">
                      <Checkbox className="mt-0.5" checked={active.includes(s)} onCheckedChange={(on) => toggleScenario(s, on)} />
                      <span className="flex flex-col">
                        <span className="text-sm font-medium">{SCENARIO_LABELS[s].title}</span>
                        <span className="text-xs text-muted-foreground">{SCENARIO_LABELS[s].detail}</span>
                      </span>
                    </label>
                  ))}
                </section>

                <Button variant="outline" className="rounded-full" onClick={() => void reset()}>
                  <RotateCcw aria-hidden /> Reset demo data
                </Button>
            </motion.div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
