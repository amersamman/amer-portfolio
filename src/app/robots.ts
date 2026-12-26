import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    // Only advertise a sitemap once a real domain is configured.
    ...(site.url ? { sitemap: `${site.url}/sitemap.xml` } : {}),
  };
}
