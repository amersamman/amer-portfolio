"use client";

import { prefersReducedMotion } from "@/lib/motion";
import { useId } from "react";
import type { ComponentId, PipelineStage } from "@/lib/smart-plant/model";

/*
 * Illustration of the breadboard prototype. Parts are drawn from the
 * prototype's parts list; wire routing is illustrative, not the real layout.
 */

type Pt = [number, number];
type WireColor = "red" | "black" | "yellow" | "green" | "orange";

const WIRE_HEX: Record<WireColor, string> = {
  red: "#e5484d",
  black: "#2b2b30",
  yellow: "#f5c518",
  green: "#2fbf71",
  orange: "#f2803a",
};

interface Wire {
  id: string;
  from: Pt;
  to: Pt;
  color: WireColor;
  lift: number;
  owners: ComponentId[];
  /** Carries sensor data (animated during the data-flow demo). */
  data?: boolean;
}

// Soil probe is rotated; compute its header pin positions from the rotation.
const PROBE = { x: 116, y: 182, w: 26, h: 150, angle: 9, cx: 129, cy: 250 };
function rot([x, y]: Pt): Pt {
  const a = (PROBE.angle * Math.PI) / 180;
  const dx = x - PROBE.cx;
  const dy = y - PROBE.cy;
  return [PROBE.cx + dx * Math.cos(a) - dy * Math.sin(a), PROBE.cy + dx * Math.sin(a) + dy * Math.cos(a)];
}
const SOIL_PINS: Pt[] = [rot([122, 188]), rot([129, 188]), rot([136, 188])];

// Plant: every leaf is anchored at its stem's tip and points away from it.
const STEM_BASE: Pt = [129, 248];
const LEAVES: { tip: Pt; angle: number; len: number; width: number; fill: string }[] = [
  { tip: [80, 200], angle: -158, len: 58, width: 12, fill: "#4d7c0f" },
  { tip: [102, 152], angle: -118, len: 54, width: 11.5, fill: "#5a8f12" },
  { tip: [127, 128], angle: -92, len: 48, width: 10.5, fill: "#65a30d" },
  { tip: [154, 150], angle: -64, len: 52, width: 11.5, fill: "#5a8f12" },
  { tip: [166, 204], angle: -32, len: 40, width: 10, fill: "#4d7c0f" },
];

const WIRES: Wire[] = [
  // ESP32 power
  { id: "esp-3v3", from: [367, 224], to: [330, 172], color: "red", lift: 26, owners: ["esp32", "power"] },
  { id: "esp-gnd", from: [503, 224], to: [540, 186], color: "black", lift: 22, owners: ["esp32", "power"] },
  // BME280
  { id: "bme-vcc", from: [232, 256], to: [236, 172], color: "red", lift: 40, owners: ["bme280", "power"] },
  { id: "bme-gnd", from: [242, 256], to: [262, 186], color: "black", lift: 34, owners: ["bme280", "power"] },
  { id: "bme-sda", from: [252, 256], to: [367, 242], color: "yellow", lift: 34, owners: ["bme280", "esp32"], data: true },
  { id: "bme-scl", from: [262, 256], to: [367, 251], color: "green", lift: 22, owners: ["bme280", "esp32"], data: true },
  // BH1750
  { id: "bh-vcc", from: [558, 262], to: [612, 172], color: "red", lift: 30, owners: ["bh1750", "power"] },
  { id: "bh-gnd", from: [568, 262], to: [626, 186], color: "black", lift: 22, owners: ["bh1750", "power"] },
  { id: "bh-sda", from: [578, 262], to: [503, 242], color: "yellow", lift: 36, owners: ["bh1750", "esp32"], data: true },
  { id: "bh-scl", from: [588, 262], to: [503, 251], color: "green", lift: 24, owners: ["bh1750", "esp32"], data: true },
  // Soil probe
  { id: "soil-vcc", from: SOIL_PINS[0], to: [204, 172], color: "red", lift: 60, owners: ["soil", "power"] },
  { id: "soil-gnd", from: SOIL_PINS[1], to: [204, 386], color: "black", lift: -40, owners: ["soil", "power"] },
  { id: "soil-ao", from: SOIL_PINS[2], to: [367, 314], color: "orange", lift: -10, owners: ["soil", "esp32"], data: true },
];

function wirePath({ from, to, lift }: Wire) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const dx = (x2 - x1) * 0.25;
  return `M${x1},${y1} C${x1 + dx},${y1 - lift} ${x2 - dx},${y2 - lift} ${x2},${y2}`;
}

