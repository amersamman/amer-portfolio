"use client";

import { useId, useState } from "react";
import { projectRealIncome, purchasingPowerChange } from "@/lib/capital01/realIncome";
import { Stamp } from "@/components/ui/Stamp";

const W = 560;
const H = 240;
const PAD = { top: 16, right: 16, bottom: 28, left: 56 };
const YEARS = 5;

const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

const compact = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 });

export function InflationChart({ interactive = true }: { interactive?: boolean }) {
  const [income, setIncome] = useState(55_000);
  const [growth, setGrowth] = useState(2.5);
  const [inflation, setInflation] = useState(3.5);
  const id = useId();

  const points = projectRealIncome(income, growth, inflation, YEARS);
  const change = purchasingPowerChange(points);
  const values = points.flatMap((p) => [p.nominal, p.keepPace, p.real]);
  const minV = Math.min(...values) * 0.97;
  const maxV = Math.max(...values) * 1.03;

  const x = (year: number) => PAD.left + (year / YEARS) * (W - PAD.left - PAD.right);
  const y = (v: number) => PAD.top + (1 - (v - minV) / (maxV - minV)) * (H - PAD.top - PAD.bottom);
  const path = (key: "nominal" | "keepPace" | "real") =>
    points.map((p, i) => `${i === 0 ? "M" : "L"}${x(p.year).toFixed(1)},${y(p[key]).toFixed(1)}`).join(" ");
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => minV + f * (maxV - minV));
  const last = points[points.length - 1];
  // Positive when inflation is eating the raise.
  const gap = last.nominal - last.real;

  return (
    <figure className="relative overflow-hidden rounded-sm border border-line bg-[#0d0d10] p-4 sm:p-6">
      <div aria-hidden className="bg-grid-fine absolute inset-0 opacity-60" />
      <div className="relative mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="font-hand text-2xl text-ink">is my raise actually a raise?</p>
        <Stamp kind="demo" tilt={2}>
          Illustrative
        </Stamp>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="relative h-auto w-full overflow-visible"
        role="img"
        aria-labelledby={`${id}-desc`}
      >
        <desc id={`${id}-desc`}>
          {`Line chart over ${YEARS} years. Starting income ${money(income)}, ${growth}% annual raises, ${inflation}% inflation. Year ${YEARS} nominal income ${money(last.nominal)}, worth ${money(last.real)} in today's dollars.`}
        </desc>
        {ticks.map((v) => (
          <g key={v}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(v)} y2={y(v)} stroke="var(--color-line)" strokeWidth="1" />
            <text x={PAD.left - 8} y={y(v) + 4} textAnchor="end" className="fill-fg-muted font-mono text-[11px]">
              {compact(v)}
            </text>
          </g>
        ))}
        {points.map((p) => (
          <text key={p.year} x={x(p.year)} y={H - 8} textAnchor="middle" className="fill-fg-muted font-mono text-[11px]">
            {p.year === 0 ? "Now" : `Y${p.year}`}
          </text>
        ))}
        <defs>
          <pattern id={`${id}-hatch`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke={gap > 0 ? "var(--color-danger)" : "var(--color-accent)"} strokeOpacity="0.35" strokeWidth="2" />
          </pattern>
        </defs>
        <path d={`${path("nominal")} ${[...points].reverse().map((p) => `L${x(p.year).toFixed(1)},${y(p.real).toFixed(1)}`).join(" ")} Z`} fill={`url(#${id}-hatch)`} />
        <path d={path("keepPace")} fill="none" stroke="var(--color-fg-muted)" strokeWidth="1.5" strokeDasharray="5 5" />
        <path d={path("nominal")} fill="none" stroke="var(--color-fg)" strokeWidth="2" />
        <path d={path("real")} fill="none" stroke="var(--color-accent)" strokeWidth="2.5" />
        <circle cx={x(YEARS)} cy={y(last.real)} r="3.5" fill="var(--color-accent)" />
        {Math.abs(y(last.nominal) - y(last.real)) > 14 ? (
          <g aria-hidden>
            <path
              d={`M${x(3.4)},${(y(points[3].nominal) + y(points[3].real)) / 2} C${x(3.0)},${PAD.top + 20} ${x(2.4)},${PAD.top + 12} ${x(2.1)},${PAD.top + 10}`}
              fill="none"
              stroke="var(--color-ink)"
              strokeWidth="1.2"
            />
            <text x={x(0.35)} y={PAD.top + 12} className="fill-ink font-hand" style={{ fontSize: 19 }}>
              {gap > 0 ? "this gap = what inflation took" : "this gap = real growth"}
            </text>
          </g>
        ) : null}
      </svg>

      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 font-mono text-[11px] text-fg-secondary">
        <li className="flex items-center gap-2">
          <span aria-hidden className="h-0.5 w-5 bg-fg" /> Paycheck (nominal)
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="h-0.5 w-5 bg-accent" /> In today&apos;s dollars
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="w-5 border-t-[1.5px] border-dashed border-fg-muted" /> Needed to keep pace
        </li>
      </ul>

      <p className="mt-4 text-sm text-fg-secondary" aria-live="polite">
        After {YEARS} years your paycheck is <span className="text-fg">{money(last.nominal)}</span>, but it buys what{" "}
        <span className="text-accent">{money(last.real)}</span> buys today:{" "}
        <span className={change < 0 ? "text-danger" : "text-accent"}>
          {change >= 0 ? "+" : ""}
          {change.toFixed(1)}% purchasing power
        </span>
        .
      </p>

      {interactive ? (
        <div className="mt-5 grid gap-4 border-t border-line pt-5 sm:grid-cols-3">
          <Slider id={`${id}-inc`} label="Starting income" value={income} min={20_000} max={150_000} step={1_000} onChange={setIncome} format={money} />
          <Slider id={`${id}-g`} label="Annual raise" value={growth} min={0} max={10} step={0.5} onChange={setGrowth} format={(v) => `${v}%`} />
          <Slider id={`${id}-i`} label="Inflation" value={inflation} min={0} max={10} step={0.5} onChange={setInflation} format={(v) => `${v}%`} />
        </div>
      ) : null}
    </figure>
  );
}

function Slider({
  id,
  label,
  value,
  min,
  max,
  step,
  onChange,
  format,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  format: (v: number) => string;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-xs text-fg-secondary">
          {label}
        </label>
        <output htmlFor={id} className="font-mono text-xs text-fg">
          {format(value)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-11 w-full cursor-pointer accent-[var(--color-accent)]"
      />
    </div>
  );
}
