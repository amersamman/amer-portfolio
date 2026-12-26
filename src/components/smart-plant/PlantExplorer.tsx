"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  COMPONENTS,
  METRICS,
  PIPELINE,
  SOIL_THRESHOLD_RANGE,
  evaluateSoilThreshold,
  formatReading,
  getComponent,
  sampleReadings,
  type ComponentId,
  type MetricId,
} from "@/lib/smart-plant/model";
import { Stamp } from "@/components/ui/Stamp";
import { Breadboard } from "./Breadboard";

const STEP_MS = 1100;
const MAX_LOG = 6;

const SHORT: Record<ComponentId, string> = {
  esp32: "ESP32",
  bme280: "BME280",
  bh1750: "BH1750",
  soil: "Soil probe",
  power: "3.3V rail",
  uplink: "Wi-Fi uplink",
};

const pad = (n: number) => String(n).padStart(3, "0");

export function PlantExplorer({ headingLevel = 3 }: { headingLevel?: 3 | 4 }) {
  const [selected, setSelected] = useState<ComponentId>("esp32");
  const [samples, setSamples] = useState<number[]>([1]);
  const [threshold, setThreshold] = useState<number>(SOIL_THRESHOLD_RANGE.default);
  const [flowStep, setFlowStep] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLOListElement>(null);
  const id = useId();
  const H = headingLevel === 4 ? "h4" : "h3";

  const component = getComponent(selected);
  const latest = samples[samples.length - 1];
  const readings = sampleReadings(latest);
  const soil = evaluateSoilThreshold(readings.soil, threshold);
  const stage = flowStep === null ? null : PIPELINE[flowStep].id;

  useEffect(() => {
    if (flowStep === null) return;
    const timer = window.setTimeout(() => {
      setFlowStep((s) => (s === null || s >= PIPELINE.length - 1 ? null : s + 1));
    }, STEP_MS);
    return () => window.clearTimeout(timer);
  }, [flowStep]);

  // Stop the demo if it scrolls out of view.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || flowStep === null) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setFlowStep(null);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [flowStep]);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [samples]);

  const select = (c: ComponentId) => {
    setFlowStep(null);
    setSelected(c);
  };

  return (
    <div ref={rootRef} className="overflow-hidden rounded-sm border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-dashed border-line px-4 py-3 sm:px-6">
        <p className="font-hand text-2xl text-ink">the breadboard, more or less</p>
        <p className="flex items-center gap-3 font-mono text-[11px] text-fg-muted">
          <Stamp kind="demo">Demo mode</Stamp>
          sample data · no device connected
        </p>
      </div>

      <div className="bg-[#0d0d10] px-2 pt-4 pb-2 sm:px-6">
        <Breadboard selected={selected} onSelect={select} stage={stage} />
        <p className="pb-1 text-center font-mono text-[11px] text-fg-muted">
          Drawn from the prototype&apos;s parts list. Wire routing is illustrative. Click a part, or pick one below.
        </p>
      </div>

      <div className="grid border-t border-line md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        {/* Parts list: the accessible way to select a component */}
        <fieldset className="border-b border-line p-4 sm:p-6 md:border-r md:border-b-0">
          <legend className="sr-only">Select a component</legend>
          <p aria-hidden className="mb-2 font-mono text-[11px] tracking-wider text-fg-muted uppercase">
            parts list
          </p>
          <ul className="divide-y divide-dashed divide-line">
            {COMPONENTS.map((c, i) => {
              const active = c.id === selected;
              return (
                <li key={c.id}>
                  <label
                    className={`relative flex min-h-11 cursor-pointer items-baseline gap-3 py-2.5 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
                      active ? "text-fg" : "text-fg-secondary hover:text-fg"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`${id}-component`}
                      value={c.id}
                      checked={active}
                      onChange={() => select(c.id)}
                      className="sr-only"
                    />
                    <span aria-hidden className={`w-6 shrink-0 font-mono text-[11px] ${active ? "text-accent" : "text-fg-muted"}`}>
                      {active ? "→" : String(i + 1).padStart(2, "0")}
                    </span>
                    <span className={`font-medium ${active ? "text-accent" : ""}`}>{SHORT[c.id]}</span>
                    <span aria-hidden className="ml-auto text-right font-mono text-[11px] text-fg-muted">
                      {c.kind.toLowerCase()}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>

        {/* Details for the selected part */}
        <div className="p-4 sm:p-6" aria-live="polite">
          <H className="text-xl font-semibold tracking-tight text-fg">{component.name}</H>
          <p className="mt-2 text-sm leading-relaxed text-fg-secondary">{component.purpose}</p>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
              <dt className="w-20 shrink-0 font-mono text-[11px] leading-5 text-fg-muted">output</dt>
              <dd className="text-fg">{component.output}</dd>
            </div>
            <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
              <dt className="w-20 shrink-0 font-mono text-[11px] leading-5 text-fg-muted">wired to</dt>
              <dd className="text-fg">{component.interface}</dd>
            </div>
            <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
              <dt className="w-20 shrink-0 font-mono text-[11px] leading-5 text-fg-muted">reads</dt>
              <dd className="font-mono text-[13px] text-fg">
                {component.metrics.length
                  ? component.metrics.map((m) => `${METRICS[m].label.toLowerCase()} ${formatReading(m, readings[m])}`).join(" · ")
                  : selected === "power"
                    ? "nothing itself; it powers everything that does"
                    : "nothing itself; it carries every reading off the board"}
                {component.metrics.length ? <span className="text-fg-muted"> (demo)</span> : null}
              </dd>
            </div>
          </dl>

          <div className="mt-5">
            <p className="mb-2 font-mono text-[11px] text-fg-muted">where its data goes</p>
            <ol aria-label="Data pipeline" className="flex flex-wrap items-center gap-x-1 gap-y-1 font-mono text-[12px]">
              {PIPELINE.map((s, i) => {
                const inRole = component.stages.includes(s.id);
                const now = stage === s.id;
                return (
                  <li key={s.id} className="flex items-center gap-1">
                    <span
                      className={`px-1 ${
                        now
                          ? "bg-accent text-accent-ink"
                          : inRole && stage === null
                            ? "text-accent underline decoration-dotted underline-offset-4"
                            : "text-fg-muted"
                      }`}
                    >
                      {s.label.toLowerCase()}
                      {inRole && stage === null ? <span className="sr-only"> (this component)</span> : null}
                    </span>
                    {i < PIPELINE.length - 1 ? (
                      <span aria-hidden className="text-line-strong">
                        ──▸
                      </span>
                    ) : null}
                  </li>
                );
              })}
            </ol>
            <button
              type="button"
              onClick={() => setFlowStep(flowStep === null ? 0 : null)}
              className="mt-3 inline-flex min-h-11 items-center gap-2 font-mono text-sm text-fg-secondary underline decoration-line-strong underline-offset-4 hover:text-accent hover:decoration-accent"
            >
              <span aria-hidden>{flowStep === null ? "▶" : "■"}</span>
              {flowStep === null ? "Play data flow" : `Stop · ${PIPELINE[flowStep].label}`}
            </button>
          </div>
        </div>
      </div>

      {/* Serial monitor + threshold */}
      <div className="grid gap-6 border-t border-line p-4 sm:p-6 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div>
          <div className="flex items-center justify-between gap-2 rounded-t-sm border border-b-0 border-line bg-elevated px-3 py-1.5">
            <p className="font-mono text-[11px] text-fg-secondary">
              serial monitor <span className="text-fg-muted">· demo output</span>
            </p>
            <button
              type="button"
              onClick={() => setSamples((s) => [...s, s[s.length - 1] + 1].slice(-MAX_LOG))}
              className="min-h-9 px-1 font-mono text-[11px] text-accent hover:underline"
            >
              New sample
            </button>
          </div>
          <ol
            ref={logRef}
            aria-label="Demo sensor readings"
            className="h-44 overflow-y-auto rounded-b-sm border border-line bg-[#050506] px-3 py-2 font-mono text-[12px] leading-relaxed"
          >
            {samples.map((seed) => {
              const r = sampleReadings(seed);
              const alert = evaluateSoilThreshold(r.soil, threshold);
              return (
                <li key={seed}>
                  <span className="text-fg-muted">[#{pad(seed)}]</span>{" "}
                  {(Object.keys(METRICS) as MetricId[]).map((m) => (
                    <span key={m} className="mr-2 inline-block whitespace-nowrap">
                      <span className="text-fg-muted">{abbrev(m)}=</span>
                      <span className={m === "soil" && alert.status === "below" ? "text-warn" : "text-fg"}>
                        {formatReading(m, r[m]).replace(" ", "")}
                      </span>
                    </span>
                  ))}
                  {alert.status === "below" ? (
                    <div className="pl-4 text-warn">↳ ALERT soil &lt; {alert.threshold}% (demo only, nothing sent)</div>
                  ) : null}
                </li>
              );
            })}
            <li aria-hidden>
              <span className="inline-block h-[1em] w-[0.55em] translate-y-[0.15em] bg-fg-muted/70" />
            </li>
          </ol>
          <p className="mt-2 text-xs text-fg-muted">Values are generated in your browser for demonstration. They are not from a physical device.</p>
        </div>

        <div>
          <div className="mb-1.5 flex items-baseline justify-between gap-2">
            <label htmlFor={`${id}-threshold`} className="text-sm font-medium text-fg">
              Minimum soil moisture
            </label>
            <output htmlFor={`${id}-threshold`} className="font-mono text-sm text-fg">
              {soil.threshold}%
            </output>
          </div>
          <input
            id={`${id}-threshold`}
            type="range"
            min={SOIL_THRESHOLD_RANGE.min}
            max={SOIL_THRESHOLD_RANGE.max}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            aria-describedby={`${id}-threshold-status`}
            className="h-11 w-full cursor-pointer accent-[var(--color-accent)]"
          />
          <div
            id={`${id}-threshold-status`}
            role="status"
            className={`mt-2 border-l-2 pl-3 text-sm ${soil.status === "below" ? "border-warn" : "border-accent"}`}
          >
            <p className={`font-medium ${soil.status === "below" ? "text-warn" : "text-accent"}`}>
              <span aria-hidden>{soil.status === "below" ? "! " : "✓ "}</span>
              {soil.status === "below" ? "Below threshold" : "Within threshold"}
            </p>
            <p className="mt-0.5 text-fg-secondary">{soil.message}</p>
          </div>
          <p aria-hidden className="mt-4 font-hand text-xl leading-snug text-ink">
            {soil.status === "below" ? "the plant would like a word." : `push it past ${Math.ceil(readings.soil + 1)}% and the plant starts complaining.`}
          </p>
        </div>
      </div>
    </div>
  );
}

function abbrev(m: MetricId) {
  return { temperature: "t", humidity: "rh", light: "lux", soil: "soil" }[m];
}
