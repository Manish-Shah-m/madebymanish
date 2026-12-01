import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Play, RotateCcw } from "lucide-react";
import { gauss, kmeans, linreg, makeDataset, rng, silhouette, clamp } from "./math";
import { getStudentModel } from "./student";
import { LabButton, Module, Seg } from "./ui";

interface Result {
  lines: string[];
  metrics: { label: string; value: string }[];
}
interface Example {
  id: string;
  label: string;
  file: string;
  code: string;
  run: () => Result;
}

const f = (v: number, d = 3) => v.toFixed(d);

const examples: Example[] = [
  {
    id: "kmeans",
    label: "KMeans",
    file: "clustering.ipynb",
    code: `import numpy as np
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score

X = load_dataset("blobs")   # 150 synthetic points
km = KMeans(n_clusters=3, n_init=1, random_state=42)
km.fit(X)

print("inertia:", round(km.inertia_, 2))
print("cluster sizes:", np.bincount(km.labels_))
print("silhouette:", round(silhouette_score(X, km.labels_), 3))`,
    run: () => {
      const pts = makeDataset("blobs", 150, 7);
      const r = kmeans(pts, 3, 42);
      const sizes = [0, 0, 0];
      r.labels.forEach((l) => sizes[l]++);
      const sil = silhouette(pts, r.labels, 3);
      return {
        lines: [`inertia: ${f(r.inertia, 2)}`, `cluster sizes: [${sizes.join(" ")}]`, `silhouette: ${f(sil)}`, `converged in ${r.iters} iterations`],
        metrics: [
          { label: "Inertia", value: f(r.inertia, 1) },
          { label: "Silhouette", value: f(sil) },
          { label: "Iterations", value: String(r.iters) },
        ],
      };
    },
  },
  {
    id: "linreg",
    label: "LinearRegression",
    file: "regression.ipynb",
    code: `from sklearn.linear_model import LinearRegression

X, y = load_dataset("study_hours")  # hours -> exam score
model = LinearRegression().fit(X, y)

print("slope:", round(model.coef_[0], 3))
print("intercept:", round(model.intercept_, 3))
print("R^2:", round(model.score(X, y), 3))
print("predict(6h):", model.predict([[6]]))`,
    run: () => {
      const r = rng(11);
      const xs: number[] = [];
      const ys: number[] = [];
      for (let i = 0; i < 60; i++) {
        const x = 0.5 + r() * 8.5;
        xs.push(x);
        ys.push(clamp(38 + 6.2 * x + gauss(r) * 6, 0, 100));
      }
      const m = linreg(xs, ys);
      return {
        lines: [`slope: ${f(m.slope)}`, `intercept: ${f(m.intercept)}`, `R^2: ${f(m.r2)}`, `predict(6h): [${f(m.slope * 6 + m.intercept, 2)}]`],
        metrics: [
          { label: "R²", value: f(m.r2) },
          { label: "RMSE", value: f(m.rmse, 2) },
          { label: "Slope", value: f(m.slope, 2) },
        ],
      };
    },
  },
  {
    id: "logreg",
    label: "LogisticRegression",
    file: "classifier.ipynb",
    code: `from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report

X_train, X_test, y_train, y_test = load_dataset("will_pass")
clf = LogisticRegression().fit(X_train, y_train)

print(classification_report(y_test, clf.predict(X_test)))`,
    run: () => {
      const m = getStudentModel();
      const { tp, fp, fn, tn, accuracy, precision, recall, f1 } = m.testMetrics;
      const p0 = tn + fn ? tn / (tn + fn) : 0;
      const r0 = tn + fp ? tn / (tn + fp) : 0;
      const f0 = p0 + r0 ? (2 * p0 * r0) / (p0 + r0) : 0;
      const pad = (s: string, n = 10) => s.padStart(n);
      return {
        lines: [
          `${pad("", 9)}${pad("precision")}${pad("recall")}${pad("f1-score")}${pad("support")}`,
          `${pad("0", 9)}${pad(f(p0, 2))}${pad(f(r0, 2))}${pad(f(f0, 2))}${pad(String(tn + fp))}`,
          `${pad("1", 9)}${pad(f(precision, 2))}${pad(f(recall, 2))}${pad(f(f1, 2))}${pad(String(tp + fn))}`,
          ``,
          `${pad("accuracy", 9)}${pad("", 10)}${pad("", 10)}${pad(f(accuracy, 2))}${pad(String(tp + fp + fn + tn))}`,
        ],
        metrics: [
          { label: "Accuracy", value: f(accuracy, 2) },
          { label: "Precision", value: f(precision, 2) },
          { label: "Recall", value: f(recall, 2) },
          { label: "F1", value: f(f1, 2) },
        ],
      };
    },
  },
];

