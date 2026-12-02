import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Required allowlist in Next 16. 85 is used for UI screenshots where text must stay crisp.
    qualities: [75, 85],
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
