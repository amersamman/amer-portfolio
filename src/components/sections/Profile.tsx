import { about, education, experience, leadership, skills } from "@/content/experience";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StackLine } from "@/components/ui/StackLine";

export function About() {
  const current = experience[0];
  return (
    <section aria-labelledby="about-title" id="about" className="border-b border-line">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <SectionHeading id="about-title" index="02" eyebrow="About" title="Engineer first. Builder by habit." />
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className="max-w-2xl space-y-5 text-lg leading-relaxed text-fg-secondary">
            {about.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <dl className="h-fit divide-y divide-dashed divide-line border-y border-line">
            <div className="py-5">
              <dt className="font-mono text-xs text-fg-muted">Currently</dt>
              <dd className="mt-1 text-fg">
                {current.title}, {current.company}
              </dd>
            </div>
            <div className="py-5">
              <dt className="font-mono text-xs text-fg-muted">Studying</dt>
              <dd className="mt-1 text-fg">
                {education.degree.replace("Bachelor of Science", "B.S.")}, {education.school}
              </dd>
              <dd className="font-mono text-xs text-fg-muted">Graduating {education.graduation}</dd>
            </div>
            <div className="py-5">
              <dt className="font-mono text-xs text-fg-muted">Works across</dt>
              <dd className="mt-1 text-fg">Backend APIs · computer vision & ML · hardware-connected apps</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}

export function ExperienceSection() {
  return (
    <section aria-labelledby="experience-title" id="experience" className="border-b border-line bg-surface/40">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <SectionHeading id="experience-title" index="03" eyebrow="Experience" title="Professional experience" />
        {experience.map((job) => (
          <article
            key={job.company}
            className="grid gap-8 border-t border-line pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
          >
            <header>
              <p className="font-mono text-xs text-fg-muted">
                {job.start} – {job.end}
              </p>
              <h3 className="mt-2 text-xl font-semibold text-fg">{job.company}</h3>
              <p className="mt-1 text-fg-secondary">{job.title}</p>
              {job.credential ? (
                <p className="mt-4 font-mono text-xs text-fg-secondary">
                  <span className="text-fg-muted">clearance:</span> {job.credential}
                </p>
              ) : null}
            </header>
            <div>
              <ul className="space-y-3 text-base leading-relaxed text-fg-secondary">
                {job.bullets.map((b) => (
                  <li key={b} className="flex gap-3">
                    <span aria-hidden className="mt-2.5 size-1 shrink-0 rounded-full bg-accent" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                <StackLine items={job.technologies} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Skills() {
  return (
    <section aria-labelledby="skills-title" id="skills" className="border-b border-line">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <SectionHeading id="skills-title" index="04" eyebrow="Skills" title="Technical skills">
          The tools behind the work above, grouped by kind. No percentages, just what I&apos;ve used.
        </SectionHeading>
        <dl className="grid gap-px overflow-hidden border-y border-line bg-line md:grid-cols-3">
          {skills.map((g) => (
            <div key={g.label} className="bg-bg p-6">
              <dt className="font-mono text-xs text-fg-muted">{g.label}</dt>
              <dd className="mt-3 text-base leading-relaxed text-fg">{g.items.join(" · ")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function EducationLeadership() {
  return (
    <section aria-labelledby="education-title" id="education" className="border-b border-line">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <SectionHeading id="education-title" index="05" eyebrow="Education & leadership" title="Learning, and helping others learn" />
        <div className="grid gap-10 lg:grid-cols-2">
          <article>
            <p className="font-mono text-xs text-fg-muted">Education</p>
            <h3 className="mt-3 text-xl font-semibold text-fg">{education.school}</h3>
            <p className="mt-1 text-fg-secondary">{education.degree}</p>
            <p className="mt-1 font-mono text-sm text-fg-muted">Graduating {education.graduation}</p>
          </article>
          {leadership.map((l) => (
            <article key={l.role}>
              <p className="font-mono text-xs text-fg-muted">Leadership</p>
              <h3 className="mt-3 text-xl font-semibold text-fg">{l.role}</h3>
              <p className="mt-1 text-fg-secondary">{l.organization}</p>
              <ul className="mt-4 space-y-2.5 text-base leading-relaxed text-fg-secondary">
                {l.bullets.map((b) => (
                  <li key={b} className="flex gap-3">
                    <span aria-hidden className="mt-2.5 size-1 shrink-0 rounded-full bg-fg-muted" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
