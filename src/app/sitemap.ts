import type { MetadataRoute } from "next";
import { SITE } from "@/content/site";
import { DEMOS } from "@/content/demos";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = ["", "/about", "/playground", "/archive", "/colophon", "/privacy", ...DEMOS.map((d) => `/demos/${d.slug}`)];
  return pages.map((p) => ({ url: `${SITE.url}${p}`, lastModified: now, changeFrequency: "monthly", priority: p === "" ? 1 : p.startsWith("/demos") ? 0.8 : 0.6 }));
}
