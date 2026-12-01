import { useMemo, useRef, useState } from "react";
import { RotateCcw, Shuffle } from "lucide-react";
import { sigmoid, pct } from "./math";
import { featureDefs, getStudentModel } from "./student";
import { LabButton, Module, Seg } from "./ui";

const POS = "var(--accent)";
const NEG = "var(--accent-2)";

export default function Explain() {
  const model = useMemo(() => getStudentModel(), []);
  const [tab, setTab] = useState<"global" | "student">("global");
  const [sel, setSel] = useState(0);
  const avg = useMemo(() => featureDefs.map((_, j) => model.mean[j]), [model]);
  const [vals, setVals] = useState<number[]>(avg);
  const picks = useRef(0);

  // For a linear model, SHAP value of feature j = w_j * (x_j - E[x_j]) — exact, in log-odds.
  const global = useMemo(() => {
    const imp = featureDefs.map((_, j) => Math.abs(model.w[j]) * (model.Z.reduce((a, z) => a + Math.abs(z[j]), 0) / model.Z.length));
    return imp.map((v, j) => ({ j, v })).sort((a, b) => b.v - a.v);
  }, [model]);
  const maxImp = global[0].v;

  const phi = vals.map((v, j) => model.w[j] * model.z(j, v));
  const logit = model.b + phi.reduce((a, b) => a + b, 0);
  const prob = sigmoid(logit);
  const base = sigmoid(model.b);

  const order = phi.map((p, j) => ({ j, p })).sort((a, b) => Math.abs(b.p) - Math.abs(a.p));
  let cum = model.b;
  const steps = order.map((o) => {
    const from = cum;
    cum += o.p;
    return { ...o, from, to: cum };
  });
  const allX = [model.b, ...steps.map((s) => s.to)];
  const lo = Math.min(...allX) - 0.4;
  const hi = Math.max(...allX) + 0.4;

  const randomStudent = () => {
    picks.current += 1;
    const idx = model.nTrain + ((picks.current * 37) % (model.X.length - model.nTrain));
    setVals(model.X[idx].map((v, j) => +v.toFixed(featureDefs[j].decimals)));
    setTab("student");
  };

  // waterfall geometry
  const W = 340;
  const LBL = 112;
  const rowH = 25;
  const H = steps.length * rowH + 34;
  const sx = (x: number) => LBL + ((x - lo) / (hi - lo)) * (W - LBL - 10);

  const f = featureDefs[sel];
  const depPts = useMemo(
    () =>
      model.X.filter((_, i) => i % 3 === 0).map((row) => [row[sel], model.w[sel] * model.z(sel, row[sel])] as [number, number]),
    [model, sel],
  );
  const maxPhi = Math.max(...depPts.map((p) => Math.abs(p[1]))) * 1.1 || 1;

  return (
    <Module n="04" title="Explainability" tag="SHAP · exact for linear models" className="lg:col-span-5" id="lab-explain">
      <p className="text-sm leading-relaxed text-muted">
        A logistic regression, trained in your browser on <em>synthetic</em> data, predicts whether a student passes. SHAP splits each prediction into
        per-feature pushes (in log-odds) away from the average.
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <Seg label="View" value={tab} onChange={setTab} options={[{ value: "global", label: "Global importance" }, { value: "student", label: "One student" }]} small />
        <div className="flex gap-2">
          <LabButton onClick={randomStudent} title="Load a held-out student">
            <Shuffle size={12} /> Random
          </LabButton>
          <LabButton
            onClick={() => {
              setVals(avg);
              setSel(0);
              setTab("global");
            }}
          >
            <RotateCcw size={12} /> Reset
          </LabButton>
        </div>
      </div>

      {tab === "global" ? (
        <div className="mt-5">
          <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">mean |SHAP| · click a feature</p>
          <ul>
            {global.map(({ j, v }) => {
              const on = j === sel;
              const positive = model.w[j] >= 0;
              return (
                <li key={j}>
                  <button
                    type="button"
                    onClick={() => setSel(j)}
                    aria-pressed={on}
                    className={`group flex w-full items-center gap-3 rounded-[3px] px-2 py-1.5 text-left transition-colors ${on ? "bg-ink/[0.08]" : "hover:bg-ink/[0.05]"}`}
                  >
                    <span className="w-28 shrink-0 truncate font-mono text-[11px]">{featureDefs[j].key}</span>
                    <span className="relative h-3 flex-1 bg-ink/[0.06]">
                      <span className="absolute inset-y-0 left-0 transition-all duration-500" style={{ width: `${(v / maxImp) * 100}%`, background: positive ? POS : NEG }} />
                    </span>
                    <span className="w-10 text-right font-mono text-[10px] text-muted">{v.toFixed(2)}</span>
                    <span className="w-3 text-center font-mono text-xs" style={{ color: positive ? POS : NEG }} aria-label={positive ? "raises pass probability" : "lowers pass probability"}>
                      {positive ? "+" : "−"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-5 border-t border-dashed border-line pt-4">
            <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              Dependence · <span className="text-ink">{f.label}</span>
            </p>
            <svg viewBox="0 0 320 130" className="w-full" role="img" aria-label={`SHAP dependence plot for ${f.label}`}>
              <line x1="30" x2="312" y1="65" y2="65" stroke="var(--line)" />
              <line x1="30" x2="30" y1="8" y2="122" stroke="var(--line)" />
              <text x="4" y="14" fontSize="9" fill="var(--muted)" style={{ fontFamily: "var(--font-mono)" }}>+</text>
              <text x="4" y="124" fontSize="9" fill="var(--muted)" style={{ fontFamily: "var(--font-mono)" }}>−</text>
              {depPts.map((p, i) => (
                <circle
                  key={i}
                  cx={30 + ((p[0] - f.min) / (f.max - f.min)) * 280}
                  cy={65 - (p[1] / maxPhi) * 55}
                  r="2.2"
                  fill={p[1] >= 0 ? POS : NEG}
                  fillOpacity=".7"
                />
              ))}
              <circle cx={30 + ((vals[sel] - f.min) / (f.max - f.min)) * 280} cy={65 - (phi[sel] / maxPhi) * 55} r="5.5" fill="none" stroke="var(--ink)" strokeWidth="1.6" />
              <text x="312" y="78" textAnchor="end" fontSize="9" fill="var(--muted)" style={{ fontFamily: "var(--font-mono)" }}>
                {f.label} →
              </text>
            </svg>
            <p className="font-mono text-[10px] leading-snug text-muted">Each dot is a student; ◯ is the one you’re editing. A linear model gives a straight line — SHAP shows it exactly.</p>
          </div>
        </div>
      ) : (
        <div className="mt-5">
          <div className="flex items-end justify-between gap-4 border-b border-dashed border-line pb-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">P(pass)</p>
              <p className="font-display text-5xl leading-none" aria-live="polite" style={{ color: prob >= 0.5 ? POS : NEG }}>
                {pct(prob)}
              </p>
            </div>
            <p className="max-w-[10rem] text-right font-mono text-[10px] leading-snug text-muted">
              average student: {pct(base)}
              <br />
              <span style={{ color: prob >= base ? POS : NEG }}>
                {prob >= base ? "▲" : "▼"} {Math.abs((prob - base) * 100).toFixed(1)} pts vs. average
              </span>
            </p>
          </div>

          <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 w-full overflow-visible" role="img" aria-label="Waterfall chart of feature contributions to the prediction">
            <line x1={sx(model.b)} x2={sx(model.b)} y1="4" y2={H - 26} stroke="var(--muted)" strokeDasharray="2 3" />
            {steps.map((s, i) => {
              const x1 = sx(Math.min(s.from, s.to));
              const x2 = sx(Math.max(s.from, s.to));
              const y = 6 + i * rowH;
              const on = s.j === sel;
              return (
                <g key={s.j} onClick={() => setSel(s.j)} style={{ cursor: "pointer" }}>
                  <rect x="0" y={y - 3} width={W} height={rowH - 2} fill={on ? "var(--ink)" : "transparent"} fillOpacity=".07" />
                  <text x="2" y={y + 11} fontSize="10" fill="var(--ink)" style={{ fontFamily: "var(--font-mono)" }}>
                    {featureDefs[s.j].key.slice(0, 13)}
                  </text>
                  <rect x={x1} y={y} width={Math.max(2, x2 - x1)} height="16" fill={s.p >= 0 ? POS : NEG} rx="1.5" />
                  <text x={s.p >= 0 ? x2 + 4 : x1 - 4} y={y + 12} fontSize="9.5" textAnchor={s.p >= 0 ? "start" : "end"} fill="var(--muted)" style={{ fontFamily: "var(--font-mono)" }}>
                    {s.p >= 0 ? "+" : "−"}
                    {Math.abs(s.p).toFixed(2)}
                  </text>
                </g>
              );
            })}
            <line x1={sx(logit)} x2={sx(logit)} y1="4" y2={H - 26} stroke="var(--ink)" strokeWidth="1.5" />
            <text x={sx(model.b)} y={H - 10} fontSize="9" textAnchor="middle" fill="var(--muted)" style={{ fontFamily: "var(--font-mono)" }}>
              base {model.b.toFixed(2)}
            </text>
            <text x={sx(logit)} y={H - 10} fontSize="9" textAnchor="middle" fill="var(--ink)" style={{ fontFamily: "var(--font-mono)" }}>
              f(x) {logit.toFixed(2)}
            </text>
          </svg>

          <div className="mt-4 grid gap-x-6 gap-y-1 sm:grid-cols-2">
            {featureDefs.map((fd, j) => (
              <label key={fd.key} className="block py-1">
                <span className="flex justify-between font-mono text-[10px] uppercase tracking-wider text-muted">
                  <span className={j === sel ? "text-ink" : ""}>{fd.label}</span>
                  <span className="text-ink">
                    {vals[j].toFixed(fd.decimals)}
                    {fd.unit}
                  </span>
                </span>
                <input
                  type="range"
                  min={fd.min}
                  max={fd.max}
                  step={fd.step}
                  value={vals[j]}
                  onFocus={() => setSel(j)}
                  onChange={(e) => {
                    setSel(j);
                    setVals((v) => v.map((x, i) => (i === j ? +e.target.value : x)));
                  }}
                  aria-label={fd.label}
                />
              </label>
            ))}
          </div>
        </div>
      )}
      <p className="mt-4 font-mono text-[10px] leading-snug text-muted">
        Held-out accuracy {pct(model.testMetrics.accuracy)} on 100 synthetic students. Illustrative only — not real student data and not for real decisions.
      </p>
    </Module>
  );
}
