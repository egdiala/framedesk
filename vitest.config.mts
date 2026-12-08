import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import type { Plugin } from "vite";

// Mirrors the Turbopack `*.graphql: raw` rule in next.config.ts.
const rawGraphql: Plugin = {
  name: "raw-graphql",
  transform(code, id) {
    if (id.endsWith(".graphql")) return { code: `export default ${JSON.stringify(code)};`, map: null };
  },
};

export default defineConfig({
  plugins: [tsconfigPaths(), react(), rawGraphql],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
    css: false,
    // graphql must be a single module instance; externalised @graphql-tools would require() the CJS build.
    server: { deps: { inline: [/@graphql-tools\//] } },
  },
});
