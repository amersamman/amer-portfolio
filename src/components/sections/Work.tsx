import Link from "next/link";
import { projects } from "@/content/projects";
import type { Project, ProjectSlug } from "@/types/content";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StatusStamp } from "@/components/ui/Stamp";
import { StackLine } from "@/components/ui/StackLine";
import { Arrow } from "@/components/ui/Button";
import { DroneTracker } from "@/components/projects/DroneTracker";
import { InflationChart } from "@/components/projects/InflationChart";
import { PlantExplorer } from "@/components/smart-plant/PlantExplorer";
import { RewardsSimulator } from "@/components/onetap/RewardsSimulator";

function ProjectIntro({ project, index, note }: { project: Project; index: number; note?: string }) {
  return (
    <div>
      <div>
        <p className="flex items-baseline gap-4">
          <span
            aria-hidden
            className="text-6xl leading-none font-bold tracking-tight text-transparent select-none [-webkit-text-stroke:1px_var(--color-fg-muted)]"
          >
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="font-mono text-xs text-fg-muted">{project.category.toLowerCase()}</span>
        </p>
        <h3 className="mt-3 text-3xl font-semibold tracking-tight text-fg sm:text-4xl">{project.name}</h3>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
          <StatusStamp status={project.status} />
          {project.context ? <span className="font-mono text-xs text-fg-muted">{project.context}</span> : null}
        </div>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-fg-secondary">{project.description}</p>
        <div className="mt-5 max-w-xl">
          <StackLine items={project.technologies} />
        </div>
        <Link
          href={`/projects/${project.slug}`}
          className="group mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-fg underline decoration-line-strong underline-offset-[6px] hover:text-accent hover:decoration-accent"
        >
          Read the case study
          <span className="sr-only">: {project.name}</span>
          <Arrow className="transition-transform group-hover:translate-x-0.5" />
        </Link>
        {note ? (
          <p aria-hidden className="mt-6 hidden max-w-xs -rotate-2 font-hand text-2xl leading-tight text-ink lg:block">
            {note}
          </p>
        ) : null}
      </div>
    </div>
  );
}

const layouts: Record<ProjectSlug, (p: Project, i: number) => React.ReactNode> = {
  "autonomous-drone": (p, i) => (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center">
      <ProjectIntro project={p} index={i} note="← the box spots you. the drone does the rest." />
      <div>
        <DroneTracker />
        <p className="mt-3 text-xs text-fg-muted">Toy simulation of the follow idea, running in your browser. Not the project&apos;s code or footage.</p>
      </div>
    </div>
  ),
  "capital-01-health": (p, i) => (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center">
      <div className="lg:order-2">
        <ProjectIntro project={p} index={i} note="the hatched part is the bit nobody puts on the payslip." />
      </div>
      <div className="lg:order-1">
        <InflationChart />
        <p className="mt-3 text-xs text-fg-muted">Illustrative re-creation of the income-vs-inflation idea. It doesn&apos;t use the trained model.</p>
      </div>
    </div>
  ),
  "smart-plant": (p, i) => (
    <div className="space-y-12">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.6fr)] lg:items-end">
        <ProjectIntro project={p} index={i} />
        <p aria-hidden className="hidden rotate-2 font-hand text-2xl leading-tight text-ink lg:block">
          click any part on the board ↓<br />
          the wires light up where its data goes.
        </p>
      </div>
      <PlantExplorer headingLevel={4} />
    </div>
  ),
  onetap: (p, i) => (
    <div className="space-y-12">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.6fr)] lg:items-end">
        <ProjectIntro project={p} index={i} />
        <p aria-hidden className="hidden -rotate-2 font-hand text-2xl leading-tight text-ink lg:block">
          I built where the card meets the reader.<br />
          below: the bit that picks who pays. ↓
        </p>
      </div>
      <RewardsSimulator headingLevel={4} />
    </div>
  ),
};

export function Work() {
  return (
    <section aria-labelledby="work-title" id="work" className="border-b border-line">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <SectionHeading id="work-title" index="01" eyebrow="Selected work" title="Four projects. Each one does something.">
          Don&apos;t just read about them. Every project below has something you can poke at, and each one says exactly how
          far it got.
        </SectionHeading>
        <div className="divide-y divide-dashed divide-line">
          {projects.map((p, i) => (
            <article key={p.slug} aria-label={p.name} className="py-20 first:pt-6 last:pb-0 sm:py-28">
              {layouts[p.slug](p, i)}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
