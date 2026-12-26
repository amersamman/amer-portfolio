import type { Metadata } from "next";
import Link from "next/link";
import { education, experience, leadership, skills } from "@/content/experience";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Resume",
  description: `Resume of ${site.name}: software engineering experience at Humana Government Business, projects, skills, and education at the University of Central Florida.`,
  ...(site.url ? { alternates: { canonical: "/resume" } } : {}),
};

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`resume-${title}`} className="grid gap-4 border-t border-line py-10 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-10">
      <h2 id={`resume-${title}`} className="font-mono text-xs tracking-widest text-fg-muted uppercase">
        {title}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export default function ResumePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
      <header className="flex flex-col gap-6 pb-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs text-fg-muted">~/resume</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-fg sm:text-5xl">{site.name}</h1>
          <p className="mt-2 text-fg-secondary">{site.role}</p>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-sm">
            <a className="text-fg-secondary hover:text-fg" href={`mailto:${site.contact.email}`}>
              {site.contact.email}
            </a>
            <a className="text-fg-secondary hover:text-fg" href={site.contact.linktree} target="_blank" rel="noopener noreferrer">
              linktr.ee/amersamman<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href={site.resumePdf} variant="primary" download="Amer_Samman_Resume.pdf">
            Download PDF
          </ButtonLink>
          <ButtonLink href={site.resumePdf} variant="secondary" target="_blank" rel="noopener">
            Open PDF<span className="sr-only"> (opens in a new tab)</span>
          </ButtonLink>
        </div>
      </header>

      <Block title="Education">
        <h3 className="text-lg font-semibold text-fg">{education.school}</h3>
        <p className="text-fg-secondary">
          {education.degree} · {education.graduation}
        </p>
      </Block>

      <Block title="Experience">
        {experience.map((job) => (
          <div key={job.company}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg font-semibold text-fg">{job.company}</h3>
              <p className="font-mono text-sm text-fg-muted">
                {job.start} – {job.end}
              </p>
            </div>
            <p className="text-fg-secondary">
              {job.title}
              {job.credential ? ` · ${job.credential}` : ""}
            </p>
            <p className="mt-1 font-mono text-xs text-fg-muted">{job.technologies.join(" · ")}</p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-fg-secondary marker:text-fg-muted">
              {job.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
        ))}
      </Block>

      <Block title="Projects">
        <ul className="space-y-6">
          {projects.map((p) => (
            <li key={p.slug}>
              <h3 className="text-lg font-semibold text-fg">
                <Link href={`/projects/${p.slug}`} className="hover:text-accent">
                  {p.name}
                </Link>
              </h3>
              <p className="text-sm text-fg-secondary">
                {p.role}
                {p.context ? ` · ${p.context}` : ""} · {p.status.label}
              </p>
              <p className="mt-1 text-fg-secondary">{p.summary}</p>
            </li>
          ))}
        </ul>
      </Block>

      <Block title="Skills">
        <dl className="space-y-3">
          {skills.map((g) => (
            <div key={g.label}>
              <dt className="text-sm text-fg-muted">{g.label}</dt>
              <dd className="text-fg">{g.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </Block>

      <Block title="Leadership">
        {leadership.map((l) => (
          <div key={l.role}>
            <h3 className="text-lg font-semibold text-fg">{l.role}</h3>
            <p className="text-fg-secondary">{l.organization}</p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-fg-secondary marker:text-fg-muted">
              {l.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
        ))}
      </Block>
    </div>
  );
}
