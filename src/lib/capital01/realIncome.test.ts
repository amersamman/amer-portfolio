import { describe, expect, it } from "vitest";
import { projectRealIncome, purchasingPowerChange } from "./realIncome";

describe("projectRealIncome", () => {
  it("keeps purchasing power flat when growth equals inflation", () => {
    const pts = projectRealIncome(50_000, 3, 3, 5);
    expect(pts).toHaveLength(6);
    expect(pts[5].real).toBeCloseTo(50_000);
    expect(purchasingPowerChange(pts)).toBeCloseTo(0);
  });

  it("loses purchasing power when inflation outpaces growth", () => {
    const pts = projectRealIncome(50_000, 2, 4, 5);
    expect(pts[5].nominal).toBeGreaterThan(50_000);
    expect(pts[5].real).toBeLessThan(50_000);
    expect(purchasingPowerChange(pts)).toBeLessThan(0);
  });

  it("computes keep-pace income from inflation alone", () => {
    const pts = projectRealIncome(100, 0, 10, 2);
    expect(pts[2].keepPace).toBeCloseTo(121);
  });
});
