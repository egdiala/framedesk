"use client";

import dynamic from "next/dynamic";

// The backend is a service worker in the browser, so nothing below can render on the server.
// Skipping SSR also keeps msw/browser out of the server bundle.
export const ClientRoot = dynamic(() => import("./app-providers").then((m) => m.AppProviders), { ssr: false });
