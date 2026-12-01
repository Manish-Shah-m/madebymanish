import { useId } from "react";

export interface Series {
  name: string;
  color: string;
  pts: [number, number][];
  dashed?: boolean;
  dots?: boolean;
}

const nice = (v: number) => {
  const a = Math.abs(v);
  if (a >= 100) return v.toFixed(0);
  if (a >= 10) return v.toFixed(1);
  if (a >= 1) return v.toFixed(1);
  return v.toFixed(2);
};

/** Small, dependency-free line chart used across the lab */
export default function LineChart({
  series,
  w = 420,
  h = 220,
  xLabel,
  yLabel,
  xTicks,
  yDomain,
  marker,
  onPick,
  label,
}: {
  series: Series[];
  w?: number;
  h?: number;
  xLabel?: string;
  yLabel?: string;
  xTicks?: number[];
  yDomain?: [number, number];
  marker?: number;
  onPick?: (x: number) => void;
  label: string;
}) {
  const uid = useId();
  const L = 44,
    R = 14,
    T = 12,
    B = 36;
  const all = series.flatMap((s) => s.pts);
  const xs = all.map((p) => p[0]);
  const x0 = Math.min(...xs),
    x1 = Math.max(...xs);
  const [y0, y1] = yDomain ?? [0, Math.max(...all.map((p) => p[1])) * 1.08 || 1];
  const sx = (x: number) => L + ((x - x0) / (x1 - x0 || 1)) * (w - L - R);
  const sy = (y: number) => T + (1 - (Math.min(y, y1) - y0) / (y1 - y0 || 1)) * (h - T - B);
  const ticks = xTicks ?? [x0, (x0 + x1) / 2, x1];
  const yt = [0, 0.25, 0.5, 0.75, 1].map((t) => y0 + t * (y1 - y0));

  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} className="w-full overflow-visible">
      <title id={uid}>{label}</title>
      {yt.map((v, i) => (
        <g key={i}>
          <line x1={L} x2={w - R} y1={sy(v)} y2={sy(v)} stroke="var(--line)" strokeDasharray={i === 0 ? "none" : "2 4"} />
          <text x={L - 7} y={sy(v) + 3.5} fontSize="10" textAnchor="end" fill="var(--muted)" style={{ fontFamily: "var(--font-mono)" }}>
            {nice(v)}
          </text>
        </g>
      ))}
      {ticks.map((t) => (
        <g key={t}>
          <line x1={sx(t)} x2={sx(t)} y1={h - B} y2={h - B + 4} stroke="var(--muted)" />
          <text x={sx(t)} y={h - B + 16} fontSize="10" textAnchor="middle" fill="var(--muted)" style={{ fontFamily: "var(--font-mono)" }}>
            {Number.isInteger(t) ? t : t.toFixed(1)}
          </text>
        </g>
      ))}
      {xLabel && (
        <text x={(L + w - R) / 2} y={h - 4} fontSize="10" textAnchor="middle" fill="var(--muted)" style={{ fontFamily: "var(--font-mono)" }}>
          {xLabel}
        </text>
      )}
      {yLabel && (
        <text transform={`translate(10 ${(T + h - B) / 2}) rotate(-90)`} fontSize="10" textAnchor="middle" fill="var(--muted)" style={{ fontFamily: "var(--font-mono)" }}>
          {yLabel}
        </text>
      )}
      {marker !== undefined && (
        <line x1={sx(marker)} x2={sx(marker)} y1={T} y2={h - B} stroke="var(--accent)" strokeDasharray="3 3" strokeOpacity=".8" />
      )}
      {series.map((s) => (
        <g key={s.name}>
          <path
            d={s.pts.map((p, i) => `${i ? "L" : "M"}${sx(p[0]).toFixed(1)} ${sy(p[1]).toFixed(1)}`).join(" ")}
            fill="none"
            stroke={s.color}
            strokeWidth="2"
            strokeDasharray={s.dashed ? "5 4" : undefined}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {s.dots &&
            s.pts.map((p, i) => (
              <circle
                key={i}
                cx={sx(p[0])}
                cy={sy(p[1])}
                r={marker === p[0] ? 6 : 3.5}
                fill={marker === p[0] ? s.color : "var(--bg)"}
                stroke={s.color}
                strokeWidth="1.8"
                style={{ cursor: onPick ? "pointer" : "default", transition: "r .15s" }}
                onClick={() => onPick?.(p[0])}
              >
                <title>{`${s.name}: ${nice(p[1])} at ${p[0]}`}</title>
              </circle>
            ))}
        </g>
      ))}
    </svg>
  );
}
