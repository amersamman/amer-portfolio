"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { execute, type Line, type TerminalAction } from "@/lib/terminal/commands";
import { HOME, buildFilesystem, promptFor, type Path } from "@/lib/terminal/filesystem";
import { complete, navigateHistory, type HistoryCursor } from "@/lib/terminal/input";
import { toneClass } from "./tones";

type Entry =
  | { id: number; kind: "input"; prompt: string; text: string }
  | { id: number; kind: "output"; line: Line };


const QUICK_COMMANDS = ["help", "ls", "cd projects", "tree", "cat about.txt", "projects", "contact"];

const WELCOME: Line[] = [
  [{ text: "amer-sh 1.0 (simulated) · read-only · runs entirely in your browser", tone: "muted" }],
  [
    { text: "Type ", tone: "muted" },
    { text: "help", tone: "accent" },
    { text: " for commands, or start with ", tone: "muted" },
    { text: "ls", tone: "accent" },
    { text: " and ", tone: "muted" },
    { text: "cd projects", tone: "accent" },
    { text: ".", tone: "muted" },
  ],
  [{ text: "" }],
];

export function Terminal({
  onAction,
  onCwdChange,
  autoFocus = true,
}: {
  onAction?: (action: TerminalAction) => void;
  onCwdChange?: (cwd: Path) => void;
  autoFocus?: boolean;
}) {
  const fs = useMemo(() => buildFilesystem(), []);
  const nextId = useRef(0);
  const makeOutput = (line: Line): Entry => ({ id: nextId.current++, kind: "output", line });

  const [entries, setEntries] = useState<Entry[]>(() =>
    // Static ids for the welcome lines; runtime entries count up from 0.
    WELCOME.map((line, i) => ({ id: -1 - i, kind: "output", line })),
  );
  const [cwd, setCwd] = useState<Path>(HOME);
  const [history, setHistory] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [cursor, setCursor] = useState<HistoryCursor>({ index: null, value: "" });
  const [draft, setDraft] = useState("");

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries]);

  const prompt = promptFor(cwd);

  function run(raw: string) {
    const text = raw.trim();
    const echo: Entry = { id: nextId.current++, kind: "input", prompt, text: raw };
    if (!text) {
      setEntries((e) => [...e, echo]);
      return;
    }
    const nextHistory = [...history, text];
    const result = execute(text, { fs, cwd, history: nextHistory });
    setHistory(nextHistory);
    setCursor({ index: null, value: "" });
    setDraft("");
    if (result.cwd) {
      setCwd(result.cwd);
      onCwdChange?.(result.cwd);
    }

    if (result.action?.type === "clear") {
      setEntries([]);
      return;
    }
    setEntries((e) => [...e, echo, ...result.lines.map(makeOutput)]);
    if (result.action) onAction?.(result.action);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const dir = e.key === "ArrowUp" ? "up" : "down";
      const base = cursor.index === null ? input : draft;
      if (cursor.index === null) setDraft(input);
      const next = navigateHistory(history, cursor, dir, base);
      setCursor(next);
      if (next !== cursor) setInput(next.value);
      return;
    }
    // Tab completes only when there's something to complete, so an empty
    // prompt never traps keyboard focus.
    if (e.key === "Tab" && !e.shiftKey && input.length > 0) {
      e.preventDefault();
      let c;
      try {
        c = complete(input, cwd, fs);
      } catch {
        return; // Completion is a convenience; never let it break typing.
      }
      setInput(c.value);
      if (c.candidates.length > 1) {
        setEntries((en) => [
          ...en,
          { id: nextId.current++, kind: "input", prompt, text: input },
          makeOutput([{ text: c.candidates.join("  "), tone: "muted" }]),
        ]);
      }
      return;
    }
    if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setEntries([]);
      return;
    }
    if (e.key === "c" && e.ctrlKey && !window.getSelection()?.toString()) {
      e.preventDefault();
      setEntries((en) => [...en, { id: nextId.current++, kind: "input", prompt, text: `${input}^C` }]);
      setInput("");
      setCursor({ index: null, value: "" });
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col font-mono text-[13px] leading-relaxed sm:text-sm">
      <div
        ref={scrollRef}
        role="log"
        aria-label="Terminal output"
        className="min-h-0 flex-1 overflow-y-auto px-4 py-3 sm:px-5"
        onClick={() => {
          if (!window.getSelection()?.toString()) inputRef.current?.focus();
        }}
      >
        {entries.map((entry) =>
          entry.kind === "input" ? (
            <div key={entry.id} className="break-words whitespace-pre-wrap">
              <span className="text-accent">{entry.prompt}</span> <span className="text-fg">{entry.text}</span>
            </div>
          ) : (
            <div key={entry.id} className="min-h-[1lh] break-words whitespace-pre-wrap">
              {entry.line.map((seg, i) =>
                seg.href ? (
                  <a
                    key={i}
                    href={seg.href}
                    target={seg.href.startsWith("http") ? "_blank" : undefined}
                    rel={seg.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className={`${toneClass[seg.tone ?? "default"]} underline decoration-dotted underline-offset-4 hover:decoration-solid`}
                  >
                    {seg.text}
                  </a>
                ) : (
                  <span key={i} className={toneClass[seg.tone ?? "default"]}>
                    {seg.text}
                  </span>
                ),
              )}
            </div>
          ),
        )}
        <form
          className="flex items-baseline gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            run(input);
            setInput("");
          }}
        >
          <label htmlFor="terminal-input" className="shrink-0 text-accent">
            {prompt}
            <span className="sr-only"> command input</span>
          </label>
          <input
            id="terminal-input"
            ref={inputRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              if (cursor.index !== null) setCursor({ index: null, value: "" });
            }}
            onKeyDown={onKeyDown}
            maxLength={256}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            aria-describedby="terminal-hint"
            className="min-w-0 flex-1 bg-transparent text-fg caret-accent outline-none focus-visible:outline-none"
          />
        </form>
      </div>
      <div className="border-t border-line px-3 py-2">
        <p id="terminal-hint" className="sr-only">
          Type a command and press Enter. Up and Down browse history, Tab completes paths, Escape closes the terminal.
        </p>
        <div className="flex gap-1.5 overflow-x-auto pb-0.5" role="group" aria-label="Quick commands">
          {QUICK_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => {
                run(cmd);
                inputRef.current?.focus();
              }}
              className="min-h-9 shrink-0 rounded-md border border-line bg-elevated px-2.5 text-xs text-fg-secondary transition-colors hover:border-line-strong hover:text-fg"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
