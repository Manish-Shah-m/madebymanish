import { createContext, useContext, useEffect, useState } from "react";
import type Lenis from "lenis";
import type { NavId } from "@/config";

export type View = "home" | "projects";

interface NavCtx {
  view: View;
  goTo: (id: NavId) => void;
  openDirectory: () => void;
  closeDirectory: () => void;
}

export const NavContext = createContext<NavCtx>({
  view: "home",
  goTo: () => {},
  openDirectory: () => {},
  closeDirectory: () => {},
});
export const useNav = () => useContext(NavContext);

/* ---- smooth scroller (Lenis) singleton ---- */
let lenisInstance: Lenis | null = null;
export const setLenis = (l: Lenis | null) => {
  lenisInstance = l;
};
export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function scrollToTop(immediate = false) {
  if (lenisInstance) lenisInstance.scrollTo(0, { immediate: immediate || prefersReducedMotion(), duration: 1.1 });
  else window.scrollTo({ top: 0, behavior: immediate || prefersReducedMotion() ? "auto" : "smooth" });
}

export function scrollToId(id: string) {
  if (id === "home") return scrollToTop();
  const el = document.getElementById(id);
  if (!el) return;
  if (lenisInstance) lenisInstance.scrollTo(el, { offset: -8, duration: 1.2, immediate: prefersReducedMotion() });
  else el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
}

/** Which section is currently under the reading line */
export function useActiveSection(ids: string[], enabled: boolean) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    const compute = () => {
      raf = 0;
      const line = window.innerHeight * 0.42;
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= line) current = id;
      }
      // bottom of the page always means the last section
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = ids[ids.length - 1];
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };
    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const t = window.setTimeout(compute, 600);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.clearTimeout(t);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ids, enabled]);
  return active;
}
