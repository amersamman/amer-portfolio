"use client";

import { prefersReducedMotion } from "@/lib/motion";
import { useEffect, useState } from "react";
import type { Line } from "@/lib/terminal/commands";
import { toneClass } from "./tones";

export interface TranscriptStep {
  cmd: string;
  lines: Line[];
}

const CHAR_MS = 38;
const PAUSE_MS = 420;

/**
 * Types a short, pre-computed session once, like someone at the keyboard.
 * Starts from an empty prompt on server and client alike (no flash), and
 * jumps straight to the finished session when reduced motion is preferred.
 */
export function TypedTranscript({ prompt, steps }: { prompt: string; steps: TranscriptStep[] }) {
  // [step index, characters typed of that step's command]; null = show everything.
  const [pos, setPos] = useState<[number, number] | null>([0, 0]);

  useEffect(() => {
    let timer: number;
    if (prefersReducedMotion()) {
      timer = window.setTimeout(() => setPos(null), 0);
      return () => window.clearTimeout(timer);
    }
    let step = 0;
    let chars = 0;
    const tickFn = () => {
      if (step >= steps.length) {
        setPos(null);
        return;
      }
      setPos([step, chars]);
      if (chars < steps[step].cmd.length) {
        chars++;
        timer = window.setTimeout(tickFn, CHAR_MS + Math.random() * 40);
      } else {
        step++;
        chars = 0;
        timer = window.setTimeout(tickFn, PAUSE_MS);
      }
    };
    timer = window.setTimeout(tickFn, 500);
    return () => window.clearTimeout(timer);
  }, [steps]);

  const done = pos === null;
  return (
    <>
      {steps.map((s, i) => {
        if (!done && i > pos[0]) return null;
        const typing = !done && i === pos[0];
        const cmd = typing ? s.cmd.slice(0, pos[1]) : s.cmd;
        const showOutput = done || i < pos[0];
        return (
          <div key={s.cmd}>
            <div>
              <span className="text-accent">{prompt}</span> <span className="text-fg">{cmd}</span>
              {typing ? <Caret /> : null}
            </div>
            {showOutput
              ? s.lines.map((line, j) => (
                  <div key={j} className="break-words whitespace-pre-wrap">
                    {line.map((seg, k) => (
                      <span key={k} className={toneClass[seg.tone ?? "default"]}>
                        {seg.text}
                      </span>
                    ))}
                  </div>
                ))
              : null}
          </div>
        );
      })}
      {done ? (
        <div>
          <span className="text-accent">{prompt}</span> <Caret blink />
        </div>
      ) : null}
    </>
  );
}

function Caret({ blink }: { blink?: boolean }) {
  return (
    <span
      className={`inline-block h-[1.1em] w-[0.6em] translate-y-[0.2em] bg-accent ${blink ? "animate-blink [animation-iteration-count:8]" : ""}`}
    />
  );
}
