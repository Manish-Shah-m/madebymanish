import { motion, useScroll, useTransform } from "motion/react";
import { Camera } from "lucide-react";
import { useRef } from "react";
import HeroArt from "@/components/HeroArt";
import { Magnetic, Note, ScribbleCircle, ScribbleUnderline } from "@/components/ui";
import { ArrowUR } from "@/components/icons";
import { useNav } from "@/lib/nav";

const line = {
  hidden: { opacity: 0, y: 46, rotate: 1.2 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    rotate: 0,
    transition: { duration: 0.9, delay: 0.15 + i * 0.14, ease: [0.2, 0.7, 0.2, 1] as const },
  }),
};

export default function Home() {
  const { goTo } = useNav();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const artY = useTransform(scrollYProgress, [0, 1], [0, 50]);

  return (
    <section ref={ref} id="home" className="relative overflow-hidden px-5 pb-28 pt-6 sm:px-8 lg:px-12" aria-labelledby="hero-title">
      <div className="grid-paper pointer-events-none absolute inset-0 opacity-[0.35] [mask-image:radial-gradient(ellipse_at_30%_30%,black,transparent_70%)]" aria-hidden="true" />

      {/* top strip — a signature, not a navbar */}
      <header className="relative mx-auto flex max-w-7xl items-center justify-between pb-10 pt-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
        <span className="flex items-center gap-2">
          <span className="font-display text-xl normal-case italic tracking-normal text-ink" style={{ fontWeight: 600 }}>
            MadeByManish
          </span>
          <span className="hidden sm:inline">/ portfolio ’26</span>
          <a
            href="https://still-room-two.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open StillRoom in a new tab"
            title="StillRoom"
            className="ml-1 grid h-7 w-7 place-items-center rounded-full text-muted opacity-45 transition-all duration-300 hover:-translate-y-0.5 hover:rotate-[-3deg] hover:bg-surface hover:text-accent hover:opacity-100 focus-visible:opacity-100"
          >
            <Camera size={14} strokeWidth={1.5} />
          </a>
        </span>
        <span className="hidden items-center gap-2 sm:flex">
          <span>Design</span>
          <span className="text-accent">+</span>
          <span>Develop</span>
          <span className="text-accent">+</span>
          <span>Decode</span>
        </span>
      </header>

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 lg:min-h-[calc(100vh-11rem)] lg:grid-cols-12 lg:gap-6">
        <motion.div style={{ y }} className="lg:col-span-7">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted"
          >
            <span>Web Designer</span>
            <span aria-hidden="true">·</span>
            <span>Full-Stack Developer</span>
            <span aria-hidden="true">·</span>
            <span>Data Science</span>
          </motion.p>

          <h1 id="hero-title" className="font-display text-[clamp(2.7rem,7.6vw,6.9rem)] leading-[0.94]">
            <motion.span custom={0} variants={line} initial="hidden" animate="show" className="block">
              <span className="relative inline-block italic text-accent" style={{ fontWeight: 340 }}>
                Designing
                <ScribbleUnderline className="absolute -bottom-1 left-0 h-[0.14em] w-full" delay={1.2} />
              </span>{" "}
              experiences.
            </motion.span>
            <motion.span custom={1} variants={line} initial="hidden" animate="show" className="block lg:pl-[1.1em]">
              Engineering <span className="relative inline-block">ideas<sup className="absolute -right-[1.7em] top-[0.3em] font-mono text-[0.17em] font-normal tracking-normal text-muted">{"{ }"}</sup></span>.
            </motion.span>
            <motion.span custom={2} variants={line} initial="hidden" animate="show" className="block">
              <span className="italic" style={{ fontWeight: 340 }}>Exploring</span>{" "}
              <span className="relative inline-block px-[0.12em]">
                data.
                <ScribbleCircle className="absolute -inset-x-[0.12em] -inset-y-[0.16em] h-[calc(100%+0.32em)] w-[calc(100%+0.24em)]" delay={1.6} color="var(--accent-2)" />
              </span>
            </motion.span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.8 }}
            className="mt-8 max-w-xl text-lg leading-relaxed text-muted sm:text-xl"
          >
            I’m <span className="text-ink">Manish Shah</span>, the creator of MadeByManish. I turn ideas into thoughtful digital experiences through design,
            development, and data-driven thinking.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.05, duration: 0.8 }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <Magnetic>
              <button
                type="button"
                onClick={() => goTo("projects")}
                className="group inline-flex items-center gap-3 rounded-full bg-ink py-3.5 pl-7 pr-3 text-[0.95rem] font-semibold text-paper transition-[background-color,color,transform,border-color] duration-300 hover:-translate-y-0.5 hover:bg-accent hover:text-onaccent active:translate-y-px active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              >
                Explore Projects
                <span className="grid h-9 w-9 place-items-center rounded-full bg-paper text-ink transition-transform duration-300 group-hover:rotate-45 group-active:rotate-[20deg]">
                  <ArrowUR size={18} />
                </span>
              </button>
            </Magnetic>
            <Magnetic>
              <button
                type="button"
                onClick={() => goTo("contact")}
                className="inline-flex items-center gap-2 rounded-full border border-ink/30 px-7 py-3.5 text-[0.95rem] font-semibold transition-[background-color,color,border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-ink hover:bg-ink/[0.06] active:translate-y-px active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              >
                Let’s Connect
              </button>
            </Magnetic>
          </motion.div>
        </motion.div>

        <motion.div style={{ y: artY }} className="relative lg:col-span-5">
          <HeroArt />
          <Note className="absolute -left-2 bottom-24 hidden max-w-[9rem] xl:block" rotate={-7}>
            hover the circles ↑
          </Note>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.4 }}
        className="pointer-events-none absolute bottom-24 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-muted lg:flex"
        aria-hidden="true"
      >
        scroll
        <span className="h-8 w-px bg-gradient-to-b from-muted to-transparent" />
      </motion.div>
    </section>
  );
}
