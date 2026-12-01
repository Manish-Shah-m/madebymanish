import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { categories, projects } from "@/config";
import { gauss, rng, clamp } from "./math";
import { LabButton, Module, Seg } from "./ui";

type Chart = "bar" | "line" | "scatter" | "pie";
type Row = { label: string; x: number; y: number };
interface DS {
  id: string;
  name: string;
  note: string;
  xName: string;
  yName: string;
  rows: Row[];
  fit: Record<Chart, [number, string]>; // 2 great · 1 ok · 0 poor
}

const scatterRows = (() => {
  const r = rng(5);
  return Array.from({ length: 36 }, () => {
    const x = +(0.5 + r() * 8.5).toFixed(1);
    return { label: `${x} h`, x, y: Math.round(clamp(38 + 6.2 * x + gauss(r) * 6, 0, 100)) };
  });
})();

const datasets: DS[] = [
  {
    id: "projects",
    name: "Projects by category",
    note: "Counted from this portfolio’s own project list.",
    xName: "category",
    yName: "projects",
    rows: categories.map((c, i) => ({ label: c, x: i, y: projects.filter((p) => p.categories.includes(c)).length })),
    fit: {
      bar: [2, "Comparing counts across categories is exactly what bars are for."],
      line: [0, "A line implies order between categories — there isn’t any."],
      scatter: [1, "Works, but with one value per category it’s just dots."],
      pie: [1, "Categories overlap (a project can have several), so shares don’t add up to a whole."],
    },
  },
  {
    id: "week",
    name: "Weekly learning hours",
    note: "Illustrative sample — hours of practice per weekday.",
    xName: "day",
    yName: "hours",
    rows: [1.5, 2.5, 2, 3.5, 3, 4.5, 2].map((y, i) => ({ label: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i], x: i, y })),
    fit: {
      line: [2, "Time has a natural order, so a line shows the trend through the week."],
      bar: [2, "Bars work well too, and make exact values easy to compare."],
      scatter: [1, "Shows the points but loses the sense of flow."],
      pie: [0, "Days of the week aren’t parts of a whole — a pie is misleading here."],
    },
  },
  {
    id: "time",
    name: "Where the time goes",
    note: "Illustrative sample — a split of a working week.",
    xName: "discipline",
    yName: "share of week (%)",
    rows: [
      { label: "Design", x: 0, y: 30 },
      { label: "Develop", x: 1, y: 45 },
      { label: "Data", x: 2, y: 25 },
    ],
    fit: {
      pie: [2, "Three parts of one whole that sum to 100% — a pie’s ideal case."],
      bar: [2, "Bars are more precise than angles; good for comparing sizes."],
      line: [0, "No sequence between the categories — a line would mislead."],
      scatter: [0, "Nothing to correlate — only three labelled values."],
    },
  },
  {
    id: "study",
    name: "Study hours vs exam score",
    note: "Synthetic — 36 simulated students, seeded noise.",
    xName: "study hours",
    yName: "exam score",
    rows: scatterRows,
    fit: {
      scatter: [2, "Two continuous variables: a scatter reveals the relationship at a glance."],
      line: [1, "Sorted by x it hints at a trend, but hides how spread-out the data is."],
      bar: [0, "36 bars of unrelated students is noise — and it hides the correlation."],
      pie: [0, "A pie of 36 independent scores means nothing."],
    },
  },
];

const palettes = {
  lime: ["#C5E27B", "#9DBA55", "#7C9440", "#5D7230", "#E9C46A", "#E8946A", "#7FC8E8", "#C79AE8"],
  ember: ["#E8946A", "#E9C46A", "#C5E27B", "#7FC8E8", "#C79AE8", "#E87F9A", "#B7B7A4", "#7FE8B5"],
  sky: ["#7FC8E8", "#9AD6EE", "#5BA9CE", "#C5E27B", "#E9C46A", "#E8946A", "#C79AE8", "#7FE8B5"],
};
type Pal = keyof typeof palettes;

const W = 560,
  H = 280,
  L = 46,
  R = 16,
  T = 16,
  B = 44;
const mono = { fontFamily: "var(--font-mono)" } as const;