/* ---------------- tiny Python highlighter ---------------- */
const KW = new Set(["import", "from", "as", "def", "return", "for", "in", "if", "else", "with", "lambda", "print", "True", "False", "None", "class"]);
const re = /(#.*$)|("[^"]*"|'[^']*')|(\b\d+\.?\d*\b)|([A-Za-z_]\w*)|(\s+|.)/g;

function highlight(line: string) {
  const out: React.ReactNode[] = [];
  let m: RegExpExecArray | null;
  re.lastIndex = 0;
  let k = 0;
  while ((m = re.exec(line))) {
    const [t, com, str, num, id] = m;
    if (com) out.push(<span key={k++} className="italic text-muted">{t}</span>);
    else if (str) out.push(<span key={k++} className="text-sun">{t}</span>);
    else if (num) out.push(<span key={k++} className="text-[#7FC8E8]">{t}</span>);
    else if (id) {
      const next = line[re.lastIndex];
      if (KW.has(t)) out.push(<span key={k++} className="text-accent2">{t}</span>);
      else if (next === "(") out.push(<span key={k++} className="text-accent">{t}</span>);
      else out.push(<Fragment key={k++}>{t}</Fragment>);
    } else out.push(<Fragment key={k++}>{t}</Fragment>);
  }
  return out;
}

export default function Notebook() {
  const [exId, setExId] = useState(examples[0].id);
  const ex = examples.find((e) => e.id === exId)!;
  const [code, setCode] = useState(ex.code);
  const [status, setStatus] = useState<"idle" | "running" | "done">("idle");
  const [count, setCount] = useState(0);
  const [out, setOut] = useState<(Result & { ms: number; modified: boolean }) | null>(null);
  const timer = useRef<number>(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const pick = (id: string) => {
    window.clearTimeout(timer.current);
    const e = examples.find((x) => x.id === id)!;
    setExId(id);
    setCode(e.code);
    setOut(null);
    setStatus("idle");
  };

  const run = () => {
    setStatus("running");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const t0 = performance.now();
      const res = ex.run();
      const ms = performance.now() - t0;
      setOut({ ...res, ms, modified: code.trim() !== ex.code.trim() });
      setCount((c) => c + 1);
      setStatus("done");
    }, 450);
  };

  const reset = () => {
    window.clearTimeout(timer.current);
    setCode(ex.code);
    setOut(null);
    setStatus("idle");
  };

  const lines = useMemo(() => code.split("\n"), [code]);

  return (
    <Module n="02" title="Notebook Cell" tag={ex.file} className="lg:col-span-5" id="lab-notebook">
      <Seg label="Example" value={exId} onChange={pick} options={examples.map((e) => ({ value: e.id, label: e.label }))} small />

      <div className="mt-4 overflow-hidden rounded-[4px] border border-line bg-paper/70">
        <div className="flex items-center justify-between border-b border-line px-3 py-1.5 font-mono text-[10px] text-muted">
          <span>
            In&nbsp;[{status === "running" ? "*" : count || " "}]:
          </span>
          <span className="flex items-center gap-1.5">
            {status === "running" && <Loader2 size={11} className="animate-spin text-accent" />}
            {status === "idle" && "ready"}
            {status === "running" && "running…"}
            {status === "done" && <span className="text-accent">✓ finished · {out!.ms.toFixed(1)} ms</span>}
          </span>
        </div>

        <div data-lenis-prevent className="thin-scroll max-h-[17rem] overflow-auto">
          <div className="relative flex w-max min-w-full font-mono text-[12px] leading-[1.65]">
            <div className="select-none py-3 pl-3 pr-3 text-right text-muted/60" aria-hidden="true">
              {lines.map((_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>
            <div className="relative flex-1 py-3 pr-4">
              <pre className="pointer-events-none m-0 whitespace-pre" style={{ font: "inherit" }} aria-hidden="true">
                {lines.map((l, i) => (
                  <div key={i}>{highlight(l)}{l === "" && "\u00a0"}</div>
                ))}
              </pre>
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck={false}
                wrap="off"
                aria-label="Python code cell"
                style={{ font: "inherit", lineHeight: "inherit", letterSpacing: "inherit" }}
                className="absolute inset-0 h-full w-full resize-none overflow-hidden whitespace-pre bg-transparent py-3 pr-4 text-transparent caret-[var(--accent)] outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <LabButton primary onClick={run} disabled={status === "running"}>
          <Play size={12} /> Run cell
        </LabButton>
        <LabButton onClick={reset}>
          <RotateCcw size={12} /> Reset
        </LabButton>
      </div>

      <div className="mt-4 min-h-[9.5rem] rounded-[4px] border border-dashed border-line p-3" aria-live="polite" aria-busy={status === "running"}>
        <p className="mb-2 font-mono text-[10px]  text-muted">Out&nbsp;[{count || " "}]:</p>
        {status === "running" && (
          <div className="space-y-2" aria-label="Running">
            <div className="shimmer h-3 w-2/3 rounded" />
            <div className="shimmer h-3 w-1/2 rounded" />
            <div className="shimmer h-3 w-3/5 rounded" />
          </div>
        )}
        {status === "idle" && <p className="font-hand text-xl text-muted">press “Run cell” to execute ↑</p>}
        {status === "done" && out && (
          <>
            {out.modified && (
              <p className="mb-2 rounded-[3px] border border-sun/50 bg-sun/10 px-2 py-1.5 font-mono text-[10px] leading-snug text-sun">
                ⚠ You edited the code, but this cell can’t run arbitrary Python. Showing the result of the original example — hit Reset to restore it.
              </p>
            )}
            <pre className="thin-scroll overflow-x-auto font-mono text-[12px] leading-[1.6] text-ink">{out.lines.join("\n")}</pre>
            <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {out.metrics.map((m) => (
                <div key={m.label} className="border-l-2 border-accent pl-2">
                  <dt className="font-mono text-[9px] uppercase tracking-widest text-muted">{m.label}</dt>
                  <dd className="font-display text-xl leading-tight">{m.value}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </div>

      <p className="mt-3 font-mono text-[10px] leading-relaxed text-muted">
        Not a Python interpreter. Each example runs a JavaScript implementation of the same algorithm, in your browser, on seeded synthetic data — so numbers
        may differ slightly from scikit-learn.
      </p>
    </Module>
  );
}
