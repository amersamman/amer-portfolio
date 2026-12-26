import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { site } from "@/content/site";

// Prerendered at build time; required by the static export.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  // Sitemaps need absolute URLs; without a configured domain we publish none
  // rather than a placeholder.
  if (!site.url) return [];
  return [
    { url: `${site.url}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/resume`, changeFrequency: "monthly", priority: 0.8 },
    ...projects.map((p) => ({
      url: `${site.url}/projects/${p.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
