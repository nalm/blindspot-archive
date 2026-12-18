import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep Naver's existing URL and the Google submission on the same generated XML.
  async rewrites() {
    return [{ source: "/sitemap-public.xml", destination: "/sitemap.xml" }];
  },
  cacheComponents: true,
  partialPrefetching: true,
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
