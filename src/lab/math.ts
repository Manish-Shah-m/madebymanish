import { mulberry32 } from "@/lib/sketch";

export type Pt = [number, number];
export const rng = mulberry32;
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));

export function gauss(r: () => number) {
  const u = 1 - r();
  const v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/* ------------------------------ datasets ------------------------------ */
export type DatasetKind = "blobs" | "moons" | "circles" | "aniso" | "uniform";
export const datasetKinds: { value: DatasetKind; label: string }[] = [
  { value: "blobs", label: "Blobs" },
  { value: "moons", label: "Moons" },
  { value: "circles", label: "Rings" },
  { value: "aniso", label: "Stretched" },
  { value: "uniform", label: "Uniform" },
];

function blobCentres(r: () => number, n: number, minD: number): Pt[] {
  const cs: Pt[] = [];
  let guard = 0;
  while (cs.length < n && guard++ < 400) {
    const c: Pt = [18 + r() * 64, 18 + r() * 64];
    if (cs.every((o) => Math.hypot(o[0] - c[0], o[1] - c[1]) > minD)) cs.push(c);
  }
  return cs;
}

export function makeDataset(kind: DatasetKind, n: number, seed: number): Pt[] {
  const r = rng(seed);
  const pts: Pt[] = [];
  const clip = (p: Pt): Pt => [clamp(p[0], 3, 97), clamp(p[1], 3, 97)];
  if (kind === "blobs" || kind === "aniso") {
    const cs = blobCentres(r, kind === "blobs" ? 4 : 3, 30);
    for (let i = 0; i < n; i++) {
      const c = cs[i % cs.length];
      let p: Pt = [c[0] + gauss(r) * 6.5, c[1] + gauss(r) * 6.5];
      if (kind === "aniso") p = [p[0] + (p[1] - 50) * 0.55, p[1] * 0.8 + 10];
      pts.push(clip(p));
    }
  } else if (kind === "moons") {
    for (let i = 0; i < n; i++) {
      const t = r() * Math.PI;
      const top = i % 2 === 0;
      const x = top ? Math.cos(t) : 1 - Math.cos(t);
      const y = top ? Math.sin(t) : 0.5 - Math.sin(t);
      pts.push(clip([22 + (x + 1) * 18 + gauss(r) * 2.2, 78 - (y + 0.5) * 40 + gauss(r) * 2.2]));
    }
  } else if (kind === "circles") {
    for (let i = 0; i < n; i++) {
      const t = r() * Math.PI * 2;
      const rad = (i % 2 === 0 ? 17 : 37) + gauss(r) * 2;
      pts.push(clip([50 + Math.cos(t) * rad, 50 + Math.sin(t) * rad]));
    }
  } else {
    for (let i = 0; i < n; i++) pts.push([6 + r() * 88, 6 + r() * 88]);
  }
  return pts;
}

/* ------------------------------- k-means ------------------------------ */
const d2 = (a: Pt, b: Pt) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;

export function assign(points: Pt[], cents: Pt[]) {
  const labels = new Array<number>(points.length);
  let inertia = 0;
  for (let i = 0; i < points.length; i++) {
    let best = 0;
    let bd = Infinity;
    for (let j = 0; j < cents.length; j++) {
      const d = d2(points[i], cents[j]);
      if (d < bd) {
        bd = d;
        best = j;
      }
    }
    labels[i] = best;
    inertia += bd;
  }
  return { labels, inertia };
}

export function updateCentroids(points: Pt[], labels: number[], cents: Pt[]): Pt[] {
  const sum = cents.map(() => [0, 0, 0]);
  points.forEach((p, i) => {
    const s = sum[labels[i]];
    s[0] += p[0];
    s[1] += p[1];
    s[2]++;
  });
  return cents.map((c, j) => (sum[j][2] ? [sum[j][0] / sum[j][2], sum[j][1] / sum[j][2]] : c)) as Pt[];
}

/** k-means++ seeding */
export function kppInit(points: Pt[], k: number, r: () => number): Pt[] {
  const cents: Pt[] = [points[Math.floor(r() * points.length)]];
  while (cents.length < k) {
    const ds = points.map((p) => Math.min(...cents.map((c) => d2(p, c))));
    const total = ds.reduce((a, b) => a + b, 0);
    let t = r() * total;
    let idx = 0;
    for (; idx < ds.length - 1; idx++) {
      t -= ds[idx];
      if (t <= 0) break;
    }
    cents.push(points[idx]);
  }
  return cents.map((c) => [c[0], c[1]] as Pt);
}

export function kmeans(points: Pt[], k: number, seed: number, init?: Pt[], maxIter = 60) {
  let cents = init ?? kppInit(points, k, rng(seed));
  let iters = 0;
  for (; iters < maxIter; iters++) {
    const a = assign(points, cents);
    const next = updateCentroids(points, a.labels, cents);
    const move = Math.max(...next.map((c, j) => Math.hypot(c[0] - cents[j][0], c[1] - cents[j][1])));
    cents = next;
    if (move < 1e-4) break;
  }
  const fin = assign(points, cents);
  return { cents, labels: fin.labels, inertia: fin.inertia, iters: iters + 1 };
}

export function elbow(points: Pt[], maxK = 8, seed = 1): number[] {
  const out: number[] = [];
  for (let k = 1; k <= maxK; k++) {
    let best = Infinity;
    for (let s = 0; s < 4; s++) best = Math.min(best, kmeans(points, k, seed * 31 + s * 7 + k).inertia);
    out.push(best);
  }
  return out;
}

/** "knee": the point furthest from the straight line joining first and last inertia */
export function suggestK(inertias: number[]): number {
  const n = inertias.length;
  const x1 = 1,
    y1 = inertias[0],
    x2 = n,
    y2 = inertias[n - 1];
  let best = 1;
  let bd = -1;
  inertias.forEach((y, i) => {
    const x = i + 1;
    const d = Math.abs((y2 - y1) * x - (x2 - x1) * y + x2 * y1 - y2 * x1) / Math.hypot(y2 - y1, x2 - x1);
    if (d > bd) {
      bd = d;
      best = x;
    }
  });
  return best;
}

export function silhouette(points: Pt[], labels: number[], k: number): number {
  let total = 0;
  const n = points.length;
  for (let i = 0; i < n; i++) {
    const sums = new Array(k).fill(0);
    const cnt = new Array(k).fill(0);
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      sums[labels[j]] += Math.sqrt(d2(points[i], points[j]));
      cnt[labels[j]]++;
    }
    const own = labels[i];
    const a = cnt[own] ? sums[own] / cnt[own] : 0;
    let b = Infinity;
    for (let c = 0; c < k; c++) if (c !== own && cnt[c]) b = Math.min(b, sums[c] / cnt[c]);
    total += !isFinite(b) || Math.max(a, b) === 0 ? 0 : (b - a) / Math.max(a, b);
  }
  return total / n;
}

