"use client";

import { Pencil } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { type RefObject, useEffect, useState } from "react";
import { Skeleton } from "skullet/react";
import { toast } from "sonner";
import { AutoHeight } from "@/components/auto-height";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { can, type Permissions } from "@/features/permissions/lib/can";
import { describeError } from "@/graphql/errors";
import { formatAbsolute } from "@/lib/format";
import { useContentDetail } from "../api/queries";
import { usePublishAction } from "../api/use-publish-action";
import { SAMPLE_ITEM } from "../fixtures";
import type { Content } from "../types";
import { EditMetadataForm } from "./edit-metadata-form";
import { TypeLabel, VisibilityLabel } from "./labels";
import { ProcessingIndicator } from "./processing-indicator";
import { PublishButton, PublishStatusNote } from "./publish-button";
import { StatusBadge } from "./status-badge";
import { Thumbnail } from "./thumbnail";

type Props = {
  workspaceId: string;
  workspaceName: string;
  itemId: string | null;
  perms: Permissions | undefined;
  onClose: () => void;
  returnFocus: RefObject<HTMLElement | null>;
};

export function ContentDetailSheet({ workspaceId, workspaceName, itemId, perms, onClose, returnFocus }: Props) {
  // Keep the last item rendered while the sheet animates closed.
  const [shownId, setShownId] = useState(itemId);
  if (itemId && itemId !== shownId) setShownId(itemId);
  const [editing, setEditing] = useState(false);
  const [lastShown, setLastShown] = useState(shownId);
  if (shownId !== lastShown) {
    setLastShown(shownId);
    setEditing(false);
  }

  const detail = useContentDetail(workspaceId, shownId);

  // The id in the URL must belong to this workspace; the server answers null if it doesn't.
  useEffect(() => {
    if (itemId && detail.isSuccess && detail.data === null) {
      toast.error("Item not found in this workspace");
      onClose();
    }
  }, [detail.data, detail.isSuccess, itemId, onClose]);

  return (
    <Sheet
      open={itemId !== null}
      onOpenChange={(open, details) => {
        if (open) return;
        // Esc while editing cancels the edit, not the sheet.
        if (editing && details.reason === "escape-key") {
          details.cancel();
          setEditing(false);
          return;
        }
        onClose();
      }}
    >
      <SheetContent
        finalFocus={returnFocus}
        className="gap-0 overflow-y-auto overscroll-contain pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)] data-[side=right]:w-full data-[side=right]:sm:inset-y-2 data-[side=right]:sm:right-2 data-[side=right]:sm:h-auto data-[side=right]:sm:max-w-[440px] data-[side=right]:sm:rounded-2xl data-[side=right]:sm:border"
      >
        {detail.isError && !detail.data ? (
          <div className="p-6 pt-14" role="alert">
            <SheetTitle>Couldn&apos;t load this item</SheetTitle>
            <SheetDescription className="mt-1">{describeError(detail.error)}</SheetDescription>
            <Button variant="outline" className="mt-4 rounded-full" onClick={() => void detail.refetch()}>
              Try again
            </Button>
          </div>
        ) : (
          <Skeleton data={detail.data ?? null} sample={SAMPLE_ITEM} label="Loading item">
            {(item) => (
              <DetailBody
                key={item.id}
                item={item}
                perms={perms}
                workspaceName={workspaceName}
                editing={editing}
                setEditing={setEditing}
                refreshing={detail.isFetching}
              />
            )}
          </Skeleton>
        )}
      </SheetContent>
    </Sheet>
  );
}

function DetailBody({
  item,
  perms,
  workspaceName,
  editing,
  setEditing,
  refreshing,
}: {
  item: Content;
  perms: Permissions | undefined;
  workspaceName: string;
  editing: boolean;
  setEditing: (v: boolean) => void;
  refreshing: boolean;
}) {
  const publish = usePublishAction(item, workspaceName);
  const canEdit = can(perms, "edit");

  return (
    <div className="flex flex-col">
      <div className="p-4 pb-0">
        <Thumbnail item={item} className="aspect-video w-full rounded-xl" />
      </div>

      <div className="flex flex-col gap-3 px-6 pt-5">
        <div className="flex items-center gap-2">
          <StatusBadge status={item.publicationStatus} morph celebrate={publish.status === "success" && publish.action === "publish"} />
          {refreshing && <span className="text-xs text-muted-foreground">Updating…</span>}
        </div>
        <SheetTitle dir="auto" className="text-xl leading-snug font-semibold text-balance [overflow-wrap:anywhere]">{item.title}</SheetTitle>
      </div>

      <AutoHeight>
        <AnimatePresence mode="popLayout" initial={false}>
          {editing ? (
            <motion.div key="edit" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="px-6 pt-5 pb-6">
              <EditMetadataForm item={item} canEdit={canEdit} workspaceName={workspaceName} onDone={() => setEditing(false)} />
            </motion.div>
          ) : (
            <motion.div key="view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="px-6 pt-3 pb-6">
              <SheetDescription dir="auto" className="text-sm leading-relaxed text-pretty whitespace-pre-line text-muted-foreground [overflow-wrap:anywhere]">
                {item.description?.trim() || <span className="italic">No description</span>}
              </SheetDescription>

              <dl className="mt-5 grid grid-cols-[7.5rem_1fr] gap-y-3 border-t pt-5 text-sm">
                <dt className="text-muted-foreground">Type</dt>
                <dd><TypeLabel type={item.type} /></dd>
                <dt className="text-muted-foreground">Visibility</dt>
                <dd><VisibilityLabel visibility={item.visibility} /></dd>
                <dt className="text-muted-foreground">Processing</dt>
                <dd><ProcessingIndicator item={item} /></dd>
                <dt className="text-muted-foreground">Last updated</dt>
                <dd className="tabular">{formatAbsolute(item.updatedAt)}</dd>
                <dt className="text-muted-foreground">ID</dt>
                <dd className="font-mono text-xs leading-5 text-muted-foreground">{item.id}</dd>
              </dl>

              <div className="mt-6 flex flex-col gap-3 border-t pt-5">
                <div className="flex flex-wrap items-center gap-2">
                  <PublishButton item={item} perms={perms} publish={publish} />
                  {canEdit && (
                    <Button variant="ghost" className="h-10 rounded-full px-4" onClick={() => setEditing(true)}>
                      <Pencil aria-hidden /> Edit details
                    </Button>
                  )}
                </div>
                <PublishStatusNote item={item} perms={perms} publish={publish} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </AutoHeight>
    </div>
  );
}
