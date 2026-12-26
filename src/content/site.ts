/**
 * Public identity and contact configuration. Every component and the
 * terminal read from here, so a change in one place updates the whole site.
 */

/** Keeps the origin and any path (a project site lives under /<repo>), minus the trailing slash. */
function normalizeSiteUrl(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return `${url.origin}${url.pathname.replace(/\/+$/, "")}`;
  } catch {
    return null;
  }
}

/** Mirrors `basePath` in next.config.ts. Plain hrefs (not next/link or the router) need it prefixed. */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH?.replace(/\/+$/, "") ?? "";

export const site = {
  name: "Amer Samman",
  handle: "amer",
  /** Shell prompt identity: renders as `amer@samman:~$`. */
  host: "samman",
  role: "Software Engineer",
  eyebrow: "Software Engineer · Technical Builder",
  headline: ["Building software", "that turns ideas", "into reality."],
  intro:
    "I'm a software engineer who enjoys solving complex problems and building practical products. My work spans full-stack development, AI and computer vision, and hardware-connected applications.",
  description:
    "Amer Samman is a software engineer building across enterprise backends, computer vision, machine learning, and hardware-connected applications.",

  /**
   * Production URL, e.g. https://example.com or https://user.github.io/repo. Leave unset until the domain
   * is live: canonical URLs and sitemap entries are only emitted when it is set.
   */
  url: normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),

  /** Replace public/resume.pdf to update the resume everywhere. */
  resumePdf: `${basePath}/resume.pdf`,

  contact: {
    email: "Amersamman2@gmail.com",
    linktree: "https://linktr.ee/amersamman",
    /**
     * Kept for completeness but never rendered. Set `showPhone` to true only
     * after explicit approval (PRD §12).
     */
    phone: "407-639-4157",
    showPhone: false,
    /** Add LinkedIn or other professional URLs here when available. */
    extra: [] as { label: string; href: string }[],
  },
} as const;

export const navLinks = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Experience", href: "/#experience" },
  { label: "Contact", href: "/#contact" },
] as const;
