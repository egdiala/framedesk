"use client";

import { motion } from "motion/react";
import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { settle } from "@/lib/motion";

/** Animates its height to fit its content, so a container morphs between states (tray-style) instead of jumping. */
export function AutoHeight({ children, className }: { children: ReactNode; className?: string }) {
  const inner = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | "auto">("auto");

  useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setHeight(entry.borderBoxSize[0]?.blockSize ?? el.offsetHeight);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <motion.div className={className} style={{ overflow: "hidden" }} initial={false} animate={{ height }} transition={settle}>
      <div ref={inner}>{children}</div>
    </motion.div>
  );
}
