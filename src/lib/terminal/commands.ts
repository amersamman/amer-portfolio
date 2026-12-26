/*
 * Allowlisted command interpreter for the portfolio terminal.
 *
 * Input is tokenized and dispatched through a fixed table of commands. There
 * is no eval, no dynamic code, no network access, and no way to reach a real
 * shell: anything not in COMMANDS is "command not found".
 */

import { projects } from "@/content/projects";
import { site } from "@/content/site";
import {
  HOME,
  absolutePath,
  aboutText,
  experienceText,
  fileSize,
  formatPath,
  lookup,
  resolvePath,
  skillsText,
  type FsDir,
  type FsNode,
  type Path,
} from "./filesystem";

export type Tone = "default" | "muted" | "accent" | "dir" | "error" | "warn" | "heading";

export interface Segment {
  text: string;
  tone?: Tone;
  /** Only ever set from the allowlisted destinations below. */
  href?: string;
}

export type Line = Segment[];

export type LinkAction = { type: "navigate"; href: string } | { type: "external"; href: string };

export type TerminalAction = { type: "clear" } | { type: "close" } | LinkAction;

export interface CommandContext {
  fs: FsDir;
  cwd: Path;
  history: string[];
  now?: () => Date;
}

export interface CommandResult {
  lines: Line[];
  cwd?: Path;
  action?: TerminalAction;
}

export const MAX_INPUT_LENGTH = 256;

const t = (text: string, tone?: Tone, href?: string): Segment => ({ text, tone, href });
const line = (...segments: Segment[]): Line => segments;
const textLines = (text: string, tone?: Tone): Line[] => text.split("\n").map((l) => line(t(l, tone)));
const error = (text: string): CommandResult => ({ lines: [line(t(text, "error"))] });

export type TokenizeResult = { ok: true; tokens: string[] } | { ok: false; error: string };

/** Splits on whitespace and honours simple single/double quotes. No expansion. */
export function tokenize(input: string): TokenizeResult {
  const tokens: string[] = [];
  let current = "";
  let quote: '"' | "'" | null = null;
  let inToken = false;
  for (const ch of input) {
    if (quote) {
      if (ch === quote) quote = null;
      else current += ch;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      inToken = true;
      continue;
    }
    if (/\s/.test(ch)) {
      if (inToken) {
        tokens.push(current);
        current = "";
        inToken = false;
      }
      continue;
    }
    current += ch;
    inToken = true;
  }
  if (quote) return { ok: false, error: "unterminated quote" };
  if (inToken) tokens.push(current);
  return { ok: true, tokens };
}

interface CommandSpec {
  usage: string;
  description: string;
  run: (args: string[], ctx: CommandContext) => CommandResult;
}

function nodeLabel(node: FsNode): Segment {
  return node.type === "dir" ? t(`${node.name}/`, "dir") : t(node.name, node.name.startsWith(".") ? "muted" : "default");
}

function sortedChildren(dirNode: FsDir, all: boolean): FsNode[] {
  return dirNode.children
    .filter((c) => all || !c.name.startsWith("."))
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name));
}

function longEntry(node: FsNode, name?: string): Line {
  const perms = node.type === "dir" ? "drwxr-xr-x" : "-rw-r--r--";
  const size = fileSize(node);
  const sizeText = (size === null ? (node.type === "dir" ? "-" : "pdf") : String(size)).padStart(6);
  const label = name ? t(name, "dir") : nodeLabel(node);
  return line(t(`${perms}  ${site.handle}  ${sizeText}  `, "muted"), label);
}

function ls(args: string[], ctx: CommandContext): CommandResult {
  let all = false;
  let long = false;
  const targets: string[] = [];
  for (const arg of args) {
    if (arg.startsWith("-") && arg.length > 1) {
      for (const flag of arg.slice(1)) {
        if (flag === "a") all = true;
        else if (flag === "l") long = true;
        else
          return {
            lines: [line(t(`ls: invalid option -- '${flag}'`, "error")), line(t("usage: ls [-la] [path ...]", "muted"))],
          };
      }
    } else targets.push(arg);
  }
  if (targets.length === 0) targets.push("");

  const out: Line[] = [];
  targets.forEach((target, i) => {
    const path = resolvePath(ctx.cwd, target);
    const found = path ? lookup(ctx.fs, path) : { ok: false as const, error: "not-found" as const };
    if (!found.ok) {
      out.push(line(t(`ls: cannot access '${target}': No such file or directory`, "error")));
      return;
    }
    if (targets.length > 1) {
      if (i > 0) out.push(line(t("")));
      out.push(line(t(`${target}:`, "heading")));
    }
    const node = found.node;
    if (node.type === "file") {
      out.push(long ? longEntry(node) : line(nodeLabel(node)));
      return;
    }
    const children = sortedChildren(node, all);
    if (long) {
      out.push(line(t(`total ${children.length}`, "muted")));
      if (all) {
        out.push(longEntry(node, "./"));
        out.push(longEntry(node, "../"));
      }
      for (const c of children) out.push(longEntry(c));
    } else {
      const labels: Segment[] = [];
      if (all) labels.push(t("./", "dir"), t("  "), t("../", "dir"), t("  "));
      children.forEach((c, idx) => {
        if (idx > 0) labels.push(t("  "));
        labels.push(nodeLabel(c));
      });
      if (labels.length) out.push(labels);
    }
  });
  return { lines: out };
}

