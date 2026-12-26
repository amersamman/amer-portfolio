import type { StatusBreakdown } from "@/types/content";

const groups: { key: keyof StatusBreakdown; label: string; box: string; tone: string }[] = [
  { key: "implemented", label: "built", box: "[x]", tone: "text-accent" },
  { key: "inProgress", label: "in progress", box: "[~]", tone: "text-warn" },
  { key: "simulated", label: "simulated", box: "[≈]", tone: "text-info" },
  { key: "proposed", label: "proposed, not built", box: "[ ]", tone: "text-fg-secondary" },
  { key: "unresolved", label: "open questions", box: "[?]", tone: "text-danger" },
];

/** A checklist of what exists, what is simulated, and what is only proposed. */
export function BreakdownPanel({ breakdown }: { breakdown: StatusBreakdown }) {
  const present = groups.filter((g) => (breakdown[g.key]?.length ?? 0) > 0);
  return (
    <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
      {present.map((g) => (
        <div key={g.key}>
          <h3 className={`font-mono text-xs tracking-wider uppercase ${g.tone}`}>{g.label}</h3>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-fg-secondary">
            {breakdown[g.key]!.map((item) => (
              <li key={item} className="flex gap-3">
                <span aria-hidden className={`shrink-0 font-mono text-xs leading-6 ${g.tone}`}>
                  {g.box}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
