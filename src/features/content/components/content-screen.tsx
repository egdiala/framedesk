"use client";

import { useParams } from "next/navigation";
import { useCallback, useMemo, useRef } from "react";
import { Skeleton } from "skullet/react";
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
          <Skeleton data={items} sample={SAMPLE_ITEMS} label="Loading content">
            {(rows) =>
              rows.length === 0 ? (
                <EmptyState filtered={params.hasActiveFilters} onClear={params.clearFilters} />
              ) : (
                <>
                  <div className="hidden md:block">
                    <ContentTable items={rows} onOpen={onOpen} selectedId={params.item} />
                  </div>
                  <div className="md:hidden">
                    <ContentCardList items={rows} onOpen={onOpen} />
                  </div>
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
