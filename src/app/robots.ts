import type { MetadataRoute } from "next";
import { SITE } from "@/content/site";

/** Preview mode: block every crawler. At launch (NEXT_PUBLIC_ALLOW_INDEXING=true): normal rules. */
export default function robots(): MetadataRoute.Robots {
  if (!SITE.allowIndexing) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/walkthrough/"] }], sitemap: `${SITE.url}/sitemap.xml`, host: SITE.url };
}
