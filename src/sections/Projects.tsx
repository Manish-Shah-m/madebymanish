import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import ProjectArt from "@/components/ProjectArt";
import { ArrowUR, GithubIcon } from "@/components/icons";
import { Magnetic, Note, Reveal, SectionTag } from "@/components/ui";
import { projects, type Project } from "@/config";
import { useNav } from "@/lib/nav";

export function ProjectLinks({ p, size = "md" }: { p: Project; size?: "sm" | "md" }) {
  const { goTo } = useNav();
  const cls = `inline-flex items-center gap-1.5 rounded-full border border-ink/25 font-mono uppercase tracking-wider transition-colors hover:border-ink hover:bg-ink hover:text-paper ${
    size === "sm" ? "px-3 py-1 text-[10px]" : "px-3.5 py-1.5 text-[11px]"
  }`;
  if (!p.internal && !p.live && !p.repo) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {p.internal && (
        <button type="button" onClick={() => goTo(p.internal!)} className={`${cls} !border-accent !bg-accent !text-onaccent hover:!opacity-90`}>
          Try it live <ArrowUR size={13} />
        </button>
      )}
      {p.live && (
        <a href={p.live} target="_blank" rel="noopener noreferrer" className={`${cls} !border-accent !bg-accent !text-onaccent hover:!opacity-90`}>
          Live preview <ArrowUR size={13} />
        </a>
      )}
      {p.repo && (
        <a href={p.repo} target="_blank" rel="noopener noreferrer" className={cls} aria-label={`${p.name} on GitHub`}>
          <GithubIcon size={13} /> GitHub
        </a>
      )}
    </div>
  );
}

/** vertical offset between pinned cards, so each one leaves an edge showing */
const STEP = 12;

function StackCard({ p, i }: { p: Project; i: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();

  /* how many later cards have settled on top of this one (fractional) */
  const covered = useTransform(scrollY, () => {
    const li = ref.current;
    const list = li?.parentElement;
    if (!li || !list || reduced) return 0;
    const gap = li.nextElementSibling ? parseFloat(getComputedStyle(li.nextElementSibling).marginTop) : 0;
    const scrolled = parseFloat(getComputedStyle(list.firstElementChild!).top) - list.getBoundingClientRect().top;
    return Math.min(Math.max(scrolled / (li.offsetHeight + gap) - i, 0), projects.length - 1 - i);
  });
  const scale = useTransform(covered, (v) => 1 - v * 0.016);
  const shade = useTransform(covered, (v) => Math.min(v, 3) * 0.035);

  return (
    <li
      ref={ref}
      className="stack-card sticky"
      style={{ top: `calc(var(--stack-top) + ${i * STEP}px)`, marginBottom: (projects.length - 1 - i) * STEP }}
    >
      <motion.article
        style={{ scale }}
        className="relative flex h-full origin-top flex-col overflow-hidden rounded-[4px] border border-ink/80 bg-paper md:flex-row-reverse"
      >
        <div className="relative min-h-0 flex-1 overflow-hidden border-b border-ink/80 md:flex-[1.25] md:border-b-0 md:border-l">
          <div className="absolute inset-0">
            <ProjectArt art={p.art} tone={p.tone} image={p.image} name={p.name} />
          </div>
        </div>

        <div className="flex flex-col p-5 sm:p-7 md:flex-1 lg:p-10">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-display text-[1.7rem] leading-tight sm:text-3xl lg:text-4xl">{p.name}</h3>
            <span className="shrink-0 font-mono text-[11px] text-muted">№{String(i + 1).padStart(2, "0")}</span>
          </div>
          <p className="mt-1 font-hand text-xl leading-tight text-accent">{p.kind}</p>
          <p className="mt-3 max-w-md text-[0.95rem] leading-relaxed text-muted">{p.description}</p>
          <ul className="mt-4 flex flex-wrap gap-1.5 md:mt-auto md:pt-6" aria-label="Technology stack">
            {p.tech.map((t) => (
              <li key={t} className="rounded-[3px] border border-line px-2 py-0.5 font-mono text-[11px] text-muted">
                {t}
              </li>
            ))}
          </ul>
          <div className="pt-4 empty:hidden">
            <ProjectLinks p={p} />
          </div>
        </div>

        <motion.div style={{ opacity: shade }} className="pointer-events-none absolute inset-0 bg-ink" aria-hidden="true" />
      </motion.article>
    </li>
  );
}

export default function Projects() {
  const { openDirectory } = useNav();

  return (
    <section id="projects" aria-labelledby="projects-title" className="relative border-y border-line bg-surface/50 px-5 py-28 sm:px-8 lg:px-12 lg:py-36">
      <div className="dots-paper pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl">
        <div className="mb-16 grid items-end gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <SectionTag n="02" label="Selected work" />
            <Reveal>
              <h2 id="projects-title" className="mt-5 font-display text-[clamp(2.4rem,6vw,5.4rem)] leading-[0.98]">
                Things I’ve <span className="italic text-accent">built</span>,
                <br className="hidden sm:block" /> sketched &amp; shipped.
              </h2>
            </Reveal>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <Note rotate={2} className="max-w-[15rem]">
              real projects — still evolving, like me
            </Note>
          </div>
        </div>

        <ol>
          {projects.map((p, i) => (
            <StackCard key={p.id} p={p} i={i} />
          ))}
        </ol>

        <div className="mt-20">
          <Reveal>
            <div className="relative flex h-full min-h-[16rem] flex-col justify-between gap-6 overflow-hidden rounded-[4px] bg-ink p-7 text-paper">
              <svg className="absolute -right-10 -top-10 h-56 w-56 opacity-20" viewBox="0 0 100 100" fill="none" stroke="currentColor" aria-hidden="true">
                {[12, 22, 32, 42].map((r) => (
                  <circle key={r} cx="50" cy="50" r={r} strokeDasharray="2 3" />
                ))}
              </svg>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] opacity-70">Full directory</p>
              <div>
                <p className="font-display text-5xl leading-none">
                  {projects.length}
                  <span className="text-2xl italic opacity-70"> projects</span>
                </p>
                <p className="mt-3 max-w-[16rem] text-sm opacity-75">
                  Search by name, filter by category or technology, and jump to live demos and repositories.
                </p>
                <Magnetic className="mt-6 inline-block">
                  <button
                    type="button"
                    onClick={openDirectory}
                    className="group inline-flex items-center gap-3 rounded-full bg-accent py-3 pl-6 pr-2.5 text-sm font-semibold text-onaccent"
                  >
                    View All Projects
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-paper text-ink transition-transform group-hover:rotate-45">
                      <ArrowUR size={16} />
                    </span>
                  </button>
                </Magnetic>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
