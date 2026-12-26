import { describe, expect, it } from "vitest";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { COMMAND_NAMES, execute, resolveOpenTarget, tokenize, type CommandContext, type Line } from "./commands";
import { HOME, buildFilesystem, formatPath, lookup, resolvePath } from "./filesystem";
import { complete, navigateHistory } from "./input";

const fs = buildFilesystem();
const ctx = (cwd = HOME, history: string[] = []): CommandContext => ({ fs, cwd, history });
const text = (lines: Line[]) => lines.map((l) => l.map((s) => s.text).join("")).join("\n");
const run = (input: string, cwd = HOME) => execute(input, ctx(cwd));

describe("tokenize", () => {
  it("splits on whitespace and collapses runs", () => {
    expect(tokenize("  ls   -la   projects ")).toEqual({ ok: true, tokens: ["ls", "-la", "projects"] });
  });
  it("honours quotes", () => {
    expect(tokenize(`echo "hello   world" 'x y'`)).toEqual({ ok: true, tokens: ["echo", "hello   world", "x y"] });
  });
  it("reports unterminated quotes", () => {
    expect(tokenize(`echo "oops`).ok).toBe(false);
  });
});

describe("path resolution", () => {
  it("resolves relative, absolute, home, and parent paths", () => {
    expect(resolvePath(HOME, "projects")).toEqual([...HOME, "projects"]);
    expect(resolvePath(HOME, "./projects/../projects/onetap")).toEqual([...HOME, "projects", "onetap"]);
    expect(resolvePath([...HOME, "projects"], "..")).toEqual(HOME);
    expect(resolvePath([...HOME, "projects"], "~")).toEqual(HOME);
    expect(resolvePath([...HOME, "projects"], "~/about.txt")).toEqual([...HOME, "about.txt"]);
    expect(resolvePath(HOME, "/home//amer/")).toEqual(HOME);
    expect(resolvePath(HOME, "../../../..")).toEqual([]);
    expect(resolvePath(HOME, "~root")).toBeNull();
  });
  it("formats prompt paths relative to home", () => {
    expect(formatPath(HOME)).toBe("~");
    expect(formatPath([...HOME, "projects"])).toBe("~/projects");
    expect(formatPath(["home"])).toBe("/home");
    expect(formatPath([])).toBe("/");
  });
  it("detects traversal through a file", () => {
    expect(lookup(fs, [...HOME, "about.txt", "x"])).toEqual({ ok: false, error: "not-dir" });
  });
});

describe("filesystem contents", () => {
  it("has a README for exactly the four featured projects", () => {
    const r = run("ls projects");
    const names = text(r.lines).split(/\s+/).filter(Boolean).sort();
    expect(names).toEqual(projects.map((p) => `${p.slug}/`).sort());
    expect(projects).toHaveLength(4);
  });
  it("reuses site content for files", () => {
    expect(text(run("cat contact.txt").lines)).toContain(site.contact.email);
    expect(text(run("cat projects/onetap/README.md").lines)).toContain("OneTap");
  });
  it("never exposes the phone number while showPhone is false", () => {
    expect(site.contact.showPhone).toBe(false);
    for (const cmd of ["cat contact.txt", "contact", "cat about.txt", "experience"]) {
      expect(text(run(cmd).lines)).not.toContain(site.contact.phone);
    }
  });
});

