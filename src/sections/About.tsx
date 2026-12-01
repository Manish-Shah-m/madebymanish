import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Note, Reveal, ScribbleUnderline, SectionTag } from "@/components/ui";
import { pillars, type PillarId } from "@/config";

const journey = [
  { t: "Sketching first", d: "Drawing came before screens — looking closely, simplifying, trying again." },
  { t: "Web foundations", d: "HTML, CSS and JavaScript. The first time a layout I drew actually worked in a browser." },
  { t: "Full-stack", d: "React, Node, Express and MongoDB — so I could build the things I designed." },
  { t: "Data & ML", d: "Python, analysis and machine learning. Still learning, still experimenting." },
];

const tone: Record<PillarId, string> = {
  design: "text-accent",
  develop: "text-ink",
  data: "text-accent2",
};

// deterministic "scatter" of sizes and tilts so the field feels typeset by hand
const sizes = ["text-3xl", "text-xl", "text-2xl", "text-lg", "text-4xl", "text-xl", "text-2xl", "text-lg"];
const tilts = [-2, 1.5, 0, -1, 2, -1.5, 1, 0];

function SkillField() {
  const [active, setActive] = useState<PillarId>("design");
  const all = useMemo(
    () => pillars.flatMap((p) => p.skills.map((s) => ({ s, p: p.id }))).sort((a, b) => (a.s.length * 7) % 5 - (b.s.length * 7) % 5 || a.s.localeCompare(b.s)),
    [],
  );
  const current = pillars.find((p) => p.id === active)!;

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
      <div className="lg:col-span-5">
        <div role="tablist" aria-label="Three pillars" className="border-t border-ink/80">
          {pillars.map((p) => {
            const on = p.id === active;
            return (
              <button
                key={p.id}
                role="tab"
                aria-selected={on}
                aria-controls="skill-field"
                onMouseEnter={() => setActive(p.id)}
                onFocus={() => setActive(p.id)}
                onClick={() => setActive(p.id)}
                className="group relative block w-full border-b border-line py-5 text-left outline-offset-[-2px]"
              >
                <span className="flex items-baseline gap-4">
                  <span className={`font-mono text-xs ${on ? "text-accent" : "text-muted"}`}>{p.n}</span>
                  <span
                    className={`font-display text-3xl transition-all duration-300 sm:text-[2.1rem] ${on ? "translate-x-2 italic text-ink" : "text-muted group-hover:text-ink"}`}
                  >
                    {p.title}
                  </span>
                </span>
                <motion.span
                  initial={false}
                  animate={{ height: on ? "auto" : 0, opacity: on ? 1 : 0 }}
                  className="block overflow-hidden"
                >
                  <span className="mt-3 block max-w-md pl-9 text-[0.95rem] leading-relaxed text-muted">{p.blurb}</span>
                </motion.span>
                {on && <motion.span layoutId="pillar-bar" className="absolute inset-y-0 left-0 w-[3px] bg-accent" />}
              </button>
            );
          })}
        </div>
      </div>

      <div
        id="skill-field"
        role="tabpanel"
        aria-live="polite"
        aria-label={`${current.title} skills`}
        className="relative rounded-[6px] border border-line bg-surface/60 p-6 sm:p-9 lg:col-span-7"
      >
        <span className="absolute -top-3 left-6 bg-paper px-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
          the toolbox — {current.skills.length} things
        </span>
        <ul className="flex flex-wrap items-baseline gap-x-5 gap-y-3">
          {all.map((k, i) => {
            const on = k.p === active;
            return (
              <li key={k.s}>
                <motion.span
                  animate={{ opacity: on ? 1 : 0.2, scale: on ? 1 : 0.94, rotate: on ? tilts[i % tilts.length] : 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                  className={`font-display inline-block cursor-default ${sizes[i % sizes.length]} ${on ? tone[k.p] : "text-ink"} ${
                    k.p === "develop" ? "!font-mono !text-base sm:!text-lg !tracking-normal" : ""
                  } ${k.p === "design" && on ? "italic" : ""}`}
                >
                  {k.s}
                </motion.span>
              </li>
            );
          })}
        </ul>
        <Note className="absolute -bottom-5 right-6 bg-paper px-2" rotate={-2}>
          always adding to this list
        </Note>
      </div>
    </div>
  );
}

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative px-5 py-28 sm:px-8 lg:px-12 lg:py-36">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-x-12 gap-y-14 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <div className="lg:sticky lg:top-16">
              <SectionTag n="01" label="About" />
              <figure className="mt-8 max-w-[16rem]">
                <div className="mb-1 flex min-h-16 items-end justify-between gap-2 px-1">
                  <Note className="max-w-[9rem] text-[1.45rem]" rotate={-4}>
                    the person behind the interface
                  </Note>
                  <svg
                    viewBox="0 0 160 70"
                    className="w-28 shrink-0 text-ink sm:w-32"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M8 56 L 18 42 L 126 8 L 142 12 L 148 28 L 38 62 Z" />
                    <path d="M126 8 L 134 24 L 148 28" />
                    <path d="M18 42 L 30 52 L 38 62" />
                    <path d="M2 64 c 8 -2 14 2 22 -1" strokeOpacity=".6" />
                    <path d="M60 30 l 34 -10 M64 38 l 36 -11" strokeOpacity=".35" />
                  </svg>
                </div>
                <div className="relative isolate">
                  <div className="absolute inset-0 translate-x-2 translate-y-2 border border-accent/50" aria-hidden="true" />
                  <img
                    src="/me12.jpeg"
                    alt="Manish Shah outdoors"
                    className="relative aspect-[4/5] w-full border border-line bg-surface object-cover object-[50%_57%]"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </figure>
            </div>
          </aside>

          <div className="lg:col-span-9">
            <Reveal>
              <h2 id="about-title" className="font-display text-[clamp(2rem,4.8vw,4.1rem)] leading-[1.04]">
                I like making things that look{" "}
                <span className="relative inline-block italic text-accent">
                  considered
                  <ScribbleUnderline className="absolute -bottom-1 left-0 h-[0.12em] w-full" delay={0.4} />
                </span>{" "}
                and work{" "}
                <span className="italic">properly</span>.
              </h2>
            </Reveal>

            <div className="mt-12 grid gap-8 text-[1.06rem] leading-[1.75] text-ink/85 md:grid-cols-2 md:gap-12">
              <Reveal>
                <p className="first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-display first-letter:text-[4.4rem] first-letter:italic first-letter:leading-[0.8] first-letter:text-accent">
                  I’m Manish — a designer who writes code, and a developer who still sketches in the margins. I started with HTML
                  and CSS, got hooked on making interfaces feel right, and kept pulling the thread: JavaScript, React, then the
                  whole MERN stack so I could build what I designed.
                </p>
              </Reveal>
              <Reveal delay={0.12}>
                <p>
                  Lately I’ve been learning Python, data analysis and machine learning — partly because I like patterns, partly
                  because I like watching numbers turn into something you can actually look at. When I’m not at a keyboard, I
                  draw. It’s the same habit: look closely, simplify, try again.
                </p>
              </Reveal>
            </div>
          </div>
        </div>

        {/* journey — a hand-drawn path, not a CV */}
        <Reveal className="mt-24">
          <div className="mb-8 flex items-end justify-between">
            <h3 className="font-display text-2xl italic sm:text-3xl">Field notes on the journey</h3>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">not a CV</span>
          </div>
          <div className="relative">
            <svg className="absolute left-0 top-[11px] hidden h-6 w-full lg:block" viewBox="0 0 1000 24" preserveAspectRatio="none" fill="none" aria-hidden="true">
              <motion.path
                d="M4 12 C 120 2, 200 22, 320 12 S 520 4, 640 13 S 880 20, 996 8"
                stroke="var(--ink)"
                strokeOpacity=".5"
                strokeWidth="1.5"
                strokeDasharray="5 5"
                vectorEffect="non-scaling-stroke"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.8 }}
              />
            </svg>
            <ol className="relative grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {journey.map((j, i) => (
                <li key={j.t} className="relative">
                  <span
                    className="relative z-10 grid h-6 w-6 place-items-center rounded-full border-[1.5px] border-ink bg-paper font-mono text-[10px]"
                    style={{ transform: `rotate(${i * 7}deg)` }}
                  >
                    {i + 1}
                  </span>
                  <h4 className="mt-4 font-display text-xl">{j.t}</h4>
                  <p className="mt-1.5 max-w-[16rem] text-[0.92rem] leading-relaxed text-muted">{j.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>

        {/* pillars + skill field */}
        <div className="mt-28">
          <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <h3 className="font-display text-3xl sm:text-4xl">
              Three pillars, <span className="italic text-accent">one practice</span>
            </h3>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">hover or tap a pillar</span>
          </Reveal>
          <SkillField />
        </div>
      </div>
    </section>
  );
}
