import { clamp, gauss, rng, sigmoid, classMetrics } from "./math";

/**
 * A fully synthetic "will this student pass?" dataset.
 * Generated from a seeded generator, then a logistic-regression model is
 * trained in the browser with gradient descent. Used by the Notebook and
 * Explainability modules. Nothing here is real student data.
 */
export interface FeatureDef {
  key: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  mean: number;
  sd: number;
  trueW: number;
  decimals: number;
}

export const featureDefs: FeatureDef[] = [
  { key: "study_hours", label: "Study hours / day", unit: "h", min: 0, max: 10, step: 0.1, mean: 3.5, sd: 1.6, trueW: 0.95, decimals: 1 },
  { key: "attendance", label: "Attendance", unit: "%", min: 30, max: 100, step: 1, mean: 78, sd: 14, trueW: 0.55, decimals: 0 },
  { key: "papers_solved", label: "Past papers solved", unit: "", min: 0, max: 20, step: 1, mean: 6, sd: 3, trueW: 0.65, decimals: 0 },
  { key: "sleep_hours", label: "Sleep", unit: "h", min: 3, max: 10, step: 0.1, mean: 6.8, sd: 1.1, trueW: 0.2, decimals: 1 },
  { key: "screen_time", label: "Screen time", unit: "h", min: 0, max: 12, step: 0.1, mean: 5, sd: 2, trueW: -0.5, decimals: 1 },
  { key: "prior_gpa", label: "Previous GPA", unit: "", min: 1.5, max: 4, step: 0.05, mean: 2.9, sd: 0.5, trueW: 0.8, decimals: 2 },
];

export interface StudentModel {
  X: number[][]; // raw
  Z: number[][]; // standardised
  y: number[];
  mean: number[];
  std: number[];
  w: number[];
  b: number;
  nTrain: number;
  trainMetrics: ReturnType<typeof classMetrics>;
  testMetrics: ReturnType<typeof classMetrics> & { tp: number; fp: number; fn: number; tn: number };
  /** standardised value for a raw one */
  z: (j: number, raw: number) => number;
  predict: (zrow: number[]) => number;
}

let cache: StudentModel | null = null;

export function getStudentModel(): StudentModel {
  if (cache) return cache;
  const r = rng(2024);
  const n = 400;
  const X: number[][] = [];
  for (let i = 0; i < n; i++) {
    X.push(featureDefs.map((f) => clamp(f.mean + gauss(r) * f.sd, f.min, f.max)));
  }
  const d = featureDefs.length;
  const mean = featureDefs.map((_, j) => X.reduce((a, row) => a + row[j], 0) / n);
  const std = featureDefs.map((_, j) => Math.sqrt(X.reduce((a, row) => a + (row[j] - mean[j]) ** 2, 0) / n));
  const Z = X.map((row) => row.map((v, j) => (v - mean[j]) / std[j]));
  const y = Z.map((zr) => {
    const logit = zr.reduce((a, v, j) => a + v * featureDefs[j].trueW, 0) * 0.9 + 0.15 + gauss(r) * 0.5;
    return r() < sigmoid(logit) ? 1 : 0;
  });

  const nTrain = 300;
  let w = new Array(d).fill(0);
  let b = 0;
  const lr = 0.4;
  const lambda = 0.01;
  for (let it = 0; it < 600; it++) {
    const gw = new Array(d).fill(0);
    let gb = 0;
    for (let i = 0; i < nTrain; i++) {
      const p = sigmoid(Z[i].reduce((a, v, j) => a + v * w[j], b));
      const e = p - y[i];
      for (let j = 0; j < d; j++) gw[j] += e * Z[i][j];
      gb += e;
    }
    w = w.map((wj, j) => wj - lr * (gw[j] / nTrain + lambda * wj));
    b -= (lr * gb) / nTrain;
  }

  const predict = (zr: number[]) => sigmoid(zr.reduce((a, v, j) => a + v * w[j], b));
  const conf = (from: number, to: number) => {
    let tp = 0,
      fp = 0,
      fn = 0,
      tn = 0;
    for (let i = from; i < to; i++) {
      const pred = predict(Z[i]) >= 0.5 ? 1 : 0;
      if (pred && y[i]) tp++;
      else if (pred && !y[i]) fp++;
      else if (!pred && y[i]) fn++;
      else tn++;
    }
    return { tp, fp, fn, tn };
  };
  const tr = conf(0, nTrain);
  const te = conf(nTrain, n);

  cache = {
    X,
    Z,
    y,
    mean,
    std,
    w,
    b,
    nTrain,
    trainMetrics: classMetrics(tr.tp, tr.fp, tr.fn, tr.tn),
    testMetrics: { ...classMetrics(te.tp, te.fp, te.fn, te.tn), ...te },
    z: (j, raw) => (raw - mean[j]) / std[j],
    predict,
  };
  return cache;
}
