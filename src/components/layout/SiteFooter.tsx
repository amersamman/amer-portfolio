import Link from "next/link";
import { site } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 font-mono text-xs text-fg-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          © {new Date().getFullYear()} {site.name}. Built with Next.js and TypeScript.
        </p>
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          <li>
            <a className="inline-flex min-h-11 items-center hover:text-fg" href={`mailto:${site.contact.email}`}>
              Email
            </a>
          </li>
          <li>
            <a
              className="inline-flex min-h-11 items-center hover:text-fg"
              href={site.contact.linktree}
              target="_blank"
              rel="noopener noreferrer"
            >
              Linktree<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
          <li>
            <Link className="inline-flex min-h-11 items-center hover:text-fg" href="/resume">
              Resume
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
