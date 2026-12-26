"use client";

import { prefersReducedMotion } from "@/lib/motion";
import { useEffect, useId, useRef, useState } from "react";
import {
  CATEGORY_LABELS,
  SAMPLE_CARDS,
  SAMPLE_MERCHANTS,
  formatMoney,
  routePurchase,
  validateAmount,
  type RewardCard,
  type RoutingResult,
} from "@/lib/onetap/rewards";
import { Stamp } from "@/components/ui/Stamp";
import { RuleEditor, unit } from "./RuleEditor";

type Phase = "idle" | "tapping" | "done";

const TAP_MS = 750;

const faces: Record<RewardCard["tone"], { bg: string; ink: string }> = {
  slate: { bg: "linear-gradient(135deg,#3a3d44 0%,#1d1f24 55%,#2a2d33 100%)", ink: "#e4e4e7" },
  lime: { bg: "linear-gradient(135deg,#3f5f12 0%,#1b2a07 60%,#2d4410 100%)", ink: "#ecfccb" },
  sky: { bg: "linear-gradient(135deg,#1d4e73 0%,#0c2235 60%,#173f5e 100%)", ink: "#e0f2fe" },
};

function cloneCards(): RewardCard[] {
  return SAMPLE_CARDS.map((c) => ({ ...c, categoryRates: { ...c.categoryRates }, cap: c.cap ? { ...c.cap } : undefined }));
}

