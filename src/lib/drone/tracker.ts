/*
 * Toy tracking/control math for the drone illustration. Positions are
 * normalized to the camera frame (0..1, origin top-left).
 */

export interface Vec {
  x: number;
  y: number;
}

export interface ChaseState {
  pos: Vec;
  vel: Vec;
}

/** Top speed, in frame-widths per second. */
export const MAX_SPEED = 1.1;
const STIFFNESS = 22;
/** Longest step we integrate in one go; bigger gaps (background tabs) are clamped. */
const MAX_DT = 1 / 30;

/**
 * One step of a spring-damper chase, integrated over real elapsed time so it
 * behaves the same at 60Hz and 120Hz. The tracker has momentum and a top
 * speed, so it visibly lags, swoops in, and settles, like a drone would.
 * `gentle` (reduced motion) is critically damped: it still chases, but
 * never overshoots.
 */
export function chaseStep(
  state: ChaseState,
  goal: Vec,
  dtSeconds: number,
  gentle = false,
): { state: ChaseState; settled: boolean } {
  const zeta = gentle ? 1.05 : 0.72;
  const damping = 2 * zeta * Math.sqrt(STIFFNESS);
  let { pos, vel } = state;
  let remaining = Math.max(0, Math.min(dtSeconds, 0.25));
  while (remaining > 1e-9) {
    const dt = Math.min(MAX_DT, remaining);
    remaining -= dt;
    let vx = vel.x + (STIFFNESS * (goal.x - pos.x) - damping * vel.x) * dt;
    let vy = vel.y + (STIFFNESS * (goal.y - pos.y) - damping * vel.y) * dt;
    const speed = Math.hypot(vx, vy);
    if (speed > MAX_SPEED) {
      vx *= MAX_SPEED / speed;
      vy *= MAX_SPEED / speed;
    }
    vel = { x: vx, y: vy };
    pos = { x: pos.x + vx * dt, y: pos.y + vy * dt };
  }
  const settled = Math.hypot(goal.x - pos.x, goal.y - pos.y) < 0.004 && Math.hypot(vel.x, vel.y) < 0.03;
  return settled ? { state: { pos: goal, vel: { x: 0, y: 0 } }, settled } : { state: { pos, vel }, settled };
}

/**
 * Where the drone should fly: not on top of the target, but `standoff` away
 * from it, on the side the drone is already on (so it approaches, then holds).
 */
export function followGoal(drone: Vec, target: Vec, standoff: number): Vec {
  const dx = drone.x - target.x;
  const dy = drone.y - target.y;
  const d = Math.hypot(dx, dy);
  if (d < 1e-6) return { x: target.x, y: target.y + standoff };
  return { x: target.x + (dx / d) * standoff, y: target.y + (dy / d) * standoff };
}

/** Compass heading from `from` to `to`, in degrees: 0 = up, 90 = right. */
export function headingTo(from: Vec, to: Vec): number {
  const deg = (Math.atan2(to.x - from.x, -(to.y - from.y)) * 180) / Math.PI;
  return (deg + 360) % 360;
}

/** Move angle `a` toward `b` by fraction `t`, the short way round. */
export function lerpAngle(a: number, b: number, t: number): number {
  const diff = ((((b - a) % 360) + 540) % 360) - 180;
  return (a + diff * Math.min(1, Math.max(0, t)) + 360) % 360;
}

/** Shortest signed difference b − a, in degrees (−180…180]. */
export function angleDiff(a: number, b: number): number {
  return ((((b - a) % 360) + 540) % 360) - 180;
}
