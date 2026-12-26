import type { MetadataRoute } from "next";
import { site } from "@/content/site";

// Prerendered at build time; required by the static export.
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    // Only advertise a sitemap once a real domain is configured.
    ...(site.url ? { sitemap: `${site.url}/sitemap.xml` } : {}),
  };
}
