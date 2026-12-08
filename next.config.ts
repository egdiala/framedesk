import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Everything renders in the browser (the backend is a service worker), so the
  // server-rendering features from the create-next-app template are switched off.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
      // The mock backend executes the same SDL that codegen reads.
      "*.graphql": { type: "raw" },
    },
  },
};

export default nextConfig;
