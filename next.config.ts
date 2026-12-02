import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Development only: let a phone on the same Wi-Fi open the dev server by its network address (Next.js otherwise answers
  // 403 to scripts requested from any host but localhost). Ignored by `next build` and `next start`.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
  experimental: {
    agentUpgrade: "security",
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io", pathname: "/images/**" }],
  },
  turbopack: {
    // Pin the project root so stray lockfiles in parent folders are not picked up.
    root: import.meta.dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
