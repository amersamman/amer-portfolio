"use client";

import { useId, useState } from "react";
import { CATEGORIES, CATEGORY_LABELS, type RewardCard } from "@/lib/onetap/rewards";

export function unit(card: RewardCard) {
  return card.rewardType === "cashback" ? "%" : "x";
}

function NumberField({
  label,
  value,
  onChange,
  step = 0.25,
  min = 0,
  max = 100,
  suffix,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
  max?: number;
  suffix?: string;
}) {
  const id = useId();
  // Local draft so the field can be emptied while typing; valid numbers commit immediately.
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <div>
      <label htmlFor={id} className="block text-[11px] text-fg-muted">
        {label}
      </label>
      <div className="mt-1 flex items-center gap-1">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          value={draft ?? String(value)}
          step={step}
          min={min}
          max={max}
          onChange={(e) => {
            setDraft(e.target.value);
            const n = Number(e.target.value);
            if (e.target.value !== "" && Number.isFinite(n)) onChange(Math.min(max, Math.max(min, n)));
          }}
          onBlur={() => setDraft(null)}
          className="h-9 w-full min-w-0 rounded-sm border border-line-strong bg-bg px-2 font-mono text-xs text-fg"
        />
        {suffix ? <span className="font-mono text-[11px] text-fg-muted">{suffix}</span> : null}
      </div>
    </div>
  );
}

export function RuleEditor({ card, onChange }: { card: RewardCard; onChange: (patch: (c: RewardCard) => RewardCard) => void }) {
  const u = unit(card);
  const bonusCats = CATEGORIES.filter((c) => c !== "other");
  return (
    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
      <NumberField label="Base rate" value={card.baseRate} suffix={u} onChange={(v) => onChange((c) => ({ ...c, baseRate: v }))} />
      {bonusCats.map((cat) => (
        <NumberField
          key={cat}
          label={CATEGORY_LABELS[cat]}
          value={card.categoryRates[cat] ?? card.baseRate}
          suffix={u}
          onChange={(v) =>
            onChange((c) => {
              const rates = { ...c.categoryRates };
              if (v === c.baseRate) delete rates[cat];
              else rates[cat] = v;
              return { ...c, categoryRates: rates };
            })
          }
        />
      ))}
      <NumberField
        label="Available credit"
        value={card.availableCredit}
        step={100}
        max={100_000}
        suffix="$"
        onChange={(v) => onChange((c) => ({ ...c, availableCredit: v }))}
      />
      {card.cap ? (
        <NumberField
          label={`${CATEGORY_LABELS[card.cap.category]} cap used`}
          value={card.cap.spent}
          step={50}
          max={card.cap.limit}
          suffix={`/ $${card.cap.limit}`}
          onChange={(v) => onChange((c) => (c.cap ? { ...c, cap: { ...c.cap, spent: v } } : c))}
        />
      ) : null}
    </div>
  );
}
