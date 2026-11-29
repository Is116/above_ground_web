import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      { source: "/squad", destination: "/about#squad", permanent: true },
      { source: "/squad/:slug", destination: "/members/:slug", permanent: true },
      { source: "/watch", destination: "/radio", permanent: true },
    ];
  },
};

export default nextConfig;
