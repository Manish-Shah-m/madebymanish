import { useMemo, useState } from "react";
import LineChart from "./LineChart";
import { classMetrics, clamp, gauss, mse, pct, polyfit, polyval, rng } from "./math";
import { Module, Seg, Stat } from "./ui";

type Scenario = "under" | "good" | "over";
const scenarios: Record<Scenario, { label: string; deg: number; sep: [number, number]; blurb: string }> = {
  under: {
    label: "Underfitting",
    deg: 1,
    sep: [0.8, 0.8],
    blurb: "A straight line can’t follow a curve. Both errors stay high and close together — the model is too simple (high bias). More data won’t fix it.",
  },
  good: {
    label: "Good fit",
    deg: 3,
    sep: [2.4, 2.2],
    blurb: "A cubic follows the signal without chasing noise. Training and validation error are low and converge as data grows.",
  },
  over: {
    label: "Overfitting",
    deg: 11,
    sep: [6, 1.2],
    blurb: "Degree 11 memorises the noise: training error plunges while validation error explodes (high variance). The gap is the tell-tale sign.",
  },
};

// shared noisy sine data (seeded) — 60 train pool, 60 validation
const data = (() => {
  const r = rng(99);
  const mk = (n: number) => {
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i < n; i++) {
      const x = -1 + 2 * r();
      xs.push(x);
      ys.push(Math.sin(2.6 * x) + gauss(r) * 0.28);
    }
    return { xs, ys };
  };
  return { train: mk(60), val: mk(60) };
})();

const ridge = 1e-7;

function useConfusion(sep: number, thr: number, seed: number) {
  return useMemo(() => {
    const r = rng(seed);
    let tp = 0,
      fp = 0,
      fn = 0,
      tn = 0;
    // synthetic classifier scores: class 1 ~ N(+sep/2), class 0 ~ N(-sep/2), unit noise
    for (let i = 0; i < 150; i++) {
      const s1 = sep / 2 + gauss(r);
      const s0 = -sep / 2 + gauss(r);
      const cut = Math.log(thr / (1 - thr)) * 1; // threshold in logit space
      if (s1 > cut) tp++;
      else fn++;
      if (s0 > cut) fp++;
      else tn++;
    }
    return { tp, fp, fn, tn };
  }, [sep, thr, seed]);
}

