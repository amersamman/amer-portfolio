/*
 * Simulated, read-only, in-memory filesystem for the portfolio terminal.
 *
 * It is generated from the same content modules the website renders, so the
 * terminal and the site cannot contradict each other. It has no relationship
 * to any real file on the server or the visitor's machine.
 */

import { about, education, experience, leadership, skills } from "@/content/experience";
import { projects } from "@/content/projects";
import { site } from "@/content/site";

export interface FsFile {
  type: "file";
  name: string;
  content: string;
  /** Binary files can't be `cat`-ed; they can be opened. */
  binary?: boolean;
}

export interface FsDir {
  type: "dir";
  name: string;
  children: FsNode[];
}

export type FsNode = FsFile | FsDir;

export type Path = string[];

export const HOME: Path = ["home", site.handle];

const file = (name: string, content: string, extra?: Partial<FsFile>): FsFile => ({
  type: "file",
  name,
  content,
  ...extra,
});

const dir = (name: string, children: FsNode[]): FsDir => ({ type: "dir", name, children });

export function aboutText(): string {
  return [`${site.name} — ${site.role}`, "", ...about.flatMap((p) => [p, ""])].join("\n").trimEnd();
}

export function skillsText(): string {
  return skills.map((g) => `${g.label}\n  ${g.items.join(", ")}`).join("\n\n");
}

export function experienceText(): string {
  const jobs = experience.map((e) =>
    [
      e.company,
      `${e.title} · ${e.start} – ${e.end}`,
      e.credential ? e.credential : null,
      `Stack: ${e.technologies.join(", ")}`,
      "",
      ...e.bullets.map((b) => `- ${b}`),
    ]
      .filter((l) => l !== null)
      .join("\n"),
  );
  const lead = leadership.map((l) =>
    [`${l.role} · ${l.organization}`, ...l.bullets.map((b) => `- ${b}`)].join("\n"),
  );
  const edu = `${education.school}\n${education.degree} · ${education.graduation}`;
  return [...jobs, "", "LEADERSHIP", ...lead, "", "EDUCATION", edu].join("\n");
}

export function contactText(): string {
  const lines = [`Email     ${site.contact.email}`, `Linktree  ${site.contact.linktree}`];
  for (const extra of site.contact.extra) lines.push(`${extra.label.padEnd(9)} ${extra.href}`);
  if (site.contact.showPhone) lines.push(`Phone     ${site.contact.phone}`);
  lines.push(`Resume    ${site.resumePdf}`);
  return lines.join("\n");
}

export function buildFilesystem(): FsDir {
  const home = dir(site.handle, [
    file(
      ".motd",
      "Thanks for poking around. Everything here is simulated in your browser.\nNothing you type runs on a real machine.",
    ),
    file("about.txt", aboutText()),
    file("skills.txt", skillsText()),
    file("experience.txt", experienceText()),
    file("contact.txt", contactText()),
    dir(
      "projects",
      projects.map((p) => dir(p.slug, [file("README.md", p.readme)])),
    ),
    file("resume.pdf", "", { binary: true }),
  ]);
  return dir("", [dir("home", [home])]);
}

/** Resolve `input` against `cwd`. Handles `/`, `~`, `.`, `..`, and repeated slashes. */
export function resolvePath(cwd: Path, input: string): Path | null {
  if (input === "" || input === undefined) return [...cwd];
  let base: Path;
  let rest = input;
  if (input.startsWith("/")) {
    base = [];
  } else if (input === "~" || input.startsWith("~/")) {
    base = [...HOME];
    rest = input.slice(1);
  } else if (input.startsWith("~")) {
    return null; // ~otheruser is not supported
  } else {
    base = [...cwd];
  }
  for (const seg of rest.split("/")) {
    if (seg === "" || seg === ".") continue;
    if (seg === "..") base.pop();
    else base.push(seg);
  }
  return base;
}

export type LookupResult =
  | { ok: true; node: FsNode }
  | { ok: false; error: "not-found" | "not-dir" };

export function lookup(root: FsDir, path: Path): LookupResult {
  let node: FsNode = root;
  for (const seg of path) {
    if (node.type !== "dir") return { ok: false, error: "not-dir" };
    const next: FsNode | undefined = node.children.find((c) => c.name === seg);
    if (!next) return { ok: false, error: "not-found" };
    node = next;
  }
  return { ok: true, node };
}

export function formatPath(path: Path): string {
  const isHome = HOME.every((seg, i) => path[i] === seg);
  if (isHome && path.length >= HOME.length) {
    const rest = path.slice(HOME.length);
    return rest.length ? `~/${rest.join("/")}` : "~";
  }
  return `/${path.join("/")}`;
}

export function absolutePath(path: Path): string {
  return `/${path.join("/")}`;
}

export function fileSize(node: FsNode): number | null {
  if (node.type === "dir") return null;
  if (node.binary) return null;
  return new TextEncoder().encode(node.content).length;
}

/** Window title, like a real terminal: `amer@samman: ~/projects`. */
export function titleFor(cwd: Path): string {
  return `${site.handle}@${site.host}: ${formatPath(cwd)}`;
}

export function promptFor(cwd: Path): string {
  return `${site.handle}@${site.host}:${formatPath(cwd)}$`;
}
