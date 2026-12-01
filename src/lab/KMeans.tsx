import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Shuffle, StepForward } from "lucide-react";
import LineChart from "./LineChart";
import { assign, datasetKinds, elbow, kppInit, makeDataset, rng, suggestK, updateCentroids, type DatasetKind, type Pt } from "./math";
import { LabButton, Module, Seg, Stat, clusterColors } from "./ui";

interface St {
  kind: DatasetKind;
  seed: number;
  k: number;
  init: number;
  points: Pt[];
  cents: Pt[];
  iter: number;
  converged: boolean;
}

const N = 160;
function fresh(kind: DatasetKind, seed: number, k: number, init: number): St {
  const points = makeDataset(kind, N, seed);
  return { kind, seed, k, init, points, cents: kppInit(points, k, rng(seed * 13 + k * 101 + init)), iter: 0, converged: false };
}

export default function KMeansLab() {
  const [st, setSt] = useState<St>(() => fresh("blobs", 3, 3, 0));
  const [running, setRunning] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const { labels, inertia } = useMemo(() => assign(st.points, st.cents), [st.points, st.cents]);
  const elbowData = useMemo(() => elbow(st.points, 8, st.seed), [st.points, st.seed]);
  const knee = useMemo(() => suggestK(elbowData), [elbowData]);
  const sizes = useMemo(() => {
    const s = new Array(st.k).fill(0);
    labels.forEach((l) => s[l]++);
    return s;
  }, [labels, st.k]);

  const step = () =>
    setSt((s) => {
      const a = assign(s.points, s.cents);
      const next = updateCentroids(s.points, a.labels, s.cents);
      const move = Math.max(...next.map((c, j) => Math.hypot(c[0] - s.cents[j][0], c[1] - s.cents[j][1])));
      return { ...s, cents: next, iter: s.iter + 1, converged: move < 0.05 };
    });

  useEffect(() => {
    if (!running) return;
    if (st.converged) {
      setRunning(false);
      return;
    }
    const t = window.setTimeout(step, 520);
    return () => window.clearTimeout(t);
  }, [running, st]);

  const setK = (k: number) => {
    setRunning(false);
    setSt((s) => fresh(s.kind, s.seed, k, s.init + 1));
  };
  const setKind = (kind: DatasetKind) => {
    setRunning(false);
    setSt((s) => fresh(kind, s.seed, s.k, 0));
  };
  const newData = () => {
    setRunning(false);
    setSt((s) => fresh(s.kind, s.seed + 1, s.k, 0));
  };
  const reseedCentroids = () => {
    setRunning(false);
    setSt((s) => fresh(s.kind, s.seed, s.k, s.init + 1));
  };
  const reset = () => {
    setRunning(false);
    setSt(fresh("blobs", 3, 3, 0));
  };

  const moveCentroid = (j: number, p: Pt) =>
    setSt((s) => ({ ...s, cents: s.cents.map((c, i) => (i === j ? p : c)) as Pt[], converged: false }));

  const toSvg = (e: React.PointerEvent): Pt => {
    const r = svgRef.current!.getBoundingClientRect();
    return [Math.min(98, Math.max(2, ((e.clientX - r.left) / r.width) * 100)), Math.min(98, Math.max(2, ((e.clientY - r.top) / r.height) * 100))];
  };

  return (
    <Module
      n="01"
      title="K-Means Playground"
      tag={`n=${N} · k=${st.k} · iter ${st.iter}`}
      className="lg:col-span-7"
      id="lab-kmeans"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <Seg label="Dataset shape" value={st.kind} onChange={setKind} options={datasetKinds} small />
        <label className="flex min-w-[10rem] flex-1 items-center gap-3 font-mono text-[11px] uppercase tracking-wider text-muted">
          <span className="whitespace-nowrap">
            k = <span className="text-accent">{st.k}</span>
          </span>
          <input type="range" min={1} max={8} value={st.k} onChange={(e) => setK(+e.target.value)} aria-label="Number of clusters k" />
        </label>
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        {/* scatter */}
        <div>
          <svg
            ref={svgRef}
            viewBox="0 0 100 100"
            className="aspect-square w-full touch-pan-y rounded-[3px] border border-line bg-paper/60"
            role="group"
            aria-label={`Scatter plot of ${N} points grouped into ${st.k} clusters. Centroids can be dragged or moved with arrow keys.`}
            onPointerMove={(e) => drag !== null && moveCentroid(drag, toSvg(e))}
            onPointerUp={() => setDrag(null)}
            onPointerCancel={() => setDrag(null)}
          >
            {[25, 50, 75].map((g) => (
              <g key={g} stroke="var(--line)" strokeWidth="0.3" strokeDasharray="1 2">
                <line x1={g} x2={g} y1="0" y2="100" />
                <line y1={g} y2={g} x1="0" x2="100" />
              </g>
            ))}
            {st.points.map((p, i) => (
              <circle key={i} cx={p[0]} cy={p[1]} r="1.45" fill={clusterColors[labels[i]]} fillOpacity="0.9" style={{ transition: "fill .25s" }} />
            ))}
            {st.cents.map((c, j) => (
              <g
                key={j}
                tabIndex={0}
                role="slider"
                aria-label={`Centroid ${j + 1}`}
                aria-valuetext={`x ${c[0].toFixed(0)}, y ${c[1].toFixed(0)}`}
                aria-valuenow={Math.round(c[0])}
                style={{ cursor: drag === j ? "grabbing" : "grab", touchAction: "none", transition: drag === j ? "none" : "transform .5s cubic-bezier(.2,.7,.2,1)" }}
                transform={`translate(${c[0]} ${c[1]})`}
                onPointerDown={(e) => {
                  (e.currentTarget as SVGGElement).setPointerCapture(e.pointerId);
                  setRunning(false);
                  setDrag(j);
                }}
                onKeyDown={(e) => {
                  const d = e.shiftKey ? 5 : 2;
                  const mv: Record<string, Pt> = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] };
                  if (mv[e.key]) {
                    e.preventDefault();
                    moveCentroid(j, [Math.min(98, Math.max(2, c[0] + mv[e.key][0])), Math.min(98, Math.max(2, c[1] + mv[e.key][1]))]);
                  }
                }}
              >
                <circle r="6" fill="transparent" />
                <circle r="3.6" fill="var(--bg)" stroke={clusterColors[j]} strokeWidth="1" />
                <path d="M-2 -2L2 2M2 -2L-2 2" stroke={clusterColors[j]} strokeWidth="1.1" strokeLinecap="round" />
              </g>
            ))}
          </svg>
          <p className="mt-2 font-mono text-[10px] text-muted">↳ drag a ✕ centroid (or focus it and use arrow keys), then press Step.</p>
        </div>

        {/* elbow + stats */}
        <div className="flex min-w-0 flex-col gap-4">
          <div>
            <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Elbow method · inertia vs k</p>
            <LineChart
              label="Elbow chart: within-cluster inertia for k from 1 to 8"
              series={[{ name: "inertia", color: "#C5E27B", pts: elbowData.map((v, i) => [i + 1, v]), dots: true }]}
              w={300}
              h={170}
              xTicks={[1, 2, 3, 4, 5, 6, 7, 8]}
              marker={st.k}
              onPick={setK}
              xLabel="k (click a point)"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Stat label="Inertia" value={inertia.toFixed(0)} hint="Σ dist² to centroid" />
            <Stat label="Elbow suggests" value={`k = ${knee}`} hint={knee === st.k ? "matches current" : "knee of the curve"} />
          </div>
          <div className="flex h-2 overflow-hidden rounded-full" aria-label="Cluster sizes">
            {sizes.map((s, j) => (
              <span key={j} style={{ width: `${(s / N) * 100}%`, background: clusterColors[j] }} title={`Cluster ${j + 1}: ${s} points`} />
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <LabButton primary onClick={() => setRunning((r) => !r)} disabled={st.converged && !running}>
          {running ? <Pause size={12} /> : <Play size={12} />} {running ? "Pause" : st.converged ? "Converged" : "Run"}
        </LabButton>
        <LabButton onClick={step} disabled={running}>
          <StepForward size={12} /> Step
        </LabButton>
        <LabButton onClick={newData}>
          <Shuffle size={12} /> New data
        </LabButton>
        <LabButton onClick={reseedCentroids} title="Re-run k-means++ initialisation">
          Re-seed ✕
        </LabButton>
        <LabButton onClick={reset}>
          <RotateCcw size={12} /> Reset
        </LabButton>
        {st.converged && <span className="font-mono text-[10px] uppercase tracking-widest text-accent">✓ converged in {st.iter} steps</span>}
      </div>

      <details className="group mt-5 border-t border-dashed border-line pt-4 text-sm leading-relaxed text-muted">
        <summary className="cursor-pointer font-mono text-[11px] uppercase tracking-widest text-ink marker:text-accent">How k-means works</summary>
        <p className="mt-3 max-w-prose">
          K-means picks <em>k</em> centres, assigns every point to its nearest centre, then moves each centre to the mean of its points — and repeats until
          nothing moves. <strong className="text-ink">Inertia</strong> is the total squared distance to those centres. Plot it for k = 1…8 and look for the
          “elbow”, where adding clusters stops paying off. Try <em>Moons</em> or <em>Rings</em>: k-means assumes round, similarly-sized blobs, so it struggles
          with them — that’s a limitation worth seeing.
        </p>
      </details>
    </Module>
  );
}
