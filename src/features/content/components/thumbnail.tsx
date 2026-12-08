import { ImageOff } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { Content } from "../types";

/** A null thumbnail means the field failed (partial response): show a placeholder and say why. */
export function Thumbnail({ item, className }: { item: Pick<Content, "thumbnailUrl">; className?: string }) {
  const base = cn("shrink-0 overflow-hidden rounded-lg bg-muted ring-1 ring-black/5 ring-inset", className);
  if (!item.thumbnailUrl) {
    return (
      <Tooltip>
        <TooltipTrigger
          render={<span className={cn(base, "grid place-items-center text-muted-foreground")} />}
          aria-label="Thumbnail unavailable"
        >
          <ImageOff className="size-4" aria-hidden />
        </TooltipTrigger>
        <TooltipContent>Thumbnail couldn&apos;t be loaded</TooltipContent>
      </Tooltip>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- data: URIs from the mock; next/image adds nothing here
    <img src={item.thumbnailUrl} alt="" width={160} height={90} className={cn(base, "object-cover")} />
  );
}
