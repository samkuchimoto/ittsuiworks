import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    // One 404 page for URLs that match no route at all (app/global-not-found.tsx).
    globalNotFound: true,
  },
  // The SDK and the published datasets can be fetched from any site, so a browser can check a hash (15 Dec 2026).
  async headers() {
    const cors = { key: "Access-Control-Allow-Origin", value: "*" };
    return [
      { source: "/sdk/ittsui.mjs", headers: [cors, { key: "Content-Type", value: "text/javascript; charset=utf-8" }] },
      { source: "/sdk/ittsui.d.ts", headers: [cors, { key: "Content-Type", value: "text/plain; charset=utf-8" }] },
      { source: "/sdk/ittsui.py", headers: [cors, { key: "Content-Type", value: "text/plain; charset=utf-8" }] },
      { source: "/.well-known/mcp-registry-auth", headers: [{ key: "Content-Type", value: "text/plain; charset=utf-8" }] },
      { source: "/lab/:file*", headers: [cors] },
      { source: "/hdph/:file*", headers: [cors] },
    ];
  },
  async redirects() {
    return [
      // One address per page: English lives at the root, so /en/... and www move there.
      { source: "/en", destination: "/", permanent: true },
      { source: "/en/:path*", destination: "/:path*", permanent: true },
      { source: "/:path*", has: [{ type: "host", value: "www\.ittsuiworks\.com" }], destination: "https://ittsuiworks.com/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
