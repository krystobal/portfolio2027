import type { MetadataRoute } from "next";
import { SITE } from "@/content/site";
import { DEMOS } from "@/content/demos";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const routes = ["", "/about", "/playground", "/colophon", "/archive", "/privacy", ...DEMOS.map((d) => `/demos/${d.slug}`)];
  return routes.map((r) => ({ url: `${SITE.url}${r}`, lastModified: now, changeFrequency: "monthly", priority: r === "" ? 1 : r.startsWith("/demos") ? 0.8 : 0.6 }));
}
