"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Open on demand; close after `delayMs` unless something cancels the countdown first. */
export function useAutoCollapse(delayMs: number) {
  const [expanded, setExpanded] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const cancel = useCallback(() => window.clearTimeout(timer.current), []);
  const expand = useCallback(() => {
    cancel();
    setExpanded(true);
  }, [cancel]);
  const collapse = useCallback(() => {
    cancel();
    setExpanded(false);
  }, [cancel]);
  const scheduleCollapse = useCallback(() => {
    cancel();
    timer.current = window.setTimeout(() => setExpanded(false), delayMs);
  }, [cancel, delayMs]);

  useEffect(() => cancel, [cancel]);

  return { expanded, expand, collapse, cancel, scheduleCollapse };
}
