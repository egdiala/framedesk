"use client";

import { motion } from "motion/react";
import { MorphText } from "@/components/morph-text";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { Permissions } from "@/features/permissions/lib/can";
import { snappy } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { usePublishAction } from "../api/use-publish-action";
import { getPublishEligibility, type PublishAction } from "../lib/eligibility";
import type { Content } from "../types";

type Publish = ReturnType<typeof usePublishAction>;

function labelFor(publish: Publish, action: PublishAction): string {
  const a = publish.action ?? action;
  switch (publish.status) {
    case "pending":
      return a === "publish" ? "Publishing…" : "Unpublishing…";
    case "unknown":
    case "reconciling":
      return "Confirming…";
    case "success":
      return a === "publish" ? "Published" : "Unpublished";
    case "failed":
      return publish.intentKey ? "Try again" : a === "publish" ? "Publish" : "Unpublish";
    case "idle":
      return a === "publish" ? "Publish" : "Unpublish";
  }
}

export function PublishButton({ item, perms, publish }: { item: Content; perms: Permissions | undefined; publish: Publish }) {
  // While a request is in flight the intent is fixed, even if the item's state changes underneath.
  const action: PublishAction = publish.status !== "idle" && publish.action
    ? publish.action
    : item.publicationStatus === "PUBLISHED" ? "unpublish" : "publish";
  const eligibility = getPublishEligibility(item, perms, action);
  const inFlight = publish.busy || publish.status === "success";
  const disabled = inFlight || !eligibility.allowed;
  const label = labelFor(publish, action);

  const button = (
    <Button
      size="lg"
      variant={action === "publish" ? "default" : "outline"}
      focusableWhenDisabled
      disabled={disabled}
      aria-describedby={!eligibility.allowed && !inFlight ? "publish-reason" : undefined}
      onClick={() => void publish.run(action)}
      className={cn("h-10 min-w-36 rounded-full px-5", inFlight && "data-disabled:cursor-progress data-disabled:opacity-80")}
      render={<motion.button whileTap={disabled ? undefined : { scale: 0.97 }} transition={snappy} />}
    >
      <MorphText announce>{label}</MorphText>
    </Button>
  );

  if (eligibility.allowed || inFlight) return button;
  return (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent>{eligibility.reason}</TooltipContent>
    </Tooltip>
  );
}

/** The inline lines under the actions: what happened, and why it's disabled. Always visible, not just on hover. */
export function PublishStatusNote({ item, perms, publish }: { item: Content; perms: Permissions | undefined; publish: Publish }) {
  if (publish.status === "unknown" && publish.message) {
    return (
      <p className="text-sm text-processing" role="status">
        {publish.message}{" "}
        <button type="button" className="font-medium underline underline-offset-2" onClick={publish.checkStatus}>
          Check status
        </button>
      </p>
    );
  }
  if (publish.status === "reconciling") {
    return <p className="text-sm text-muted-foreground">The server didn&apos;t answer in time. Checking whether it went through…</p>;
  }
  if (publish.status === "pending" || publish.status === "success") return null;

  const action = item.publicationStatus === "PUBLISHED" ? "unpublish" : "publish";
  const eligibility = getPublishEligibility(item, perms, action);
  return (
    <div className="flex flex-col gap-1">
      {publish.status === "failed" && publish.message && (
        <p className="text-sm text-failed" role="alert">{publish.message}</p>
      )}
      {!eligibility.allowed && (
        <p id="publish-reason" className="text-sm text-muted-foreground">
          {eligibility.reason}
        </p>
      )}
    </div>
  );
}
