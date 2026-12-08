import { cn } from "@/lib/utils";
import { WORKSPACE_TINT } from "../constants";

/**
 * A workspace's logo mark: its initial on its brand tint. The one place a workspace is drawn,
 * so the switcher, the account menu and the avatar badge always match.
 */
export function WorkspaceLogo({ id, name, className }: { id: string; name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-5 shrink-0 place-items-center rounded-md text-[11px] font-semibold text-white",
        WORKSPACE_TINT[id] ?? "bg-foreground",
        className,
      )}
    >
      {Array.from(name)[0]}
    </span>
  );
}
