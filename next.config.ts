import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone", // self-contained Node server for the Hostinger VPS (PM2)
  trailingSlash: true, // keeps the old WordPress URL shape (/blog/slug/)
  cacheComponents: true,
  partialPrefetching: true,
  serverExternalPackages: ["better-sqlite3"],
  poweredByHeader: false,
  // Dev only: lets teammates on the same Wi-Fi review the dev server at http://<this Mac's IP>:3007
  allowedDevOrigins: ["10.100.0.234", "*.local"],
  // When this release was built (used as the last-modified date of pages whose content lives in code).
  env: { BUILD_TIME: new Date().toISOString() },
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 90] },
  async redirects() {
    return [
      { source: "/about-ali/", destination: "/about/", permanent: true },
      { source: "/contact-me/", destination: "/contact/", permanent: true },
      { source: "/portfolio/", destination: "/work/", permanent: true },
      { source: "/services/", destination: "/hire/#projects", permanent: true },
      { source: "/blog/category/:path*", destination: "/blog/", permanent: true },
      { source: "/category/:path*", destination: "/blog/", permanent: true },
      { source: "/feed/", destination: "/feed.xml", permanent: true },
      { source: "/tag/:path*", destination: "/blog/", permanent: true },
      // Old WordPress archives and feeds that Google still has on file
      { source: "/blog/:year(\\d{4})/:rest*", destination: "/blog/", permanent: true },
      { source: "/:year(\\d{4})/:rest*", destination: "/blog/", permanent: true },
      { source: "/blog/:slug/feed/", destination: "/blog/:slug/", permanent: true },
      { source: "/comments/feed/", destination: "/feed.xml", permanent: true },
      { source: "/option-2/", destination: "/", permanent: true },
      // Search Console still has the old WordPress sitemap; send it to the new one.
      { source: "/wp-sitemap.xml", destination: "/sitemap.xml", permanent: true },
      { source: "/wp-sitemap-:rest.xml", destination: "/sitemap.xml", permanent: true },
      { source: "/sitemap_index.xml", destination: "/sitemap.xml", permanent: true },
      { source: "/blog/author/:path*", destination: "/about/", permanent: true },
      { source: "/author/:path*", destination: "/about/", permanent: true },
      { source: "/wp-admin/:path*", destination: "/", permanent: false },
      { source: "/wp-login.php", destination: "/", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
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
