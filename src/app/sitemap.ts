import type { MetadataRoute } from "next";
import { SITE } from "@/content/site";
import { DEMOS } from "@/content/demos";

/**
 * v3.7
 * - Only approved demos are listed (unapproved ones are also noindex on their page).
 * - Colophon removed.
 * - lastModified is a real date you update when content changes. Google ignores
 *   “now” on every build, because it changes even when nothing did.
 */
const UPDATED = new Date("2027-01-05");

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: { path: string; priority: number }[] = [
    { path: "", priority: 1 },
    { path: "/about", priority: 0.8 },
    ...DEMOS.filter((d) => d.approved).map((d) => ({ path: `/demos/${d.slug}`, priority: 0.8 })),
    { path: "/playground", priority: 0.6 },
    { path: "/archive", priority: 0.5 },
    { path: "/privacy", priority: 0.2 },
  ];
  return pages.map((p) => ({ url: `${SITE.url}${p.path}`, lastModified: UPDATED, changeFrequency: "monthly", priority: p.priority }));
}
