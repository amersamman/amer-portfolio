/*
 * Smart Plant explorer model.
 *
 * Component metadata for the interactive schematic, a seeded generator for
 * clearly-labeled demo readings, and threshold evaluation. Nothing in here
 * talks to hardware or the network.
 */

export type ComponentId = "esp32" | "bme280" | "bh1750" | "soil" | "power" | "uplink";

export type MetricId = "temperature" | "humidity" | "light" | "soil";

export type PipelineStage = "sensor" | "esp32" | "api" | "storage" | "dashboard";

export const PIPELINE: { id: PipelineStage; label: string }[] = [
  { id: "sensor", label: "Sensors" },
  { id: "esp32", label: "ESP32" },
  { id: "api", label: "REST API" },
  { id: "storage", label: "Supabase" },
  { id: "dashboard", label: "Dashboard" },
];

export interface PlantComponent {
  id: ComponentId;
  name: string;
  kind: string;
  purpose: string;
  output: string;
  interface: string;
  /** Pipeline stages this component participates in, in order. */
  stages: PipelineStage[];
  metrics: MetricId[];
}

export const COMPONENTS: PlantComponent[] = [
  {
    id: "esp32",
    name: "ESP32 microcontroller",
    kind: "Controller",
    purpose: "Reads each sensor on a schedule and coordinates transmission to the backend.",
    output: "A structured payload containing every supported measurement.",
    interface: "I²C bus to the digital sensors, an ADC pin for the soil probe, Wi-Fi for the uplink.",
    stages: ["esp32", "api"],
    metrics: ["temperature", "humidity", "light", "soil"],
  },
  {
    id: "bme280",
    name: "BME280",
    kind: "Environmental sensor",
    purpose: "Measures ambient temperature and relative humidity around the plant.",
    output: "Temperature (°C) and relative humidity (%).",
    interface: "I²C, powered from the 3.3V rail.",
    stages: ["sensor", "esp32", "api", "storage", "dashboard"],
    metrics: ["temperature", "humidity"],
  },
  {
    id: "bh1750",
    name: "BH1750",
    kind: "Light sensor",
    purpose: "Measures ambient light reaching the plant.",
    output: "Light intensity in lux.",
    interface: "I²C, powered from the 3.3V rail.",
    stages: ["sensor", "esp32", "api", "storage", "dashboard"],
    metrics: ["light"],
  },
  {
    id: "soil",
    name: "Capacitive soil-moisture sensor",
    kind: "Soil sensor",
    purpose: "Estimates soil moisture from the probe's electrical response, without exposed metal contacts.",
    output: "An analog reading converted to a moisture estimate (%).",
    interface: "Analog output to an ESP32 ADC pin, powered from the 3.3V rail.",
    stages: ["sensor", "esp32", "api", "storage", "dashboard"],
    metrics: ["soil"],
  },
  {
    id: "power",
    name: "3.3V power rail",
    kind: "Power distribution",
    purpose: "Supplies every sensor at the ESP32's 3.3V logic level across the breadboard.",
    output: "Stable 3.3V and ground to each component.",
    interface: "Breadboard power rails shared by the controller and sensors.",
    stages: ["sensor", "esp32"],
    metrics: [],
  },
  {
    id: "uplink",
    name: "Wi-Fi + REST uplink",
    kind: "Communication",
    purpose: "Carries each payload from the ESP32 to the Node.js backend, which stores it in Supabase.",
    output: "REST requests containing the latest readings.",
    interface: "ESP32 Wi-Fi → HTTP(S) → Node.js API → Supabase.",
    stages: ["esp32", "api", "storage", "dashboard"],
    metrics: [],
  },
];

export function getComponent(id: ComponentId): PlantComponent {
  const c = COMPONENTS.find((x) => x.id === id);
  if (!c) throw new Error(`Unknown component: ${id}`);
  return c;
}

export interface MetricInfo {
  id: MetricId;
  label: string;
  unit: string;
  min: number;
  max: number;
  decimals: number;
  source: ComponentId;
}

export const METRICS: Record<MetricId, MetricInfo> = {
  temperature: { id: "temperature", label: "Temperature", unit: "°C", min: 18, max: 30, decimals: 1, source: "bme280" },
  humidity: { id: "humidity", label: "Humidity", unit: "%", min: 35, max: 75, decimals: 0, source: "bme280" },
  light: { id: "light", label: "Light", unit: "lux", min: 150, max: 2400, decimals: 0, source: "bh1750" },
  soil: { id: "soil", label: "Soil moisture", unit: "%", min: 12, max: 78, decimals: 0, source: "soil" },
};

export type Readings = Record<MetricId, number>;

/** Small deterministic PRNG (mulberry32) so demo samples are reproducible. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function round(value: number, decimals: number): number {
  const f = 10 ** decimals;
  return Math.round(value * f) / f;
}

/** Demo readings for sample number `seed`. Same seed, same readings. */
export function sampleReadings(seed: number): Readings {
  const rand = mulberry32(seed * 7919 + 17);
  const pick = (m: MetricInfo) => round(m.min + rand() * (m.max - m.min), m.decimals);
  return {
    temperature: pick(METRICS.temperature),
    humidity: pick(METRICS.humidity),
    light: pick(METRICS.light),
    soil: pick(METRICS.soil),
  };
}

export function formatReading(metric: MetricId, value: number): string {
  const m = METRICS[metric];
  const n = value.toLocaleString("en-US", {
    minimumFractionDigits: m.decimals,
    maximumFractionDigits: m.decimals,
  });
  return m.unit === "%" ? `${n}%` : `${n} ${m.unit}`;
}

export type ThresholdStatus = "ok" | "below";

export interface ThresholdEvaluation {
  status: ThresholdStatus;
  reading: number;
  threshold: number;
  message: string;
}

export const SOIL_THRESHOLD_RANGE = { min: 10, max: 80, default: 35 } as const;

export function clampThreshold(value: number): number {
  if (!Number.isFinite(value)) return SOIL_THRESHOLD_RANGE.default;
  return Math.min(SOIL_THRESHOLD_RANGE.max, Math.max(SOIL_THRESHOLD_RANGE.min, Math.round(value)));
}

/**
 * Demo threshold check for soil moisture. A reading strictly below the
 * minimum is an alert condition; equal to the minimum is still OK.
 */
export function evaluateSoilThreshold(reading: number, threshold: number): ThresholdEvaluation {
  const t = clampThreshold(threshold);
  if (reading < t) {
    return {
      status: "below",
      reading,
      threshold: t,
      message: `Sample soil moisture (${reading}%) is below your ${t}% minimum. A live system would raise a "needs water" alert here. This demo sends nothing.`,
    };
  }
  return {
    status: "ok",
    reading,
    threshold: t,
    message: `Sample soil moisture (${reading}%) meets your ${t}% minimum. No alert condition.`,
  };
}