function cd(args: string[], ctx: CommandContext): CommandResult {
  if (args.length > 1) return error("cd: too many arguments");
  const target = args[0] ?? "~";
  const path = resolvePath(ctx.cwd, target);
  if (!path) return error(`cd: no such file or directory: ${target}`);
  const found = lookup(ctx.fs, path);
  if (!found.ok) {
    return error(
      found.error === "not-dir" ? `cd: not a directory: ${target}` : `cd: no such file or directory: ${target}`,
    );
  }
  if (found.node.type !== "dir") return error(`cd: not a directory: ${target}`);
  return { lines: [], cwd: path };
}

function cat(args: string[], ctx: CommandContext): CommandResult {
  if (args.length === 0) return error("cat: missing file operand");
  const out: Line[] = [];
  for (const target of args) {
    const path = resolvePath(ctx.cwd, target);
    const found = path ? lookup(ctx.fs, path) : null;
    if (!found || !found.ok) {
      out.push(line(t(`cat: ${target}: No such file or directory`, "error")));
    } else if (found.node.type === "dir") {
      out.push(line(t(`cat: ${target}: Is a directory`, "error")));
    } else if (found.node.binary) {
      out.push(line(t(`cat: ${target}: binary file. Try `, "error"), t(`open ${target}`, "accent")));
    } else {
      out.push(...textLines(found.node.content));
    }
  }
  return { lines: out };
}

function tree(args: string[], ctx: CommandContext): CommandResult {
  if (args.length > 1) return error("tree: too many arguments");
  const target = args[0] ?? "";
  const path = resolvePath(ctx.cwd, target);
  const found = path ? lookup(ctx.fs, path) : null;
  if (!found || !found.ok || !path) return error(`tree: ${target}: No such file or directory`);
  if (found.node.type !== "dir") return { lines: [line(nodeLabel(found.node))] };

  const out: Line[] = [line(t(target || formatPath(path), "dir"))];
  let dirs = 0;
  let files = 0;
  const walk = (node: FsDir, prefix: string) => {
    const children = sortedChildren(node, false);
    children.forEach((child, i) => {
      const last = i === children.length - 1;
      out.push(line(t(`${prefix}${last ? "└── " : "├── "}`, "muted"), nodeLabel(child)));
      if (child.type === "dir") {
        dirs++;
        walk(child, `${prefix}${last ? "    " : "│   "}`);
      } else files++;
    });
  };
  walk(found.node, "");
  out.push(line(t("")));
  out.push(line(t(`${dirs} ${dirs === 1 ? "directory" : "directories"}, ${files} ${files === 1 ? "file" : "files"}`, "muted")));
  return { lines: out };
}

/**
 * The only places `open` can go. Anything else is refused.
 */
export function resolveOpenTarget(target: string, ctx: CommandContext): LinkAction | null {
  const key = target.toLowerCase().replace(/\/+$/, "");
  const named: Record<string, LinkAction> = {
    home: { type: "navigate", href: "/" },
    work: { type: "navigate", href: "/#work" },
    projects: { type: "navigate", href: "/#work" },
    about: { type: "navigate", href: "/#about" },
    experience: { type: "navigate", href: "/#experience" },
    skills: { type: "navigate", href: "/#skills" },
    contact: { type: "navigate", href: "/#contact" },
    resume: { type: "navigate", href: "/resume" },
    linktree: { type: "external", href: site.contact.linktree },
    email: { type: "external", href: `mailto:${site.contact.email}` },
  };
  // Own-property checks only: `open constructor` must not reach Object.prototype.
  if (Object.hasOwn(named, key)) return named[key];

  const slug = projects.find((p) => p.slug === key);
  if (slug) return { type: "navigate", href: `/projects/${slug.slug}` };

  // Paths inside the simulated home directory map onto site routes.
  const path = resolvePath(ctx.cwd, target);
  if (!path) return null;
  const found = lookup(ctx.fs, path);
  if (!found.ok) return null;
  const rel = absolutePath(path).replace(absolutePath(HOME), "");
  const projectMatch = rel.match(/^\/projects\/([a-z0-9-]+)(\/README\.md)?$/);
  if (projectMatch) return { type: "navigate", href: `/projects/${projectMatch[1]}` };
  const fileRoutes: Record<string, LinkAction> = {
    "": { type: "navigate", href: "/" },
    "/projects": { type: "navigate", href: "/#work" },
    "/resume.pdf": { type: "external", href: site.resumePdf },
    "/about.txt": named.about,
    "/skills.txt": named.skills,
    "/experience.txt": named.experience,
    "/contact.txt": named.contact,
  };
  return Object.hasOwn(fileRoutes, rel) ? fileRoutes[rel] : null;
}

