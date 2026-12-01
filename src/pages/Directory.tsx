import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Search, X, ArrowLeft } from "lucide-react";
import ProjectArt from "@/components/ProjectArt";
import { Note } from "@/components/ui";
import { categories, projects, type Category } from "@/config";
import { ProjectLinks } from "@/sections/Projects";
import { useNav } from "@/lib/nav";

const allTech = Array.from(new Set(projects.flatMap((p) => p.tech))).sort((a, b) => a.localeCompare(b));

export default function Directory() {
  const { closeDirectory } = useNav();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Category | "All">("All");
  const [tech, setTech] = useState<string[]>([]);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return projects.filter((p) => {
      if (cat !== "All" && !p.categories.includes(cat)) return false;
      if (tech.length && !tech.every((t) => p.tech.includes(t))) return false;
      if (!needle) return true;
      return [p.name, p.kind, p.description, ...p.tech, ...p.categories].join(" ").toLowerCase().includes(needle);
    });
  }, [q, cat, tech]);

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    categories.forEach((c) => m.set(c, projects.filter((p) => p.categories.includes(c)).length));
    return m;
  }, []);

  const filtered = q || cat !== "All" || tech.length > 0;
  const reset = () => {
    setQ("");
    setCat("All");
    setTech([]);
  };

  return (
    <main id="directory" aria-labelledby="dir-title" className="relative min-h-screen px-5 pb-40 pt-8 sm:px-8 lg:px-12">
      <div className="grid-paper pointer-events-none absolute inset-x-0 top-0 h-[28rem] opacity-30 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl">
        <button
          type="button"
          onClick={closeDirectory}
          className="group mb-12 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" /> Back to portfolio
        </button>

        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-ink/80 pb-8">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
              <span className="text-accent">(02.1)</span> — Project directory
            </p>
            <h1 id="dir-title" className="mt-4 font-display text-[clamp(3rem,9vw,8rem)] leading-[0.9]">
              All <span className="italic text-accent">work</span>
            </h1>
          </div>
          <div className="text-right">
            <p className="font-display text-6xl leading-none" aria-live="polite">
              {String(results.length).padStart(2, "0")}
              <span className="text-2xl text-muted">/{projects.length}</span>
            </p>
            <Note rotate={-3}>{filtered ? "matching your filters" : "projects & experiments"}</Note>
          </div>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[17rem_1fr] lg:gap-14">
          {/* filters */}
          <aside className="lg:sticky lg:top-6 lg:self-start" aria-label="Filters">
            <label className="relative block">
              <span className="sr-only">Search projects</span>
              <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search name, tech, idea…"
                className="w-full rounded-full border border-line bg-surface/60 py-3 pl-10 pr-10 text-sm outline-none transition-colors placeholder:text-muted focus:border-accent"
              />
              {q && (
                <button type="button" aria-label="Clear search" onClick={() => setQ("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink">
                  <X size={15} />
                </button>
              )}
            </label>

            <fieldset className="mt-8">
              <legend className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Category</legend>
              <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:border-t lg:border-line lg:px-0">
                {(["All", ...categories] as const).map((c) => {
                  const on = cat === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setCat(c)}
                      className={`flex shrink-0 items-center justify-between gap-3 rounded-full border px-4 py-1.5 text-sm transition-colors lg:rounded-none lg:border-0 lg:border-b lg:border-line lg:px-1 lg:py-2.5 ${
                        on ? "border-ink bg-ink text-paper lg:bg-transparent lg:text-accent" : "border-line text-muted hover:text-ink"
                      }`}
                    >
                      <span className={on ? "lg:italic lg:translate-x-1 transition-transform" : ""}>{c}</span>
                      <span className="font-mono text-[10px] opacity-70">{c === "All" ? projects.length : counts.get(c)}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="mt-8">
              <legend className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Technology {tech.length > 0 && `· ${tech.length}`}</legend>
              <div data-lenis-prevent className="thin-scroll mt-3 flex max-h-44 flex-wrap gap-1.5 overflow-y-auto pr-1">
                {allTech.map((t) => {
                  const on = tech.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setTech((s) => (on ? s.filter((x) => x !== t) : [...s, t]))}
                      className={`rounded-[3px] border px-2 py-0.5 font-mono text-[11px] transition-colors ${
                        on ? "border-accent bg-accent text-onaccent" : "border-line text-muted hover:border-ink hover:text-ink"
                      }`}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {filtered && (
              <button type="button" onClick={reset} className="mt-6 font-mono text-[11px] uppercase tracking-widest text-accent underline underline-offset-4">
                Reset filters
              </button>
            )}
          </aside>

          {/* results */}
          <div>
            <ul className="border-t border-line">
              <AnimatePresence mode="popLayout" initial={false}>
                {results.map((p, i) => (
                  <motion.li
                    key={p.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.4, delay: Math.min(i * 0.03, 0.25) }}
                    className="group grid gap-5 border-b border-line py-7 sm:grid-cols-[13rem_1fr] md:grid-cols-[15rem_1fr_auto]"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden rounded-[4px] border border-ink/70 sm:aspect-[4/3]">
                      <div className="h-full w-full transition-transform duration-700 group-hover:scale-[1.07] group-hover:-rotate-[0.6deg]">
                        <ProjectArt art={p.art} tone={p.tone} image={p.image} name={p.name} />
                      </div>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                        <span className="text-accent">№{String(projects.indexOf(p) + 1).padStart(2, "0")}</span> · {p.categories.join(" / ")}
                      </p>
                      <h2 className="mt-1.5 font-display text-3xl leading-tight">{p.name}</h2>
                      <p className="font-hand text-xl leading-none text-accent">{p.kind}</p>
                      <p className="mt-3 max-w-xl text-[0.95rem] leading-relaxed text-muted">{p.description}</p>
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {p.tech.map((t) => (
                          <li key={t}>
                            <button
                              type="button"
                              onClick={() => setTech((s) => (s.includes(t) ? s : [...s, t]))}
                              className="rounded-[3px] border border-line px-2 py-0.5 font-mono text-[11px] text-muted transition-colors hover:border-accent hover:text-accent"
                              title={`Filter by ${t}`}
                            >
                              {t}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="sm:col-start-2 md:col-start-auto md:self-end">
                      <ProjectLinks p={p} size="sm" />
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>

            {results.length === 0 && (
              <div className="py-24 text-center">
                <svg viewBox="0 0 120 60" className="mx-auto h-16 w-32 text-muted" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                  <circle cx="50" cy="28" r="16" />
                  <path d="M62 40l16 14M42 24c4-4 10-4 14 0" />
                  <path d="M92 16c6-6 14-4 16 2" />
                </svg>
                <p className="mt-4 font-display text-3xl italic">Nothing matches that.</p>
                <p className="mt-1 text-muted">Try a different keyword, or clear a filter.</p>
                <button type="button" onClick={reset} className="mt-5 rounded-full border border-ink px-5 py-2 font-mono text-[11px] uppercase tracking-widest hover:bg-ink hover:text-paper">
                  Reset filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
