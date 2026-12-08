"use client";

import { FlaskConical, RotateCcw, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ROLE_LABEL } from "@/features/permissions/lib/can";
import { useWorkspaces } from "@/features/workspaces/api/queries";
import { SCENARIO_LABELS, SCENARIOS } from "@/mocks/scenarios";
import { morph } from "@/lib/motion";
import { Segmented } from "./components/segmented";
import { fade, ROLES } from "./constants";
import { useDemoControls } from "./hooks/use-demo-controls";

export function DemoControlsTray({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const workspaces = useWorkspaces();
  const { active, mode, setMode, roleOf, changeRole, toggleScenario, reset } = useDemoControls();

  return (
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
