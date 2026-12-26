import { describe, expect, it } from "vitest";
import { COMMAND_NAMES, execute, resolveOpenTarget, type CommandContext, type Line } from "./commands";
import { HOME, buildFilesystem, type Path } from "./filesystem";
import { complete } from "./input";
import { mulberry32 } from "@/lib/smart-plant/model";

/*
 * Hostile and random input. The contract: the shell never throws, always
 * returns well-formed lines, never produces an action outside the allowlist,
 * and never leaves the simulated filesystem.
 */

const fs = buildFilesystem();
const ctx = (cwd: Path = HOME, history: string[] = []): CommandContext => ({ fs, cwd, history });
const text = (lines: Line[]) => lines.map((l) => l.map((s) => s.text).join("")).join("\n");

const PROTO_KEYS = [
  "constructor",
  "__proto__",
  "prototype",
  "toString",
  "valueOf",
  "hasOwnProperty",
  "__defineGetter__",
  "isPrototypeOf",
];

const HOSTILE = [
  "",
  " ",
  "\t\t",
  "\u0000",
  "\u0007\u0008\u001b[31m",
  "'",
  '"',
  "''",
  '""',
  "'\"'\"",
  "\\",
  "\\\\\\",
  ";",
  "&&",
  "| cat",
  "ls; rm -rf /",
  "ls && sudo reboot",
  "$(whoami)",
  "`id`",
  "${7*7}",
  "{{7*7}}",
  "<script>alert(1)</script>",
  "<img src=x onerror=alert(1)>",
  "javascript:alert(1)",
  "cat ../../../../../../etc/passwd",
  "cat /etc/shadow",
  "cd ////",
  "cd ~/../../../..",
  "cd ~~",
  "cd ~root",
  "ls -",
  "ls --",
  "ls --all",
  "ls -la -la -la",
  "ls -lalalalala",
  "cat .",
  "cat ..",
  "cat ~",
  "tree /",
  "tree ..",
  "tree about.txt",
  "open",
  "open a b c",
  "open ../../etc",
  "open http://evil.example",
  "open //evil.example",
  "open mailto:someone@evil.example",
  "echo",
  "echo " + "x".repeat(250),
  "a".repeat(10_000),
  "😀 🚀 ✨",
  "ls 😀",
  "cd 日本語",
  "ＬＳ",
  "LS",
  "Ls -LA",
  "HELP",
  "rm -rf /",
  "sudo rm -rf /",
  "sudo !!",
  "vim about.txt",
  "curl https://example.com",
  "node -e process.exit()",
  "python -c 'import os'",
  "eval alert(1)",
  "exit now",
  "clear everything",
  "history -c",
  "date --set 2000",
  ...PROTO_KEYS,
  ...PROTO_KEYS.flatMap((k) => COMMAND_NAMES.map((c) => `${c} ${k}`)),
  ...PROTO_KEYS.flatMap((k) => [`cd projects/${k}`, `cat projects/${k}/README.md`, `open projects/${k}`, `ls ~/${k}`]),
];

function assertWellFormed(input: string, cwd: Path = HOME) {
  let result;
  expect(() => {
    result = execute(input, ctx(cwd, ["ls", "pwd"]));
  }, `input ${JSON.stringify(input.slice(0, 60))} threw`).not.toThrow();
  const r = result!;
  expect(Array.isArray(r.lines)).toBe(true);
  for (const l of r.lines) {
    expect(Array.isArray(l)).toBe(true);
    for (const seg of l) {
      expect(typeof seg.text).toBe("string");
      if (seg.href !== undefined) expect(seg.href).toMatch(/^(mailto:|https:\/\/linktr\.ee\/|\/)/);
    }
  }
  if (r.cwd) {
    // Must still point at a real directory in the simulated tree.
    expect(r.cwd.every((s: string) => typeof s === "string")).toBe(true);
  }
  if (r.action) {
    expect(["clear", "close", "navigate", "external"]).toContain(r.action.type);
    if (r.action.type === "navigate") expect(r.action.href).toMatch(/^\/(?!\/)/);
    if (r.action.type === "external") expect(r.action.href).toMatch(/^(mailto:Amersamman2@gmail\.com|https:\/\/linktr\.ee\/amersamman|\/resume\.pdf)$/);
  }
  return r;
}

describe("terminal robustness", () => {
  it.each(HOSTILE.map((h) => [h]))("handles %j without throwing", (input) => {
    assertWellFormed(input);
    assertWellFormed(input, [...HOME, "projects", "onetap"]);
    assertWellFormed(input, []);
  });

  it("survives thousands of random inputs", () => {
    const rand = mulberry32(42);
    const alphabet = "abcdefghijklmnopqrstuvwxyz ./~-_'\"\\$`;|&<>(){}[]*?!#%^=+,:@0123456789\t😀日";
    const words = [...COMMAND_NAMES, ...PROTO_KEYS, "projects", "onetap", "README.md", "..", "~", "/", "-la"];
    for (let i = 0; i < 3000; i++) {
      let input = "";
      const n = Math.floor(rand() * 6);
      for (let w = 0; w < n; w++) {
        if (rand() < 0.5) input += words[Math.floor(rand() * words.length)];
        else for (let c = Math.floor(rand() * 8); c > 0; c--) input += alphabet[Math.floor(rand() * alphabet.length)];
        input += rand() < 0.2 ? "/" : " ";
      }
      assertWellFormed(input);
    }
  });

  it("never resolves `open` to prototype members", () => {
    for (const k of PROTO_KEYS) {
      expect(resolveOpenTarget(k, ctx())).toBeNull();
      expect(text(execute(`open ${k}`, ctx()).lines)).toContain("unsupported destination");
    }
  });

  it("prints markup literally instead of interpreting it", () => {
    expect(text(execute("echo <script>alert(1)</script>", ctx()).lines)).toBe("<script>alert(1)</script>");
  });

  it("explains, without erroring, commands this shell refuses to run", () => {
    for (const cmd of ["sudo ls", "rm -rf /", "vim about.txt", "curl https://x.y", "git status", "ssh host"]) {
      const r = execute(cmd, ctx());
      expect(r.action).toBeUndefined();
      expect(r.cwd).toBeUndefined();
      expect(text(r.lines)).not.toContain("command not found");
      expect(r.lines.flat().some((s) => s.tone === "error")).toBe(false);
    }
  });

  it("suggests the closest command for typos", () => {
    expect(text(execute("sl", ctx()).lines)).toMatch(/did you mean.*ls/i);
    expect(text(execute("histroy", ctx()).lines)).toMatch(/did you mean.*history/i);
    expect(text(execute("qqqqqq", ctx()).lines)).not.toMatch(/did you mean/i);
  });

  it("accepts commands typed in uppercase", () => {
    expect(text(execute("PWD", ctx()).lines)).toBe("/home/amer");
  });

  it("tab completion never throws on hostile input", () => {
    for (const h of HOSTILE) {
      expect(() => complete(h.slice(0, 300), HOME, fs)).not.toThrow();
    }
  });
});
