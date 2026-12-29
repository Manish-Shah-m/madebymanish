import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Lenis from "lenis";
import { Dock } from "@/components/Dock";
import { useNearViewport } from "@/components/ui";
import { navItems, type NavId } from "@/config";
import { LabSkeleton } from "@/lab/Skeleton";
import { NavContext, prefersReducedMotion, scrollToId, scrollToTop, setLenis, useActiveSection, type View } from "@/lib/nav";
import { useTheme } from "@/lib/useTheme";
import Directory from "@/pages/Directory";
import About from "@/sections/About";
import Contact from "@/sections/Contact";
import Home from "@/sections/Home";
import Projects from "@/sections/Projects";
import Services from "@/sections/Services";

// the Data Lab is the heaviest part of the site — load it on demand
const DataLab = lazy(() => import("@/lab/DataLab"));

const parseView = (): View => (window.location.hash.startsWith("#/projects") ? "projects" : "home");
const sectionIds = navItems.map((n) => n.id);

function LabSection() {
  const { ref, near } = useNearViewport<HTMLElement>("900px");
  const [idle, setIdle] = useState(false);

  // also warm it up shortly after first paint, so anchor jumps never land on a placeholder
  useEffect(() => {
    const t = window.setTimeout(() => setIdle(true), 2500);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <section
      ref={ref}
      id="lab"
      data-theme="dark"
      aria-labelledby="lab-title"
      className="relative overflow-hidden bg-paper px-5 py-28 text-ink sm:px-8 lg:px-12 lg:py-36"
    >
      <div className="grid-paper pointer-events-none absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_at_50%_0%,black,transparent_75%)]" aria-hidden="true" />
      <div className="relative">
        {near || idle ? (
          <Suspense fallback={<LabSkeleton />}>
            <DataLab />
          </Suspense>
        ) : (
          <div style={{ minHeight: "60rem" }}>
            <LabSkeleton />
          </div>
        )}
      </div>
    </section>
  );
}

export default function App() {
  const { theme, toggle } = useTheme();
  const [view, setView] = useState<View>(parseView);
  const [loading, setLoading] = useState(true);
  const pending = useRef<string | null>(null);
  const active = useActiveSection(sectionIds, view === "home");

  useEffect(() => {
    const reduce = prefersReducedMotion();
    const timer = window.setTimeout(() => setLoading(false), reduce ? 120 : 650);
    return () => window.clearTimeout(timer);
  }, []);

  /* smooth scrolling */
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    setLenis(lenis);
    let id = 0;
    const raf = (t: number) => {
      lenis.raf(t);
      id = requestAnimationFrame(raf);
    };
    id = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(id);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  /* hash routing: "#/projects" is the directory, "#about" etc. are anchors */
  useEffect(() => {
    const on = () => {
      const v = parseView();
      const h = window.location.hash.slice(1);
      if (v === "home" && h && !h.startsWith("/")) pending.current = h;
      setView(v);
      if (v === "projects") scrollToTop(true);
    };
    window.addEventListener("hashchange", on);
    if (parseView() === "home" && window.location.hash.length > 1) {
      pending.current = window.location.hash.slice(1);
    }
    return () => window.removeEventListener("hashchange", on);
  }, []);

  useEffect(() => {
    const title =
      view === "projects"
        ? "MadeByManish Projects — Manish Shah | MERN, Web Design & Data Science"
        : "MadeByManish — Manish Shah | Web Design, MERN Development & Data Science";
    const description =
      view === "projects"
        ? "Browse MadeByManish, Manish Shah's portfolio of web design, MERN full-stack and data science projects."
        : "MadeByManish (Made by Manish) is Manish Shah's portfolio for web design, MERN development, React projects and data science.";
    document.title = title;

    const setMeta = (selector: string, attribute: "name" | "property", content: string) => {
      let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${selector}"]`);
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, selector);
        document.head.appendChild(element);
      }
      element.content = content;
    };

    setMeta("description", "name", description);
    setMeta("og:title", "property", title);
    setMeta("og:description", "property", description);
    setMeta("og:url", "property", "https://madebymanish.vercel.app/");
    setMeta("twitter:title", "name", title);
    setMeta("twitter:description", "name", description);

    const canonical =
      document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]') ?? (() => {
        const link = document.createElement("link");
        link.rel = "canonical";
        document.head.appendChild(link);
        return link;
      })();
    canonical.href = "https://madebymanish.vercel.app/";
    if (view === "home" && pending.current) {
      const id = pending.current;
      pending.current = null;
      const t = window.setTimeout(() => scrollToId(id), 650);
      return () => window.clearTimeout(t);
    }
  }, [view]);

  const goTo = useCallback(
    (id: NavId) => {
      if (view === "projects") {
        pending.current = id;
        window.location.hash = id === "home" ? "#home" : `#${id}`;
        return;
      }
      scrollToId(id);
      history.replaceState(null, "", id === "home" ? window.location.pathname : `#${id}`);
    },
    [view],
  );

  const ctx = useMemo(
    () => ({
      view,
      goTo,
      openDirectory: () => {
        window.location.hash = "#/projects";
      },
      closeDirectory: () => {
        pending.current = "projects";
        window.location.hash = "#projects";
      },
    }),
    [view, goTo],
  );

  return (
    <MotionConfig reducedMotion="user">
      <NavContext.Provider value={ctx}>
        <AnimatePresence>
          {loading && (
            <motion.div
              role="status"
              aria-label="Loading portfolio"
              className="fixed inset-0 z-[100] grid place-items-center bg-paper"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion() ? 0.01 : 0.35, ease: [0.2, 0.7, 0.2, 1] }}
            >
              <div className="flex items-center gap-3">
                <span className="font-display text-xl italic text-ink" style={{ fontWeight: 600 }}>
                  MadeByManish
                </span>
                <motion.span
                  aria-hidden="true"
                  className="block h-px w-10 bg-accent"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: prefersReducedMotion() ? 0.01 : 0.45, ease: [0.2, 0.7, 0.2, 1] }}
                  style={{ transformOrigin: "left" }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <a
          href="#main"
          className="fixed left-3 top-3 z-[80] -translate-y-20 rounded-full bg-ink px-4 py-2 font-mono text-xs text-paper transition-transform focus:translate-y-0"
        >
          Skip to content
        </a>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
          >
            {view === "home" ? (
              <main id="main">
                <Home />
                <About />
                <Projects />
                <LabSection />
                <Services />
                <Contact />
              </main>
            ) : (
              <div id="main">
                <Directory />
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <Dock active={view === "projects" ? "projects" : (active as NavId)} onNavigate={goTo} theme={theme} onToggleTheme={toggle} />
      </NavContext.Provider>
    </MotionConfig>
  );
}
