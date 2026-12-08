"use client";

import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { permissionKeys } from "@/features/permissions/api/keys";
import type { Role } from "@/graphql/generated/graphql";
// The tray is a stand-in for "someone else changed something on the server". It is the only
// UI that touches the mock directly; the app itself only talks to the backend over GraphQL.
import { db } from "@/mocks/db";
import { type Scenario, scenarios } from "@/mocks/scenarios";
import type { Mode } from "../constants";

function useScenarioList() {
  return useSyncExternalStore(scenarios.subscribe, scenarios.list, scenarios.list);
}

/** Server-side levers for the demo: roles, failure scenarios and a full reset. */
export function useDemoControls() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const active = useScenarioList();
  const [mode, setMode] = useState<Mode>("notify");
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

  return { active, mode, setMode, roleOf, changeRole, toggleScenario, reset };
}
