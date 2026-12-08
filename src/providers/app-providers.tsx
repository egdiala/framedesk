"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { MotionConfig } from "motion/react";
import { SkulletProvider } from "skullet/react";
import { type ReactNode, useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DataToggle } from "@/features/dev/data-toggle";
import { MockProvider } from "./mock-provider";

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: 1, staleTime: 30_000, refetchOnWindowFocus: true },
      // Never retry a mutation blindly: a retry of an uncertain publish is a user decision.
      mutations: { retry: 0 },
    },
  });
}

const skeletonTheme = {
  light: { base: "oklch(0.95 0 0)", highlight: "oklch(0.985 0 0 / 0.8)" },
  dark: { base: "oklch(0.3 0 0)", highlight: "oklch(0.35 0 0)" },
  animation: "shimmer" as const,
  radius: "6px",
};

/** Everything except the mock backend, so tests can reuse it with msw/node instead of the worker. */
export function ClientProviders({ client, children }: { client: QueryClient; children: ReactNode }) {
  return (
    <QueryClientProvider client={client}>
      <SkulletProvider mode="light" theme={skeletonTheme}>
        <MotionConfig reducedMotion="user">
          <TooltipProvider delay={300}>
            {children}
            <Toaster position="bottom-center" />
          </TooltipProvider>
        </MotionConfig>
      </SkulletProvider>
    </QueryClientProvider>
  );
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [client] = useState(makeQueryClient);
  // Opt-in with ?devtools so the floating button never covers the UI during a demo.
  const [showDevtools] = useState(() => new URLSearchParams(window.location.search).has("devtools"));
  return (
    <MockProvider>
      <ClientProviders client={client}>
        {children}
        {showDevtools && <ReactQueryDevtools buttonPosition="bottom-left" />}
        {process.env.NODE_ENV !== "production" && <DataToggle />}
      </ClientProviders>
    </MockProvider>
  );
}
