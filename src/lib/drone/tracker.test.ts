import { describe, expect, it } from "vitest";
import { MAX_SPEED, angleDiff, chaseStep, followGoal, headingTo, lerpAngle, type ChaseState, type Vec } from "./tracker";

const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

/** Run the chase at a given refresh rate for `seconds`, recording positions. */
function simulate(hz: number, seconds: number, goal: Vec, gentle = false) {
  let s: ChaseState = { pos: { x: 0.5, y: 0.5 }, vel: { x: 0, y: 0 } };
  const trace: { t: number; s: ChaseState; settled: boolean }[] = [];
  const dt = 1 / hz;
  for (let t = dt; t <= seconds + 1e-9; t += dt) {
    const r = chaseStep(s, goal, dt, gentle);
    s = r.state;
    trace.push({ t, s, settled: r.settled });
  }
  return trace;
}

const GOAL = { x: 0.9, y: 0.2 };
const START = { x: 0.5, y: 0.5 };
const at = (trace: ReturnType<typeof simulate>, t: number) => trace.find((p) => p.t >= t - 1e-9)!.s;

describe("chaseStep", () => {
  it("visibly lags behind a jump instead of snapping", () => {
    const trace = simulate(60, 2, GOAL);
    const total = dist(START, GOAL);
    // After 150ms it should still be well short of the target.
    expect(dist(at(trace, 0.15).pos, GOAL)).toBeGreaterThan(total * 0.55);
  });

  it("catches up and settles within about a second and a half", () => {
    const trace = simulate(60, 2, GOAL);
    const settledAt = trace.find((p) => p.settled)?.t;
    expect(settledAt).toBeDefined();
    expect(settledAt!).toBeLessThan(1.6);
    expect(trace[trace.length - 1].s.pos).toEqual(GOAL);
  });

  it("is frame-rate independent (60Hz vs 120Hz ProMotion)", () => {
    const a = at(simulate(60, 1, GOAL), 0.3).pos;
    const b = at(simulate(120, 1, GOAL), 0.3).pos;
    expect(dist(a, b)).toBeLessThan(0.02);
  });

  it("never exceeds its top speed", () => {
    for (const p of simulate(120, 2, { x: 1, y: 0 })) {
      expect(Math.hypot(p.s.vel.x, p.s.vel.y)).toBeLessThanOrEqual(MAX_SPEED + 1e-9);
    }
  });

  it("overshoots a little in normal mode, like a drone with momentum", () => {
    const xs = simulate(60, 2, GOAL).map((p) => p.s.pos.x);
    expect(Math.max(...xs)).toBeGreaterThan(GOAL.x);
    expect(Math.max(...xs)).toBeLessThan(GOAL.x + 0.05);
  });

  it("never overshoots in gentle (reduced-motion) mode, but still chases", () => {
    const trace = simulate(60, 3, GOAL, true);
    expect(Math.max(...trace.map((p) => p.s.pos.x))).toBeLessThanOrEqual(GOAL.x + 1e-9);
    expect(dist(at(trace, 0.15).pos, GOAL)).toBeGreaterThan(dist(START, GOAL) * 0.55);
    expect(trace.some((p) => p.settled)).toBe(true);
  });

  it("survives a huge frame gap (tab was in the background)", () => {
    const r = chaseStep({ pos: START, vel: { x: 0, y: 0 } }, GOAL, 5);
    expect(Number.isFinite(r.state.pos.x)).toBe(true);
    expect(dist(r.state.pos, GOAL)).toBeGreaterThan(0.01);
  });
});

describe("followGoal", () => {
  it("holds a standoff distance on the drone's side of the target", () => {
    const g = followGoal({ x: 0, y: 0 }, { x: 1, y: 0 }, 0.2);
    expect(g.x).toBeCloseTo(0.8);
    expect(g.y).toBeCloseTo(0);
  });
  it("handles the drone sitting exactly on the target", () => {
    const g = followGoal({ x: 0.5, y: 0.5 }, { x: 0.5, y: 0.5 }, 0.2);
    expect(Math.hypot(g.x - 0.5, g.y - 0.5)).toBeCloseTo(0.2);
  });
});

describe("headings", () => {
  it("uses compass degrees", () => {
    const c = { x: 0, y: 0 };
    expect(headingTo(c, { x: 0, y: -1 })).toBeCloseTo(0);
    expect(headingTo(c, { x: 1, y: 0 })).toBeCloseTo(90);
    expect(headingTo(c, { x: 0, y: 1 })).toBeCloseTo(180);
    expect(headingTo(c, { x: -1, y: 0 })).toBeCloseTo(270);
  });
  it("turns the short way round", () => {
    expect(lerpAngle(350, 10, 0.5)).toBeCloseTo(0);
    expect(lerpAngle(10, 350, 0.5)).toBeCloseTo(0);
    expect(angleDiff(350, 10)).toBeCloseTo(20);
    expect(angleDiff(10, 350)).toBeCloseTo(-20);
  });
});
