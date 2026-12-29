import type { ArtKind, Tone } from "@/config";

/**
 * Illustrated project previews. They're hand-built SVG compositions used
 * until real screenshots are supplied via `project.image` in config.ts.
 */
export const tones: Record<Tone, { bg: string; fg: string; soft: string; hi: string }> = {
  clay: { bg: "#D9825B", fg: "#2A1A12", soft: "#F0C7A9", hi: "#F6E7D3" },
  moss: { bg: "#355E48", fg: "#EAF0DC", soft: "#7FA98A", hi: "#C5E27B" },
  sand: { bg: "#E8DCC0", fg: "#2A2A1E", soft: "#C9B98F", hi: "#B84A25" },
  ink: { bg: "#13241B", fg: "#D7E8A8", soft: "#3C5A49", hi: "#E8946A" },
  sun: { bg: "#E7B94B", fg: "#2A2210", soft: "#F3D98B", hi: "#B84A25" },
  rose: { bg: "#D9B3A8", fg: "#3A1F1B", soft: "#EBD3CB", hi: "#7A2E22" },
};

type C = { bg: string; fg: string; soft: string; hi: string };

/** window chrome shared by all previews */
const Chrome = ({ c }: { c: C }) => (
  <g>
    <rect x="0" y="0" width="400" height="26" fill={c.fg} fillOpacity=".08" />
    <circle cx="16" cy="13" r="4" fill={c.fg} fillOpacity=".35" />
    <circle cx="30" cy="13" r="4" fill={c.fg} fillOpacity=".25" />
    <circle cx="44" cy="13" r="4" fill={c.fg} fillOpacity=".15" />
    <rect x="120" y="7" width="160" height="12" rx="6" fill={c.fg} fillOpacity=".1" />
  </g>
);

