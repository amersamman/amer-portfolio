"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { TerminalAction } from "@/lib/terminal/commands";
import { HOME, titleFor } from "@/lib/terminal/filesystem";
import { Terminal } from "./Terminal";

interface TerminalContextValue {
  open: () => void;
  close: () => void;
  isOpen: boolean;
}

const TerminalContext = createContext<TerminalContextValue | null>(null);

export function useTerminal(): TerminalContextValue {
  const ctx = useContext(TerminalContext);
  if (!ctx) throw new Error("useTerminal must be used inside <TerminalProvider>");
  return ctx;
}

export function TerminalProvider({ children }: { children: React.ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState(() => titleFor(HOME));
  const router = useRouter();

  const open = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    setTitle(titleFor(HOME));
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    dialogRef.current?.close();
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => setIsOpen(false);
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = isOpen ? "hidden" : "";
  }, [isOpen]);

  const onAction = useCallback(
    (action: TerminalAction) => {
      if (action.type === "close") {
        close();
      } else if (action.type === "navigate") {
        close();
        router.push(action.href);
      } else if (action.type === "external") {
        if (action.href.startsWith("mailto:")) {
          window.location.href = action.href;
        } else {
          window.open(action.href, "_blank", "noopener,noreferrer");
        }
      }
    },
    [close, router],
  );

  return (
    <TerminalContext.Provider value={{ open, close, isOpen }}>
      {children}
      <dialog
        ref={dialogRef}
        aria-labelledby="terminal-title"
        className="m-auto h-[min(640px,calc(100dvh-2rem))] w-[min(860px,calc(100vw-1.5rem))] max-w-none overflow-hidden rounded-xl border border-line-strong bg-surface p-0 text-fg shadow-2xl shadow-black/60 backdrop:bg-black/70 backdrop:backdrop-blur-[2px]"
        onClick={(e) => {
          if (e.target === dialogRef.current) close();
        }}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-line bg-elevated px-3 py-2">
            <div className="flex items-center gap-3">
              <span aria-hidden className="flex gap-1.5">
                <span className="size-2.5 rounded-full bg-[#ff5f57]/80" />
                <span className="size-2.5 rounded-full bg-[#febc2e]/80" />
                <span className="size-2.5 rounded-full bg-[#28c840]/80" />
              </span>
              <h2 id="terminal-title" className="font-mono text-xs text-fg-secondary">
                {title}
              </h2>
            </div>
            <button
              type="button"
              onClick={close}
              className="inline-flex min-h-9 items-center gap-2 rounded-md px-2.5 font-mono text-xs text-fg-secondary hover:bg-line hover:text-fg"
            >
              <span aria-hidden className="rounded border border-line-strong px-1 text-[10px]">esc</span>
              Close
            </button>
          </div>
          <div className="min-h-0 flex-1">{/* Mounted only while open, so each session starts fresh. */}
            {isOpen ? <Terminal onAction={onAction} onCwdChange={(cwd) => setTitle(titleFor(cwd))} /> : null}</div>
        </div>
      </dialog>
    </TerminalContext.Provider>
  );
}

export function OpenTerminalButton({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const { open } = useTerminal();
  return (
    <button type="button" onClick={open} className={className} aria-haspopup="dialog">
      {children}
    </button>
  );
}
