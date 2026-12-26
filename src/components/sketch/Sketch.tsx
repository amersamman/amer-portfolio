import rough from "roughjs";
import type { Options } from "roughjs/bin/core";

/*
 * Hand-drawn SVG primitives. Paths are generated with rough.js at render time
 * (on the server for static diagrams) with fixed seeds, so every render is
 * identical and nothing wobbles between visits.
 */

const gen = rough.generator();

const INK = "var(--color-ink)";
const ACCENT = "var(--color-accent)";

function paths(drawable: ReturnType<typeof gen.rectangle>, key: string) {
  return gen.toPaths(drawable).map((p, i) => (
    <path
      key={`${key}-${i}`}
      d={p.d}
      stroke={p.stroke === "none" ? "none" : p.stroke}
      strokeWidth={p.strokeWidth}
      fill={p.fill ?? "none"}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ));
}

const base = (seed: number, o: Partial<Options> = {}): Options => ({
  seed,
  roughness: 1.1,
  bowing: 1.2,
  stroke: INK,
  strokeWidth: 1.3,
  ...o,
});

export function SBox({
  x,
  y,
  w,
  h,
  seed,
  label,
  sub,
  highlight,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  seed: number;
  label: string;
  sub?: string;
  highlight?: boolean;
}) {
  const rect = gen.rectangle(
    x,
    y,
    w,
    h,
    base(seed, highlight ? { stroke: ACCENT, strokeWidth: 1.8, fill: "rgba(163,230,53,0.10)", fillStyle: "hachure", hachureGap: 7, fillWeight: 0.6 } : {}),
  );
  return (
    <g>
      {paths(rect, `box-${seed}`)}
      <text x={x + w / 2} y={y + h / 2 + (sub ? -3 : 5)} textAnchor="middle" className="fill-fg text-[14px] font-medium">
        {label}
      </text>
      {sub ? (
        <text x={x + w / 2} y={y + h / 2 + 14} textAnchor="middle" className="fill-fg-muted font-mono text-[10.5px]">
          {sub}
        </text>
      ) : null}
    </g>
  );
}

/** A slightly curved hand-drawn arrow from (x1,y1) to (x2,y2). */
export function SArrow({
  x1,
  y1,
  x2,
  y2,
  seed,
  bend = 0,
  accent,
  dashed,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  seed: number;
  bend?: number;
  accent?: boolean;
  dashed?: boolean;
}) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  // Control point pushed perpendicular to the line by `bend` px.
  const cx = mx + (-dy / len) * bend;
  const cy = my + (dx / len) * bend;
  const o = base(seed, { stroke: accent ? ACCENT : INK, strokeWidth: accent ? 1.7 : 1.3, roughness: 0.9, ...(dashed ? { strokeLineDash: [5, 6] } : {}) });
  const curve = gen.curve(
    [
      [x1, y1],
      [cx, cy],
      [x2, y2],
    ],
    o,
  );
  // Arrowhead follows the tangent at the end of the curve.
  const ang = Math.atan2(y2 - cy, x2 - cx);
  const head = 9;
  const a1: [number, number] = [x2 - head * Math.cos(ang - 0.45), y2 - head * Math.sin(ang - 0.45)];
  const a2: [number, number] = [x2 - head * Math.cos(ang + 0.45), y2 - head * Math.sin(ang + 0.45)];
  const h1 = gen.line(a1[0], a1[1], x2, y2, { ...o, strokeLineDash: undefined, roughness: 0.5 });
  const h2 = gen.line(a2[0], a2[1], x2, y2, { ...o, strokeLineDash: undefined, roughness: 0.5 });
  return (
    <g>
      {paths(curve, `c-${seed}`)}
      {paths(h1, `h1-${seed}`)}
      {paths(h2, `h2-${seed}`)}
    </g>
  );
}

export function SCircle({ cx, cy, d, seed, accent, fill }: { cx: number; cy: number; d: number; seed: number; accent?: boolean; fill?: string }) {
  return <g>{paths(gen.ellipse(cx, cy, d, d * 0.92, base(seed, { stroke: accent ? ACCENT : INK, ...(fill ? { fill, fillStyle: "solid" } : {}) })), `e-${seed}`)}</g>;
}

export function SLine({ x1, y1, x2, y2, seed, accent, width }: { x1: number; y1: number; x2: number; y2: number; seed: number; accent?: boolean; width?: number }) {
  return <g>{paths(gen.line(x1, y1, x2, y2, base(seed, { stroke: accent ? ACCENT : INK, strokeWidth: width ?? 1.3 })), `l-${seed}`)}</g>;
}

/** Handwritten margin note. */
export function SNote({
  x,
  y,
  children,
  rotate = -3,
  accent,
  anchor = "start",
  size = 19,
}: {
  x: number;
  y: number;
  children: React.ReactNode;
  rotate?: number;
  accent?: boolean;
  anchor?: "start" | "middle" | "end";
  size?: number;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      transform={`rotate(${rotate} ${x} ${y})`}
      className={`font-hand ${accent ? "fill-accent" : "fill-ink"}`}
      style={{ fontSize: size }}
    >
      {children}
    </text>
  );
}

/** A loose hand-drawn ellipse around something, like circling it with a pen. */
export function SScribbleCircle({ cx, cy, w, h, seed }: { cx: number; cy: number; w: number; h: number; seed: number }) {
  return <g>{paths(gen.ellipse(cx, cy, w, h, base(seed, { stroke: ACCENT, strokeWidth: 1.6, roughness: 2.2, bowing: 3 })), `s-${seed}`)}</g>;
}

export { gen as roughGenerator, paths as roughPaths };
