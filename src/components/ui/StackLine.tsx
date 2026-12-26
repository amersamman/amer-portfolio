/** Technologies as a plain mono line, like a dependency list, not a pile of chips. */
export function StackLine({ items, label = "stack" }: { items: readonly string[]; label?: string }) {
  return (
    <p className="font-mono text-[13px] leading-relaxed text-fg-secondary">
      <span className="text-fg-muted">{label}:</span>{" "}
      {items.map((item, i) => (
        <span key={item}>
          {i > 0 ? <span aria-hidden className="text-line-strong"> / </span> : null}
          <span className="sr-only">{i > 0 ? ", " : ""}</span>
          {item.toLowerCase()}
        </span>
      ))}
    </p>
  );
}
