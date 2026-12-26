/*
 * OneTap rewards simulator.
 *
 * A transparent, deterministic decision function over fictional cards. It is
 * deliberately simple and is NOT a model of any real issuer's reward terms.
 * Nothing here touches real credentials or payment infrastructure.
 */

export const CATEGORIES = [
  "dining",
  "groceries",
  "gas",
  "travel",
  "online",
  "other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  dining: "Dining",
  groceries: "Groceries",
  gas: "Gas",
  travel: "Travel",
  online: "Online shopping",
  other: "Everything else",
};

export type Network = "Network A" | "Network B";

export interface BonusCap {
  category: Category;
  /** Spend per statement period that earns the bonus rate, in dollars. */
  limit: number;
  /** Spend already counted toward the cap this period, in dollars. */
  spent: number;
}

export interface RewardCard {
  id: string;
  name: string;
  network: Network;
  rewardType: "cashback" | "points";
  /**
   * Cashback: percent back (1.5 = 1.5%).
   * Points: points per dollar (2 = 2x).
   */
  baseRate: number;
  categoryRates: Partial<Record<Category, number>>;
  /** Only used for points cards: value of one point in cents. */
  pointValueCents?: number;
  cap?: BonusCap;
  /** Fictional available credit, in dollars. */
  availableCredit: number;
  /** Whether the user has this card switched on in their wallet. */
  enabled: boolean;
  /** Wallet order. Lower wins ties. */
  priority: number;
  /** Visual tone for the card face. */
  tone: "slate" | "lime" | "sky";
}

export interface Merchant {
  id: string;
  name: string;
  category: Category;
  acceptedNetworks: Network[];
}

export interface Purchase {
  merchant: Merchant;
  amount: number;
}

export type IneligibleReason = "disabled" | "network" | "credit";

export interface CardEvaluation {
  card: RewardCard;
  eligible: boolean;
  ineligibleReason?: IneligibleReason;
  /** Rate on this purchase's category before any cap, in the card's own unit. */
  appliedRate: number;
  /** Effective value as a percentage of the purchase, after caps. */
  effectiveRatePercent: number;
  /** Estimated reward value in dollars. */
  rewardValue: number;
  /** Points earned, for points cards. */
  points?: number;
  /** Dollars of this purchase that earned the bonus rate. */
  bonusPortion?: number;
  explanation: string;
}

export interface RoutingResult {
  evaluations: CardEvaluation[];
  winner: CardEvaluation | null;
  /** True when the winner was chosen by the tie-breaker. */
  tieBroken: boolean;
  summary: string;
}

export const MAX_AMOUNT = 10_000;

export type AmountValidation = { ok: true; amount: number } | { ok: false; error: string };

export function validateAmount(raw: string): AmountValidation {
  const trimmed = raw.trim().replace(/^\$/, "").replace(/,/g, "");
  if (trimmed === "") return { ok: false, error: "Enter a purchase amount." };
  if (!/^\d+(\.\d{0,2})?$/.test(trimmed)) {
    return { ok: false, error: "Use a dollar amount like 50 or 24.99." };
  }
  const amount = Number(trimmed);
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, error: "Amount must be greater than $0." };
  }
  if (amount > MAX_AMOUNT) {
    return { ok: false, error: `The simulator accepts purchases up to $${MAX_AMOUNT.toLocaleString("en-US")}.` };
  }
  return { ok: true, amount };
}