function Scene({ art, c }: { art: ArtKind; c: C }) {
  const s = { stroke: c.fg, strokeWidth: 2, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (art) {
    case "database":
      return (
        <g {...s}>
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M56 ${82 + i * 42}v34c0 22 108 22 108 0v-34c0-22-108-22-108 0s108 22 108 0`} fill={c.soft} fillOpacity=".45" />
          ))}
          <path d="M168 138h40" strokeDasharray="3 6" />
          <rect x="212" y="66" width="150" height="144" rx="4" />
          <path d="M212 94h150M212 123h150M212 152h150M212 181h150M262 66v144" strokeOpacity=".45" />
          <path d="M274 138h62" stroke={c.hi} strokeWidth="6" />
        </g>
      );
    case "archive":
      return (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${46 + i * 6} ${54 + i * 8}) rotate(${-3 + i * 2})`}>
              <rect width="150" height="104" rx="3" fill={i === 3 ? c.hi : c.soft} fillOpacity={i === 3 ? 0.18 : 0.6} stroke={c.fg} strokeWidth="1.5" />
            </g>
          ))}
          <g transform="translate(70 90)" {...s} strokeWidth="2.4">
            <path d="M0 0h90M0 16h110M0 32h70M0 48h100" />
          </g>
          <rect x="230" y="62" width="130" height="26" rx="13" {...s} fill={c.fg} fillOpacity=".08" />
          <circle cx="248" cy="75" r="6" {...s} />
          <path d="M253 80l6 6" {...s} />
          {["Sem 1", "Sem 2", "Sem 3", "Sem 4"].map((t, i) => (
            <g key={t}>
              <rect x={232 + (i % 2) * 66} y={106 + Math.floor(i / 2) * 34} width="58" height="26" rx="4" fill={c.fg} fillOpacity={i === 1 ? 0.9 : 0.1} />
              <text x={261 + (i % 2) * 66} y={123 + Math.floor(i / 2) * 34} fontSize="11" textAnchor="middle" fill={i === 1 ? c.bg : c.fg} style={{ fontFamily: "var(--font-mono)" }}>
                {t}
              </text>
            </g>
          ))}
          <path d="M60 190h280" {...s} strokeDasharray="3 6" />
        </g>
      );
    case "skin":
      return (
        <g>
          <path d="M120 70c-30 30-30 100 10 130 25 18 55 18 80 0 40-30 40-100 10-130-30-26-70-26-100 0Z" {...s} strokeWidth="2.4" fill={c.soft} fillOpacity=".5" />
          {[[150, 112], [200, 100], [250, 112], [130, 160], [170, 150], [230, 150], [270, 160], [200, 190], [160, 200], [240, 200]].map(([x, y], i, a) => (
            <g key={i}>
              {i > 0 && <path d={`M${a[i - 1][0]} ${a[i - 1][1]}L${x} ${y}`} stroke={c.fg} strokeOpacity=".4" strokeDasharray="2 4" />}
              <circle cx={x} cy={y} r={i % 3 === 0 ? 6 : 4} fill={i % 3 === 0 ? c.hi : c.fg} />
            </g>
          ))}
          <g transform="translate(300 60)">
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(0 ${i * 40})`}>
                <rect width="80" height="28" rx="14" fill={c.fg} fillOpacity={i === 0 ? 0.9 : 0.12} />
                <rect x="10" y="12" width={i === 0 ? 50 : 36 - i * 6} height="4" rx="2" fill={i === 0 ? c.bg : c.fg} fillOpacity=".7" />
              </g>
            ))}
          </g>
          <path d="M40 80c10-16 26-20 40-10" {...s} />
          <text x="40" y="214" fontSize="12" fill={c.fg} style={{ fontFamily: "var(--font-mono)" }}>concern ▸ routine</text>
        </g>
      );
    case "food":
      return (
        <g>
          <circle cx="150" cy="130" r="78" fill={c.soft} stroke={c.fg} strokeWidth="2.4" />
          <circle cx="150" cy="130" r="54" {...s} strokeDasharray="4 6" />
          <path d="M120 120c10-24 50-24 60 0-8 18-52 18-60 0Z" fill={c.hi} fillOpacity=".8" stroke={c.fg} strokeWidth="2" />
          <path d="M134 112c6 8 6 18 0 26M150 108v32M166 112c-6 8-6 18 0 26" {...s} strokeWidth="1.5" />
          <g transform="translate(250 56)">
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(0 ${i * 48})`}>
                <rect width="120" height="38" rx="8" fill={c.fg} fillOpacity=".08" stroke={c.fg} strokeWidth="1.5" />
                <circle cx="20" cy="19" r="10" fill={i === 1 ? c.hi : c.soft} stroke={c.fg} strokeWidth="1.5" />
                <rect x="38" y="11" width="56" height="5" rx="2.5" fill={c.fg} />
                <rect x="38" y="22" width="34" height="4" rx="2" fill={c.fg} fillOpacity=".4" />
              </g>
            ))}
          </g>
          <path d="M250 214h120" stroke={c.fg} strokeWidth="2" strokeDasharray="2 6" />
          <rect x="300" y="196" width="70" height="26" rx="13" fill={c.fg} />
          <text x="335" y="213" fontSize="11" fill={c.bg} textAnchor="middle" style={{ fontFamily: "var(--font-mono)" }}>order ▸</text>
        </g>
      );
    case "fashion":
      return (
        <g>
          <text x="40" y="120" fontSize="64" fill={c.fg} style={{ fontFamily: "var(--font-serif)", fontStyle: "italic", fontWeight: 500 }}>Stitch</text>
          <text x="86" y="176" fontSize="64" fill={c.hi} style={{ fontFamily: "var(--font-serif)", fontWeight: 600 }}>&amp; Hue</text>
          <path d="M40 140c60 10 130-6 190 4" {...s} strokeDasharray="5 6" />
          <g transform="translate(270 46)">
            <path d="M50 20c0-12 14-12 14 0 0 8-14 8-14 18l-44 30c-8 6-4 12 4 12h120c8 0 12-6 4-12L50 38" {...s} strokeWidth="2.4" fill={c.soft} fillOpacity=".7" />
          </g>
          {[c.hi, c.fg, c.soft, c.bg].map((col, i) => (
            <circle key={i} cx={282 + i * 24} cy="190" r="9" fill={col} stroke={c.fg} strokeWidth="1.8" />
          ))}
          <rect x="40" y="196" width="110" height="26" rx="13" fill={c.fg} />
          <text x="95" y="213" fontSize="11" fill={c.bg} textAnchor="middle" style={{ fontFamily: "var(--font-mono)" }}>add to bag</text>
        </g>
      );
    case "mountain":
      return (
        <g>
          <circle cx="300" cy="82" r="26" fill={c.hi} fillOpacity=".95" />
          <path d="M0 200 L90 90 L140 150 L210 54 L310 180 L350 130 L400 190 L400 240 L0 240Z" fill={c.soft} fillOpacity=".55" stroke={c.fg} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M210 54 L190 86 L204 80 L212 96 L222 80 L236 88 Z" fill={c.fg} fillOpacity=".85" />
          <path d="M90 90L76 112l10-4 6 10 8-12 10 6Z" fill={c.fg} fillOpacity=".7" />
          <path d="M0 214 L100 170 L200 206 L300 176 L400 212 V240 H0Z" fill={c.fg} fillOpacity=".85" />
          <path d="M40 44c10-8 20-8 30 0M70 36c8-6 16-6 24 0" {...s} strokeWidth="1.6" />
          <g transform="translate(210 190)">
            <path d="M0 0v-22l14-10 14 10v22Z" fill={c.hi} stroke={c.bg} strokeWidth="1.5" />
            <rect x="10" y="-12" width="8" height="12" fill={c.bg} />
          </g>
        </g>
      );
    case "health":
      return (
        <g>
          <path d="M200 190C120 140 86 112 106 78c14-24 52-20 94 16 42-36 80-40 94-16 20 34-14 62-94 112Z" fill={c.soft} fillOpacity=".7" stroke={c.fg} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M200 94v96M200 130c-16-8-30-8-40 0M200 150c16-8 30-8 42 0" {...s} strokeWidth="1.6" />
          <g transform="translate(40 60)" {...s}>
            <path d="M0 40c0-30 40-30 40 0s-40 70-40 70" strokeWidth="2.4" />
            <circle cx="20" cy="10" r="0" />
          </g>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <circle cx={318} cy={78 + i * 40} r="12" fill={i === 1 ? c.hi : "none"} fillOpacity=".8" stroke={c.fg} strokeWidth="1.8" />
              <rect x="338" y={72 + i * 40} width="40" height="5" rx="2.5" fill={c.fg} />
              <rect x="338" y={82 + i * 40} width="26" height="4" rx="2" fill={c.fg} fillOpacity=".4" />
            </g>
          ))}
          <text x="40" y="214" fontSize="12" fill={c.fg} style={{ fontFamily: "var(--font-mono)" }}>trimester guide</text>
        </g>
      );
    case "agri":
      return (
        <g>
          <circle cx="320" cy="64" r="22" fill={c.hi} fillOpacity=".9" />
          {[0, 1, 2, 3].map((r) => (
            <path key={r} d={`M${-20 + r * 4} ${236 - r * 18} Q ${200} ${170 - r * 18} ${420} ${236 - r * 18 - 10}`} {...s} strokeWidth="1.6" strokeDasharray="1 7" />
          ))}
          {[70, 140, 210, 280].map((x, i) => (
            <g key={x} transform={`translate(${x} ${150 - (i % 2) * 14})`}>
              <path d="M0 64V14" {...s} strokeWidth="2.6" />
              <path d="M0 40c-22-2-26-20-24-26 18 0 26 10 24 26Z" fill={c.hi} fillOpacity=".85" stroke={c.fg} strokeWidth="1.8" />
              <path d="M0 28c22-2 26-20 24-26-18 0-26 10-24 26Z" fill={c.soft} stroke={c.fg} strokeWidth="1.8" />
            </g>
          ))}
          <rect x="30" y="52" width="150" height="46" rx="6" fill={c.fg} fillOpacity=".08" stroke={c.fg} strokeWidth="1.5" />
          <path d="M44 84l24-16 20 10 28-22 24 14" {...s} />
          <text x="40" y="214" fontSize="12" fill={c.fg} style={{ fontFamily: "var(--font-mono)" }}>crop ▸ season ▸ yield</text>
        </g>
      );
    case "corp":
      return (
        <g>
          <g transform="translate(110 130)">
            <ellipse rx="86" ry="28" {...s} strokeWidth="2.2" />
            <ellipse rx="86" ry="28" transform="rotate(60)" {...s} strokeWidth="2.2" />
            <ellipse rx="86" ry="28" transform="rotate(120)" {...s} strokeWidth="2.2" />
            <circle r="12" fill={c.hi} />
          </g>
          <text x="244" y="104" fontSize="44" fill={c.fg} style={{ fontFamily: "var(--font-serif)", fontWeight: 600 }}>ATOM</text>
          <path d="M246 122h120M246 138h90M246 154h104" {...s} strokeWidth="3" strokeOpacity=".5" />
          <rect x="246" y="176" width="86" height="28" rx="2" fill={c.hi} />
          <rect x="342" y="176" width="28" height="28" rx="2" {...s} />
          <path d="M36 54h60M36 62h30" {...s} strokeOpacity=".5" />
        </g>
      );
    case "green":
      return (
        <g>
          <circle cx="128" cy="132" r="76" fill={c.soft} fillOpacity=".4" stroke={c.fg} strokeWidth="2.2" />
          <path d="M128 56c-30 24-30 128 0 152M128 56c30 24 30 128 0 152M52 132h152M64 94h128M64 170h128" {...s} strokeWidth="1.4" />
          <path d="M128 132c-18-30-4-58 22-62 6 28-4 52-22 62Z" fill={c.hi} stroke={c.fg} strokeWidth="2" />
          <path d="M128 132c4 14 2 26-4 38" {...s} />
          <g transform="translate(236 66)">
            <rect width="124" height="12" rx="6" fill={c.fg} fillOpacity=".15" />
            <rect width="82" height="12" rx="6" fill={c.hi} />
            <rect y="30" width="124" height="12" rx="6" fill={c.fg} fillOpacity=".15" />
            <rect y="30" width="48" height="12" rx="6" fill={c.hi} />
            <path d="M0 76h124M0 92h96M0 108h110" {...s} strokeOpacity=".55" strokeWidth="3" />
          </g>
          <rect x="236" y="190" width="94" height="28" rx="14" fill={c.hi} />
        </g>
      );
    case "kmeans": {
      const pts: [number, number, number][] = [];
      let sd = 11;
      const r = () => ((sd = (sd * 9301 + 49297) % 233280) / 233280);
      [[110, 100, 0], [210, 170, 1], [300, 90, 2]].forEach(([cx, cy, k]) => {
        for (let i = 0; i < 16; i++) pts.push([cx + (r() - 0.5) * 70, cy + (r() - 0.5) * 56, k]);
      });
      const col = [c.fg, c.hi, c.soft];
      return (
        <g>
          <path d="M20 224h360M20 224V40" {...s} strokeOpacity=".4" strokeWidth="1.4" />
          {pts.map(([x, y, k], i) => <circle key={i} cx={x} cy={y} r="4" fill={col[k]} />)}
          {[[110, 100], [210, 170], [300, 90]].map(([x, y], i) => (
            <path key={i} d={`M${x - 8} ${y - 8}l16 16M${x + 8} ${y - 8}l-16 16`} stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          ))}
          {[[110, 100], [210, 170], [300, 90]].map(([x, y], i) => (
            <path key={i} d={`M${x - 7} ${y - 7}l14 14M${x + 7} ${y - 7}l-14 14`} stroke={c.bg} strokeWidth="2.4" strokeLinecap="round" />
          ))}
        </g>
      );
    }
    case "shap":
      return (
        <g>
          {[["study_hours", 120, 1], ["prior_gpa", 90, 1], ["attendance", 64, 1], ["sleep", 22, 1], ["screen_time", -52, -1], ["practice", 76, 1]].map(([n, v, sg], i) => {
            const val = v as number;
            return (
              <g key={n as string} transform={`translate(0 ${48 + i * 28})`}>
                <text x="26" y="12" fontSize="11" fill={c.fg} fillOpacity=".7" style={{ fontFamily: "var(--font-mono)" }}>{n as string}</text>
                <rect x={val >= 0 ? 190 : 190 + val} y="2" width={Math.abs(val)} height="14" rx="2" fill={(sg as number) > 0 ? c.fg : c.hi} />
              </g>
            );
          })}
          <path d="M190 40v180" {...s} strokeWidth="1.4" strokeDasharray="3 4" />
        </g>
      );
    case "curves":
      return (
        <g>
          <path d="M30 224h340M30 224V40" {...s} strokeOpacity=".4" strokeWidth="1.4" />
          <path d="M40 60C80 140 120 170 180 186s120 14 180 14" {...s} stroke={c.fg} strokeWidth="2.6" />
          <path d="M40 120C80 150 120 160 180 150s120-30 180-62" {...s} stroke={c.hi} strokeWidth="2.6" />
          <path d="M240 60l40 18" {...s} strokeDasharray="3 5" strokeOpacity=".6" />
          <text x="244" y="52" fontSize="11" fill={c.hi} style={{ fontFamily: "var(--font-mono)" }}>val</text>
          <text x="300" y="214" fontSize="11" fill={c.fg} style={{ fontFamily: "var(--font-mono)" }}>train</text>
        </g>
      );
  }
}

export default function ProjectArt({ art, tone, image, name, className = "" }: { art: ArtKind; tone: Tone; image?: string; name: string; className?: string }) {
  const c = tones[tone];
  if (image) return <img src={image} alt={`${name} screenshot`} loading="lazy" className={`h-full w-full object-cover ${className}`} />;
  return (
    <svg viewBox="0 0 400 240" role="img" aria-label={`Illustrated preview of ${name}`} className={`h-full w-full ${className}`} preserveAspectRatio="xMidYMid slice">
      <rect width="400" height="240" fill={c.bg} />
      <g transform="translate(0 0)">
        <Scene art={art} c={c} />
      </g>
      <Chrome c={c} />
    </svg>
  );
}
