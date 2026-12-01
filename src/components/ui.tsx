import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useMotionValue, useSpring, useReducedMotion } from "motion/react";

/** Scroll-triggered reveal */
export function Reveal({
  children,
  delay = 0,
  y = 26,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "li" | "p" | "span";
}) {
  const M = motion[as] as typeof motion.div;
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.8, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </M>
  );
}

/** Pulls its children gently toward the pointer (fine pointers only) */
export function Magnetic({
  children,
  strength = 0.3,
  className,
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 14, mass: 0.4 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 14, mass: 0.4 });
  const reduce = useReducedMotion();
  return (
    <motion.div
      ref={ref}
      className={className ?? "inline-block"}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/** "(02) — About" style marker */
export function SectionTag({ n, label, className = "" }: { n: string; label: string; className?: string }) {
  return (
    <p className={`font-mono text-[11px] uppercase tracking-[0.2em] text-muted ${className}`}>
      <span className="text-accent">({n})</span> — {label}
    </p>
  );
}

/** Hand-drawn pieces that draw themselves when they scroll into view */
type Scrib = { className?: string; delay?: number; color?: string };

function Draw({
  d,
  viewBox,
  className,
  delay = 0,
  color = "var(--accent)",
  width = 3,
  fill = "none",
  preserve,
}: {
  d: string;
  viewBox: string;
  className?: string;
  delay?: number;
  color?: string;
  width?: number;
  fill?: string;
  preserve?: boolean;
}) {
  return (
    <svg viewBox={viewBox} className={className} fill={fill} aria-hidden="true" preserveAspectRatio={preserve ? "none" : undefined} overflow="visible">
      <motion.path
        d={d}
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, delay, ease: "easeInOut" }}
      />
    </svg>
  );
}

export const ScribbleUnderline = ({ className, delay, color }: Scrib) => (
  <Draw viewBox="0 0 200 14" d="M3 9 C 38 3, 68 12, 108 6 S 172 4, 197 8" className={className} delay={delay} color={color} preserve />
);
export const ScribbleCircle = ({ className, delay, color }: Scrib) => (
  <Draw
    viewBox="0 0 200 70"
    d="M118 6 C 70 -2, 8 10, 8 36 C 8 62, 90 70, 150 60 C 196 52, 202 20, 160 10 C 140 5, 100 4, 74 8"
    className={className}
    delay={delay}
    color={color}
    preserve
  />
);
export const ScribbleArrow = ({ className, delay, color }: Scrib) => (
  <Draw
    viewBox="0 0 120 80"
    d="M6 8 C 30 4, 80 14, 96 52 M96 52 L 84 40 M96 52 L 106 38"
    className={className}
    delay={delay}
    color={color}
    width={2.4}
  />
);
export const ScribbleStar = ({ className, delay, color }: Scrib) => (
  <Draw
    viewBox="0 0 40 40"
    d="M20 3 L21.5 18 L36 12 L23 21.5 L33 34 L19 24.5 L9 36 L16.5 22 L3 17 L18 17.5 Z"
    className={className}
    delay={delay}
    color={color}
    width={2}
  />
);

/** Handwritten note */
export function Note({ children, className = "", rotate = -3 }: { children: ReactNode; className?: string; rotate?: number }) {
  return (
    <span
      className={`inline-block font-hand text-[1.35rem] leading-[1.05] text-accent ${className}`}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      {children}
    </span>
  );
}

/** Hook: true once an element is within `margin` of the viewport */
export function useNearViewport<T extends HTMLElement>(margin = "600px") {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    if (!("IntersectionObserver" in window)) {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [margin, near]);
  return { ref, near };
}
