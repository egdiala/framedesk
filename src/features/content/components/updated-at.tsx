import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatAbsolute, formatRelative } from "@/lib/format";

export function UpdatedAt({ iso }: { iso: string }) {
  return (
    <Tooltip>
      <TooltipTrigger render={<time dateTime={iso} className="tabular text-muted-foreground" />}>
        {formatRelative(iso)}
      </TooltipTrigger>
      <TooltipContent>{formatAbsolute(iso)}</TooltipContent>
    </Tooltip>
  );
}