function open(args: string[], ctx: CommandContext): CommandResult {
  if (args.length !== 1) {
    return {
      lines: [
        line(t("usage: open <destination>", "error")),
        line(t("try: open onetap · open resume · open contact · open linktree", "muted")),
      ],
    };
  }
  const action = resolveOpenTarget(args[0], ctx);
  if (!action) {
    return {
      lines: [
        line(t(`open: unsupported destination: ${args[0]}`, "error")),
        line(t("supported: home, work, about, experience, skills, contact, resume, linktree, email,", "muted")),
        line(t(`           ${projects.map((p) => p.slug).join(", ")}, or a path in ~`, "muted")),
      ],
    };
  }
  return { lines: [line(t(`opening ${action.href} …`, "muted"))], action };
}

function projectsCmd(): CommandResult {
  const out: Line[] = [];
  for (const p of projects) {
    out.push(line(t(p.name, "heading"), t(`  ${p.status.label}`, "muted")));
    out.push(line(t(`  ${p.summary}`)));
    out.push(line(t("  → ", "muted"), t(`open ${p.slug}`, "accent"), t("  or  ", "muted"), t(`cat ~/projects/${p.slug}/README.md`, "accent")));
  }
  return { lines: out };
}

function contactCmd(): CommandResult {
  const lines: Line[] = [
    line(t("Email     ", "muted"), t(site.contact.email, "accent", `mailto:${site.contact.email}`)),
    line(t("Linktree  ", "muted"), t(site.contact.linktree, "accent", site.contact.linktree)),
  ];
  for (const extra of site.contact.extra) {
    lines.push(line(t(`${extra.label.padEnd(10)}`, "muted"), t(extra.href, "accent", extra.href)));
  }
  if (site.contact.showPhone) lines.push(line(t("Phone     ", "muted"), t(site.contact.phone)));
  lines.push(line(t("Resume    ", "muted"), t(site.resumePdf, "accent", site.resumePdf)));
  return { lines };
}

export const COMMANDS: Record<string, CommandSpec> = {
  help: {
    usage: "help",
    description: "Show available commands",
    run: () => {
      const width = Math.max(...Object.values(COMMANDS).map((c) => c.usage.length)) + 2;
      return {
        lines: [
          line(t("Simulated portfolio shell. Commands run in your browser against an in-memory filesystem.", "muted")),
          line(t("")),
          ...Object.values(COMMANDS).map((c) => line(t(c.usage.padEnd(width), "accent"), t(c.description))),
          line(t("")),
          line(t("Tips: ↑/↓ for history, Tab to complete, Esc to close.", "muted")),
        ],
      };
    },
  },
  ls: { usage: "ls [-la] [path]", description: "List directory contents", run: ls },
  cd: { usage: "cd [path]", description: "Change directory (supports .., ~, /)", run: cd },
  pwd: {
    usage: "pwd",
    description: "Print working directory",
    run: (_args, ctx) => ({ lines: [line(t(absolutePath(ctx.cwd)))] }),
  },
  cat: { usage: "cat <file>", description: "Print a file", run: cat },
  tree: { usage: "tree [path]", description: "Show the directory hierarchy", run: tree },
  whoami: {
    usage: "whoami",
    description: "Who you're talking to",
    run: () => ({ lines: [line(t(site.handle, "accent"), t(` — ${site.name}, ${site.role}`))] }),
  },
  about: { usage: "about", description: "Short introduction", run: () => ({ lines: textLines(aboutText()) }) },
  projects: { usage: "projects", description: "List featured projects", run: projectsCmd },
  experience: {
    usage: "experience",
    description: "Experience, leadership, education",
    run: () => ({ lines: textLines(experienceText()) }),
  },
  skills: {
    usage: "skills",
    description: "Technical skills by category",
    run: () => ({ lines: textLines(skillsText()) }),
  },
  contact: { usage: "contact", description: "Public contact methods", run: contactCmd },
  resume: {
    usage: "resume",
    description: "Open the resume",
    run: () => ({ lines: [line(t("opening /resume …", "muted"))], action: { type: "navigate", href: "/resume" } }),
  },
  open: { usage: "open <target>", description: "Open a page, project, or link", run: open },
  echo: { usage: "echo <text>", description: "Print text", run: (args) => ({ lines: [line(t(args.join(" ")))] }) },
  history: {
    usage: "history",
    description: "Commands from this session",
    run: (_args, ctx) => ({
      lines: ctx.history.map((h, i) => line(t(`${String(i + 1).padStart(4)}  `, "muted"), t(h))),
    }),
  },
  date: {
    usage: "date",
    description: "Current date (your device clock)",
    run: (_args, ctx) => ({ lines: [line(t((ctx.now ?? (() => new Date()))().toString()))] }),
  },
  clear: { usage: "clear", description: "Clear the screen", run: () => ({ lines: [], action: { type: "clear" } }) },
  exit: {
    usage: "exit",
    description: "Close the terminal",
    run: () => ({ lines: [], action: { type: "close" } }),
  },
};

