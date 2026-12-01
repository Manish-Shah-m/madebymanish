import { useMemo, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from "motion/react";
import { roughLine, roughRect, wobblyCircle } from "@/lib/sketch";

type Disc = "design" | "develop" | "data" | null;

const notes: Record<Exclude<Disc, null>, string> = {
  design: "pen tool, type & colour — where ideas get a shape",
  develop: "grids, APIs, components — making it real",
  data: "k = 3 — finding the pattern in the noise",
};

const draw = (delay: number, dur = 1.6) => ({
  initial: { pathLength: 0, opacity: 0 },
  animate: { pathLength: 1, opacity: 1 },
  transition: { duration: dur, delay, ease: "easeInOut" as const },
});

export default function HeroArt() {
  const [hover, setHover] = useState<Disc>(null);
  const reduce = useReducedMotion();
  const px = useSpring(useMotionValue(0), { stiffness: 80, damping: 16 });
  const py = useSpring(useMotionValue(0), { stiffness: 80, damping: 16 });

  const paths = useMemo(
    () => ({
      c1: wobblyCircle(190, 205, 150, 4),
      c2: wobblyCircle(330, 205, 150, 9),
      c3: wobblyCircle(260, 330, 150, 14),
      c1b: wobblyCircle(190, 205, 146, 21, 0.02, 0.3),
      grid: [0, 1, 2].flatMap((r) =>
        [0, 1, 2].map((c) => roughRect(352 + c * 26, 150 + r * 22, c === 1 && r === 1 ? 20 : 18, r === 0 ? 14 : 16, r * 3 + c + 2, 1)),
      ),
    }),
    [],
  );

  const dots = useMemo(() => {
    const c = [
      { cx: 218, cy: 362, col: "var(--accent)" },
      { cx: 276, cy: 396, col: "var(--ink)" },
      { cx: 312, cy: 344, col: "var(--accent-2)" },
    ];
    const pts: { x: number; y: number; col: string }[] = [];
    let s = 7;
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    c.forEach((k) => {
      for (let i = 0; i < 7; i++) pts.push({ x: k.cx + (r() - 0.5) * 38, y: k.cy + (r() - 0.5) * 30, col: k.col });
    });
    return { c, pts };
  }, []);

  const layer = (depth: number) => ({
    x: useTransform(px, (v) => v * depth),
    y: useTransform(py, (v) => v * depth),
  });
  const l1 = layer(10);
  const l2 = layer(-8);
  const l3 = layer(6);
  const l4 = layer(16);

  const dim = (d: Exclude<Disc, null>) => (hover && hover !== d ? 0.35 : 1);

  return (
    <div
      className="relative mx-auto w-full max-w-[560px] select-none"
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        px.set(((e.clientX - r.left) / r.width - 0.5) * 2);
        py.set(((e.clientY - r.top) / r.height - 0.5) * 2);
      }}
      onPointerLeave={() => {
        px.set(0);
        py.set(0);
        setHover(null);
      }}
    >
      <svg
        viewBox="0 0 520 500"
        role="img"
        aria-label="Three overlapping hand-drawn circles representing design, development and data science, intersecting in the middle"
        className="h-auto w-full overflow-visible"
      >
        {/* DESIGN circle */}
        <motion.g style={l1} animate={{ opacity: dim("design") }} transition={{ duration: 0.3 }}>
          <circle cx="190" cy="205" r="148" fill="var(--accent)" fillOpacity={hover === "design" ? 0.2 : 0.11} style={{ transition: "fill-opacity .3s" }} onPointerEnter={() => setHover("design")} />
          <motion.path d={paths.c1} stroke="var(--accent)" strokeWidth="2.4" fill="none" strokeLinecap="round" {...draw(0.3)} />
          <motion.path d={paths.c1b} stroke="var(--accent)" strokeWidth="1" strokeOpacity=".5" fill="none" strokeLinecap="round" {...draw(0.9, 1.8)} />
          {/* pen-tool bezier with handles */}
          <motion.path d="M92 218 C 118 120, 188 150, 214 186" stroke="var(--ink)" strokeWidth="2" fill="none" strokeLinecap="round" {...draw(1.6, 1.3)} />
          <g stroke="var(--ink)" strokeWidth="1" fill="none" strokeOpacity=".7">
            <path d="M92 218 L 108 152" />
            <path d="M214 186 L 186 150" strokeDasharray="2 3" />
            <rect x="88.5" y="214.5" width="7" height="7" fill="var(--bg)" />
            <rect x="210.5" y="182.5" width="7" height="7" fill="var(--bg)" />
            <circle cx="108" cy="152" r="3" fill="var(--accent)" stroke="none" />
            <circle cx="186" cy="150" r="3" fill="var(--accent)" stroke="none" />
          </g>
          <text x="104" y="268" className="font-display" fontSize="64" fontStyle="italic" fill="var(--ink)" style={{ fontFamily: "var(--font-serif)", fontWeight: 500 }}>
            Aa
          </text>
          <motion.path d="M104 282 q 30 -6 62 0" stroke="var(--accent)" strokeWidth="2.4" fill="none" strokeLinecap="round" {...draw(2, 0.8)} />
        </motion.g>

        {/* DEVELOP circle */}
        <motion.g style={l2} animate={{ opacity: dim("develop") }} transition={{ duration: 0.3 }}>
          <circle cx="330" cy="205" r="148" fill="var(--ink)" fillOpacity={hover === "develop" ? 0.14 : 0.07} style={{ transition: "fill-opacity .3s" }} onPointerEnter={() => setHover("develop")} />
          <motion.path d={paths.c2} stroke="var(--ink)" strokeWidth="2.4" fill="none" strokeLinecap="round" {...draw(0.5)} />
          <g stroke="var(--ink)" strokeWidth="1.4" fill="none" strokeLinecap="round">
            {paths.grid.map((d, i) => (
              <motion.path key={i} d={d} {...draw(1.7 + i * 0.07, 0.6)} />
            ))}
          </g>
          <rect x="378" y="172" width="18" height="16" fill="var(--accent-2)" fillOpacity=".55" />
          <text x="352" y="248" fontSize="22" fill="var(--ink)" style={{ fontFamily: "var(--font-mono)" }}>
            {"</>"}
          </text>
          <text x="352" y="270" fontSize="11" fill="var(--muted)" style={{ fontFamily: "var(--font-mono)" }}>
            git commit -m
          </text>
          <rect x="352" y="278" width="9" height="14" fill="var(--accent)" className="caret" />
        </motion.g>

        {/* DATA circle */}
        <motion.g style={l3} animate={{ opacity: dim("data") }} transition={{ duration: 0.3 }}>
          <circle cx="260" cy="330" r="148" fill="var(--accent-2)" fillOpacity={hover === "data" ? 0.22 : 0.12} style={{ transition: "fill-opacity .3s" }} onPointerEnter={() => setHover("data")} />
          <motion.path d={paths.c3} stroke="var(--accent-2)" strokeWidth="2.4" fill="none" strokeLinecap="round" {...draw(0.7)} />
          {/* connecting lines between cluster centres */}
          <g stroke="var(--accent-2)" strokeWidth="1" strokeOpacity=".7" fill="none">
            <path d={roughLine(218, 362, 276, 396, 3, 2)} strokeDasharray="3 3" />
            <path d={roughLine(276, 396, 312, 344, 5, 2)} strokeDasharray="3 3" />
            <path d={roughLine(312, 344, 218, 362, 8, 2)} strokeDasharray="3 3" />
          </g>
          {dots.pts.map((p, i) => (
            <motion.circle key={i} cx={p.x} cy={p.y} r="2.6" fill={p.col} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.8 + i * 0.03, type: "spring", stiffness: 300, damping: 14 }} style={{ transformBox: "fill-box", transformOrigin: "center" }} />
          ))}
          {dots.c.map((k, i) => (
            <g key={i} stroke="var(--ink)" strokeWidth="2" strokeLinecap="round">
              <path d={`M${k.cx - 5} ${k.cy - 5} l10 10 M${k.cx + 5} ${k.cy - 5} l-10 10`} />
            </g>
          ))}
          <text x="208" y="438" fontSize="11" fill="var(--muted)" style={{ fontFamily: "var(--font-mono)" }}>
            inertia ↓ k = 3
          </text>
        </motion.g>

        {/* the intersection — the person */}
        <motion.g style={l4}>
          <motion.path
            d="M260 232 L263 258 L286 250 L268 266 L284 288 L261 275 L246 296 L252 270 L228 262 L252 257 Z"
            fill="var(--sun)"
            stroke="var(--ink)"
            strokeWidth="1.8"
            strokeLinejoin="round"
            initial={{ scale: 0, rotate: -40 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 2.2, type: "spring", stiffness: 200, damping: 12 }}
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          />
        </motion.g>

        {/* handwritten labels */}
        <g style={{ fontFamily: "var(--font-hand)", fontWeight: 600 }} fontSize="26">
          <text x="24" y="58" fill="var(--accent)" transform="rotate(-6 24 58)" opacity={dim("design")}>
            design
          </text>
          <text x="410" y="48" fill="var(--ink)" transform="rotate(5 410 48)" opacity={dim("develop")}>
            develop
          </text>
          <text x="418" y="470" fill="var(--accent-2)" transform="rotate(-4 418 470)" opacity={dim("data")}>
            decode
          </text>
        </g>
        <motion.path d="M70 66 C 80 96, 96 110, 116 120" stroke="var(--accent)" strokeWidth="1.6" fill="none" strokeLinecap="round" markerEnd="" {...draw(2.3, 0.7)} />
        <motion.path d="M436 58 C 436 80, 420 100, 400 112" stroke="var(--ink)" strokeWidth="1.6" fill="none" strokeLinecap="round" {...draw(2.4, 0.7)} />
        <motion.path d="M430 450 C 430 420, 410 400, 384 388" stroke="var(--accent-2)" strokeWidth="1.6" fill="none" strokeLinecap="round" {...draw(2.5, 0.7)} />
      </svg>

      <p className="mt-1 min-h-[2.6rem] text-center font-hand text-[1.45rem] leading-tight text-accent" aria-live="polite">
        {hover ? notes[hover] : "where the three overlap — that's me ✱"}
      </p>
    </div>
  );
}
