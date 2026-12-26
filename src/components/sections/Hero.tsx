import { site } from "@/content/site";
import { Arrow, ButtonLink, buttonStyles } from "@/components/ui/Button";
import { OpenTerminalButton } from "@/components/terminal/TerminalProvider";
import { TerminalPreview } from "@/components/terminal/TerminalPreview";
import { HeroSpotlight } from "./HeroSpotlight";

/** A loose pen circle that draws itself around a word. */
function PenCircle() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 300 120"
      preserveAspectRatio="none"
      className="pointer-events-none absolute -top-[18%] -left-[14%] h-[130%] w-[124%] overflow-visible"
    >
      <path
        d="M28,64 C22,30 92,10 158,12 C230,14 290,34 286,66 C282,98 214,112 146,110 C80,108 18,96 20,62 C22,40 60,26 104,20"
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="3.2"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        pathLength={1}
        className="pen-draw"
      />
    </svg>
  );
}

export function Hero() {
  const last = site.headline[site.headline.length - 1];
  const cut = last.lastIndexOf(" ");

  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden border-b border-line">
      <HeroSpotlight>
        <div aria-hidden className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_left,black_10%,transparent_65%)]" />
        <div className="relative mx-auto grid max-w-6xl gap-14 px-4 pt-14 pb-20 sm:px-6 sm:pt-20 sm:pb-28 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center lg:gap-16">
          <div>
            <p className="animate-fade-up font-hand text-3xl text-accent -rotate-2 sm:text-4xl">hi, I&apos;m Amer.</p>
            <p className="mt-4 animate-fade-up font-mono text-xs tracking-[0.2em] text-fg-muted uppercase [animation-delay:60ms]">
              {site.eyebrow}
            </p>
            <h1
              id="hero-title"
              className="mt-5 animate-fade-up text-[2.6rem] leading-[1.02] font-semibold tracking-tight text-fg [animation-delay:120ms] sm:text-6xl lg:text-7xl"
            >
              {site.headline.slice(0, -1).map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
              <span className="block">
                {last.slice(0, cut + 1)}
                <span className="relative inline-block text-accent">
                  {last.slice(cut + 1)}
                  <PenCircle />
                </span>
              </span>
            </h1>
            <p className="mt-8 max-w-xl animate-fade-up text-lg leading-relaxed text-fg-secondary [animation-delay:200ms]">
              {site.intro}
            </p>
            <div className="mt-9 flex animate-fade-up flex-wrap gap-3 [animation-delay:260ms]">
              <ButtonLink href="/#work" variant="primary">
                Explore My Work <Arrow />
              </ButtonLink>
              <ButtonLink href="/resume" variant="secondary">
                View Resume
              </ButtonLink>
              <OpenTerminalButton className={`${buttonStyles.ghost} font-mono`}>
                <span aria-hidden className="text-accent">
                  &gt;_
                </span>{" "}
                Open Terminal
              </OpenTerminalButton>
            </div>
          </div>
          <div className="relative animate-fade-up [animation-delay:320ms]">
            <p aria-hidden className="absolute -top-11 right-2 hidden rotate-3 font-hand text-2xl text-ink sm:block">
              it&apos;s a real shell. (well, a simulated one.) ↓
            </p>
            <TerminalPreview />
          </div>
        </div>
      </HeroSpotlight>
    </section>
  );
}