export const COMMAND_NAMES = Object.keys(COMMANDS);

/*
 * Real commands visitors will reasonably try. They are recognised so the
 * shell can explain why it won't run them, instead of a bare "not found".
 * Nothing in this table executes anything.
 */
const READ_ONLY = ["rm", "rmdir", "mv", "cp", "touch", "mkdir", "chmod", "chown", "ln", "dd", "truncate"];
const EDITORS = ["vim", "vi", "nvim", "nano", "emacs", "code", "ed"];
const PROGRAMS = [
  "ssh", "curl", "wget", "ping", "git", "npm", "npx", "node", "python", "python3", "pip", "brew", "apt",
  "apt-get", "bash", "sh", "zsh", "fish", "kill", "killall", "ps", "top", "htop", "ifconfig", "nc", "telnet",
  "make", "gcc", "docker", "eval", "exec", "source", "env", "export", "printenv", "shutdown", "reboot",
];

function refused(name: string, args: string[]): CommandResult | null {
  const why = (msg: string, hint?: Line): CommandResult => ({
    lines: [line(t(`${name}: `, "warn"), t(msg, "warn")), ...(hint ? [hint] : [])],
  });
  const help = line(t("Type ", "muted"), t("help", "accent"), t(" to see what this shell can do.", "muted"));
  if (name === "sudo") {
    return why(
      args.length ? `nice try. There's no root here; "${args.join(" ")}" stays unrun.` : "nice try. There's no root here.",
      line(t("It's a portfolio, not a server.", "muted")),
    );
  }
  if (READ_ONLY.includes(name)) return why("read-only filesystem. Nothing here can be changed.", help);
  if (EDITORS.includes(name)) {
    return why("no editors in this shell.", line(t("Read files with ", "muted"), t("cat <file>", "accent"), t(" instead.", "muted")));
  }
  if (PROGRAMS.includes(name)) return why("not available. This shell can't run programs or reach the network.", help);
  if (name === "man") return why("no manual entries.", help);
  if (name === "cls") return why("this isn't Windows, but I know what you meant.", line(t("Try ", "muted"), t("clear", "accent")));
  return null;
}

function editDistance(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      // Count adjacent swaps ("histroy") as one edit.
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
    }
  }
  return dp[a.length][b.length];
}

export function suggestCommand(name: string): string | null {
  if (name.length < 2 || name.length > 20) return null;
  let best: string | null = null;
  let bestDist = Infinity;
  for (const c of COMMAND_NAMES) {
    const d = editDistance(name, c);
    if (d < bestDist) {
      best = c;
      bestDist = d;
    }
  }
  return bestDist <= (name.length <= 3 ? 1 : 2) ? best : null;
}

function run(input: string, ctx: CommandContext): CommandResult {
  if (input.length > MAX_INPUT_LENGTH) {
    return error(`input too long (max ${MAX_INPUT_LENGTH} characters)`);
  }
  const parsed = tokenize(input);
  if (!parsed.ok) return error(`parse error: ${parsed.error}`);
  const [rawName, ...args] = parsed.tokens;
  if (!rawName) return { lines: [] };
  const name = rawName.toLowerCase();
  const spec = Object.hasOwn(COMMANDS, name) ? COMMANDS[name] : undefined;
  if (spec) return spec.run(args, ctx);

  const refusal = refused(name, args);
  if (refusal) return refusal;

  const suggestion = suggestCommand(name);
  return {
    lines: [
      line(t(`command not found: ${rawName}`, "error")),
      suggestion
        ? line(t("Did you mean ", "muted"), t(suggestion, "accent"), t("?", "muted"))
        : line(t("Type ", "muted"), t("help", "accent"), t(" to see available commands.", "muted")),
    ],
  };
}

/**
 * Entry point. Never throws: if anything unexpected happens the visitor sees
 * a calm one-line message and the session keeps working.
 */
export function execute(input: string, ctx: CommandContext): CommandResult {
  try {
    return run(String(input), ctx);
  } catch {
    return {
      lines: [line(t("amer-sh: that one tripped me up. The shell is fine; try another command.", "warn"))],
    };
  }
}
