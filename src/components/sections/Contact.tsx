import Link from "next/link";
import { site } from "@/content/site";
import { Arrow, ButtonLink, ExternalIcon } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";

export function Contact() {
  return (
    <section aria-labelledby="contact-title" id="contact" className="relative overflow-hidden">
      <div aria-hidden className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_bottom,black_10%,transparent_60%)]" />
      <div className="relative mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32">
        <p className="font-mono text-xs tracking-widest text-fg-muted uppercase">
          <span className="text-accent">06</span> / Contact
        </p>
        <h2 id="contact-title" className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-balance text-fg sm:text-6xl">
          Have something worth building? <span className="text-fg-muted">Let&apos;s talk.</span>
        </h2>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-fg-secondary">
          I&apos;m always glad to talk about software engineering, collaboration, and interesting problems. Email is the
          best way to reach me.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <ButtonLink href={`mailto:${site.contact.email}`} variant="primary" className="font-mono">
            {site.contact.email}
          </ButtonLink>
          <CopyButton value={site.contact.email} label="Copy email" />
        </div>
        <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm">
          <li>
            <a
              href={site.contact.linktree}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 text-fg-secondary hover:text-fg"
            >
              Linktree <ExternalIcon />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
          {site.contact.extra.map((link) => (
            <li key={link.href}>
              <a href={link.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 text-fg-secondary hover:text-fg">
                {link.label} <ExternalIcon />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
          <li>
            <Link href="/resume" className="inline-flex min-h-11 items-center gap-1.5 text-fg-secondary hover:text-fg">
              Resume <Arrow />
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
