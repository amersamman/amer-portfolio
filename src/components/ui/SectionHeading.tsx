export function SectionHeading({
  id,
  index,
  eyebrow,
  title,
  children,
}: {
  id: string;
  index: string;
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="mb-12 grid gap-6 md:mb-16 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] md:items-end">
      <div>
        <p className="font-mono text-xs tracking-widest text-fg-muted uppercase">
          <span className="text-accent">{index}</span> / {eyebrow}
        </p>
        <h2 id={id} className="mt-3 text-3xl font-semibold tracking-tight text-balance text-fg sm:text-4xl">
          {title}
        </h2>
      </div>
      {children ? <div className="max-w-xl text-base leading-relaxed text-fg-secondary md:justify-self-end">{children}</div> : null}
    </header>
  );
}
