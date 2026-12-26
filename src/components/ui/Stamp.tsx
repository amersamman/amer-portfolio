import type { ProjectStatus } from "@/types/content";

const tone: Record<ProjectStatus["kind"] | "demo", string> = {
  implemented: "text-accent",
  hackathon: "text-info",
  prototype: "text-warn",
  "in-development": "text-warn",
  concept: "text-fg-secondary",
  demo: "text-warn",
};

/**
 * A rubber-stamp label: squared, double-ruled, slightly crooked. Used for
 * status and for "this is simulated" warnings. The words carry the meaning;
 * colour only reinforces it.
 */
export function Stamp({
  kind,
  children,
  tilt = -2,
  className = "",
}: {
  kind: ProjectStatus["kind"] | "demo";
  children: React.ReactNode;
  tilt?: number;
  className?: string;
}) {
  return (
    <span
      className={`inline-block border-2 border-current px-2 py-[3px] font-mono text-[11px] leading-none font-semibold tracking-[0.12em] uppercase outline outline-1 outline-offset-2 outline-current/50 ${tone[kind]} ${className}`}
      style={{ transform: `rotate(${tilt}deg)` }}
    >
      {children}
    </span>
  );
}

export function StatusStamp({ status, tilt }: { status: ProjectStatus; tilt?: number }) {
  return (
    <Stamp kind={status.kind} tilt={tilt}>
      <span className="sr-only">Status: </span>
      {status.label}
    </Stamp>
  );
}
