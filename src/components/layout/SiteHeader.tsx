"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { navLinks, site } from "@/content/site";
import { buttonStyles } from "@/components/ui/Button";
import { useTerminal } from "@/components/terminal/TerminalProvider";

function TerminalIcon() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="m3 4.5 3 3-3 3M8 11.5h5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { open } = useTerminal();
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/85 backdrop-blur-md">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-ink"
      >
        Skip to content
      </a>
      <nav aria-label="Primary" className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="group flex min-h-11 items-center gap-2 font-mono text-sm text-fg">
          <span aria-hidden className="text-accent">~/</span>
          <span>{site.name.toLowerCase().replace(" ", ".")}</span>
          <span className="sr-only">, home</span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {navLinks.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="inline-flex min-h-11 items-center rounded-md px-3 text-sm text-fg-secondary transition-colors hover:text-fg"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 md:flex">
          <button type="button" onClick={open} aria-haspopup="dialog" className={`${buttonStyles.ghost} font-mono`}>
            <TerminalIcon />
            Terminal
          </button>
          <Link href="/resume" className={buttonStyles.secondary}>
            Resume
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-md text-fg-secondary hover:bg-elevated hover:text-fg md:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((v) => !v)}
        >
          <span className="sr-only">{menuOpen ? "Close menu" : "Open menu"}</span>
          <svg aria-hidden viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5">
            {menuOpen ? (
              <path d="M5 5l10 10M15 5 5 15" strokeLinecap="round" />
            ) : (
              <path d="M3 6h14M3 10h14M3 14h14" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </nav>

      <div id="mobile-menu" hidden={!menuOpen} className="border-t border-line bg-bg md:hidden">
        <ul className="mx-auto flex max-w-6xl flex-col px-4 py-3">
          {navLinks.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-12 items-center border-b border-line/60 text-base text-fg-secondary hover:text-fg"
              >
                {l.label}
              </Link>
            </li>
          ))}
          <li className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => {
                setMenuOpen(false);
                open();
              }}
              className={`${buttonStyles.secondary} font-mono`}
            >
              <TerminalIcon />
              Terminal
            </button>
            <Link href="/resume" onClick={() => setMenuOpen(false)} className={buttonStyles.primary}>
              Resume
            </Link>
          </li>
        </ul>
      </div>
    </header>
  );
}
