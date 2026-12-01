import { motion } from "motion/react";
import ProjectArt from "@/components/ProjectArt";
import { ArrowUR, GithubIcon } from "@/components/icons";
import { Magnetic, Note, Reveal, SectionTag } from "@/components/ui";
import { projects, repoLink, type Project } from "@/config";
import { useNav } from "@/lib/nav";

export function ProjectLinks({ p, size = "md" }: { p: Project; size?: "sm" | "md" }) {
  const { goTo } = useNav();
  const cls = `inline-flex items-center gap-1.5 rounded-full border border-ink/25 font-mono uppercase tracking-wider transition-colors hover:border-ink hover:bg-ink hover:text-paper ${
    size === "sm" ? "px-3 py-1 text-[10px]" : "px-3.5 py-1.5 text-[11px]"
  }`;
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
      {!p.internal && (
        <a href={repoLink(p)} target="_blank" rel="noopener noreferrer" className={cls} aria-label={`${p.name} on GitHub`}>
          <GithubIcon size={13} /> GitHub
        </a>
      )}
    </div>
  );
}

function Card({ p, i, ratio, className = "" }: { p: Project; i: number; ratio: string; className?: string }) {
  return (
    <Reveal delay={(i % 3) * 0.08} className={className}>
      <motion.article whileHover="hover" initial="rest" className="group relative flex h-full flex-col">
        <div className={`relative overflow-hidden rounded-[4px] border border-ink/80 ${ratio}`}>
          <motion.div
            className="absolute inset-0"
            variants={{ rest: { scale: 1, rotate: 0 }, hover: { scale: 1.06, rotate: -0.6 } }}
            transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <ProjectArt art={p.art} tone={p.tone} image={p.image} name={p.name} />
          </motion.div>
          <span className="absolute left-3 top-9 rounded-full bg-paper/90 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-ink backdrop-blur">
            {p.categories[0]}
          </span>
          <motion.span
            variants={{ rest: { opacity: 0, scale: 0.6, rotate: -30 }, hover: { opacity: 1, scale: 1, rotate: 0 } }}
            className="absolute bottom-3 right-3 grid h-11 w-11 place-items-center rounded-full bg-paper text-ink"
            aria-hidden="true"
          >
            <ArrowUR size={18} />
          </motion.span>
        </div>

        <div className="mt-4 flex flex-1 flex-col">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-display text-2xl leading-tight sm:text-[1.7rem]">{p.name}</h3>
            <span className="shrink-0 font-mono text-[11px] text-muted">№{String(i + 1).padStart(2, "0")}</span>
          </div>
          <p className="mt-0.5 font-hand text-xl leading-none text-accent">{p.kind}</p>
          <p className="mt-3 max-w-md text-[0.95rem] leading-relaxed text-muted">{p.description}</p>
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technology stack">
            {p.tech.map((t) => (
              <li key={t} className="rounded-[3px] border border-line px-2 py-0.5 font-mono text-[11px] text-muted">
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-5">
            <ProjectLinks p={p} />
          </div>
        </div>
      </motion.article>
    </Reveal>
  );
}

export default function Projects() {
  const { openDirectory } = useNav();
  const featured = projects.filter((p) => p.featured);
  const [a, b, c, d, e, f] = featured;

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

        {/* asymmetric bento */}
        <div className="grid gap-x-8 gap-y-16 lg:grid-cols-12">
          <Card p={a} i={0} ratio="aspect-[16/10]" className="lg:col-span-7" />
          <Card p={b} i={1} ratio="aspect-[4/3]" className="lg:col-span-5 lg:mt-24" />
          <Card p={c} i={2} ratio="aspect-[4/3]" className="lg:col-span-4" />
          <Card p={d} i={3} ratio="aspect-[3/4]" className="lg:col-span-4 lg:-mt-10" />
          <Card p={e} i={4} ratio="aspect-[4/3]" className="lg:col-span-4 lg:mt-14" />
          <Card p={f} i={5} ratio="aspect-[16/9]" className="lg:col-span-8" />

          <Reveal className="lg:col-span-4">
            <div className="relative flex h-full min-h-[18rem] flex-col justify-between overflow-hidden rounded-[4px] bg-ink p-7 text-paper">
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
