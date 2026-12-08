"use client";

import { Link2, MoreHorizontal, PanelRightOpen } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TruncatedText } from "@/components/truncated-text";
import { cn } from "@/lib/utils";
import type { Content } from "../types";
import { TypeLabel, VisibilityLabel } from "./labels";
import { ProcessingIndicator } from "./processing-indicator";
import { StatusBadge } from "./status-badge";
import { Thumbnail } from "./thumbnail";
import { UpdatedAt } from "./updated-at";

export type OpenItem = (id: string, trigger: HTMLElement) => void;

function copyLink(id: string) {
  const url = new URL(window.location.href);
  url.searchParams.set("item", id);
  void navigator.clipboard?.writeText(url.toString()).then(
    () => toast("Link copied"),
    () => toast.error("Couldn't copy the link"),
  );
}


export function ContentTable({ items, onOpen, selectedId }: { items: Content[]; onOpen: OpenItem; selectedId: string | null }) {
  return (
    <table className="w-full table-fixed border-separate border-spacing-0 text-sm">
      <caption className="sr-only">Content in this workspace</caption>
      <thead>
        <tr className="text-left text-xs text-muted-foreground [&>th]:border-b [&>th]:pb-2.5 [&>th]:font-medium">
          <th scope="col" className="w-[40%] pl-2">Title</th>
          <th scope="col" className="w-[11%]">Type</th>
          <th scope="col" className="w-[13%]">Status</th>
          <th scope="col" className="w-[11%]">Visibility</th>
          <th scope="col" className="w-[13%]">Processing</th>
          <th scope="col" className="w-[10%]">Updated</th>
          <th scope="col" className="w-12"><span className="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody>
          {items.map((item) => {
            return (
              <tr
                key={item.id}
                onClick={(e) => {
                  const button = e.currentTarget.querySelector<HTMLElement>("[data-open-item]");
                  if (button) onOpen(item.id, button);
                }}
                className={cn(
                  "cursor-pointer [&>td]:h-14 [&>td]:border-b [&>td]:border-border/70 [&>td]:align-middle [&>td]:transition-colors [&>td]:duration-150 hover:[&>td]:bg-muted/50",
                  selectedId === item.id && "[&>td]:bg-muted/70",
                )}
              >
                <td className="pr-4 pl-2">
                  <div className="flex min-w-0 items-center gap-3">
                    <Thumbnail item={item} className="size-10" />
                    <button
                      type="button"
                      data-open-item
                      data-row-id={item.id}
                      dir="auto"
                      title={item.title}
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpen(item.id, e.currentTarget);
                      }}
                      className="min-w-0 rounded text-left font-medium text-foreground"
                    >
                      <TruncatedText text={item.title} />
                    </button>
                  </div>
                </td>
                <td><TypeLabel type={item.type} /></td>
                <td><StatusBadge status={item.publicationStatus} /></td>
                <td><VisibilityLabel visibility={item.visibility} /></td>
                <td><ProcessingIndicator item={item} /></td>
                <td><UpdatedAt iso={item.updatedAt} /></td>
                <td className="pr-1 text-right" onClick={(e) => e.stopPropagation()}>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${item.title}`} />}
                    >
                      <MoreHorizontal />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      <DropdownMenuItem
                        onClick={(e) => {
                          const title = document.querySelector<HTMLElement>(`[data-row-id="${item.id}"]`);
                          onOpen(item.id, title ?? e.currentTarget);
                        }}
                      >
                        <PanelRightOpen /> View details
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => copyLink(item.id)}>
                        <Link2 /> Copy link
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            );
          })}
      </tbody>
    </table>
  );
}
