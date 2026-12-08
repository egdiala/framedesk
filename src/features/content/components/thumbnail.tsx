"use client";

import { ImageOff } from "lucide-react";
import { useState } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { Content } from "../types";

/**
 * A null thumbnail (the field failed in a partial response) and an image that fails to load
 * both show the same placeholder, with the reason on hover. Never the browser's broken-image icon.
 */
export function Thumbnail({ item, className }: { item: Pick<Content, "thumbnailUrl">; className?: string }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const base = cn("shrink-0 overflow-hidden rounded-lg bg-muted ring-1 ring-black/5 ring-inset", className);

  if (!item.thumbnailUrl || failedUrl === item.thumbnailUrl) {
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
  const url = item.thumbnailUrl;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- data: URIs from the mock; next/image adds nothing here
    <img
      src={url}
      alt=""
      width={160}
      height={90}
      onError={() => setFailedUrl(url)}
      className={cn(base, "object-cover")}
    />
  );
}
