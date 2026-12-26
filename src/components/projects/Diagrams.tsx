import { SArrow, SBox, SCircle, SLine, SNote, SScribbleCircle } from "@/components/sketch/Sketch";

/** A sheet of graph paper the sketches sit on. */
export function Sheet({
  title,
  caption,
  children,
  viewBox,
  label,
  className = "",
}: {
  title: string;
  caption?: string;
  children: React.ReactNode;
  viewBox: string;
  label: string;
  className?: string;
}) {
  return (
    <figure className={`relative overflow-hidden rounded-sm border border-line bg-[#0d0d10] ${className}`}>
      <div aria-hidden className="bg-grid-fine absolute inset-0" />
      <div className="relative flex items-center justify-between border-b border-dashed border-line px-4 py-2.5">
        <span className="font-hand text-xl text-ink">{title}</span>
        <span aria-hidden className="font-mono text-[10px] text-fg-muted">sketch</span>
      </div>
      <svg viewBox={viewBox} role="img" aria-label={label} className="relative mx-auto block h-auto w-full max-w-[560px] px-2 py-4">
        {children}
      </svg>
      {caption ? (
        <figcaption className="relative border-t border-dashed border-line px-4 py-2.5 text-xs leading-relaxed text-fg-muted">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

function SketchDrone({ x, y, seed }: { x: number; y: number; seed: number }) {
  // Top-down quadcopter: an X frame with four rotors.
  const r = 30;
  return (
    <g>
      <SLine x1={x - r} y1={y - r} x2={x + r} y2={y + r} seed={seed} width={2} />
      <SLine x1={x + r} y1={y - r} x2={x - r} y2={y + r} seed={seed + 1} width={2} />
      {[
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([sx, sy], i) => (
        <SCircle key={i} cx={x + sx * r} cy={y + sy * r} d={26} seed={seed + 2 + i} />
      ))}
      <SCircle cx={x} cy={y} d={16} seed={seed + 7} accent fill="rgba(163,230,53,0.25)" />
    </g>
  );
}

export function DronePipeline() {
  return (
    <Sheet
      title="how the drone decides where to go"
      viewBox="0 0 440 470"
      label="Sketch: the drone camera feeds object tracking, an external camera feeds gesture recognition, both feed control logic, which moves the drone."
      caption="Conceptual sketch of the documented behavior, not a map of the codebase."
    >
      <SBox x={20} y={20} w={175} h={54} seed={11} label="drone camera" sub="what it sees" />
      <SBox x={245} y={20} w={175} h={54} seed={12} label="external camera" sub="watches you" />
      <SArrow x1={107} y1={78} x2={107} y2={128} seed={13} />
      <SArrow x1={332} y1={78} x2={332} y2={128} seed={14} />
      <SBox x={20} y={132} w={175} h={62} seed={15} label="find + track object" sub="OpenCV · TensorFlow" />
      <SBox x={245} y={132} w={175} h={62} seed={16} label="read the gesture" sub="hand → command" />
      <SArrow x1={110} y1={198} x2={190} y2={262} seed={17} bend={-14} />
      <SArrow x1={330} y1={198} x2={250} y2={262} seed={18} bend={14} />
      <SBox x={130} y={266} w={180} h={56} seed={19} label="control logic" sub="error → movement" highlight />
      <SArrow x1={220} y1={326} x2={220} y2={376} seed={20} />
      <SketchDrone x={220} y={418} seed={30} />
      <SNote x={18} y={250} rotate={-6}>keep the target</SNote>
      <SNote x={26} y={272} rotate={-6}>in the middle</SNote>
      <SNote x={330} y={420} rotate={4}>your hand is</SNote>
      <SNote x={338} y={442} rotate={4}>the remote</SNote>
    </Sheet>
  );
}

export function GanDiagram() {
  return (
    <Sheet
      title="two networks, arguing"
      viewBox="0 0 440 380"
      label="Sketch: a generator produces candidate data, a discriminator compares it with five years of real financial data, and its feedback trains the generator, which produces the net-savings prediction."
      caption="The general GAN structure, not the exact architecture or hyperparameters used at the hackathon."
    >
      <SBox x={20} y={30} w={170} h={56} seed={41} label="real data" sub="5 years of finances" />
      <SBox x={20} y={180} w={170} h={56} seed={42} label="generator" sub="makes candidates" highlight />
      <SBox x={260} y={105} w={160} h={60} seed={43} label="discriminator" sub="real or generated?" />
      <SArrow x1={194} y1={60} x2={258} y2={118} seed={44} bend={-10} />
      <SArrow x1={194} y1={204} x2={258} y2={152} seed={45} bend={10} />
      <SArrow x1={340} y1={170} x2={150} y2={242} seed={46} bend={-46} dashed />
      <SNote x={300} y={244} rotate={5}>&quot;nope, fake&quot;</SNote>
      <SNote x={300} y={266} rotate={5}>→ try again</SNote>
      <SArrow x1={105} y1={240} x2={105} y2={296} seed={47} accent />
      <SBox x={20} y={300} w={170} h={52} seed={48} label="net-savings forecast" sub="TensorFlow" />
      <SNote x={228} y={330} rotate={-3} accent>both get sharper</SNote>
      <SNote x={228} y={354} rotate={-3} accent>with every round</SNote>
    </Sheet>
  );
}

function SketchCard({ x, y, seed }: { x: number; y: number; seed: number }) {
  return (
    <g>
      <SBox x={x} y={y} w={150} h={58} seed={seed} label="" />
      <rect x={x + 14} y={y + 16} width={18} height={14} rx={2} fill="none" stroke="var(--color-ink)" strokeWidth="1.2" />
      <text x={x + 44} y={y + 28} className="fill-fg text-[14px] font-medium">
        NFC card
      </text>
      <text x={x + 44} y={y + 44} className="fill-fg-muted font-mono text-[10.5px]">
        just a UID
      </text>
      {[8, 14, 20].map((r, i) => (
        <path
          key={r}
          d={`M ${x + 128} ${y + 29 - r * 0.6} q ${r * 0.5} ${r * 0.6} 0 ${r * 1.2}`}
          fill="none"
          stroke="var(--color-ink)"
          strokeWidth="1.2"
          opacity={1 - i * 0.25}
        />
      ))}
    </g>
  );
}

export function OneTapFlow() {
  return (
    <Sheet
      title="one tap, start to finish"
      viewBox="0 0 440 470"
      label="Sketch of the prototype: an NFC card is tapped on a USB reader; the reader program, which I built, sends the tap to the backend; card enrollment, which I built, links the card to a user; the backend picks the best card, charges it in Stripe test mode, and the phone shows the result."
      caption="Simplified prototype architecture. Plaid ran in sandbox and Stripe in test mode. No real money moved."
    >
      <SketchCard x={20} y={20} seed={61} />
      <SArrow x1={176} y1={49} x2={254} y2={49} seed={62} />
      <SNote x={194} y={38} rotate={-4} size={17}>tap</SNote>
      <SBox x={258} y={20} w={162} h={58} seed={63} label="USB reader" sub="ACS ACR1252U" />
      <SArrow x1={339} y1={82} x2={339} y2={136} seed={64} />
      <SBox x={258} y={140} w={162} h={60} seed={65} label="reader program" sub="Node.js · TypeScript" highlight />
      <SArrow x1={254} y1={170} x2={196} y2={170} seed={66} />
      <SBox x={20} y={140} w={172} h={60} seed={67} label="backend" sub="picks the best card" />
      <SBox x={258} y={268} w={162} h={60} seed={68} label="card enrollment" sub="card ↔ user, saved" highlight />
      <SArrow x1={256} y1={290} x2={150} y2={204} seed={69} bend={18} accent />
      <SArrow x1={106} y1={204} x2={106} y2={268} seed={70} />
      <SBox x={20} y={272} w={172} h={56} seed={71} label="test-mode charge" sub="Stripe" />
      <SArrow x1={106} y1={332} x2={106} y2={384} seed={72} />
      <SBox x={20} y={388} w={172} h={56} seed={73} label="phone" sub="which card + reward" />
      <SScribbleCircle cx={339} cy={234} w={210} h={242} seed={74} />
      <SNote x={300} y={384} rotate={-5} accent size={22}>my part ↑</SNote>
      <SNote x={232} y={428} rotate={3}>no real money,</SNote>
      <SNote x={240} y={450} rotate={3}>not even once</SNote>
    </Sheet>
  );
}
