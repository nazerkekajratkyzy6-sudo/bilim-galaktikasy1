import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Images are pre-optimized (WebP) in /public/images, so no runtime optimization quota is used.
  images: { unoptimized: true },
  poweredByHeader: false,
  serverExternalPackages: ["@electric-sql/pglite"],
  async headers() {
    return [
      {
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
    ];
  },
};

export default nextConfig;
