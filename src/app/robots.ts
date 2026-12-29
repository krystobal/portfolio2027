import type { MetadataRoute } from "next";
import { SITE } from "@/content/site";
import { INDEXABLE } from "@/lib/seo";

/** v3.7: uses INDEXABLE, so preview/staging deployments always answer “disallow”. */
export default function robots(): MetadataRoute.Robots {
  if (!INDEXABLE) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }], sitemap: `${SITE.url}/sitemap.xml`, host: SITE.url };
}
