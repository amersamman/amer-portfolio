"use client";

import { useRef } from "react";

/**
 * Brightens the background grid around the pointer. Updates only on pointer
 * movement (no running animation) and is purely decorative.
 */
export function HeroSpotlight({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      className={`group/spot relative ${className}`}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--spot-x", `${e.clientX - r.left}px`);
        el.style.setProperty("--spot-y", `${e.clientY - r.top}px`);
      }}
    >
      <div
        aria-hidden
        className="bg-grid pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(163,230,53,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(163,230,53,0.22) 1px, transparent 1px)",
          maskImage: "radial-gradient(220px circle at var(--spot-x, 50%) var(--spot-y, 50%), black, transparent 75%)",
          WebkitMaskImage: "radial-gradient(220px circle at var(--spot-x, 50%) var(--spot-y, 50%), black, transparent 75%)",
        }}
      />
      {children}
    </div>
  );
}
