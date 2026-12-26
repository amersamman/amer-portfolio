import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdjacentProjects, getProject, projects } from "@/content/projects";
import { site } from "@/content/site";
import { BreakdownPanel } from "@/components/projects/BreakdownPanel";
import { ProjectVisual } from "@/components/projects/ProjectVisual";
import { StatusStamp } from "@/components/ui/Stamp";
import { StackLine } from "@/components/ui/StackLine";
import { Arrow } from "@/components/ui/Button";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return {
    title: project.name,
    description: project.seoDescription,
    ...(site.url ? { alternates: { canonical: `/projects/${project.slug}` } } : {}),
    openGraph: {
      title: `${project.name} · ${site.name}`,
      description: project.seoDescription,
      type: "article",
    },
    twitter: { title: `${project.name} · ${site.name}`, description: project.seoDescription },
  };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const { prev, next } = getAdjacentProjects(project.slug);

  return (
    <article>
      <header className="border-b border-line">
        <div className="mx-auto max-w-6xl px-4 pt-10 pb-14 sm:px-6 sm:pt-14 sm:pb-20">
          <nav aria-label="Breadcrumb" className="font-mono text-xs text-fg-muted">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="inline-flex min-h-11 items-center hover:text-fg">
                  ~
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li>
                <Link href="/#work" className="inline-flex min-h-11 items-center hover:text-fg">
                  projects
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-fg-secondary">
                {project.slug}
              </li>
            </ol>
          </nav>
          <p className="mt-6 font-mono text-xs text-fg-muted">{project.category}</p>
          <h1 className="mt-3 max-w-4xl text-4xl font-semibold tracking-tight text-balance text-fg sm:text-6xl">
            {project.name}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-fg-secondary">{project.description}</p>

          <dl className="mt-10 grid gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            <div className="bg-bg p-4">
              <dt className="font-mono text-xs text-fg-muted">Role</dt>
              <dd className="mt-1 text-fg">{project.role}</dd>
            </div>
            <div className="bg-bg p-4">
              <dt className="font-mono text-xs text-fg-muted">Context</dt>
              <dd className="mt-1 text-fg">{project.context ?? "Independent project"}</dd>
            </div>
            <div className="bg-bg p-4">
              <dt className="font-mono text-xs text-fg-muted">Status</dt>
              <dd className="mt-2.5">
                <StatusStamp status={project.status} />
              </dd>
            </div>
            <div className="bg-bg p-4">
              <dt className="font-mono text-xs text-fg-muted">Stack</dt>
              <dd className="mt-1 text-sm text-fg">{project.technologies.join(", ")}</dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-16">
          <nav aria-label="On this page" className="hidden lg:block">
            <ol className="sticky top-24 space-y-1 border-l border-line font-mono text-xs">
              {[{ id: "contributions", title: "My contributions" }, { id: "status", title: "What's real" }, ...project.sections].map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="-ml-px block border-l border-transparent py-1.5 pl-4 text-fg-muted hover:border-fg-muted hover:text-fg">
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="min-w-0 space-y-16">
            <section aria-labelledby="contributions">
              <h2 id="contributions" className="text-2xl font-semibold tracking-tight text-fg">
                My contributions
              </h2>
              <ul className="mt-5 space-y-3 text-base leading-relaxed text-fg-secondary">
                {project.contributions.individual.map((c) => (
                  <li key={c} className="flex gap-3">
                    <span aria-hidden className="mt-2.5 size-1 shrink-0 rounded-full bg-accent" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
              {project.contributions.team ? (
                <div className="mt-6 border-l-2 border-line-strong pl-4">
                  <p className="font-mono text-xs text-fg-muted">Team contributions</p>
                  <ul className="mt-2 space-y-2 text-sm leading-relaxed text-fg-secondary">
                    {project.contributions.team.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>

            <section aria-labelledby="status">
              <h2 id="status" className="text-2xl font-semibold tracking-tight text-fg">
                What&apos;s real
              </h2>
              <p className="mt-2 text-sm text-fg-muted">What was built, what&apos;s still in progress, and what&apos;s only proposed.</p>
              <div className="mt-5">
                <BreakdownPanel breakdown={project.breakdown} />
              </div>
            </section>

            {project.sections.map((s) => (
              <section key={s.id} aria-labelledby={s.id}>
                <h2 id={s.id} className="text-2xl font-semibold tracking-tight text-fg">
                  {s.title}
                </h2>
                {s.paragraphs ? (
                  <div className="mt-4 max-w-3xl space-y-4 text-base leading-relaxed text-fg-secondary">
                    {s.paragraphs.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </div>
                ) : null}
                {s.bullets ? (
                  <ul className="mt-4 max-w-3xl space-y-2.5 text-base leading-relaxed text-fg-secondary">
                    {s.bullets.map((b) => (
                      <li key={b} className="flex gap-3">
                        <span aria-hidden className="mt-2.5 size-1 shrink-0 rounded-full bg-fg-muted" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {s.visual ? (
                  <div className="mt-8">
                    <ProjectVisual name={s.visual} />
                  </div>
                ) : null}
                {s.note ? <p className="mt-3 font-mono text-[11px] leading-relaxed text-fg-muted">{s.note}</p> : null}
              </section>
            ))}

            <section aria-labelledby="technologies">
              <h2 id="technologies" className="text-2xl font-semibold tracking-tight text-fg">
                Technologies
              </h2>
              <div className="mt-4">
                <StackLine items={project.technologies} />
              </div>
            </section>
          </div>
        </div>
      </div>

      <nav aria-label="More projects" className="border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-px bg-line sm:grid-cols-2">
          {[
            { p: prev, label: "Previous project" },
            { p: next, label: "Next project" },
          ].map(({ p, label }, i) => (
            <Link
              key={label}
              href={`/projects/${p.slug}`}
              className={`group bg-bg px-4 py-10 transition-colors hover:bg-surface sm:px-6 ${i === 1 ? "sm:text-right" : ""}`}
            >
              <span className="font-mono text-xs text-fg-muted">{label}</span>
              <span className="mt-2 flex items-center gap-2 text-xl font-semibold text-fg group-hover:text-accent">
                {i === 0 ? <Arrow className="rotate-180" /> : null}
                <span className={i === 1 ? "sm:ml-auto" : ""}>{p.name}</span>
                {i === 1 ? <Arrow /> : null}
              </span>
            </Link>
          ))}
        </div>
      </nav>
    </article>
  );
}
