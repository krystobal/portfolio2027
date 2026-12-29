import type { Metadata } from "next";
import { SITE, SOCIAL, ABOUT } from "@/content/site";

/**
 * v3.7 · One switch for indexing. The site is indexable only when BOTH are true:
 * NEXT_PUBLIC_ALLOW_INDEXING=true (your launch switch) AND this is the Production deployment.
 * Preview/staging deployments can never be indexed, even if the variable is set everywhere.
 */
export const INDEXABLE = SITE.allowIndexing && process.env.VERCEL_ENV === "production";

/** Per-page metadata with canonical URL and Open Graph (PRD §10). */
export function pageMeta({ title, description, path, type = "website", noindex = false }: {
  title?: string;
  description?: string;
  path: string;
  /** "article" for demo pages, "profile" for About, "website" for the rest. */
  type?: "website" | "article" | "profile";
  /** true for pages that must stay out of search, e.g. demos not yet approved. */
  noindex?: boolean;
}): Metadata {
  const t = title ? `${title} | ${SITE.name}` : SITE.title;
  const d = description ?? SITE.description;
  return {
    title: t,
    description: d,
    // The canonical never carries query strings, so /playground?filter=… counts as /playground.
    alternates: { canonical: path },
    openGraph: { title: t, description: d, url: path, type, locale: SITE.locale, siteName: SITE.name },
    twitter: { card: "summary_large_image", title: t, description: d },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

/** Person + ProfilePage + WebSite (copydeck 0.6). sameAs only lists configured profiles. */
export function jsonLd() {
  const sameAs = SOCIAL.map((s) => s.url).filter(Boolean);
  const person = {
    "@type": "Person",
    "@id": `${SITE.url}/#person`,
    name: SITE.name,
    jobTitle: "Senior Digital Art Director",
    worksFor: { "@type": "Organization", name: "Ogilvy", url: "https://www.ogilvy.com" },
    address: { "@type": "PostalAddress", addressLocality: "Montreal", addressRegion: "QC", addressCountry: "CA" },
    knowsLanguage: ["en", "fr"],
    knowsAbout: [
      "Digital art direction", "UI design", "UX design", "Design systems", "Accessibility (WCAG)",
      "Information architecture", "Healthcare communications", "Pharmaceutical marketing", "Interactive visual aids",
    ],
    email: `mailto:${SITE.email}`,
    url: SITE.url,
    image: `${SITE.url}/images/portrait.jpg`,
    description: ABOUT.p1,
    ...(sameAs.length ? { sameAs } : {}),
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      person,
      { "@type": "WebSite", "@id": `${SITE.url}/#website`, url: SITE.url, name: SITE.name, description: SITE.tagline, inLanguage: "en-CA", publisher: { "@id": `${SITE.url}/#person` } },
      { "@type": "ProfilePage", "@id": `${SITE.url}/#profile`, url: SITE.url, name: SITE.title, mainEntity: { "@id": `${SITE.url}/#person` }, isPartOf: { "@id": `${SITE.url}/#website` } },
    ],
  };
}
