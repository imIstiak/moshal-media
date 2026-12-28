import type { NextConfig } from "next";

// Photos uploaded in /admin. Set while building, so a new Supabase address needs a new build.
const supabase = process.env.SUPABASE_URL;

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
    // For photos, which the browser makes smaller first. Vercel accepts at most 4.5 MB.
    serverActions: { bodySizeLimit: "4mb" },
  },
  images: {
    remotePatterns: [
      // Must match the query string built by `photo()` in src/data/articles.ts.
      new URL("https://images.unsplash.com/**?w=1600&q=60&auto=format"),
      ...(supabase ? [new URL(`${supabase}/storage/v1/object/public/photos/**`)] : []),
    ],
    // Only for the local database, which has a private address.
    dangerouslyAllowLocalIP: /^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(supabase ?? ""),
  },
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
