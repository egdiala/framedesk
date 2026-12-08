import { splitForMiddleTruncation } from "@/lib/truncate";
import { cn } from "@/lib/utils";

/**
 * One line of text that clips deliberately. File names truncate in the middle so the extension
 * stays readable; everything else ellipsizes at the end. Pure CSS (a shrinking head beside a
 * fixed tail, see w3c/csswg-drafts#3937): no measuring, and no ellipsis when it fits.
 */
export function TruncatedText({ text, className }: { text: string; className?: string }) {
  const parts = splitForMiddleTruncation(text);
  if (!parts) return <span className={cn("block truncate", className)}>{text}</span>;
  return (
    <span className={cn("flex min-w-0", className)}>
      <span className="truncate">{parts.head}</span>
      <span className="shrink-0 whitespace-pre">{parts.tail}</span>
    </span>
  );
}
