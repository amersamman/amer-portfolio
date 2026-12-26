"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { angleDiff, chaseStep, followGoal, headingTo, lerpAngle, type ChaseState, type Vec } from "@/lib/drone/tracker";
import { DroneSprite } from "./DroneSprite";

/*
 * Toy version of the drone's follow behaviour, seen from above. A detection
 * box identifies the visitor; the drone takes off, flies to a standoff
 * distance, faces them, and lands again when they leave. Illustration only,
 * not the project's code.
 *
 * World units: x ∈ [0, ASPECT], y ∈ [0, 1], so distances and angles are true
 * to the frame's 16:10 shape.
 */

const ASPECT = 1.6;
const HOME: Vec = { x: ASPECT / 2, y: 0.56 };
const STANDOFF = 0.2;
const ACQUIRE_MS = 420;

type Phase = "landed" | "acquiring" | "following" | "returning";

interface Snapshot {
  pos: Vec;
  vel: Vec;
  heading: number;
  alt: number;
  /** Where the person was when this frame was computed. */
  target: Vec | null;
}

const pct = (v: Vec) => ({ left: `${(v.x / ASPECT) * 100}%`, top: `${v.y * 100}%` });

export function DroneTracker() {
  const uid = useId().replace(/:/g, "");
  const frameRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<Vec | null>(null);
  const droneRef = useRef<ChaseState>({ pos: HOME, vel: { x: 0, y: 0 } });
  const headingRef = useRef(0);
  const altRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);
  const gentleRef = useRef(false);
  const acquireTimer = useRef<number | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const personRef = useRef<HTMLDivElement>(null);

  const [snap, setSnap] = useState<Snapshot>({ pos: HOME, vel: { x: 0, y: 0 }, heading: 0, alt: 0, target: null });
  // Only whether someone is in view; their exact position never triggers a render.
  const [present, setPresent] = useState(false);
  const [acquired, setAcquired] = useState(false);
  const [gentle, setGentle] = useState(false);

  useEffect(() => {
    gentleRef.current = prefersReducedMotion();
    const t = window.setTimeout(() => setGentle(gentleRef.current), 0);
    return () => {
      window.clearTimeout(t);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (acquireTimer.current !== null) window.clearTimeout(acquireTimer.current);
      // Clear, or a remount (hot reload, StrictMode) would never restart the loop.
      rafRef.current = null;
      lastTsRef.current = null;
    };
  }, []);

  const step = useCallback(function step(ts: number) {
    const dt = lastTsRef.current === null ? 1 / 60 : Math.min(0.1, (ts - lastTsRef.current) / 1000);
    lastTsRef.current = ts;
    const tgt = targetRef.current;

    // Fly to a standoff point near the person, or back to the pad.
    const goal = tgt ? followGoal(droneRef.current.pos, tgt, STANDOFF) : HOME;
    const { state, settled: arrived } = chaseStep(droneRef.current, goal, dt, gentleRef.current);
    droneRef.current = state;

    // Face the person; when heading home, face the way it's flying.
    const speed = Math.hypot(state.vel.x, state.vel.y);
    const desired = tgt
      ? headingTo(state.pos, tgt)
      : speed > 0.08
        ? headingTo(state.pos, { x: state.pos.x + state.vel.x, y: state.pos.y + state.vel.y })
        : headingRef.current;
    headingRef.current = lerpAngle(headingRef.current, desired, 1 - Math.exp(-dt * 7));

    // Airborne while someone's in view or it's still flying home; then land on the pad.
    const atHome = Math.hypot(state.pos.x - HOME.x, state.pos.y - HOME.y) < 0.01;
    const altGoal = tgt || !(atHome && arrived) ? 1 : 0;
    altRef.current += (altGoal - altRef.current) * (1 - Math.exp(-dt * 3.2));
    if (Math.abs(altGoal - altRef.current) < 0.004) altRef.current = altGoal;

    setSnap({ pos: state.pos, vel: state.vel, heading: headingRef.current, alt: altRef.current, target: tgt });

    const settled = arrived && Math.abs(angleDiff(headingRef.current, desired)) < 0.5 && altRef.current === altGoal;
    if (settled) {
      rafRef.current = null;
      lastTsRef.current = null;
    } else {
      rafRef.current = requestAnimationFrame(step);
    }
  }, []);

  const kick = useCallback(() => {
    if (rafRef.current === null) rafRef.current = requestAnimationFrame(step);
  }, [step]);

  const aim = useCallback(
    (v: Vec | null) => {
      const wasEmpty = targetRef.current === null;
      targetRef.current = v;
      // The detection box and the person marker move with the pointer directly,
      // outside React, so they keep up however fast the pointer moves.
      if (v) {
        const at = pct(v);
        for (const el of [boxRef.current, personRef.current]) {
          if (el) {
            el.style.left = at.left;
            el.style.top = at.top;
          }
        }
      }
      if (wasEmpty !== (v === null)) setPresent(v !== null);
      if (v && wasEmpty) {
        // A short "acquiring" beat before the box reports a lock.
        setAcquired(false);
        if (acquireTimer.current !== null) window.clearTimeout(acquireTimer.current);
        acquireTimer.current = window.setTimeout(() => setAcquired(true), gentleRef.current ? 0 : ACQUIRE_MS);
      }
      if (!v) {
        if (acquireTimer.current !== null) window.clearTimeout(acquireTimer.current);
        setAcquired(false);
      }
      kick();
    },
    [kick],
  );

  const fromEvent = (e: React.PointerEvent): Vec => {
    const r = frameRef.current!.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * ASPECT,
      y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)),
    };
  };

  const onKey = (e: React.KeyboardEvent) => {
    const s = 0.06;
    const cur = targetRef.current ?? { x: HOME.x + 0.3, y: HOME.y - 0.2 };
    const moves: Record<string, Vec> = {
      ArrowLeft: { x: cur.x - s, y: cur.y },
      ArrowRight: { x: cur.x + s, y: cur.y },
      ArrowUp: { x: cur.x, y: cur.y - s },
      ArrowDown: { x: cur.x, y: cur.y + s },
    };
    if (Object.hasOwn(moves, e.key)) {
      e.preventDefault();
      const m = moves[e.key];
      aim({ x: clamp(m.x, 0, ASPECT), y: clamp(m.y, 0, 1) });
    } else if (e.key === "Escape") {
      aim(null);
    }
  };

  const airborne = snap.alt > 0.04;
  const target = present ? snap.target : null;
  const phase: Phase = present ? (acquired ? "following" : "acquiring") : airborne ? "returning" : "landed";
  const range = target ? Math.hypot(target.x - snap.pos.x, target.y - snap.pos.y) : null;
  const tiltX = clamp(-snap.vel.y * 26, -20, 20);
  const tiltY = clamp(snap.vel.x * 26, -20, 20);
  const scale = 0.8 + 0.2 * snap.alt;
  const shadowOffset = 0.035 + snap.alt * 0.05;

  // Camera cone from the drone's nose toward the person.
  let cone: string | null = null;
  if (target && snap.alt > 0.5) {
    const len = Math.max(0.22, (range ?? 0) + 0.08) * 100;
    const h = (snap.heading * Math.PI) / 180;
    const half = (17 * Math.PI) / 180;
    const ax = snap.pos.x * 100;
    const ay = snap.pos.y * 100;
    const p = (a: number) => `${ax + Math.sin(a) * len},${ay - Math.cos(a) * len}`;
    cone = `M${ax},${ay} L${p(h - half)} L${p(h + half)} Z`;
  }

  const statusText: Record<Phase, string> = {
    landed: "○ LANDED · NO TARGET",
    acquiring: "◌ ACQUIRING…",
    following: "● PERSON IDENTIFIED · FOLLOWING",
    returning: "↩ TARGET LOST · RETURNING",
  };

  return (
    <div className="relative">
      <div
        ref={frameRef}
        tabIndex={0}
        role="application"
        aria-roledescription="drone follow simulation"
        aria-label="Drone follow simulation. Move the pointer or use the arrow keys to move yourself; the drone follows. Escape steps out of view."
        onPointerMove={(e) => aim(fromEvent(e))}
        onPointerDown={(e) => aim(fromEvent(e))}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") aim(null);
        }}
        onKeyDown={onKey}
        onBlur={() => aim(null)}
        className="relative aspect-[16/10] w-full cursor-none touch-none overflow-hidden rounded-sm border border-line bg-[#0a0b0d] select-none focus-visible:outline-offset-4"
      >
        {/* ground: dark concrete, survey grid, a landing pad */}
        <div
          aria-hidden
          className="absolute inset-0"
          style={{ background: "radial-gradient(ellipse at 50% 55%, #16191c 0%, #0c0e10 60%, #07080a 100%)" }}
        />
        <div aria-hidden className="bg-grid-fine absolute inset-0 opacity-50" />
        <svg aria-hidden viewBox="0 0 160 100" className="absolute inset-0 h-full w-full">
          <defs>
            <linearGradient
              id={`cone-${uid}`}
              gradientUnits="userSpaceOnUse"
              x1={snap.pos.x * 100}
              y1={snap.pos.y * 100}
              x2={(target?.x ?? snap.pos.x) * 100}
              y2={(target?.y ?? snap.pos.y + 0.1) * 100}
            >
              <stop offset="0" stopColor="#a3e635" stopOpacity="0.3" />
              <stop offset="1" stopColor="#a3e635" stopOpacity="0.03" />
            </linearGradient>
          </defs>
          <g transform={`translate(${HOME.x * 100} ${HOME.y * 100})`}>
            <circle r="12" fill="none" stroke="#2c3238" strokeWidth="0.8" />
            <circle r="9" fill="#0f1215" stroke="#3a424a" strokeWidth="0.5" strokeDasharray="1.4 1.2" />
            <text y="3" textAnchor="middle" className="fill-[#3d4650] font-mono text-[8.5px] font-bold">
              H
            </text>
            {[0, 90, 180, 270].map((a) => (
              <circle
                key={a}
                cx={Math.sin((a * Math.PI) / 180) * 12}
                cy={-Math.cos((a * Math.PI) / 180) * 12}
                r="0.8"
                fill={airborne ? "#a3e635" : "#4a5560"}
              />
            ))}
          </g>
          {cone ? <path d={cone} fill={`url(#cone-${uid})`} stroke="#a3e635" strokeOpacity="0.25" strokeWidth="0.25" /> : null}
        </svg>

        {/* drone shadow on the ground: drifts and blurs as it climbs */}
        <div
          aria-hidden
          className="pointer-events-none absolute w-[17%]"
          style={{
            ...pct({ x: snap.pos.x + shadowOffset * 0.6, y: snap.pos.y + shadowOffset }),
            aspectRatio: "1",
            opacity: 0.6 - snap.alt * 0.25,
            filter: `blur(${1.5 + snap.alt * 5}px)`,
            transform: `translate(-50%,-50%) rotate(${snap.heading}deg) scale(${0.82 + snap.alt * 0.08})`,
          }}
        >
          <svg viewBox="-70 -70 140 140" className="h-full w-full">
            {[
              [-36, -36],
              [36, -36],
              [36, 36],
              [-36, 36],
            ].map(([x, y]) => (
              <g key={`${x}${y}`}>
                <line x1="0" y1="0" x2={x} y2={y} stroke="#000" strokeWidth="8" />
                <circle cx={x} cy={y} r={airborne ? 24 : 9} fill="#000" opacity={airborne ? 0.45 : 1} />
              </g>
            ))}
            <ellipse rx="18" ry="28" fill="#000" />
          </svg>
        </div>

        {/* You, seen from above. The marker and the detection box stay mounted so the
            pointer handler can move them directly; they're hidden when nobody's in view. */}
          <div
            ref={personRef}
            aria-hidden
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
            style={{ visibility: present ? "visible" : "hidden" }}
          >
            <svg viewBox="-10 -10 20 20" className="size-6 sm:size-7">
              <ellipse cx="0" cy="2.2" rx="7" ry="4.2" fill="#bfb8aa" />
              <circle cx="0" cy="-0.8" r="3.7" fill="#ece7dc" />
            </svg>
          </div>

        {/* detection box: identifies you */}
          <div
            ref={boxRef}
            aria-hidden
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-[width] duration-200 ease-out"
            style={{ visibility: present ? "visible" : "hidden", width: acquired ? "8%" : "14%", aspectRatio: "1" }}
          >
            {(
              [
                "top-0 left-0 border-t-2 border-l-2",
                "top-0 right-0 border-t-2 border-r-2",
                "bottom-0 left-0 border-b-2 border-l-2",
                "right-0 bottom-0 border-r-2 border-b-2",
              ] as const
            ).map((c) => (
              <span key={c} className={`absolute size-[30%] ${acquired ? "border-accent" : "border-warn"} ${c}`} />
            ))}
            <span
              className={`absolute -top-5 left-0 px-1 font-mono text-[10px] leading-4 font-semibold whitespace-nowrap sm:text-[11px] ${
                acquired ? "bg-accent text-accent-ink" : "bg-warn text-[#2a1d00]"
              }`}
            >
              {acquired ? "PERSON · YOU" : "SCANNING…"}
            </span>
          </div>

        {/* the drone */}
        <div
          aria-hidden
          className="pointer-events-none absolute w-[17%]"
          style={{
            ...pct(snap.pos),
            aspectRatio: "1",
            transform: `translate(-50%,-50%) perspective(420px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(${scale})`,
          }}
        >
          <div className={`h-full w-full ${airborne && !gentle ? "drone-hover" : ""}`}>
            <div className="h-full w-full" style={{ transform: `rotate(${snap.heading}deg)` }}>
              <DroneSprite spinning={airborne} locked={phase === "following"} uid={uid} />
            </div>
          </div>
        </div>

        {/* HUD */}
        <div aria-hidden className="pointer-events-none absolute inset-0 font-mono text-[10px] sm:text-[11px]">
          {(
            [
              "top-3 left-3 border-t border-l",
              "top-3 right-3 border-t border-r",
              "bottom-3 left-3 border-b border-l",
              "bottom-3 right-3 border-b border-r",
            ] as const
          ).map((c) => (
            <span key={c} className={`absolute size-5 border-fg-muted/50 ${c}`} />
          ))}
          <span className="absolute top-4 left-10 hidden text-fg-muted sm:inline">SIM · TOP-DOWN</span>
          <span
            className={`absolute top-4 right-10 ${
              phase === "following" ? "text-accent" : phase === "landed" ? "text-fg-muted" : "text-warn"
            }`}
          >
            {statusText[phase]}
          </span>
          <span className="absolute bottom-4 left-10 text-fg-muted">
            alt {Math.round(snap.alt * 100)}% · hdg {String(Math.round(snap.heading) % 360).padStart(3, "0")}°
            {range !== null ? ` · range ${range.toFixed(2)}` : ""}
          </span>
        </div>

        {phase === "landed" ? (
          <p aria-hidden className="pointer-events-none absolute inset-x-0 top-[20%] text-center font-hand text-2xl text-ink sm:text-3xl">
            step in here. it&apos;ll find you.
          </p>
        ) : null}
      </div>

      <p className="sr-only" aria-live="polite">
        {phase === "following"
          ? "Person identified. The drone is following you."
          : phase === "acquiring"
            ? "Acquiring target."
            : phase === "returning"
              ? "Target lost. The drone is returning to its pad."
              : "No one in view. The drone is landed."}
      </p>
    </div>
  );
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}
