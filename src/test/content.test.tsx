import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { projects, getProject } from "@/content/projects";
import { site } from "@/content/site";
import { Contact } from "@/components/sections/Contact";
import { visualNames } from "@/components/projects/ProjectVisual";
import { generateStaticParams } from "@/app/projects/[slug]/page";
import sitemap from "@/app/sitemap";

describe("projects", () => {
  it("features exactly the four requested projects", () => {
    expect(projects.map((p) => p.name)).toEqual([
      "Autonomous Drone Project",
      "Capital 01 Health",
      "Smart Plant Monitoring System",
      "OneTap",
    ]);
  });

  it("generates one static route per project", () => {
    expect(generateStaticParams()).toEqual(projects.map((p) => ({ slug: p.slug })));
    expect(getProject("wardogs")).toBeUndefined();
  });

  it("only references registered visuals", () => {
    for (const p of projects) for (const s of p.sections) if (s.visual) expect(visualNames).toContain(s.visual);
  });

  it("contains no GitHub links or excluded projects", () => {
    const json = JSON.stringify(projects).toLowerCase();
    for (const banned of ["github.com", "wardogs", "nova", "lumina"]) expect(json).not.toContain(banned);
  });

  it("has unique section ids per case study", () => {
    for (const p of projects) {
      const ids = [...p.sections.map((s) => s.id), "contributions", "status", "technologies"];
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
});

describe("contact and resume", () => {
  it("links to email, Linktree, and the resume, without the phone number", () => {
    const { container } = render(<Contact />);
    expect(screen.getByRole("link", { name: site.contact.email })).toHaveAttribute("href", `mailto:${site.contact.email}`);
    expect(screen.getByRole("link", { name: /Linktree/ })).toHaveAttribute("href", "https://linktr.ee/amersamman");
    expect(screen.getByRole("link", { name: /Resume/ })).toHaveAttribute("href", "/resume");
    expect(container.textContent).not.toContain(site.contact.phone);
  });

  it("serves the resume PDF from a stable path", () => {
    expect(site.resumePdf).toBe("/resume.pdf");
  });

  it("publishes no sitemap until a domain is configured", () => {
    if (!site.url) expect(sitemap()).toEqual([]);
  });
});