describe("commands", () => {
  it("pwd prints the absolute path", () => {
    expect(text(run("pwd").lines)).toBe("/home/amer");
  });

  it("ls hides dotfiles unless -a, and -l adds metadata", () => {
    expect(text(run("ls").lines)).not.toContain(".motd");
    expect(text(run("ls -a").lines)).toContain(".motd");
    const long = text(run("ls -la").lines);
    expect(long).toContain("drwxr-xr-x");
    expect(long).toContain(".motd");
    expect(text(run("ls -al").lines)).toBe(long);
    expect(text(run("ls -z").lines)).toContain("invalid option");
    expect(text(run("ls nope").lines)).toContain("No such file or directory");
  });

  it("cd navigates and reports errors", () => {
    expect(run("cd projects").cwd).toEqual([...HOME, "projects"]);
    expect(run("cd ..", [...HOME, "projects"]).cwd).toEqual(HOME);
    expect(run("cd", [...HOME, "projects"]).cwd).toEqual(HOME);
    expect(run("cd ~", ["home"]).cwd).toEqual(HOME);
    expect(run("cd /").cwd).toEqual([]);
    expect(text(run("cd about.txt").lines)).toBe("cd: not a directory: about.txt");
    expect(text(run("cd missing").lines)).toBe("cd: no such file or directory: missing");
    expect(run("cd missing").cwd).toBeUndefined();
  });

  it("cat handles files, directories, binaries, and missing paths", () => {
    expect(text(run("cat about.txt").lines)).toContain(site.name);
    expect(text(run("cat projects").lines)).toBe("cat: projects: Is a directory");
    expect(text(run("cat resume.pdf").lines)).toContain("binary file");
    expect(text(run("cat nope.txt").lines)).toBe("cat: nope.txt: No such file or directory");
    expect(text(run("cat").lines)).toBe("cat: missing file operand");
    expect(text(run("cat ../about.txt", [...HOME, "projects"]).lines)).toContain(site.name);
  });

  it("tree draws the hierarchy with a summary", () => {
    const out = text(run("tree").lines);
    expect(out).toContain("├── about.txt");
    expect(out).toContain("└── README.md");
    expect(out).toMatch(/5 directories, 9 files/);
  });

  it("supports every PRD command", () => {
    for (const name of [
      "help", "ls", "pwd", "cd", "cat", "tree", "whoami", "clear", "history", "echo", "open",
      "resume", "projects", "about", "skills", "experience", "contact", "date", "exit",
    ]) {
      expect(COMMAND_NAMES).toContain(name);
    }
  });

  it("clear, exit, and resume emit actions", () => {
    expect(run("clear").action).toEqual({ type: "clear" });
    expect(run("exit").action).toEqual({ type: "close" });
    expect(run("resume").action).toEqual({ type: "navigate", href: "/resume" });
  });

  it("echo prints literally without expansion", () => {
    expect(text(run("echo $HOME `id` $(whoami)").lines)).toBe("$HOME `id` $(whoami)");
  });

  it("history lists the session's commands", () => {
    const out = text(execute("history", ctx(HOME, ["ls", "pwd"])).lines);
    expect(out).toMatch(/1\s+ls/);
    expect(out).toMatch(/2\s+pwd/);
  });

  it("date uses the injected clock", () => {
    const fixed = new Date("2026-10-12T12:00:00Z");
    expect(text(execute("date", { ...ctx(), now: () => fixed }).lines)).toBe(fixed.toString());
  });

  it("projects lists all four", () => {
    const out = text(run("projects").lines);
    for (const p of projects) expect(out).toContain(p.name);
  });

  it("unknown commands return a familiar error", () => {
    expect(text(run("xyz").lines)).toContain("command not found: xyz");
  });

  it("never runs host commands or JavaScript", () => {
    for (const evil of ["rm -rf /", "sudo ls", "node -e 1", "eval alert(1)", "constructor", "__proto__", "toString"]) {
      const r = run(evil);
      expect(r.action).toBeUndefined();
      expect(r.cwd).toBeUndefined();
      expect(text(r.lines)).toMatch(/command not found|not available|read-only|no root/);
    }
  });

  it("rejects overly long input", () => {
    expect(text(run(`echo ${"a".repeat(300)}`).lines)).toContain("input too long");
  });
});

describe("open", () => {
  it("only navigates to supported destinations", () => {
    expect(resolveOpenTarget("onetap", ctx())).toEqual({ type: "navigate", href: "/projects/onetap" });
    expect(resolveOpenTarget("projects/smart-plant", ctx())).toEqual({ type: "navigate", href: "/projects/smart-plant" });
    expect(resolveOpenTarget("README.md", ctx([...HOME, "projects", "onetap"]))).toEqual({
      type: "navigate",
      href: "/projects/onetap",
    });
    expect(resolveOpenTarget("resume.pdf", ctx())).toEqual({ type: "external", href: "/resume.pdf" });
    expect(resolveOpenTarget("linktree", ctx())).toEqual({ type: "external", href: site.contact.linktree });
    expect(resolveOpenTarget("https://evil.example", ctx())).toBeNull();
    expect(resolveOpenTarget("javascript:alert(1)", ctx())).toBeNull();
    expect(resolveOpenTarget("/etc/passwd", ctx())).toBeNull();
    expect(text(run("open nowhere").lines)).toContain("unsupported destination");
  });
});

describe("tab completion", () => {
  it("completes unique command names", () => {
    expect(complete("pw", HOME, fs).value).toBe("pwd ");
  });
  it("lists ambiguous commands", () => {
    const c = complete("c", HOME, fs);
    expect(c.candidates).toEqual(expect.arrayContaining(["cat", "cd", "clear", "contact"]));
  });
  it("completes paths and nested paths", () => {
    expect(complete("cd pro", HOME, fs).value).toBe("cd projects/");
    expect(complete("cat projects/one", HOME, fs).value).toBe("cat projects/onetap/");
    expect(complete("cat projects/onetap/R", HOME, fs).value).toBe("cat projects/onetap/README.md ");
    expect(complete("cat ex", HOME, fs).value).toBe("cat experience.txt ");
  });
  it("leaves input unchanged when nothing matches", () => {
    expect(complete("cat zzz", HOME, fs)).toEqual({ value: "cat zzz", candidates: [] });
  });
});

describe("history navigation", () => {
  const history = ["ls", "pwd", "cd projects"];
  it("walks up and back down to the draft", () => {
    let c = navigateHistory(history, { index: null, value: "dra" }, "up", "dra");
    expect(c).toEqual({ index: 2, value: "cd projects" });
    c = navigateHistory(history, c, "up", "dra");
    c = navigateHistory(history, c, "up", "dra");
    c = navigateHistory(history, c, "up", "dra");
    expect(c).toEqual({ index: 0, value: "ls" });
    c = navigateHistory(history, c, "down", "dra");
    expect(c).toEqual({ index: 1, value: "pwd" });
    c = navigateHistory(history, c, "down", "dra");
    c = navigateHistory(history, c, "down", "dra");
    expect(c).toEqual({ index: null, value: "dra" });
  });
  it("is a no-op with empty history", () => {
    const c = { index: null, value: "x" };
    expect(navigateHistory([], c, "up", "x")).toBe(c);
  });
});
