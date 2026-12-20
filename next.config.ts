import type { NextConfig } from "next";

/**
 * Preview mode (default): the site tells search engines NOT to index it, so the
 * vercel.app address never shows up in Google while you refine the site.
 * At launch, set NEXT_PUBLIC_ALLOW_INDEXING=true in Vercel (see START-HERE guide, part 8).
 */
const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";

/**
 * Old WordPress URLs → new routes (PRD §10). Incomplete on purpose:
 * add every URL from the current sitemap before launch (npm run prelaunch).
 */
const legacyRedirects = [
  { source: "/wp-content/uploads/Christophe-Nguyen-CV-EN.pdf", destination: "/cv/christophe-nguyen-cv.pdf" },
  { source: "/projects", destination: "/#work" },
  { source: "/services", destination: "/#services" },
  { source: "/contact", destination: "/#contact" },
  { source: "/feed", destination: "/" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  async redirects() {
    return legacyRedirects.map((r) => ({ ...r, permanent: true }));
  },
  async headers() {
    const base = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
    ];
    if (!allowIndexing) base.push({ key: "X-Robots-Tag", value: "noindex, nofollow" });
    return [{ source: "/(.*)", headers: base }];
  },
};

export default nextConfig;
