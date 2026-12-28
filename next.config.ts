import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  images: {
    // Must match the query string built by `photo()` in src/data/articles.ts.
    remotePatterns: [new URL("https://images.unsplash.com/**?w=1600&q=60&auto=format")],
  },
  // Addresses without a language go to English. Files, /_next and /api are left alone.
  redirects: async () => [
    { source: "/", destination: "/en", permanent: false },
    {
      source: "/:path((?!(?:en|bn)(?:/|$)|_next/|api/|.*\\.).+)",
      destination: "/en/:path",
      permanent: false,
    },
  ],
  cacheComponents: true,
  partialPrefetching: true,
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
