import { FileText, Globe, Image as ImageIcon, Link2, Lock, Mic, Video } from "lucide-react";
import type { ContentType, Visibility } from "../types";

export const TYPE_META: Record<ContentType, { label: string; Icon: typeof Video }> = {
  VIDEO: { label: "Video", Icon: Video },
  ARTICLE: { label: "Article", Icon: FileText },
  PODCAST: { label: "Podcast", Icon: Mic },
  IMAGE: { label: "Image", Icon: ImageIcon },
};

export const VISIBILITY_META: Record<Visibility, { label: string; Icon: typeof Globe; hint: string }> = {
  PUBLIC: { label: "Public", Icon: Globe, hint: "Anyone can find it" },
  UNLISTED: { label: "Unlisted", Icon: Link2, hint: "Only people with the link" },
  PRIVATE: { label: "Private", Icon: Lock, hint: "Only this workspace" },
};

export function TypeLabel({ type }: { type: ContentType }) {
  const { label, Icon } = TYPE_META[type];
  return (
    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
      <Icon className="size-3.5" aria-hidden />
      {label}
    </span>
  );
}

export function VisibilityLabel({ visibility }: { visibility: Visibility }) {
  const { label, Icon } = VISIBILITY_META[visibility];
  return (
    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
      <Icon className="size-3.5" aria-hidden />
      {label}
    </span>
  );
}
