import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every page here is personal and read at request time (Supabase session),
  // so the simpler request-time rendering model is used instead of Cache Components.
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
