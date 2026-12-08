"use client";

import { useParams } from "next/navigation";
import { useCallback, useMemo, useRef, useState } from "react";
import { Skeleton } from "skullet/react";
import { Button } from "@/components/ui/button";
import { usePermissions } from "@/features/permissions/api/queries";
import { useWorkspaces } from "@/features/workspaces/api/queries";
import { describeError } from "@/graphql/errors";
import { useContentList } from "../api/queries";
import { SAMPLE_ITEMS } from "../fixtures";
import { useContentSearchParams } from "../hooks/use-content-search-params";
import { EMPTY_FILTERS, sortContent } from "../lib/filters";
import { ContentCardList } from "./content-card-list";
import { ContentDetailSheet } from "./content-detail-sheet";
import { ContentTable } from "./content-table";
import { ContentToolbar } from "./content-toolbar";
import { PageHeader } from "./page-header";
import { EmptyState, ErrorState, PartialDataBanner } from "./states";

const ALL = { search: "", filter: EMPTY_FILTERS };
/** Rows rendered per step. The list isn't paginated server-side, so the DOM is capped instead. */
const PAGE = 60;

export function ContentScreen() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const params = useContentSearchParams();
  const workspaces = useWorkspaces();
  const workspace = workspaces.data?.find((w) => w.id === workspaceId);
  const perms = usePermissions(workspaceId);

  // While the sheet is open it does the polling, so processing advances at one read per tick.
  const list = useContentList(workspaceId, params.listParams, { poll: params.item === null });
  const summary = useContentList(workspaceId, ALL, { poll: false });

  const items = useMemo(
    () => (list.data ? sortContent(list.data.items, params.sort) : null),
    [list.data, params.sort],
  );
  // Reset the cap whenever the view changes (workspace, search, filters, sort).
  const viewKey = `${workspaceId}|${JSON.stringify(params.listParams)}|${params.sort}`;
  const [limit, setLimit] = useState({ key: viewKey, rows: PAGE });
  if (limit.key !== viewKey) setLimit({ key: viewKey, rows: PAGE });
  const visibleItems = useMemo(() => items?.slice(0, limit.rows) ?? null, [items, limit.rows]);
  const hiddenCount = items ? Math.max(0, items.length - limit.rows) : 0;

  const returnFocus = useRef<HTMLElement | null>(null);
  const { openItem } = params;
  const onOpen = useCallback(
    (id: string, trigger: HTMLElement) => {
      returnFocus.current = trigger;
      openItem(id);
    },
    [openItem],
  );
  const onClose = useCallback(() => openItem(null), [openItem]);

  if (workspaces.isSuccess && !workspace) {
    return (
      <div className="px-6 py-20 text-center">
        <h1 className="text-lg font-semibold">Workspace not found</h1>
        <p className="mt-1 text-sm text-muted-foreground">It may have been removed, or you don&apos;t have access.</p>
      </div>
    );
  }

  const partialCount = list.data?.partialErrors.length ?? 0;

  return (
    <div className="mx-auto flex max-w-[1240px] flex-col gap-8 px-4 py-6 md:px-10 md:py-10">
      <PageHeader workspaceName={workspace?.name} items={summary.data?.items} />

      <div className="flex flex-col gap-4">
        <ContentToolbar params={params} updating={list.isFetching && !list.isPending} />

        {partialCount > 0 && <PartialDataBanner count={partialCount} />}

        {list.isError && !list.data ? (
          <ErrorState message={describeError(list.error)} onRetry={() => void list.refetch()} retrying={list.isFetching} />
        ) : (
          <Skeleton data={visibleItems} sample={SAMPLE_ITEMS} label="Loading content">
            {(rows) =>
              rows.length === 0 ? (
                <EmptyState filtered={params.hasActiveFilters} onClear={params.clearFilters} />
              ) : (
                <>
                  <div className="hidden lg:block">
                    <ContentTable items={rows} onOpen={onOpen} selectedId={params.item} />
                  </div>
                  <div className="lg:hidden">
                    <ContentCardList items={rows} onOpen={onOpen} />
                  </div>
                  {hiddenCount > 0 && (
                    <div className="flex flex-col items-center gap-2 pt-4">
                      <p className="tabular text-xs text-muted-foreground">
                        Showing {rows.length.toLocaleString("en")} of {(items?.length ?? 0).toLocaleString("en")}
                      </p>
                      <Button
                        variant="outline"
                        className="rounded-full px-4"
                        onClick={() => setLimit((l) => ({ ...l, rows: l.rows + PAGE }))}
                      >
                        Show {Math.min(PAGE, hiddenCount)} more
                      </Button>
                    </div>
                  )}
                </>
              )
            }
          </Skeleton>
        )}
      </div>

      <ContentDetailSheet
        workspaceId={workspaceId}
        workspaceName={workspace?.name ?? "this workspace"}
        itemId={params.item}
        perms={perms.data}
        onClose={onClose}
        returnFocus={returnFocus}
      />
    </div>
  );
}
