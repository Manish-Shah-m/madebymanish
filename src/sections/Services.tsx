import { useState } from "react";
import { motion } from "motion/react";
import { Note, Reveal, ScribbleStar, SectionTag } from "@/components/ui";
import { services } from "@/config";
import { wobblyCircle } from "@/lib/sketch";

/* ---------- DESIGN — organic, typographic, hand-drawn ---------- */
function DesignCard() {
  const [hi, setHi] = useState<number | null>(null);
  return (
    <Reveal className="lg:col-span-7">
      <article className="relative -rotate-[0.5deg] overflow-hidden rounded-[34px_10px_34px_10px] bg-accent p-7 text-onaccent sm:p-11">
        <svg className="pointer-events-none absolute -right-16 -top-20 h-[26rem] w-[26rem] opacity-25" viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <path d={wobblyCircle(100, 100, 86, 31)} />
          <path d={wobblyCircle(100, 100, 62, 32, 0.05)} />
          <path d={wobblyCircle(100, 100, 38, 33, 0.06)} />
        </svg>
        <div className="relative flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] opacity-80">A — Visual thinking</p>
            <h3 className="font-display mt-3 text-[clamp(3.6rem,9vw,7.5rem)] italic leading-[0.85]" style={{ fontWeight: 330 }}>
              Design
            </h3>
          </div>
          <div className="flex items-center gap-2 pt-2" aria-hidden="true">
            {["#F6E7D3", "#2A1A12", "#E2B13C", "transparent"].map((c, i) => (
              <span key={i} className="h-9 w-9 rounded-full border-[1.5px] border-current" style={{ background: c, transform: `translateY(${i % 2 ? 6 : 0}px)` }} />
            ))}
          </div>
        </div>

        <ul className="relative mt-10 grid gap-x-8 sm:grid-cols-2">
          {services.design.map((s, i) => (
            <li key={s}>
              <button
                type="button"
                onMouseEnter={() => setHi(i)}
                onMouseLeave={() => setHi(null)}
                onFocus={() => setHi(i)}
                onBlur={() => setHi(null)}
                className="group relative flex w-full items-baseline gap-3 py-2.5 text-left"
              >
                <motion.span
                  className="absolute -inset-x-2 inset-y-1 -z-0 -skew-x-6 rounded-sm bg-current opacity-0"
                  animate={{ opacity: hi === i ? 0.16 : 0, scaleX: hi === i ? 1 : 0.6 }}
                  style={{ originX: 0 }}
                />
                <span className="relative font-hand text-2xl leading-none opacity-80">{i + 1}.</span>
                <span className={`relative font-display text-[1.35rem] leading-tight transition-all ${hi === i ? "italic translate-x-1" : ""}`}>{s}</span>
              </button>
            </li>
          ))}
        </ul>
        <Note className="!text-onaccent mt-6 block" rotate={-2}>
          ↳ from sketch, to Figma, to shipped.
        </Note>
      </article>
    </Reveal>
  );
}

/* ---------- DEVELOP — grid, mono, precise ---------- */
function DevelopCard() {
  const [hi, setHi] = useState<number | null>(null);
  return (
    <Reveal delay={0.1} className="lg:col-span-5 lg:mt-24">
      <article className="grid-paper relative border border-ink bg-surface/40 shadow-[8px_8px_0_0_var(--ink)]">
        <div className="flex items-center justify-between border-b border-ink bg-paper px-4 py-2 font-mono text-[11px] text-muted">
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 border border-ink" />
            services/develop.ts
          </span>
          <span>B — Engineering ideas</span>
        </div>
        <div className="p-6 sm:p-8">
          <h3 className="font-display text-[clamp(3rem,7vw,5.6rem)] leading-[0.9]" style={{ fontWeight: 500, letterSpacing: "-0.04em" }}>
            Develop<span className="text-accent">_</span>
          </h3>
          <ol className="mt-8 font-mono text-[13px]">
            {services.develop.map((s, i) => (
              <li key={s}>
                <button
                  type="button"
                  onMouseEnter={() => setHi(i)}
                  onMouseLeave={() => setHi(null)}
                  onFocus={() => setHi(i)}
                  onBlur={() => setHi(null)}
                  className={`flex w-full items-center gap-4 border-b border-dashed border-line px-2 py-2 text-left transition-colors ${
                    hi === i ? "bg-ink text-paper" : ""
                  }`}
                >
                  <span className={hi === i ? "text-accent" : "text-muted"}>{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex-1">{s}</span>
                  <span className={`transition-opacity ${hi === i ? "opacity-100" : "opacity-0"}`}>→</span>
                </button>
              </li>
            ))}
          </ol>
          <p className="mt-5 font-mono text-[11px] text-muted">
            <span className="text-accent2">{"//"}</span> {services.develop.length} services · structured, simple, precise
          </p>
        </div>
      </article>
    </Reveal>
  );
}

/* ---------- DECODE — nodes, charts, patterns ---------- */
const nodePos: [number, number][] = [
  [90, 70],
  [210, 40],
  [330, 90],
  [310, 200],
  [190, 230],
  [70, 180],
];
const edges: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 3], [1, 4], [2, 5]];

