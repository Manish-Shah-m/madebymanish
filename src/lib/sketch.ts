/** Tiny helpers for hand-drawn looking SVG paths and seeded randomness. */

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type P = [number, number];

const f = (n: number) => n.toFixed(1);

/** Open Catmull-Rom spline through points → cubic bezier path */
export function smoothPath(pts: P[]): string {
  if (pts.length < 2) return "";
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(i - 1, 0)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(i + 2, pts.length - 1)];
    const c1: P = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: P = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}

/** A circle drawn "by hand": slightly uneven radius and an overshooting end. */
export function wobblyCircle(cx: number, cy: number, r: number, seed = 1, amp = 0.03, overshoot = 0.55): string {
  const rnd = mulberry32(seed);
  const n = 16;
  const start = rnd() * Math.PI * 2;
  const total = Math.PI * 2 + overshoot;
  const pts: P[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = start + t * total;
    const rr = r * (1 + (rnd() - 0.5) * 2 * amp + t * 0.012);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return smoothPath(pts);
}

/** A slightly bowed line */
export function roughLine(x1: number, y1: number, x2: number, y2: number, seed = 1, bow = 2): string {
  const rnd = mulberry32(seed);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const off = (rnd() - 0.5) * 2 * bow;
  return `M${f(x1)} ${f(y1)} Q${f(mx - (dy / len) * off)} ${f(my + (dx / len) * off)} ${f(x2)} ${f(y2)}`;
}

/** A rectangle drawn with four separate, slightly overshooting strokes */
export function roughRect(x: number, y: number, w: number, h: number, seed = 1, j = 1.6): string {
  const r = mulberry32(seed);
  const o = () => (r() - 0.5) * 2 * j;
  return [
    `M${f(x + o())} ${f(y + o())} L${f(x + w + o())} ${f(y + o())}`,
    `M${f(x + w + o())} ${f(y - 1 + o())} L${f(x + w + o())} ${f(y + h + o())}`,
    `M${f(x + w + 1 + o())} ${f(y + h + o())} L${f(x + o())} ${f(y + h + o())}`,
    `M${f(x + o())} ${f(y + h + 1 + o())} L${f(x + o())} ${f(y - 2 + o())}`,
  ].join(" ");
}