/* --------------------------- regression helpers ------------------------ */
export function linreg(xs: number[], ys: number[]) {
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let sxy = 0,
    sxx = 0,
    syy = 0;
  for (let i = 0; i < n; i++) {
    sxy += (xs[i] - mx) * (ys[i] - my);
    sxx += (xs[i] - mx) ** 2;
    syy += (ys[i] - my) ** 2;
  }
  const slope = sxy / sxx;
  const intercept = my - slope * mx;
  let sse = 0;
  for (let i = 0; i < n; i++) sse += (ys[i] - (slope * xs[i] + intercept)) ** 2;
  return { slope, intercept, r2: 1 - sse / syy, rmse: Math.sqrt(sse / n) };
}

function solve(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    const div = M[c][c] || 1e-12;
    for (let j = c; j <= n; j++) M[c][j] /= div;
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = M[r][c];
      if (!f) continue;
      for (let j = c; j <= n; j++) M[r][j] -= f * M[c][j];
    }
  }
  return M.map((row) => row[n]);
}

/** Ridge-regularised polynomial least squares via normal equations */
export function polyfit(xs: number[], ys: number[], deg: number, ridge = 1e-6): number[] {
  const m = deg + 1;
  const A = Array.from({ length: m }, () => new Array(m).fill(0));
  const b = new Array(m).fill(0);
  for (let i = 0; i < xs.length; i++) {
    const pw = Array.from({ length: m }, (_, j) => xs[i] ** j);
    for (let r = 0; r < m; r++) {
      b[r] += pw[r] * ys[i];
      for (let c = 0; c < m; c++) A[r][c] += pw[r] * pw[c];
    }
  }
  for (let r = 0; r < m; r++) A[r][r] += ridge;
  return solve(A, b);
}
export const polyval = (c: number[], x: number) => c.reduce((a, co, j) => a + co * x ** j, 0);
export const mse = (c: number[], xs: number[], ys: number[]) =>
  xs.reduce((a, x, i) => a + (polyval(c, x) - ys[i]) ** 2, 0) / xs.length;

/* ----------------------------- classification -------------------------- */
export function classMetrics(tp: number, fp: number, fn: number, tn: number) {
  const total = tp + fp + fn + tn || 1;
  const precision = tp + fp ? tp / (tp + fp) : 0;
  const recall = tp + fn ? tp / (tp + fn) : 0;
  const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
  return { accuracy: (tp + tn) / total, precision, recall, f1 };
}

export const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