export function formatMoney(value: number): string {
  return value.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

function rateLabel(card: RewardCard, rate: number): string {
  return card.rewardType === "cashback" ? `${trimNumber(rate)}%` : `${trimNumber(rate)}x`;
}

function trimNumber(n: number): string {
  return Number.isInteger(n) ? String(n) : String(Number(n.toFixed(2)));
}

/** Value in dollars of earning `rate` on `dollars` of spend for this card. */
function valueAt(card: RewardCard, rate: number, dollars: number): { value: number; points?: number } {
  if (card.rewardType === "cashback") {
    return { value: (dollars * rate) / 100 };
  }
  const points = dollars * rate;
  return { value: (points * (card.pointValueCents ?? 1)) / 100, points };
}

export function evaluateCard(card: RewardCard, purchase: Purchase): CardEvaluation {
  const { merchant, amount } = purchase;
  const categoryRate = card.categoryRates[merchant.category];
  const appliedRate = categoryRate ?? card.baseRate;
  const isBonus = categoryRate !== undefined && categoryRate > card.baseRate;

  let rewardValue: number;
  let points: number | undefined;
  let bonusPortion: number | undefined;
  let detail: string;

  const cap = card.cap && card.cap.category === merchant.category ? card.cap : undefined;

  if (isBonus && cap) {
    const remaining = Math.max(0, cap.limit - cap.spent);
    bonusPortion = Math.min(amount, remaining);
    const rest = amount - bonusPortion;
    const bonus = valueAt(card, appliedRate, bonusPortion);
    const base = valueAt(card, card.baseRate, rest);
    rewardValue = bonus.value + base.value;
    points = card.rewardType === "points" ? (bonus.points ?? 0) + (base.points ?? 0) : undefined;
    detail =
      rest > 0
        ? `${rateLabel(card, appliedRate)} on the first ${formatMoney(bonusPortion)} (cap has ${formatMoney(remaining)} left), ${rateLabel(card, card.baseRate)} on the remaining ${formatMoney(rest)}`
        : `${rateLabel(card, appliedRate)} on ${CATEGORY_LABELS[merchant.category].toLowerCase()}, within the bonus cap`;
  } else {
    const v = valueAt(card, appliedRate, amount);
    rewardValue = v.value;
    points = v.points;
    detail = isBonus
      ? `${rateLabel(card, appliedRate)} bonus on ${CATEGORY_LABELS[merchant.category].toLowerCase()}`
      : `${rateLabel(card, appliedRate)} base rate`;
  }

  if (card.rewardType === "points") {
    detail += ` at ${trimNumber(card.pointValueCents ?? 1)}¢ per point`;
  }

  const effectiveRatePercent = amount > 0 ? (rewardValue / amount) * 100 : 0;

  let ineligibleReason: IneligibleReason | undefined;
  let explanation = detail;
  if (!card.enabled) {
    ineligibleReason = "disabled";
    explanation = "Switched off in your wallet.";
  } else if (!merchant.acceptedNetworks.includes(card.network)) {
    ineligibleReason = "network";
    explanation = `${merchant.name} doesn't accept ${card.network}.`;
  } else if (amount > card.availableCredit) {
    ineligibleReason = "credit";
    explanation = `Purchase exceeds this card's ${formatMoney(card.availableCredit)} available credit.`;
  }

  return {
    card,
    eligible: ineligibleReason === undefined,
    ineligibleReason,
    appliedRate,
    effectiveRatePercent,
    rewardValue,
    points,
    bonusPortion,
    explanation,
  };
}

/**
 * Rewards are compared in whole hundredths of a cent so floating-point noise
 * can never decide a winner.
 */
function comparableValue(value: number): number {
  return Math.round(value * 10_000);
}

/**
 * Tie-breaker (documented in the UI): when two eligible cards earn the same
 * estimated value, the card higher in the wallet (lower `priority`) wins; if
 * priorities are equal, the card id in alphabetical order decides.
 */
export function compareEvaluations(a: CardEvaluation, b: CardEvaluation): number {
  const diff = comparableValue(b.rewardValue) - comparableValue(a.rewardValue);
  if (diff !== 0) return diff;
  if (a.card.priority !== b.card.priority) return a.card.priority - b.card.priority;
  return a.card.id.localeCompare(b.card.id);
}

export function routePurchase(cards: RewardCard[], purchase: Purchase): RoutingResult {
  const evaluations = cards.map((card) => evaluateCard(card, purchase));
  const eligible = evaluations.filter((e) => e.eligible).sort(compareEvaluations);

  if (eligible.length === 0) {
    return {
      evaluations,
      winner: null,
      tieBroken: false,
      summary: "No eligible card for this purchase. Turn a card back on or pick a merchant that accepts your cards.",
    };
  }

  const [winner, runnerUp] = eligible;
  const tieBroken =
    runnerUp !== undefined && comparableValue(runnerUp.rewardValue) === comparableValue(winner.rewardValue);

  let summary = `${winner.card.name} earns an estimated ${formatMoney(winner.rewardValue)} on this ${formatMoney(purchase.amount)} purchase (${winner.explanation}).`;
  if (tieBroken) {
    summary += ` It ties with ${runnerUp.card.name} and wins because it is higher in your wallet order.`;
  } else if (runnerUp) {
    summary += ` That beats ${runnerUp.card.name} by ${formatMoney(winner.rewardValue - runnerUp.rewardValue)}.`;
  }

  // Keep the table in wallet order so rows don't jump around between runs.
  evaluations.sort((a, b) => a.card.priority - b.card.priority);

  return { evaluations, winner, tieBroken, summary };
}

export const SAMPLE_MERCHANTS: Merchant[] = [
  { id: "bistro", name: "Corner Bistro", category: "dining", acceptedNetworks: ["Network A", "Network B"] },
  { id: "freshmart", name: "FreshMart Grocery", category: "groceries", acceptedNetworks: ["Network A", "Network B"] },
  { id: "fuelstop", name: "Fuel Stop", category: "gas", acceptedNetworks: ["Network A", "Network B"] },
  { id: "skyways", name: "SkyWays Airlines", category: "travel", acceptedNetworks: ["Network A", "Network B"] },
  { id: "shoponline", name: "ShopOnline", category: "online", acceptedNetworks: ["Network A", "Network B"] },
  { id: "warehouse", name: "Warehouse Club", category: "groceries", acceptedNetworks: ["Network A"] },
  { id: "hardware", name: "Main St. Hardware", category: "other", acceptedNetworks: ["Network A", "Network B"] },
];

export const SAMPLE_CARDS: RewardCard[] = [
  {
    id: "everyday",
    name: "Everyday Rewards",
    network: "Network A",
    rewardType: "cashback",
    baseRate: 1.5,
    categoryRates: {},
    availableCredit: 2000,
    enabled: true,
    priority: 1,
    tone: "slate",
  },
  {
    id: "dining",
    name: "Dining Rewards",
    network: "Network B",
    rewardType: "cashback",
    baseRate: 1,
    categoryRates: { dining: 4, groceries: 3 },
    cap: { category: "groceries", limit: 500, spent: 350 },
    availableCredit: 1500,
    enabled: true,
    priority: 2,
    tone: "lime",
  },
  {
    id: "travel",
    name: "Travel Rewards",
    network: "Network A",
    rewardType: "points",
    baseRate: 1,
    categoryRates: { travel: 5, dining: 2 },
    pointValueCents: 1.25,
    availableCredit: 5000,
    enabled: true,
    priority: 3,
    tone: "sky",
  },
];