export function RewardsSimulator({ headingLevel = 3 }: { headingLevel?: 3 | 4 }) {
  const [cards, setCards] = useState<RewardCard[]>(cloneCards);
  const [merchantId, setMerchantId] = useState("bistro");
  const [amountRaw, setAmountRaw] = useState("50");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RoutingResult | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [stale, setStale] = useState(false);
  const id = useId();
  const H = headingLevel === 4 ? "h4" : "h3";

  const readerRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | null>(null);

  const merchant = SAMPLE_MERCHANTS.find((m) => m.id === merchantId) ?? SAMPLE_MERCHANTS[0];
  const ordered = [...cards].sort((a, b) => a.priority - b.priority);
  const parsedAmount = validateAmount(amountRaw);

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  function markChanged() {
    if (result) setStale(true);
  }

  function updateCard(cardId: string, patch: (c: RewardCard) => RewardCard) {
    setCards((cs) => cs.map((c) => (c.id === cardId ? patch(c) : c)));
    markChanged();
  }

  function move(cardId: string, dir: -1 | 1) {
    const idx = ordered.findIndex((c) => c.id === cardId);
    const swap = ordered[idx + dir];
    if (!swap) return;
    const a = ordered[idx];
    setCards((cs) =>
      cs.map((c) => (c.id === a.id ? { ...c, priority: swap.priority } : c.id === swap.id ? { ...c, priority: a.priority } : c)),
    );
    markChanged();
  }

  function tap() {
    const v = validateAmount(amountRaw);
    if (!v.ok) {
      setError(v.error);
      return;
    }
    setError(null);
    setResult(routePurchase(cards, { merchant, amount: v.amount }));
    setStale(false);
    const reduced = prefersReducedMotion();
    if (reduced) {
      setPhase("done");
      return;
    }
    setPhase("tapping");
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPhase("done"), TAP_MS);
  }

  function reset() {
    setCards(cloneCards());
    setMerchantId("bistro");
    setAmountRaw("50");
    setError(null);
    setResult(null);
    setPhase("idle");
    setStale(false);
  }

  const shown = phase === "done" ? result : null;
  const winnerId = shown?.winner?.card.id;

  return (
    <div className="overflow-hidden rounded-sm border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-dashed border-line px-4 py-3 sm:px-6">
        <p className="font-hand text-2xl text-ink">tap it. watch where it goes.</p>
        <p className="flex items-center gap-3 font-mono text-[11px] text-fg-muted">
          <Stamp kind="demo">Simulation</Stamp>
          fictional cards · no payments
        </p>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        {/* ── The counter: purchase + reader + OneTap card ── */}
        <div className="border-b border-line bg-[#0d0d10] p-4 sm:p-6 lg:border-r lg:border-b-0">
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              tap();
            }}
          >
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
              <div>
                <label htmlFor={`${id}-merchant`} className="block font-mono text-[11px] text-fg-muted">
                  Merchant
                </label>
                <select
                  id={`${id}-merchant`}
                  value={merchantId}
                  onChange={(e) => {
                    setMerchantId(e.target.value);
                    markChanged();
                  }}
                  className="mt-1 h-11 w-full border-0 border-b border-line-strong bg-transparent text-sm text-fg focus-visible:border-accent"
                >
                  {SAMPLE_MERCHANTS.map((m) => (
                    <option key={m.id} value={m.id} className="bg-elevated">
                      {m.name} · {CATEGORY_LABELS[m.category]}
                    </option>
                  ))}
                </select>
                <p className="mt-1 font-mono text-[11px] text-fg-muted">accepts {merchant.acceptedNetworks.join(" + ")}</p>
              </div>
              <div>
                <label htmlFor={`${id}-amount`} className="block font-mono text-[11px] text-fg-muted">
                  Purchase amount
                </label>
                <div className="relative mt-1">
                  <span aria-hidden className="pointer-events-none absolute top-1/2 left-0 -translate-y-1/2 font-mono text-sm text-fg-muted">
                    $
                  </span>
                  <input
                    id={`${id}-amount`}
                    inputMode="decimal"
                    value={amountRaw}
                    onChange={(e) => {
                      setAmountRaw(e.target.value);
                      markChanged();
                    }}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? `${id}-amount-error` : undefined}
                    className={`h-11 w-full border-0 border-b bg-transparent pl-4 font-mono text-sm text-fg ${error ? "border-danger" : "border-line-strong"}`}
                  />
                </div>
                {error ? (
                  <p id={`${id}-amount-error`} className="mt-1.5 text-xs text-danger" role="alert">
                    {error}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="mt-8 flex items-center justify-center gap-6 sm:gap-10">
              <OneTapCard readerRef={readerRef} onTap={tap} phase={phase} />
              <Reader
                ref={readerRef}
                phase={phase}
                merchant={merchant.name}
                amount={parsedAmount.ok ? formatMoney(parsedAmount.amount) : "—"}
                winner={shown?.winner?.card.name ?? (shown ? "no card" : null)}
              />
            </div>
            <p aria-hidden className="mt-3 text-center font-hand text-xl text-ink">
              drag the black card onto the reader
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <button
                type="submit"
                className="inline-flex min-h-11 items-center justify-center rounded-sm bg-accent px-5 text-sm font-medium text-accent-ink transition-colors hover:bg-accent-strong"
              >
                Find best card
              </button>
              <button type="button" onClick={reset} className="inline-flex min-h-11 items-center px-3 font-mono text-xs text-fg-secondary hover:text-fg">
                reset
              </button>
            </div>
          </form>
        </div>

        {/* ── Wallet + receipt ── */}
        <div className="p-4 sm:p-6">
          <p className="font-mono text-[11px] text-fg-muted">your wallet · in priority order</p>
          <ol className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
            {ordered.map((card, i) => {
              const ev = shown?.evaluations.find((e) => e.card.id === card.id);
              const win = card.id === winnerId;
              return (
                <li key={card.id} className="min-w-0">
                  <div
                    className="transition-transform duration-500 ease-out"
                    style={{ transform: win ? "translateY(-10px) rotate(-1.5deg)" : shown && !ev?.eligible ? "translateY(4px)" : undefined }}
                  >
                    <CardFace card={card} glow={win} dim={!card.enabled || (!!shown && !ev?.eligible)} />
                  </div>
                  <p className="mt-2 truncate text-xs font-medium text-fg">{card.name}</p>
                  <p className="font-mono text-[10.5px] leading-snug text-fg-muted">
                    {ev ? (ev.eligible ? `${formatMoney(ev.rewardValue)} est.` : "excluded") : `#${i + 1} · ${card.network}`}
                  </p>
                  <label className="mt-1 inline-flex min-h-9 cursor-pointer items-center gap-1.5 text-[11px] text-fg-secondary">
                    <input
                      type="checkbox"
                      checked={card.enabled}
                      onChange={(e) => updateCard(card.id, (c) => ({ ...c, enabled: e.target.checked }))}
                      className="size-3.5 accent-[var(--color-accent)]"
                    />
                    Use this card
                  </label>
                </li>
              );
            })}
          </ol>

          <div className="mt-5" aria-live="polite">
            {!shown ? (
              <div className="flex min-h-56 flex-col items-center justify-center border border-dashed border-line p-6 text-center">
                <p className="font-mono text-xs text-fg-muted">{phase === "tapping" ? "reading card…" : "receipt prints here"}</p>
                {phase !== "tapping" ? <p className="mt-2 text-sm text-fg-secondary">Pick a merchant and an amount, then tap.</p> : null}
              </div>
            ) : (
              <Receipt result={shown} merchant={merchant.name} stale={stale} H={H} />
            )}
          </div>
        </div>
      </div>

      {/* ── Rules ── */}
      <details className="group border-t border-line">
        <summary className="flex min-h-12 cursor-pointer items-center gap-2 px-4 font-mono text-xs text-fg-secondary hover:text-fg sm:px-6">
          <span aria-hidden className="transition-transform group-open:rotate-90">›</span>
          edit the cards&apos; rules
        </summary>
        <div className="grid gap-4 px-4 pb-6 sm:px-6 lg:grid-cols-3">
          {ordered.map((card, i) => (
            <div key={card.id} className="border-t border-dashed border-line pt-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-fg">{card.name}</p>
                <div className="flex">
                  <button
                    type="button"
                    onClick={() => move(card.id, -1)}
                    disabled={i === 0}
                    className="inline-flex min-h-9 min-w-9 items-center justify-center text-xs text-fg-secondary hover:text-fg disabled:opacity-30"
                  >
                    ↑<span className="sr-only">Move {card.name} up</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => move(card.id, 1)}
                    disabled={i === ordered.length - 1}
                    className="inline-flex min-h-9 min-w-9 items-center justify-center text-xs text-fg-secondary hover:text-fg disabled:opacity-30"
                  >
                    ↓<span className="sr-only">Move {card.name} down</span>
                  </button>
                </div>
              </div>
              <p className="font-mono text-[11px] text-fg-muted">
                {card.network} · {formatMoney(card.availableCredit)} available
                {card.rewardType === "points" ? ` · ${card.pointValueCents}¢/pt` : ""}
              </p>
              <RuleEditor card={card} onChange={(patch) => updateCard(card.id, patch)} />
            </div>
          ))}
        </div>
      </details>

      <p className="border-t border-line px-4 py-3 text-xs leading-relaxed text-fg-muted sm:px-6">
        <span className="text-fg-secondary">Tie-breaker:</span> if two eligible cards earn exactly the same, the one higher in
        your wallet wins; then alphabetical by card ID. Real reward value depends on issuer terms, caps, exclusions,
        redemption value, and transaction eligibility, and can&apos;t always be reduced to one rate. Nothing here touches a
        real card or payment network.
      </p>
    </div>
  );
}