function DecodeCard() {
  const [hi, setHi] = useState<number | null>(null);
  const bars = [34, 52, 28, 66, 48, 80, 58, 72, 44];
  return (
    <Reveal delay={0.05} className="lg:col-span-11 lg:col-start-2">
      <article data-theme="dark" className="relative overflow-hidden rounded-[6px] border border-line bg-paper p-7 text-ink sm:p-11">
        <div className="dots-paper pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">C — Exploring data</p>
            <h3 className="font-display mt-3 text-[clamp(3.4rem,8vw,6.6rem)] leading-[0.88]" style={{ fontWeight: 300 }}>
              De<span className="italic text-accent">code</span>
            </h3>
            <ul className="mt-8 divide-y divide-line border-y border-line">
              {services.decode.map((s, i) => (
                <li key={s}>
                  <button
                    type="button"
                    onMouseEnter={() => setHi(i)}
                    onMouseLeave={() => setHi(null)}
                    onFocus={() => setHi(i)}
                    onBlur={() => setHi(null)}
                    className="flex w-full items-center gap-4 py-3 text-left"
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-accent transition-all"
                      style={{ background: hi === i ? "var(--accent)" : "transparent", transform: hi === i ? "scale(1.5)" : "none" }}
                    />
                    <span className={`flex-1 text-[1.02rem] transition-colors ${hi === i ? "text-accent" : ""}`}>{s}</span>
                    <span className="font-mono text-[10px] text-muted">n{i + 1}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative">
            <svg viewBox="0 0 400 270" className="w-full" role="img" aria-label="A network of six connected nodes, one for each data service">
              {edges.map(([a, b], i) => {
                const on = hi === a || hi === b;
                return (
                  <motion.line
                    key={i}
                    x1={nodePos[a][0]}
                    y1={nodePos[a][1]}
                    x2={nodePos[b][0]}
                    y2={nodePos[b][1]}
                    stroke={on ? "var(--accent)" : "var(--ink)"}
                    strokeOpacity={on ? 0.9 : 0.2}
                    strokeWidth={on ? 1.6 : 1}
                    strokeDasharray={on ? "none" : "3 4"}
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, delay: i * 0.08 }}
                  />
                );
              })}
              {nodePos.map(([x, y], i) => (
                <g key={i} onMouseEnter={() => setHi(i)} onMouseLeave={() => setHi(null)} style={{ cursor: "pointer" }}>
                  <motion.circle
                    cx={x}
                    cy={y}
                    animate={{ r: hi === i ? 17 : 11 }}
                    fill={hi === i ? "var(--accent)" : "var(--bg)"}
                    stroke="var(--accent)"
                    strokeWidth="1.6"
                  />
                  <text x={x} y={y + 3.5} textAnchor="middle" fontSize="10" fill={hi === i ? "var(--on-accent)" : "var(--ink)"} style={{ fontFamily: "var(--font-mono)" }}>
                    {i + 1}
                  </text>
                </g>
              ))}
              {/* sparkline-ish bars along the base */}
              <g transform="translate(120 245)">
                {bars.map((h, i) => (
                  <motion.rect
                    key={i}
                    x={i * 18}
                    width="10"
                    rx="1"
                    fill="var(--ink)"
                    fillOpacity={hi !== null && i % 6 === hi ? 0.9 : 0.25}
                    initial={{ height: 0, y: 0 }}
                    whileInView={{ height: h * 0.32, y: -h * 0.32 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.6 + i * 0.05, type: "spring", stiffness: 120, damping: 14 }}
                  />
                ))}
              </g>
            </svg>
            <p className="mt-2 text-center font-hand text-xl text-accent">{hi !== null ? services.decode[hi] : "every dot is a question"}</p>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

export default function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="relative px-5 py-28 sm:px-8 lg:px-12 lg:py-36">
      <div className="mx-auto max-w-7xl">
        <div className="mb-16 flex flex-wrap items-end justify-between gap-6">
          <div>
            <SectionTag n="04" label="Services" />
            <Reveal>
              <h2 id="services-title" className="mt-5 font-display text-[clamp(2.4rem,6vw,5.2rem)] leading-[0.98]">
                Design, <span className="italic text-accent">develop</span>,
                <span className="relative ml-3 inline-block">
                  decode.
                  <ScribbleStar className="absolute -right-9 -top-4 h-9 w-9" delay={0.6} color="var(--sun)" />
                </span>
              </h2>
            </Reveal>
          </div>
          <p className="max-w-sm text-muted">Three ways of working, each with its own tools and temperament — one person holding them together.</p>
        </div>
        <div className="grid gap-x-10 gap-y-14 lg:grid-cols-12">
          <DesignCard />
          <DevelopCard />
          <DecodeCard />
        </div>
      </div>
    </section>
  );
}
