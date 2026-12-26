import { describe, expect, it } from "vitest";
import {
  SAMPLE_CARDS,
  SAMPLE_MERCHANTS,
  evaluateCard,
  routePurchase,
  validateAmount,
  type Merchant,
  type RewardCard,
} from "./rewards";

const merchant = (id: string): Merchant => {
  const m = SAMPLE_MERCHANTS.find((x) => x.id === id);
  if (!m) throw new Error(`missing merchant ${id}`);
  return m;
};

const cards = () => SAMPLE_CARDS.map((c) => ({ ...c, categoryRates: { ...c.categoryRates } }));

describe("evaluateCard", () => {
  it("computes cashback on a bonus category", () => {
    const dining = cards().find((c) => c.id === "dining")!;
    const e = evaluateCard(dining, { merchant: merchant("bistro"), amount: 50 });
    expect(e.appliedRate).toBe(4);
    expect(e.rewardValue).toBeCloseTo(2);
    expect(e.effectiveRatePercent).toBeCloseTo(4);
    expect(e.eligible).toBe(true);
  });

  it("values points cards with their point value", () => {
    const travel = cards().find((c) => c.id === "travel")!;
    const e = evaluateCard(travel, { merchant: merchant("skyways"), amount: 200 });
    expect(e.points).toBe(1000);
    expect(e.rewardValue).toBeCloseTo(12.5);
  });

  it("splits spend across a bonus cap", () => {
    const dining = cards().find((c) => c.id === "dining")!;
    // Cap: $500 limit, $350 spent → $150 at 3%, $250 at 1%.
    const e = evaluateCard(dining, { merchant: merchant("freshmart"), amount: 400 });
    expect(e.bonusPortion).toBe(150);
    expect(e.rewardValue).toBeCloseTo(4.5 + 2.5);
  });

  it("falls back to base rate when no category rate exists", () => {
    const everyday = cards().find((c) => c.id === "everyday")!;
    const e = evaluateCard(everyday, { merchant: merchant("fuelstop"), amount: 100 });
    expect(e.appliedRate).toBe(1.5);
    expect(e.rewardValue).toBeCloseTo(1.5);
  });

  it("marks disabled, network-mismatched, and over-limit cards ineligible", () => {
    const [everyday, dining, travel] = cards();
    expect(evaluateCard({ ...everyday, enabled: false }, { merchant: merchant("bistro"), amount: 10 }).ineligibleReason).toBe(
      "disabled",
    );
    expect(evaluateCard(dining, { merchant: merchant("warehouse"), amount: 10 }).ineligibleReason).toBe("network");
    expect(evaluateCard(travel, { merchant: merchant("bistro"), amount: 6000 }).ineligibleReason).toBe("credit");
  });
});

describe("routePurchase", () => {
  it("picks Dining Rewards for a $50 dining purchase (PRD example)", () => {
    const r = routePurchase(cards(), { merchant: merchant("bistro"), amount: 50 });
    expect(r.winner?.card.id).toBe("dining");
    expect(r.tieBroken).toBe(false);
    expect(r.summary).toContain("Dining Rewards");
  });

  it("lets a capped bonus lose to a flat card on a large purchase", () => {
    const r = routePurchase(cards(), { merchant: merchant("freshmart"), amount: 1000 });
    // Dining: 150*3% + 850*1% = 13.00; Everyday: 1.5% = 15.00
    expect(r.winner?.card.id).toBe("everyday");
  });

  it("excludes cards the merchant's network does not accept", () => {
    const r = routePurchase(cards(), { merchant: merchant("warehouse"), amount: 100 });
    expect(r.winner?.card.id).toBe("everyday");
    expect(r.evaluations.find((e) => e.card.id === "dining")?.eligible).toBe(false);
  });

  it("breaks exact ties by wallet priority, deterministically", () => {
    const a: RewardCard = { ...SAMPLE_CARDS[0], id: "b-card", name: "Card B", priority: 2 };
    const b: RewardCard = { ...SAMPLE_CARDS[0], id: "a-card", name: "Card A", priority: 1 };
    const r1 = routePurchase([a, b], { merchant: merchant("fuelstop"), amount: 80 });
    const r2 = routePurchase([b, a], { merchant: merchant("fuelstop"), amount: 80 });
    expect(r1.winner?.card.id).toBe("a-card");
    expect(r2.winner?.card.id).toBe("a-card");
    expect(r1.tieBroken).toBe(true);
  });

  it("falls back to id order when priorities also tie", () => {
    const a: RewardCard = { ...SAMPLE_CARDS[0], id: "zeta", priority: 1 };
    const b: RewardCard = { ...SAMPLE_CARDS[0], id: "alpha", priority: 1 };
    const r = routePurchase([a, b], { merchant: merchant("fuelstop"), amount: 80 });
    expect(r.winner?.card.id).toBe("alpha");
  });

  it("treats floating-point noise as a tie", () => {
    // 0.1 + 0.2 style noise: 1.5% of 0.3 vs 1.5% of 0.1+0.2
    const a: RewardCard = { ...SAMPLE_CARDS[0], id: "x", priority: 2, baseRate: 3 };
    const b: RewardCard = { ...SAMPLE_CARDS[0], id: "y", priority: 1, baseRate: 1 + 2 };
    const r = routePurchase([a, b], { merchant: merchant("fuelstop"), amount: 0.1 + 0.2 });
    expect(r.winner?.card.id).toBe("y");
    expect(r.tieBroken).toBe(true);
  });

  it("returns no winner when every card is ineligible", () => {
    const off = cards().map((c) => ({ ...c, enabled: false }));
    const r = routePurchase(off, { merchant: merchant("bistro"), amount: 20 });
    expect(r.winner).toBeNull();
    expect(r.summary).toMatch(/No eligible card/);
  });

  it("derives the winner from rules, not fixed text", () => {
    const boosted = cards().map((c) => (c.id === "everyday" ? { ...c, baseRate: 5 } : c));
    const r = routePurchase(boosted, { merchant: merchant("bistro"), amount: 50 });
    expect(r.winner?.card.id).toBe("everyday");
  });
});

describe("validateAmount", () => {
  it.each([
    ["50", 50],
    ["$24.99", 24.99],
    ["1,250", 1250],
  ])("accepts %s", (raw, expected) => {
    expect(validateAmount(raw)).toEqual({ ok: true, amount: expected });
  });

  it.each(["", "abc", "-5", "0", "12.345", "1e3", "20000"])("rejects %j", (raw) => {
    expect(validateAmount(raw).ok).toBe(false);
  });
});
