import { execute } from "@/lib/terminal/commands";
import { HOME, buildFilesystem, promptFor, titleFor } from "@/lib/terminal/filesystem";
import { OpenTerminalButton } from "./TerminalProvider";
import { TypedTranscript, type TranscriptStep } from "./TypedTranscript";

const DEMO = ["whoami", "ls", "cat projects/onetap/README.md"];

/**
 * Preview session computed on the server from the real command engine, so it
 * can never drift from what the terminal actually prints.
 */
export function TerminalPreview() {
  const fs = buildFilesystem();
  const steps: TranscriptStep[] = DEMO.map((cmd) => {
    const lines = execute(cmd, { fs, cwd: HOME, history: [] }).lines;
    return { cmd, lines: cmd.startsWith("cat") ? lines.slice(0, 5) : lines };
  });

  return (
    <div className="overflow-hidden rounded-lg border border-line-strong bg-surface shadow-[0_30px_60px_-20px_rgba(0,0,0,0.85)]">
      <div className="flex items-center gap-3 border-b border-line bg-elevated px-3 py-2">
        <span aria-hidden className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]/80" />
          <span className="size-2.5 rounded-full bg-[#febc2e]/80" />
          <span className="size-2.5 rounded-full bg-[#28c840]/80" />
        </span>
        <span className="flex-1 text-center font-mono text-[11px] text-fg-muted">{titleFor(HOME)}</span>
        <span className="w-10" />
      </div>
      <div aria-hidden className="h-[17.5rem] space-y-3 overflow-hidden px-4 py-4 font-mono text-[12px] leading-relaxed sm:text-[13px]">
        <TypedTranscript prompt={promptFor(HOME)} steps={steps} />
      </div>
      <div className="border-t border-line p-3">
        <OpenTerminalButton className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-sm border border-line-strong bg-elevated font-mono text-sm text-fg transition-colors hover:border-accent/60 hover:text-accent">
          <span aria-hidden>&gt;_</span> Open the interactive terminal
        </OpenTerminalButton>
      </div>
    </div>
  );
}
