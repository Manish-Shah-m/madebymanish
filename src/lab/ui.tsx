import type { ReactNode } from "react";

/** A single experiment panel in the lab grid */
export function Module({
  n,
  title,
  tag,
  children,
  className = "",
  id,
}: {
  n: string;
  title: string;
  tag?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} aria-labelledby={`mod-${n}`} className={`relative flex min-w-0 flex-col border border-line bg-surface/70 ${className}`}>
      {/* registration marks */}
      {["-left-px -top-px border-l border-t", "-right-px -top-px border-r border-t", "-bottom-px -left-px border-b border-l", "-bottom-px -right-px border-b border-r"].map((c) => (
        <span key={c} className={`pointer-events-none absolute h-2.5 w-2.5 border-accent ${c}`} aria-hidden="true" />
      ))}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">mod.{n}</span>
          <h3 id={`mod-${n}`} className="font-display text-xl leading-none">
            {title}
          </h3>
        </div>
        {tag && <div className="font-mono text-[10px] uppercase tracking-widest text-muted">{tag}</div>}
      </header>
      <div className="flex-1 p-5">{children}</div>
    </section>
  );
}

/** Segmented control */
export function Seg<T extends string>({
  value,
  onChange,
  options,
  label,
  small,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  label: string;
  small?: boolean;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-[5px] border border-line p-[3px]">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={`rounded-[3px] font-mono transition-colors ${small ? "px-2 py-1 text-[10px]" : "px-2.5 py-1.5 text-[11px]"} ${
              on ? "bg-accent text-onaccent" : "text-muted hover:bg-ink/[0.07] hover:text-ink"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function LabButton({
  children,
  onClick,
  primary,
  disabled,
  title,
}: {
  children: ReactNode;
  onClick: () => void;
  primary?: boolean;
  disabled?: boolean;
  title?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        primary ? "border-accent bg-accent text-onaccent hover:opacity-90" : "border-line text-ink hover:border-ink"
      }`}
    >
      {children}
    </button>
  );
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="border-l border-line pl-3">
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">{label}</p>
      <p className="font-display text-2xl leading-tight">{value}</p>
      {hint && <p className="font-mono text-[10px] text-muted">{hint}</p>}
    </div>
  );
}

export const clusterColors = ["#C5E27B", "#E8946A", "#7FC8E8", "#E9C46A", "#C79AE8", "#7FE8B5", "#E87F9A", "#B7B7A4"];
