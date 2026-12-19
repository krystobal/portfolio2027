import type { Metadata } from "next";
import { SITE, SOCIAL, ABOUT } from "@/content/site";

/** Per-page metadata with canonical URL and Open Graph (PRD §10). */
export function pageMeta({ title, description, path }: { title?: string; description?: string; path: string }): Metadata {
  const t = title ? `${title} | ${SITE.name}` : SITE.title;
  const d = description ?? SITE.description;
  return {
    title: t,
    description: d,
    alternates: { canonical: path },
    openGraph: { title: t, description: d, url: path, type: "profile", locale: SITE.locale, siteName: SITE.name },
    twitter: { card: "summary_large_image", title: t, description: d },
  };
}

/** Person + ProfilePage + WebSite (copydeck 0.6). sameAs only lists configured profiles. */
export function jsonLd() {
  const sameAs = SOCIAL.map((s) => s.url).filter(Boolean);
  const person = {
    "@type": "Person",
    "@id": `${SITE.url}/#person`,
    name: SITE.name,
    jobTitle: "Senior Art Director",
    worksFor: { "@type": "Organization", name: "Ogilvy" },
    address: { "@type": "PostalAddress", addressLocality: "Montreal", addressRegion: "QC", addressCountry: "CA" },
    knowsLanguage: ["en", "fr"],
    knowsAbout: ["Art direction", "UI design", "UX design", "Design systems", "Accessibility (WCAG)", "Healthcare communications", "Information architecture"],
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