const CALLOUTS: { id: ComponentId; text: string; x: number; y: number; arrow: string; rotate: number }[] = [
  { id: "soil", text: "soil probe (capacitive)", x: 8, y: 36, arrow: "M60,46 C70,90 120,120 132,176", rotate: -4 },
  { id: "bme280", text: "temp + humidity", x: 196, y: 120, arrow: "M232,128 C236,160 246,190 252,206", rotate: -3 },
  { id: "bh1750", text: "light, in lux", x: 548, y: 124, arrow: "M590,130 C592,160 590,186 584,206", rotate: 3 },
  { id: "esp32", text: "the brain", x: 404, y: 424, arrow: "M420,406 C424,380 430,362 434,346", rotate: -2 },
  { id: "power", text: "3.3V everywhere", x: 196, y: 424, arrow: "M232,404 C226,396 220,392 214,390", rotate: 2 },
  { id: "uplink", text: "wi-fi → the cloud", x: 300, y: 70, arrow: "M370,78 C390,110 420,150 432,196", rotate: -5 },
];

export function Breadboard({
  selected,
  onSelect,
  stage,
}: {
  selected: ComponentId;
  onSelect: (c: ComponentId) => void;
  stage: PipelineStage | null;
}) {
  const uid = useId().replace(/:/g, "");
  const reduced = prefersReducedMotion();

  const lit = (c: ComponentId) =>
    stage === null
      ? selected === c
      : (stage === "sensor" && (c === "bme280" || c === "bh1750" || c === "soil")) ||
        (stage === "esp32" && c === "esp32") ||
        ((stage === "api" || stage === "storage" || stage === "dashboard") && c === "uplink");

  const wireOn = (w: Wire) => (stage === null ? w.owners.includes(selected) : stage === "sensor" && !!w.data);
  const glow = `url(#glow-${uid})`;

  const part = (c: ComponentId, children: React.ReactNode) => (
    <g
      onClick={() => onSelect(c)}
      className="cursor-pointer"
      style={{ opacity: stage === null || lit(c) ? 1 : 0.55, transition: "opacity 200ms" }}
      filter={lit(c) ? glow : undefined}
    >
      {children}
    </g>
  );

  return (
    <svg viewBox="0 0 660 432" className="h-auto w-full" aria-hidden>
      <defs>
        <pattern id={`holes-${uid}`} width="9" height="9" patternUnits="userSpaceOnUse">
          <rect x="3" y="3" width="3" height="3" rx="0.6" fill="#a39b89" />
        </pattern>
        <filter id={`glow-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="0" stdDeviation="3.5" floodColor="#a3e635" floodOpacity="0.85" />
        </filter>
        <linearGradient id={`pot-${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor="#7a3d27" />
          <stop offset="0.45" stopColor="#a35634" />
          <stop offset="1" stopColor="#6b3421" />
        </linearGradient>
        <linearGradient id={`shield-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c9cfd5" />
          <stop offset="1" stopColor="#8e969e" />
        </linearGradient>
      </defs>

      {/* ── cloud / uplink ── */}
      {part(
        "uplink",
        <g>
          {[18, 32, 46].map((r, i) => (
            <path
              key={r}
              d={`M${436 - r},${206 - r * 0.55} Q436,${206 - r * 1.25} ${436 + r},${206 - r * 0.55}`}
              fill="none"
              stroke={lit("uplink") ? "#a3e635" : "#6b6b73"}
              strokeWidth="2"
              strokeLinecap="round"
              opacity={stage === "api" && !reduced ? undefined : 1 - i * 0.2}
            >
              {stage === "api" && !reduced ? (
                <animate attributeName="opacity" values="0;1;0" dur="0.9s" begin={`${i * 0.18}s`} repeatCount="indefinite" />
              ) : null}
            </path>
          ))}
          <path
            d="M520,74 a20,20 0 0 1 36,-12 a24,24 0 0 1 44,10 a16,16 0 0 1 4,31 h-82 a15,15 0 0 1 -2,-29z"
            fill={stage === "storage" || stage === "dashboard" ? "rgba(163,230,53,0.12)" : "#141418"}
            stroke={lit("uplink") ? "#a3e635" : "#55555d"}
            strokeWidth="1.6"
          />
          <text x="562" y="92" textAnchor="middle" className="fill-fg-secondary font-mono text-[9.5px]">
            REST · Supabase
          </text>
          <path d="M482,150 C500,130 510,120 524,108" fill="none" stroke="#55555d" strokeDasharray="3 4" />
          <rect x="420" y="20" width="200" height="130" fill="transparent" />
        </g>,
      )}

      {/* ── plant in a pot, with the probe in the soil ── */}
      <g aria-hidden>
        {/* Each leaf hangs off the tip of its own stem, so none can float. */}
        {LEAVES.map((l) => {
          const [bx, by] = STEM_BASE;
          const [tx, ty] = l.tip;
          return (
            <g key={`${tx},${ty}`}>
              <path
                d={`M${bx},${by} C${bx},${by - 26} ${tx + (bx - tx) * 0.25},${ty + 26} ${tx},${ty}`}
                fill="none"
                stroke="#3f6212"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <g transform={`translate(${tx} ${ty}) rotate(${l.angle})`}>
                <ellipse cx={l.len / 2} cy="0" rx={l.len / 2} ry={l.width} fill={l.fill} />
                <path d={`M1,0 L${l.len - 3},0`} stroke="#84cc16" strokeOpacity="0.45" strokeWidth="1.2" />
              </g>
            </g>
          );
        })}
        <ellipse cx="129" cy="250" rx="64" ry="9" fill="#2a1c12" />
      </g>
      {part(
        "soil",
        <g transform={`rotate(${PROBE.angle} ${PROBE.cx} ${PROBE.cy})`}>
          <rect x={PROBE.x} y={PROBE.y} width={PROBE.w} height={PROBE.h} rx="3" fill="#121214" stroke={lit("soil") ? "#a3e635" : "#3a3a40"} strokeWidth="1.4" />
          <path d={`M${PROBE.x + 13},${PROBE.y + 30} q6,10 0,20 q-6,10 0,20 q6,10 0,20 q-6,10 0,20`} fill="none" stroke="#e5e5e5" strokeOpacity="0.55" strokeWidth="1.2" />
          <rect x={PROBE.x + 4} y={PROBE.y + 2} width={PROBE.w - 8} height="8" rx="1" fill="#1f1f22" />
          {[122, 129, 136].map((x) => (
            <circle key={x} cx={x} cy={188} r="1.8" fill="#c9a227" />
          ))}
          <rect x={PROBE.x - 6} y={PROBE.y - 6} width={PROBE.w + 12} height={PROBE.h + 12} fill="transparent" />
        </g>,
      )}
      {/* pot front, drawn over the buried part of the probe */}
      <path d="M66,252 L192,252 L176,404 L82,404 Z" fill={`url(#pot-${uid})`} />
      <rect x="58" y="240" width="142" height="20" rx="3" fill="#b0603c" />
      <rect x="58" y="240" width="142" height="5" rx="2" fill="#c47250" />

      {/* ── breadboard ── */}
      <g>
        <rect x="194" y="156" width="456" height="250" rx="8" fill="#000" opacity="0.35" transform="translate(4 6)" />
        <rect x="194" y="156" width="456" height="250" rx="8" fill="#e9e3d5" />
        {part(
          "power",
          <g>
            {[
              [160, 196],
              [362, 398],
            ].map(([top, bottom]) => (
              <g key={top}>
                <line x1="206" y1={top + 4} x2="638" y2={top + 4} stroke="#d94848" strokeWidth="1.6" />
                <line x1="206" y1={bottom - 4} x2="638" y2={bottom - 4} stroke="#3b6fd8" strokeWidth="1.6" />
                <rect x="206" y={top + 8} width="432" height={bottom - top - 16} fill={`url(#holes-${uid})`} />
                <text x="199" y={top + 15} className="fill-[#d94848] font-mono text-[9px]">+</text>
                <text x="199" y={bottom - 8} className="fill-[#3b6fd8] font-mono text-[9px]">−</text>
              </g>
            ))}
            <rect x="194" y="156" width="456" height="44" fill="transparent" />
            <rect x="194" y="360" width="456" height="46" fill="transparent" />
          </g>,
        )}
        <rect x="206" y="206" width="432" height="62" fill={`url(#holes-${uid})`} />
        <rect x="206" y="288" width="432" height="62" fill={`url(#holes-${uid})`} />
        <rect x="200" y="273" width="444" height="10" fill="#d8d0bd" />
      </g>

      {/* ── BME280 breakout (purple) ── */}
      {part(
        "bme280",
        <g>
          <rect x="222" y="210" width="62" height="50" rx="3" fill="#4b2e83" stroke="#2e1b55" />
          <rect x="246" y="224" width="14" height="14" rx="1.5" fill={`url(#shield-${uid})`} />
          <circle cx="250" cy="228" r="1.4" fill="#4b4f55" />
          <text x="253" y="219" textAnchor="middle" className="fill-[#e9e2ff] font-mono text-[7px]">BME280</text>
          {[232, 242, 252, 262].map((x) => (
            <circle key={x} cx={x} cy="254" r="2" fill="#c9a227" />
          ))}
        </g>,
      )}

      {/* ── BH1750 breakout (blue) ── */}
      {part(
        "bh1750",
        <g>
          <rect x="548" y="212" width="64" height="54" rx="3" fill="#1f4fa8" stroke="#163a7d" />
          <rect x="570" y="226" width="20" height="14" rx="1.5" fill="#0d0d0f" />
          <circle cx="580" cy="233" r="3.5" fill="#d9dde3" opacity="0.85" />
          <text x="580" y="221" textAnchor="middle" className="fill-[#dbe7ff] font-mono text-[7px]">BH1750</text>
          {[558, 568, 578, 588].map((x) => (
            <circle key={x} cx={x} cy="260" r="2" fill="#c9a227" />
          ))}
        </g>,
      )}

      {/* ── ESP32 dev board ── */}
      {part(
        "esp32",
        <g>
          <rect x="360" y="210" width="150" height="128" rx="4" fill="#142029" stroke="#0a1117" strokeWidth="1.5" />
          <path d="M404,216 h6 v6 h6 v-6 h6 v6 h6 v-6 h6 v6 h6 v-6 h6 v6 h6 v-6 h6" fill="none" stroke="#c9a227" strokeWidth="1.4" />
          <rect x="398" y="228" width="76" height="54" rx="2" fill={`url(#shield-${uid})`} stroke="#7d858e" />
          <text x="436" y="259" textAnchor="middle" className="fill-[#4a5057] font-mono text-[11px] font-semibold">ESP32</text>
          {Array.from({ length: 12 }, (_, i) => (
            <g key={i}>
              <circle cx="367" cy={224 + i * 9} r="2" fill="#c9a227" />
              <circle cx="503" cy={224 + i * 9} r="2" fill="#c9a227" />
            </g>
          ))}
          <rect x="420" y="332" width="30" height="12" rx="2" fill="#b9c0c7" stroke="#8a929a" />
          <circle cx="388" cy="318" r="3.2" fill={lit("esp32") ? "#a3e635" : "#3a3205"}>
            {stage === "esp32" && !reduced ? <animate attributeName="opacity" values="1;0.2;1" dur="0.35s" repeatCount="indefinite" /> : null}
          </circle>
          <text x="436" y="300" textAnchor="middle" className="fill-[#9fb2c2] font-mono text-[7px]">
            controller
          </text>
        </g>,
      )}

      {/* ── jumper wires ── */}
      {WIRES.map((w) => {
        const d = wirePath(w);
        const on = wireOn(w);
        return (
          <g key={w.id} style={{ opacity: on ? 1 : 0.38, transition: "opacity 200ms" }} pointerEvents="none">
            <path d={d} fill="none" stroke="#000" strokeOpacity="0.45" strokeWidth="5" strokeLinecap="round" transform="translate(1.5 2.5)" />
            <path id={`${uid}-${w.id}`} d={d} fill="none" stroke={WIRE_HEX[w.color]} strokeWidth="3.4" strokeLinecap="round" />
            <path d={d} fill="none" stroke="#fff" strokeOpacity="0.22" strokeWidth="1" strokeLinecap="round" transform="translate(-0.6 -0.8)" />
            <circle cx={w.from[0]} cy={w.from[1]} r="2.6" fill="#1a1a1d" />
            <circle cx={w.to[0]} cy={w.to[1]} r="2.6" fill="#1a1a1d" />
            {stage === "sensor" && w.data && !reduced ? (
              <circle r="3.6" fill="#a3e635">
                <animateMotion dur="0.9s" repeatCount="indefinite">
                  <mpath href={`#${uid}-${w.id}`} />
                </animateMotion>
              </circle>
            ) : null}
          </g>
        );
      })}

      {/* ── handwritten callouts ── */}
      {CALLOUTS.map((c) => {
        const on = lit(c.id);
        return (
          <g key={c.id} className="cursor-pointer" onClick={() => onSelect(c.id)}>
            <path d={c.arrow} fill="none" stroke={on ? "#a3e635" : "var(--color-ink)"} strokeOpacity={on ? 1 : 0.5} strokeWidth="1.3" strokeDasharray={on ? undefined : "3 4"} />
            <text
              x={c.x}
              y={c.y}
              transform={`rotate(${c.rotate} ${c.x} ${c.y})`}
              className={`font-hand ${on ? "fill-accent" : "fill-ink"}`}
              style={{ fontSize: 21 }}
            >
              {c.text}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
