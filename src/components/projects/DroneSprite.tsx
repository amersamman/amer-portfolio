/*
 * Top-down quadcopter, nose pointing up. Pure SVG; the parent handles
 * position, heading, banking and altitude.
 */

const MOTORS: [number, number][] = [
  [-36, -36],
  [36, -36],
  [36, 36],
  [-36, 36],
];

export function DroneSprite({ spinning, locked, uid }: { spinning: boolean; locked: boolean; uid: string }) {
  const g = (n: string) => `${n}-${uid}`;
  return (
    <svg viewBox="-70 -70 140 140" className="h-full w-full overflow-visible">
      <defs>
        <radialGradient id={g("motor")} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#d7dce2" />
          <stop offset="0.45" stopColor="#7c838c" />
          <stop offset="1" stopColor="#2a2d32" />
        </radialGradient>
        <radialGradient id={g("shell")} cx="0.4" cy="0.25" r="0.85">
          <stop offset="0" stopColor="#4a4f58" />
          <stop offset="0.6" stopColor="#23262b" />
          <stop offset="1" stopColor="#111316" />
        </radialGradient>
        <radialGradient id={g("disc")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="rgba(220,228,236,0.05)" />
          <stop offset="0.8" stopColor="rgba(220,228,236,0.16)" />
          <stop offset="1" stopColor="rgba(220,228,236,0.02)" />
        </radialGradient>
        <radialGradient id={g("lens")} cx="0.35" cy="0.3" r="0.7">
          <stop offset="0" stopColor="#5fa8ff" />
          <stop offset="0.35" stopColor="#0d2742" />
          <stop offset="1" stopColor="#03080f" />
        </radialGradient>
        <filter id={g("glow")} x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
      </defs>

      {/* carbon arms */}
      {MOTORS.map(([x, y]) => (
        <line key={`arm2${x}${y}`} x1={0} y1={0} x2={x} y2={y} stroke="#1d2024" strokeWidth="7" strokeLinecap="round" />
      ))}
      {MOTORS.map(([x, y]) => (
        <line key={`arm3${x}${y}`} x1={x * 0.15} y1={y * 0.15} x2={x * 0.92} y2={y * 0.92} stroke="#30343a" strokeWidth="2" strokeLinecap="round" />
      ))}

      {/* navigation lights: white at the nose, red at the tail */}
      {MOTORS.map(([x, y]) => (
        <circle
          key={`nav${x}${y}`}
          cx={x * 0.72}
          cy={y * 0.72}
          r="3.2"
          fill={y < 0 ? "#f5f7fa" : "#ff3b3b"}
          filter={`url(#${g("glow")})`}
          opacity={spinning ? 0.95 : 0.35}
        />
      ))}

      {/* motors + propellers */}
      {MOTORS.map(([x, y], i) => (
        <g key={`m${x}${y}`} transform={`translate(${x} ${y})`}>
          {spinning ? (
            <>
              <circle r="25" fill={`url(#${g("disc")})`} stroke="rgba(230,236,242,0.18)" strokeWidth="0.6" />
              <g className={i % 2 ? "prop-spin-rev" : "prop-spin"}>
                <ellipse rx="23" ry="2.2" fill="rgba(210,218,226,0.22)" />
                <ellipse rx="23" ry="2.2" fill="rgba(210,218,226,0.12)" transform="rotate(60)" />
              </g>
            </>
          ) : (
            <g transform={`rotate(${[20, -35, 65, -10][i]})`}>
              <path d="M0,-2.4 C10,-3.6 20,-3 23,-0.6 C20,1.2 10,2.6 0,2.4 Z" fill="#202328" stroke="#4a4e56" strokeWidth="0.6" />
              <path d="M0,2.4 C-10,3.6 -20,3 -23,0.6 C-20,-1.2 -10,-2.6 0,-2.4 Z" fill="#202328" stroke="#4a4e56" strokeWidth="0.6" />
            </g>
          )}
          <circle r="7.5" fill={`url(#${g("motor")})`} stroke="#1a1c20" strokeWidth="0.8" />
          <circle r="2.6" fill="#16181b" />
          <circle r="1" fill="#9aa1a9" />
        </g>
      ))}

      {/* body shell */}
      <path d="M0,-27 C11,-26 17,-15 17,0 C17,17 10,27 0,28 C-10,27 -17,17 -17,0 C-17,-15 -11,-26 0,-27 Z" fill={`url(#${g("shell")})`} stroke="#4b5059" strokeWidth="0.8" />
      <path d="M0,-21 C7,-20 11,-12 11,-2 C11,10 6,17 0,18 C-6,17 -11,10 -11,-2 C-11,-12 -7,-20 0,-21 Z" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
      <path d="M-9,-16 C-4,-22 4,-22 9,-16" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" strokeLinecap="round" />
      {/* battery vents */}
      {[-4, 0, 4].map((dx) => (
        <line key={dx} x1={dx} y1={10} x2={dx} y2={19} stroke="#0d0e10" strokeWidth="1.4" strokeLinecap="round" />
      ))}
      {/* status LED strip */}
      <rect x="-5" y="2" width="10" height="2.4" rx="1.2" fill={locked ? "#a3e635" : "#5b6470"} />
      {locked ? <rect x="-5" y="2" width="10" height="2.4" rx="1.2" fill="#a3e635" filter={`url(#${g("glow")})`} /> : null}

      {/* nose gimbal camera */}
      <rect x="-7" y="-33" width="14" height="10" rx="3" fill="#1a1c20" stroke="#3d4148" strokeWidth="0.7" />
      <circle cx="0" cy="-30" r="4.6" fill={`url(#${g("lens")})`} stroke="#2b2f35" strokeWidth="0.8" />
      <circle cx="-1.4" cy="-31.4" r="1" fill="rgba(255,255,255,0.7)" />
    </svg>
  );
}
