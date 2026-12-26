import { describe, expect, it } from "vitest";
import {
  COMPONENTS,
  METRICS,
  SOIL_THRESHOLD_RANGE,
  clampThreshold,
  evaluateSoilThreshold,
  formatReading,
  getComponent,
  sampleReadings,
} from "./model";

describe("components", () => {
  it("has unique ids and resolves each one", () => {
    const ids = COMPONENTS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(getComponent(id).id).toBe(id);
  });

  it("maps every metric to a sensor component that reports it", () => {
    for (const m of Object.values(METRICS)) {
      expect(getComponent(m.source).metrics).toContain(m.id);
    }
  });
});

describe("sampleReadings", () => {
  it("is deterministic per seed", () => {
    expect(sampleReadings(1)).toEqual(sampleReadings(1));
    expect(sampleReadings(1)).not.toEqual(sampleReadings(2));
  });

  it("stays within each metric's demo range", () => {
    for (let seed = 0; seed < 200; seed++) {
      const r = sampleReadings(seed);
      for (const m of Object.values(METRICS)) {
        expect(r[m.id]).toBeGreaterThanOrEqual(m.min);
        expect(r[m.id]).toBeLessThanOrEqual(m.max);
      }
    }
  });
});

describe("evaluateSoilThreshold", () => {
  it("flags readings below the minimum", () => {
    const e = evaluateSoilThreshold(20, 35);
    expect(e.status).toBe("below");
    expect(e.message).toMatch(/sends nothing/);
  });

  it("treats a reading equal to the minimum as ok", () => {
    expect(evaluateSoilThreshold(35, 35).status).toBe("ok");
  });

  it("clamps out-of-range thresholds", () => {
    expect(clampThreshold(-5)).toBe(SOIL_THRESHOLD_RANGE.min);
    expect(clampThreshold(500)).toBe(SOIL_THRESHOLD_RANGE.max);
    expect(clampThreshold(Number.NaN)).toBe(SOIL_THRESHOLD_RANGE.default);
    expect(evaluateSoilThreshold(50, 500).threshold).toBe(SOIL_THRESHOLD_RANGE.max);
  });
});

describe("formatReading", () => {
  it("includes units", () => {
    expect(formatReading("temperature", 22.456)).toBe("22.5 °C");
    expect(formatReading("light", 1234)).toBe("1,234 lux");
  });
});