export default function Viz() {
  const [dsId, setDsId] = useState("projects");
  const [chart, setChart] = useState<Chart>("bar");
  const [sort, setSort] = useState<"none" | "asc" | "desc">("none");
  const [values, setValues] = useState(true);
  const [smooth, setSmooth] = useState(false);
  const [pal, setPal] = useState<Pal>("lime");
  const [hover, setHover] = useState<number | null>(null);
  const ds = datasets.find((d) => d.id === dsId)!;
  const colors = palettes[pal];
  const [score, why] = ds.fit[chart];

  const rows = useMemo(() => {
    const r = [...ds.rows];
    if (sort === "asc") r.sort((a, b) => a.y - b.y);
    if (sort === "desc") r.sort((a, b) => b.y - a.y);
    return r;
  }, [ds, sort]);

  const reset = () => {
    setDsId("projects");
    setChart("bar");
    setSort("none");
    setValues(true);
    setSmooth(false);
    setPal("lime");
    setHover(null);
  };

  const pickDs = (id: string) => {
    const d = datasets.find((x) => x.id === id)!;
    setDsId(id);
    setHover(null);
    // jump to the chart that suits the dataset best
    const best = (Object.entries(d.fit).find(([, v]) => v[0] === 2)?.[0] ?? "bar") as Chart;
    setChart(best);
  };

  const ymax = Math.max(...rows.map((r) => r.y)) * 1.12 || 1;
  const sy = (v: number) => T + (1 - v / ymax) * (H - T - B);
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * ymax);

  // ---- renderers
  const axes = (xLabelFor?: (i: number) => string, xs?: number[], xmap?: (x: number) => number) => (
    <g>
      {yTicks.map((v, i) => (
        <g key={i}>
          <line x1={L} x2={W - R} y1={sy(v)} y2={sy(v)} stroke="var(--line)" strokeDasharray={i ? "2 4" : "none"} />
          <text x={L - 8} y={sy(v) + 3.5} fontSize="10" textAnchor="end" fill="var(--muted)" style={mono}>
            {v >= 10 ? Math.round(v) : v.toFixed(1)}
          </text>
        </g>
      ))}
      {xLabelFor &&
        rows.map((_, i) => {
          if (rows.length > 12 && i % 4) return null;
          return (
            <text key={i} x={xmap ? xmap(xs![i]) : bx(i) + bw / 2} y={H - B + 16} fontSize="10" textAnchor="middle" fill="var(--muted)" style={mono}>
              {xLabelFor(i).length > 12 ? xLabelFor(i).slice(0, 11) + "…" : xLabelFor(i)}
            </text>
          );
        })}
      <text x={(L + W - R) / 2} y={H - 6} fontSize="10" textAnchor="middle" fill="var(--muted)" style={mono}>
        {ds.xName}
      </text>
      <text transform={`translate(11 ${(T + H - B) / 2}) rotate(-90)`} fontSize="10" textAnchor="middle" fill="var(--muted)" style={mono}>
        {ds.yName}
      </text>
    </g>
  );

  const slot = (W - L - R) / rows.length;
  const bw = Math.min(64, slot * 0.62);
  const bx = (i: number) => L + slot * i + (slot - bw) / 2;

  const xs = rows.map((r) => r.x);
  const minX = Math.min(...xs),
    maxX = Math.max(...xs);
  const lx = (x: number) => L + 14 + ((x - minX) / (maxX - minX || 1)) * (W - L - R - 28);

  // line path (optionally smoothed); sort by x so lines are always drawn left→right
  const lineRows = [...rows].sort((a, b) => a.x - b.x);
  const lpts = lineRows.map((r) => [ds.id === "study" ? lx(r.x) : lx(r.x), sy(r.y)] as [number, number]);
  const linePath = lpts
    .map((p, i) => {
      if (i === 0) return `M${p[0]} ${p[1]}`;
      if (!smooth) return `L${p[0]} ${p[1]}`;
      const q = lpts[i - 1];
      const mx = (p[0] + q[0]) / 2;
      return `C${mx} ${q[1]} ${mx} ${p[1]} ${p[0]} ${p[1]}`;
    })
    .join(" ");

  const total = rows.reduce((a, r) => a + r.y, 0);
  const pieR = 104;
  let acc = -Math.PI / 2;
  const slices = rows.map((r, i) => {
    const a0 = acc;
    const a1 = acc + (r.y / total) * Math.PI * 2;
    acc = a1;
    const big = a1 - a0 > Math.PI ? 1 : 0;
    const p = (a: number, rad: number) => `${(W / 2 + Math.cos(a) * rad).toFixed(1)} ${(H / 2 + Math.sin(a) * rad).toFixed(1)}`;
    const mid = (a0 + a1) / 2;
    return { i, d: `M${p(a0, pieR)} A${pieR} ${pieR} 0 ${big} 1 ${p(a1, pieR)} L${p(a1, 52)} A52 52 0 ${big} 0 ${p(a0, 52)}Z`, mid, share: r.y / total };
  });

  const cur = hover !== null ? rows[hover] : null;

  return (
    <Module n="05" title="Visualization Playground" tag={`${rows.length} rows · ${chart}`} className="lg:col-span-12" id="lab-viz">
      <div className="grid gap-6 lg:grid-cols-[17rem_1fr]">
        {/* controls */}
        <div className="space-y-5">
          <div>
            <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Dataset</p>
            <div className="flex flex-col gap-1" role="radiogroup" aria-label="Dataset">
              {datasets.map((d) => (
                <button
                  key={d.id}
                  role="radio"
                  aria-checked={d.id === dsId}
                  onClick={() => pickDs(d.id)}
                  className={`rounded-[3px] border px-3 py-2 text-left text-sm transition-colors ${
                    d.id === dsId ? "border-accent bg-accent/10 text-ink" : "border-line text-muted hover:border-ink hover:text-ink"
                  }`}
                >
                  {d.name}
                </button>
              ))}
            </div>
            <p className="mt-2 font-mono text-[10px] leading-snug text-muted">{ds.note}</p>
          </div>

          <div>
            <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Chart type</p>
            <Seg
              label="Chart type"
              value={chart}
              onChange={(c) => {
                setChart(c);
                setHover(null);
              }}
              options={[
                { value: "bar", label: "Bar" },
                { value: "line", label: "Line" },
                { value: "scatter", label: "Scatter" },
                { value: "pie", label: "Pie" },
              ]}
            />
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <Seg label="Sort" value={sort} onChange={setSort} options={[{ value: "none", label: "As is" }, { value: "asc", label: "↑" }, { value: "desc", label: "↓" }]} small />
            <Seg label="Palette" value={pal} onChange={setPal} options={[{ value: "lime", label: "Lime" }, { value: "ember", label: "Ember" }, { value: "sky", label: "Sky" }]} small />
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-[11px] text-muted">
            <label className="flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={values} onChange={(e) => setValues(e.target.checked)} className="accent-[var(--accent)]" /> values
            </label>
            <label className={`flex items-center gap-2 ${chart === "line" ? "cursor-pointer" : "opacity-40"}`}>
              <input type="checkbox" checked={smooth} disabled={chart !== "line"} onChange={(e) => setSmooth(e.target.checked)} className="accent-[var(--accent)]" /> smooth
            </label>
          </div>
          <LabButton onClick={reset}>
            <RotateCcw size={12} /> Reset
          </LabButton>
        </div>

        {/* stage */}
        <div className="min-w-0">
          <div className="flex min-h-[2.75rem] flex-wrap items-start justify-between gap-3">
            <p className="max-w-xl text-sm leading-snug">
              <span
                className="mr-2 inline-block rounded-[3px] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider"
                style={{
                  background: score === 2 ? "var(--accent)" : score === 1 ? "var(--sun)" : "var(--accent-2)",
                  color: "var(--on-accent)",
                }}
              >
                {score === 2 ? "good fit" : score === 1 ? "so-so" : "poor fit"}
              </span>
              <span className="text-muted">{why}</span>
            </p>
            <p className="font-mono text-[11px] text-ink" aria-live="polite">
              {cur ? (
                <>
                  <span className="text-accent">{cur.label}</span> → {ds.id === "study" ? `${cur.x} h, score ${cur.y}` : cur.y}
                </>
              ) : (
                <span className="text-muted">hover the chart ↘</span>
              )}
            </p>
          </div>

          <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full overflow-visible" role="img" aria-label={`${chart} chart of ${ds.name}`}>
            {chart === "bar" && (
              <g>
                {axes((i) => rows[i].label)}
                {rows.map((r, i) => (
                  <g key={r.label + i} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)}>
                    <rect
                      x={ds.id === "study" ? L + ((W - L - R) / rows.length) * i : bx(i)}
                      y={sy(r.y)}
                      width={ds.id === "study" ? ((W - L - R) / rows.length) * 0.7 : bw}
                      height={H - B - sy(r.y)}
                      fill={colors[i % colors.length]}
                      fillOpacity={hover === null || hover === i ? 1 : 0.4}
                      rx="1.5"
                      style={{ transition: "fill-opacity .2s, y .5s, height .5s" }}
                    />
                    {values && rows.length <= 12 && (
                      <text x={bx(i) + bw / 2} y={sy(r.y) - 6} fontSize="10.5" textAnchor="middle" fill="var(--ink)" style={mono}>
                        {r.y}
                      </text>
                    )}
                  </g>
                ))}
              </g>
            )}

            {chart === "line" && (
              <g>
                {axes((i) => lineRows[i].label, lineRows.map((r) => r.x), lx)}
                <path d={`${linePath} L${lpts[lpts.length - 1][0]} ${sy(0)} L${lpts[0][0]} ${sy(0)}Z`} fill={colors[0]} fillOpacity=".12" />
                <path d={linePath} fill="none" stroke={colors[0]} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
                {lineRows.map((r, i) => (
                  <g key={i} onPointerEnter={() => setHover(rows.indexOf(r))} onPointerLeave={() => setHover(null)}>
                    <circle cx={lpts[i][0]} cy={lpts[i][1]} r="14" fill="transparent" />
                    <circle cx={lpts[i][0]} cy={lpts[i][1]} r={hover === rows.indexOf(r) ? 5.5 : 3.4} fill="var(--bg)" stroke={colors[0]} strokeWidth="2" style={{ transition: "r .15s" }} />
                    {values && rows.length <= 12 && (
                      <text x={lpts[i][0]} y={lpts[i][1] - 11} fontSize="10.5" textAnchor="middle" fill="var(--ink)" style={mono}>
                        {r.y}
                      </text>
                    )}
                  </g>
                ))}
              </g>
            )}

            {chart === "scatter" && (
              <g>
                {axes((i) => (ds.id === "study" ? String(+rows[i].x.toFixed(0)) : rows[i].label), rows.map((r) => r.x), lx)}
                {rows.map((r, i) => (
                  <g key={i} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)}>
                    <circle cx={lx(r.x)} cy={sy(r.y)} r="14" fill="transparent" />
                    <circle
                      cx={lx(r.x)}
                      cy={sy(r.y)}
                      r={hover === i ? 7 : rows.length > 12 ? 4.2 : 6}
                      fill={colors[ds.id === "study" ? 0 : i % colors.length]}
                      fillOpacity={hover === null || hover === i ? 0.9 : 0.35}
                      style={{ transition: "r .15s, fill-opacity .2s" }}
                    />
                  </g>
                ))}
              </g>
            )}

            {chart === "pie" && (
              <g>
                {slices.map((s) => {
                  const on = hover === s.i;
                  const dx = Math.cos(s.mid) * (on ? 8 : 0);
                  const dy = Math.sin(s.mid) * (on ? 8 : 0);
                  return (
                    <g key={s.i} onPointerEnter={() => setHover(s.i)} onPointerLeave={() => setHover(null)} style={{ transform: `translate(${dx}px, ${dy}px)`, transition: "transform .2s" }}>
                      <path d={s.d} fill={colors[s.i % colors.length]} stroke="var(--bg)" strokeWidth="2" fillOpacity={hover === null || on ? 1 : 0.45} />
                      {values && s.share > 0.045 && rows.length <= 12 && (
                        <text x={W / 2 + Math.cos(s.mid) * 78} y={H / 2 + Math.sin(s.mid) * 78 + 3.5} fontSize="10.5" textAnchor="middle" fill="#0B1410" style={mono}>
                          {Math.round(s.share * 100)}%
                        </text>
                      )}
                    </g>
                  );
                })}
                <text x={W / 2} y={H / 2 - 2} textAnchor="middle" fontSize="22" fill="var(--ink)" style={{ fontFamily: "var(--font-serif)" }}>
                  {rows.length}
                </text>
                <text x={W / 2} y={H / 2 + 14} textAnchor="middle" fontSize="9" fill="var(--muted)" style={mono}>
                  slices
                </text>
                {rows.length <= 8 && (
                  <g>
                    {rows.map((r, i) => (
                      <g key={i} transform={`translate(${W - 130} ${40 + i * 18})`}>
                        <rect width="9" height="9" fill={colors[i % colors.length]} />
                        <text x="15" y="8.5" fontSize="10" fill="var(--muted)" style={mono}>
                          {r.label.slice(0, 18)}
                        </text>
                      </g>
                    ))}
                  </g>
                )}
              </g>
            )}
          </svg>
        </div>
      </div>
    </Module>
  );
}
