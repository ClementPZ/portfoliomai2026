import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      // Baseline security headers, every route. SAMEORIGIN and not DENY: the
      // /nrc pages frame their own /flowbite components.
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      // Apple fetches this file with no extension and wants it as JSON, to let
      // the Spot a app open https://clementpz.com/spota/join/<code> itself.
      {
        source: "/.well-known/apple-app-site-association",
        headers: [{ key: "Content-Type", value: "application/json" }],
      },
      // Unlisted avatar pages (gallery, landing, mockups): no sitemap entry, no link from the site.
      {
        source: "/avatar/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      // The course app: a private study tool, reached from its card, not indexed.
      // Its service worker must be re-read on every visit to pick up a new build.
      {
        source: "/cours-design/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      // Its scope is /cours-design without the slash (Next drops it), wider than
      // the script's folder: the header allows it.
      {
        source: "/cours-design/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache" },
          { key: "Service-Worker-Allowed", value: "/cours-design" },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      // Static pages in public/avatar. /avatar is the gallery, and /avatar/<page>
      // serves public/avatar/<page>.html (landing, 1-contrats, ...). Real files
      // win over rewrites, so fonts and the .html addresses still resolve.
      { source: "/avatar", destination: "/avatar/index.html" },
      { source: "/avatar/:page", destination: "/avatar/:page.html" },
      // The design history course app: a static export in public/cours-design
      // (built and copied by the course project, `npm run build:portfolio`).
      // Each page is <path>/index.html, real files (scripts, payloads) win.
      { source: "/cours-design", destination: "/cours-design/index.html" },
      { source: "/cours-design/:path*", destination: "/cours-design/:path*/index.html" },
    ];
  },
  async redirects() {
    return [
      // Ancienne page statique (supprimée), remplacée par la route Next.
      {
        source: "/music-downloader.html",
        destination: "/music-quality-upgrader",
        permanent: true,
      },
      // Page renommée : l'ancienne adresse reste valide.
      {
        source: "/music-downloader",
        destination: "/music-quality-upgrader",
        permanent: true,
      },
      // Le detail de Click to Code est devenu le cas d'usage de /episource.
      {
        source: "/click-to-code",
        destination: "/episource#click-to-code",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