function CardFace({ card, glow, dim }: { card: RewardCard; glow?: boolean; dim?: boolean }) {
  const f = faces[card.tone];
  return (
    <div
      aria-hidden
      className={`relative aspect-[1.586] w-full overflow-hidden rounded-[7px] border border-white/10 transition-[filter,opacity,box-shadow] duration-300 ${
        dim ? "opacity-40 grayscale" : ""
      } ${glow ? "shadow-[0_0_0_2px_var(--color-accent),0_12px_30px_-8px_rgba(163,230,53,0.45)]" : "shadow-[0_6px_16px_-8px_rgba(0,0,0,0.8)]"}`}
      style={{ background: f.bg, color: f.ink }}
    >
      <span className="absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(255,255,255,0.14),transparent_55%)]" />
      <span className="absolute top-[12%] left-[8%] font-mono text-[clamp(6px,1.6vw,9px)] font-semibold tracking-wider opacity-90">
        {card.name.split(" ")[0].toUpperCase()}
      </span>
      <span className="absolute top-[38%] left-[8%] h-[20%] w-[16%] rounded-[2px] bg-[linear-gradient(135deg,#e8cf7a,#a8862f)] opacity-90" />
      <span className="absolute bottom-[10%] left-[8%] font-mono text-[clamp(5px,1.3vw,8px)] tracking-[0.2em] opacity-70">•••• ••••</span>
      <span className="absolute right-[7%] bottom-[10%] font-mono text-[clamp(5px,1.3vw,8px)] opacity-70">
        {card.network.replace("Network ", "NET ")}
      </span>
    </div>
  );
}

