"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useReducer, useRef } from "react";
import { toast } from "sonner";
import { permissionKeys } from "@/features/permissions/api/keys";
import { gqlRequest } from "@/graphql/fetcher";
import { describeError, isForbidden, isNotPublishable, isUncertain } from "@/graphql/errors";
import type { PublishAction } from "../lib/eligibility";
import type { Content } from "../types";
import { writeConfirmedContent } from "./cache";
import { contentKeys } from "./keys";
import { PublishContentMutation, UnpublishContentMutation } from "./operations";
import { contentDetailOptions } from "./queries";

/** Injectable so tests can use a short deadline. */
export const publishSettings = { timeoutMs: 5000, successHoldMs: 1600 };

/**
 * idle → pending → success | failed | unknown
 * unknown → reconciling → success | failed | unknown
 * "unknown" means the request may have been applied (timeout or dropped connection). We never
 * guess and never resend automatically: we read the truth back from the server.
 */
export type PublishStatus = "idle" | "pending" | "success" | "failed" | "unknown" | "reconciling";

type State = {
  status: PublishStatus;
  action: PublishAction | null;
  /** One key per user intent. A manual retry of the same intent reuses it so the server dedupes. */
  intentKey: string | null;
  message: string | null;
};

type Event =
  | { type: "start"; action: PublishAction; intentKey: string }
  | { type: "confirmed" }
  | { type: "failed"; message: string; keepIntent: boolean }
  | { type: "uncertain" }
  | { type: "reconcile" }
  | { type: "reset" };

const initial: State = { status: "idle", action: null, intentKey: null, message: null };

function reducer(state: State, event: Event): State {
  switch (event.type) {
    case "start":
      return { status: "pending", action: event.action, intentKey: event.intentKey, message: null };
    case "confirmed":
      return { ...state, status: "success", intentKey: null, message: null };
    case "failed":
      return {
        ...state,
        status: "failed",
        message: event.message,
        intentKey: event.keepIntent ? state.intentKey : null,
      };
    case "uncertain":
      return { ...state, status: "unknown", message: "We couldn't confirm the result yet." };
    case "reconcile":
      return { ...state, status: "reconciling" };
    case "reset":
      return initial;
  }
}

const PAST: Record<PublishAction, string> = { publish: "Published", unpublish: "Unpublished" };
const TARGET: Record<PublishAction, Content["publicationStatus"]> = { publish: "PUBLISHED", unpublish: "DRAFT" };

export function usePublishAction(item: Content, workspaceName: string) {
  const queryClient = useQueryClient();
  const [state, dispatch] = useReducer(reducer, initial);
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);
  const ws = item.workspaceId;

  const confirm = useCallback(
    async (confirmed: Content, action: PublishAction) => {
      await writeConfirmedContent(queryClient, confirmed);
      dispatch({ type: "confirmed" });
      toast.success(`${PAST[action]} “${confirmed.title}”`);
    },
    [queryClient],
  );

  /** Read the server's truth. Never re-sends the mutation. */
  const reconcile = useCallback(
    async (action: PublishAction) => {
      dispatch({ type: "reconcile" });
      try {
        const truth = await queryClient.fetchQuery({ ...contentDetailOptions(ws, item.id), staleTime: 0 });
        if (truth?.publicationStatus === TARGET[action]) {
          await confirm(truth, action);
        } else {
          if (truth) await writeConfirmedContent(queryClient, truth);
          dispatch({ type: "failed", message: `Not ${PAST[action].toLowerCase()}. Try again.`, keepIntent: true });
        }
      } catch {
        dispatch({ type: "uncertain" });
      }
    },
    [confirm, item.id, queryClient, ws],
  );

  const run = useCallback(
    async (action: PublishAction) => {
      const current = stateRef.current;
      if (current.status === "pending" || current.status === "reconciling") return;
      const retryingSameIntent =
        current.action === action && current.intentKey !== null && (current.status === "failed" || current.status === "unknown");
      const intentKey = retryingSameIntent && current.intentKey ? current.intentKey : crypto.randomUUID();

      dispatch({ type: "start", action, intentKey });
      const variables = { workspaceId: ws, id: item.id, idempotencyKey: intentKey };
      const options = { timeoutMs: publishSettings.timeoutMs };

      try {
        const confirmed =
          action === "publish"
            ? (await gqlRequest(PublishContentMutation, variables, options)).data.publishContent
            : (await gqlRequest(UnpublishContentMutation, variables, options)).data.unpublishContent;
        await confirm(confirmed, action);
      } catch (error) {
        if (isUncertain(error)) {
          dispatch({ type: "uncertain" });
          await reconcile(action);
          return;
        }
        if (isForbidden(error)) {
          // The server is the authority: refresh what we believe about our role and the item.
          void queryClient.invalidateQueries({ queryKey: permissionKeys.detail(ws) });
          void queryClient.invalidateQueries({ queryKey: contentKeys.detail(ws, item.id) });
          const message = `Your role in ${workspaceName} changed. You can no longer ${action}.`;
          dispatch({ type: "failed", message, keepIntent: false });
          toast.error(message);
          return;
        }
        if (isNotPublishable(error)) {
          void queryClient.invalidateQueries({ queryKey: contentKeys.detail(ws, item.id) });
        }
        const message = describeError(error);
        dispatch({ type: "failed", message, keepIntent: false });
        toast.error(message);
      }
    },
    [confirm, item.id, queryClient, reconcile, workspaceName, ws],
  );

  // Hold "Published" briefly so the confirmation is seen, then return to rest.
  useEffect(() => {
    if (state.status !== "success") return;
    const t = setTimeout(() => dispatch({ type: "reset" }), publishSettings.successHoldMs);
    return () => clearTimeout(t);
  }, [state.status]);

  const checkStatus = useCallback(() => {
    if (stateRef.current.action) void reconcile(stateRef.current.action);
  }, [reconcile]);

  return {
    ...state,
    busy: state.status === "pending" || state.status === "unknown" || state.status === "reconciling",
    run,
    checkStatus,
    dismiss: () => dispatch({ type: "reset" }),
  };
}
