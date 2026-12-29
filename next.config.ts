import type { NextConfig } from "next";

/**
 * Indexing (v3.7): the site is indexable only when NEXT_PUBLIC_ALLOW_INDEXING=true AND this is the
 * Production deployment. Preview/staging deployments always send “noindex”, whatever the variable says.
 * At launch, set NEXT_PUBLIC_ALLOW_INDEXING=true in Vercel (Production environment) and redeploy.
 */
const isProduction = process.env.VERCEL_ENV === "production";
const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true" && isProduction;

/** ⚑ Must match SITE.url in src/content/site.ts (your one main address). */
const SITE_URL = "https://christophenguyen.com";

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
  // v3.7: Colophon page removed.
  { source: "/colophon", destination: "/" },
];

/**
 * v3.7: once the site is live, the production deployment’s *.vercel.app address forwards to your
 * domain, so Google only ever sees one copy of the site. Inactive until launch (needs allowIndexing),
 * so your staging review keeps working.
 */
const hostRedirects = allowIndexing
  ? [{ source: "/:path*", has: [{ type: "host" as const, value: "(?<host>.*)\\.vercel\\.app" }], destination: `${SITE_URL}/:path*`, permanent: true }]
  : [];

/**
 * v2.2 security: Content Security Policy, in REPORT-ONLY mode first. It blocks nothing yet; the
 * browser console lists anything it would block. Once the site runs clean, rename the header key
 * to "Content-Security-Policy" to enforce it. Umami is allowed when its address is set.
 */
const umami = process.env.NEXT_PUBLIC_UMAMI_SRC ? new URL(process.env.NEXT_PUBLIC_UMAMI_SRC).origin : "https://cloud.umami.is";
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${umami}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self' ${umami} https://api-gateway.umami.dev`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "upgrade-insecure-requests",
].join("; ");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  async redirects() {
    return [...hostRedirects, ...legacyRedirects.map((r) => ({ ...r, permanent: true }))];
  },
  async headers() {
    const base = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      // v2.2: browsers always use HTTPS for this site for 2 years (no preload until the domain is final).
      { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
      { key: "Content-Security-Policy-Report-Only", value: csp },
    ];
    if (!allowIndexing) base.push({ key: "X-Robots-Tag", value: "noindex, nofollow" });
    return [{ source: "/(.*)", headers: base }];
  },
};

export default nextConfig;