function OneTapCard({
  readerRef,
  onTap,
  phase,
}: {
  readerRef: React.RefObject<HTMLDivElement | null>;
  onTap: () => void;
  phase: Phase;
}) {
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const moved = useRef(false);
  const cardRef = useRef<HTMLButtonElement>(null);

  const overReader = () => {
    const a = cardRef.current?.getBoundingClientRect();
    const b = readerRef.current?.getBoundingClientRect();
    if (!a || !b) return false;
    const cx = a.left + a.width / 2;
    const cy = a.top + a.height / 2;
    return cx > b.left && cx < b.right && cy > b.top && cy < b.bottom;
  };

  return (
    <button
      ref={cardRef}
      type="button"
      aria-label="Tap the OneTap card on the reader"
      onPointerDown={(e) => {
        start.current = { x: e.clientX, y: e.clientY };
        moved.current = false;
        e.currentTarget.setPointerCapture?.(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!start.current) return;
        const x = e.clientX - start.current.x;
        const y = e.clientY - start.current.y;
        if (Math.hypot(x, y) > 6) moved.current = true;
        if (moved.current) setDrag({ x, y });
      }}
      onPointerUp={() => {
        const dropped = moved.current && overReader();
        start.current = null;
        setDrag(null);
        if (dropped) onTap();
      }}
      onPointerCancel={() => {
        start.current = null;
        setDrag(null);
      }}
      onClick={(e) => {
        // A drag that ends elsewhere shouldn't also count as a click.
        if (moved.current) {
          e.preventDefault();
          moved.current = false;
          return;
        }
        onTap();
      }}
      className={`relative z-10 aspect-[1.586] w-28 shrink-0 cursor-grab touch-none overflow-hidden rounded-[8px] border border-white/15 bg-[linear-gradient(135deg,#1c1c1f,#050506_60%,#18181b)] text-left shadow-[0_14px_30px_-10px_rgba(0,0,0,0.9)] select-none active:cursor-grabbing sm:w-36 ${
        phase === "tapping" ? "animate-[card-bump_0.75s_ease-in-out]" : ""
      }`}
      style={{
        transform: drag ? `translate(${drag.x}px, ${drag.y}px) rotate(${drag.x / 30}deg)` : undefined,
        transition: drag ? "none" : "transform 300ms cubic-bezier(.2,.8,.2,1)",
      }}
    >
      <span className="absolute inset-0 bg-[radial-gradient(circle_at_15%_0%,rgba(163,230,53,0.18),transparent_55%)]" />
      <span className="absolute top-[12%] left-[9%] text-[13px] font-semibold tracking-tight text-fg sm:text-[15px]">
        One<span className="text-accent">Tap</span>
      </span>
      <span className="absolute top-[42%] left-[9%] h-[20%] w-[17%] rounded-[2px] bg-[linear-gradient(135deg,#e8cf7a,#a8862f)]" />
      <svg aria-hidden viewBox="0 0 20 20" className="absolute top-[40%] left-[32%] size-4 text-fg-muted">
        {[4, 7.5, 11].map((r) => (
          <path key={r} d={`M${6 + r * 0.3},${10 - r * 0.7} q${r * 0.55},${r * 0.7} 0,${r * 1.4}`} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        ))}
      </svg>
      <span className="absolute bottom-[10%] left-[9%] font-mono text-[8px] tracking-[0.2em] text-fg-muted">ONE CARD</span>
    </button>
  );
}

