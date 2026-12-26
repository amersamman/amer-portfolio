/*
 * Illustrative income-versus-inflation math for the Capital 01 Health case
 * study. This is plain compounding arithmetic, not the hackathon model.
 */

export interface RealIncomePoint {
  year: number;
  nominal: number;
  /** Income needed to keep the starting purchasing power. */
  keepPace: number;
  /** Nominal income expressed in starting-year dollars. */
  real: number;
}

export function projectRealIncome(
  startingIncome: number,
  incomeGrowthPct: number,
  inflationPct: number,
  years: number,
): RealIncomePoint[] {
  const g = incomeGrowthPct / 100;
  const i = inflationPct / 100;
  const points: RealIncomePoint[] = [];
  for (let year = 0; year <= years; year++) {
    const nominal = startingIncome * (1 + g) ** year;
    const priceIndex = (1 + i) ** year;
    points.push({ year, nominal, keepPace: startingIncome * priceIndex, real: nominal / priceIndex });
  }
  return points;
}

/** Percent change in purchasing power from year 0 to the final year. */
export function purchasingPowerChange(points: RealIncomePoint[]): number {
  const first = points[0];
  const last = points[points.length - 1];
  if (!first || !last || first.real === 0) return 0;
  return (last.real / first.real - 1) * 100;
}
