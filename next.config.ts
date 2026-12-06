import type { NextConfig } from "next";
import { IMAGE_HOSTS } from "./src/lib/imageHosts";

const securityHeaders = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    // Resize + convert (WebP) images on the fly instead of shipping multi-MB originals.
    remotePatterns: IMAGE_HOSTS.map((hostname) => ({ protocol: "https" as const, hostname })),
    qualities: [50, 75],
    // Uploaded images never change in place (every upload gets a new URL), so cache resized copies for 31 days.
    minimumCacheTTL: 60 * 60 * 24 * 31,
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/api/admin/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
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