function Reader({
  ref,
  phase,
  merchant,
  amount,
  winner,
}: {
  ref: React.RefObject<HTMLDivElement | null>;
  phase: Phase;
  merchant: string;
  amount: string;
  winner: string | null;
}) {
  return (
    <div ref={ref} aria-hidden className="relative w-32 shrink-0 sm:w-40">
      {phase === "tapping" ? (
        <>
          <span className="absolute inset-0 animate-[ring_0.75s_ease-out] rounded-[18px] border-2 border-accent" />
          <span className="absolute inset-0 animate-[ring_0.75s_ease-out_0.2s] rounded-[18px] border-2 border-accent opacity-0" />
        </>
      ) : null}
      <div className="relative rounded-[18px] border border-[#2c2c31] bg-[linear-gradient(180deg,#232327,#141416)] p-2.5 shadow-[0_18px_30px_-12px_rgba(0,0,0,0.9)]">
        <div className="flex aspect-[4/3] flex-col justify-between rounded-[8px] bg-[#0b1a0b] p-2 font-mono text-[9px] leading-tight text-[#b6f36a] shadow-[inset_0_0_14px_rgba(0,0,0,0.8)] sm:text-[10px]">
          <span className="truncate opacity-80">{merchant.toUpperCase()}</span>
          <span className="text-[15px] font-semibold sm:text-lg">{amount}</span>
          <span className="truncate">
            {phase === "tapping" ? "READING…" : winner ? `→ ${winner.toUpperCase()}` : "TAP CARD ▸"}
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between px-1">
          <span className={`size-1.5 rounded-full ${phase === "tapping" ? "bg-accent" : winner ? "bg-accent/70" : "bg-[#3a3a40]"}`} />
          <svg viewBox="0 0 24 24" className="size-5 text-fg-muted">
            {[5, 9, 13].map((r) => (
              <path key={r} d={`M${8 + r * 0.25},${12 - r * 0.62} q${r * 0.5},${r * 0.62} 0,${r * 1.24}`} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
}

function Receipt({
  result,
  merchant,
  stale,
  H,
}: {
  result: RoutingResult;
  merchant: string;
  stale: boolean;
  H: "h3" | "h4";
}) {
  return (
    <div className={`relative transition-opacity ${stale ? "opacity-60" : ""}`}>
      {stale ? (
        <p className="mb-3 border-l-2 border-warn pl-3 text-xs text-warn" role="status">
          Inputs changed. Tap again to reprint.
        </p>
      ) : null}
      <div className="receipt bg-[#efebe2] px-5 pt-5 pb-8 font-mono text-[12px] leading-relaxed text-[#26231d]">
        <p className="text-center text-[11px] tracking-[0.25em]">ONETAP · ROUTING SLIP</p>
        <p className="text-center text-[11px] text-[#6d665a]">{merchant.toUpperCase()}</p>
        <p className="my-2 border-t border-dashed border-[#b5ad9c]" />
        <ul aria-label="Every card compared" className="space-y-2">
          {result.evaluations.map((ev) => {
            const win = ev.card.id === result.winner?.card.id;
            return (
              <li key={ev.card.id}>
                <div className="flex justify-between gap-3">
                  <span className={win ? "font-bold" : ""}>
                    {win ? "▶ " : ""}
                    {ev.card.name}
                  </span>
                  <span className={ev.eligible ? (win ? "font-bold" : "") : "line-through opacity-60"}>{formatMoney(ev.rewardValue)}</span>
                </div>
                <div className="flex justify-between gap-3 text-[11px] text-[#6d665a]">
                  <span className="min-w-0">{ev.explanation}</span>
                  <span className="shrink-0">
                    {win ? "SELECTED" : ev.eligible ? "ELIGIBLE" : "EXCLUDED"}
                  </span>
                </div>
                <div className="text-[11px] text-[#8a8274]">
                  {ev.appliedRate}
                  {unit(ev.card)} rate · {ev.effectiveRatePercent.toFixed(2)}% effective
                </div>
              </li>
            );
          })}
        </ul>
        <p className="my-2 border-t border-dashed border-[#b5ad9c]" />
        {result.winner ? (
          <>
            <H className="flex justify-between text-[13px] font-bold">
              <span>ROUTED TO {result.winner.card.name.toUpperCase()}</span>
            </H>
            <p className="flex justify-between text-[13px] font-bold">
              <span>EST. REWARD</span>
              <span>{formatMoney(result.winner.rewardValue)}</span>
            </p>
          </>
        ) : (
          <H className="text-[13px] font-bold">NO ELIGIBLE CARD</H>
        )}
        <p className="mt-3 font-sans text-[12px] leading-snug text-[#4a453b]">{result.summary}</p>
        <p className="mt-4 text-center text-[10px] tracking-[0.2em] text-[#6d665a]">*** SIMULATION · NO MONEY MOVED ***</p>
      </div>
    </div>
  );
}