export default function Diagnostics() {
  const [sc, setSc] = useState<Scenario>("good");
  const [view, setView] = useState<"learning" | "complexity">("learning");
  const [m, setM] = useState(24);
  const [split, setSplit] = useState<"train" | "val">("val");
  const [thr, setThr] = useState(0.5);
  const S = scenarios[sc];

  // learning curve (vs training-set size) — real fits
  const learning = useMemo(() => {
    const tr: [number, number][] = [];
    const va: [number, number][] = [];
    for (let n = 8; n <= 60; n += 4) {
      const xs = data.train.xs.slice(0, n);
      const ys = data.train.ys.slice(0, n);
      const c = polyfit(xs, ys, S.deg, ridge);
      tr.push([n, mse(c, xs, ys)]);
      va.push([n, mse(c, data.val.xs, data.val.ys)]);
    }
    return { tr, va };
  }, [S.deg]);

  // complexity curve (vs polynomial degree) — real fits at size m
  const complexity = useMemo(() => {
    const tr: [number, number][] = [];
    const va: [number, number][] = [];
    const xs = data.train.xs.slice(0, m);
    const ys = data.train.ys.slice(0, m);
    for (let d = 1; d <= 12; d++) {
      const c = polyfit(xs, ys, d, ridge);
      tr.push([d, mse(c, xs, ys)]);
      va.push([d, mse(c, data.val.xs, data.val.ys)]);
    }
    return { tr, va };
  }, [m]);

  // the fitted curve itself
  const fit = useMemo(() => {
    const xs = data.train.xs.slice(0, m);
    const ys = data.train.ys.slice(0, m);
    const c = polyfit(xs, ys, S.deg, ridge);
    const line: [number, number][] = [];
    for (let i = 0; i <= 80; i++) {
      const x = -1 + (2 * i) / 80;
      line.push([x, polyval(c, x)]);
    }
    return { line, trainErr: mse(c, xs, ys), valErr: mse(c, data.val.xs, data.val.ys) };
  }, [S.deg, m]);

  const conf = useConfusion(split === "train" ? S.sep[0] : S.sep[1], thr, split === "train" ? 5 : 6);
  const met = classMetrics(conf.tp, conf.fp, conf.fn, conf.tn);

  // plot helpers for the fit panel
  const W = 300,
    H = 150;
  const px = (x: number) => 10 + ((x + 1) / 2) * (W - 20);
  const py = (y: number) => H / 2 - clamp(y, -2, 2) * 30;
  const verdict = fit.valErr > fit.trainErr * 3 ? "high variance" : fit.trainErr > 0.12 ? "high bias" : "balanced";

  return (
    <Module n="03" title="Model Diagnostics" tag={`degree ${S.deg} · ${verdict}`} className="lg:col-span-7" id="lab-diagnostics">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Seg
          label="Model scenario"
          value={sc}
          onChange={setSc}
          options={(Object.keys(scenarios) as Scenario[]).map((k) => ({ value: k, label: scenarios[k].label }))}
          small
        />
        <label className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-wider text-muted">
          <span className="whitespace-nowrap">
            train n = <span className="text-accent">{m}</span>
          </span>
          <input type="range" min={8} max={60} step={2} value={m} onChange={(e) => setM(+e.target.value)} className="!w-28" aria-label="Training set size" />
        </label>
      </div>
      <p className="mt-3 max-w-prose text-sm leading-relaxed text-muted">{S.blurb}</p>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        {/* fit */}
        <div>
          <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Polynomial fit · noisy sin(x)</p>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-[3px] border border-line bg-paper/60" role="img" aria-label={`Degree ${S.deg} polynomial fitted to noisy data`}>
            <line x1="10" x2={W - 10} y1={H / 2} y2={H / 2} stroke="var(--line)" />
            <path d={Array.from({ length: 81 }, (_, i) => `${i ? "L" : "M"}${px(-1 + i / 40)} ${py(Math.sin(2.6 * (-1 + i / 40)))}`).join(" ")} stroke="var(--muted)" strokeDasharray="3 4" fill="none" strokeOpacity=".7" />
            {data.val.xs.slice(0, 30).map((x, i) => (
              <circle key={`v${i}`} cx={px(x)} cy={py(data.val.ys[i])} r="2" fill="none" stroke="var(--accent-2)" strokeWidth="1" />
            ))}
            {data.train.xs.slice(0, m).map((x, i) => (
              <circle key={i} cx={px(x)} cy={py(data.train.ys[i])} r="2.2" fill="var(--accent)" />
            ))}
            <path d={fit.line.map((p, i) => `${i ? "L" : "M"}${px(p[0]).toFixed(1)} ${py(p[1]).toFixed(1)}`).join(" ")} stroke="var(--ink)" strokeWidth="2" fill="none" strokeLinejoin="round" />
          </svg>
          <p className="mt-1.5 flex flex-wrap gap-x-3 font-mono text-[10px] text-muted">
            <span><span className="text-accent">●</span> train</span>
            <span><span className="text-accent2">○</span> validation</span>
            <span>┄ true signal</span>
            <span>— model</span>
          </p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Stat label="Train MSE" value={fit.trainErr.toFixed(3)} />
            <Stat label="Val MSE" value={fit.valErr > 99 ? ">99" : fit.valErr.toFixed(3)} />
          </div>
        </div>

        {/* curves */}
        <div>
          <div className="mb-1 flex items-center justify-between gap-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Loss curves</p>
            <Seg
              label="Chart"
              value={view}
              onChange={setView}
              options={[
                { value: "learning", label: "vs data" },
                { value: "complexity", label: "vs degree" },
              ]}
              small
            />
          </div>
          {view === "learning" ? (
            <LineChart
              label="Learning curve: training and validation loss versus training set size"
              series={[
                { name: "train", color: "#C5E27B", pts: learning.tr },
                { name: "validation", color: "#E8946A", pts: learning.va, dashed: true },
              ]}
              xTicks={[8, 20, 32, 44, 56]}
              yDomain={[0, 0.8]}
              marker={m % 4 === 0 ? m : undefined}
              xLabel="training examples"
              yLabel="MSE"
              w={300}
              h={190}
            />
          ) : (
            <LineChart
              label="Model complexity curve: training and validation loss versus polynomial degree"
              series={[
                { name: "train", color: "#C5E27B", pts: complexity.tr, dots: true },
                { name: "validation", color: "#E8946A", pts: complexity.va, dashed: true, dots: true },
              ]}
              xTicks={[1, 3, 5, 7, 9, 11]}
              yDomain={[0, 0.8]}
              marker={S.deg}
              xLabel="polynomial degree"
              yLabel="MSE"
              w={300}
              h={190}
            />
          )}
          <p className="mt-1.5 font-mono text-[10px] leading-snug text-muted">
            <span className="text-accent">━</span> train &nbsp;<span className="text-accent2">╍</span> validation · values above 0.8 are clipped.
          </p>
        </div>
      </div>

      {/* confusion matrix */}
      <div className="mt-6 border-t border-dashed border-line pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Classifier view · confusion matrix</p>
          <Seg label="Data split" value={split} onChange={setSplit} options={[{ value: "train", label: "Train" }, { value: "val", label: "Validation" }]} small />
        </div>
        <div className="mt-4 grid items-center gap-6 sm:grid-cols-[auto_1fr]">
          <div role="table" aria-label="Confusion matrix" className="grid w-full max-w-[16rem] grid-cols-[auto_1fr_1fr] gap-1 font-mono text-[10px]">
            <span />
            <span className="text-center text-muted">pred +</span>
            <span className="text-center text-muted">pred −</span>
            {[
              { l: "actual +", a: conf.tp, b: conf.fn, ga: true },
              { l: "actual −", a: conf.fp, b: conf.tn, ga: false },
            ].map((row) => (
              <div key={row.l} className="contents" role="row">
                <span className="self-center pr-1 text-muted">{row.l}</span>
                {[row.a, row.b].map((v, i) => {
                  const good = row.ga ? i === 0 : i === 1;
                  return (
                    <span
                      key={i}
                      role="cell"
                      className="grid h-16 place-items-center rounded-[3px] font-display text-2xl"
                      style={{ background: `color-mix(in oklab, ${good ? "var(--accent)" : "var(--accent-2)"} ${Math.round((v / 150) * 100 * 0.9 + 6)}%, transparent)`, color: "var(--ink)" }}
                    >
                      {v}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
          <div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="Accuracy" value={pct(met.accuracy)} />
              <Stat label="Precision" value={pct(met.precision)} />
              <Stat label="Recall" value={pct(met.recall)} />
              <Stat label="F1-score" value={pct(met.f1)} />
            </div>
            <label className="mt-4 flex items-center gap-3 font-mono text-[11px] uppercase tracking-wider text-muted">
              <span className="whitespace-nowrap">
                threshold <span className="text-accent">{thr.toFixed(2)}</span>
              </span>
              <input type="range" min={0.1} max={0.9} step={0.05} value={thr} onChange={(e) => setThr(+e.target.value)} aria-label="Decision threshold" />
            </label>
            <p className="mt-2 font-mono text-[10px] leading-snug text-muted">
              Lower the threshold → recall rises, precision falls. Scores are synthetic (150 per class); the overfit scenario is near-perfect on train but weak on
              validation.
            </p>
          </div>
        </div>
      </div>
    </Module>
  );
}
