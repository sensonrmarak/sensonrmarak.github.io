import React from "react";
import { useCurrentFrame } from "remotion";
import { C, S, Shell, ease } from "../bgmi/ui";
import { wordFinder } from "../bgmi/kit";
import { WORDS } from "./words";

/* shared pieces for the Punch documentary (white Vox canvas with faint blossom branches + map contours) */
export const PShell: React.FC<{ n: number; children: React.ReactNode }> = ({ n, children }) => <Shell n={n} dir="punch" bloom>{children}</Shell>;

export const useW = (n: number) => {
  const ws = WORDS[n];
  const w = wordFinder(ws);
  const exact = (tok: string, k = 0, fb = 5) => { const m = ws.filter((x) => x.w === tok); return m[k] ? m[k].s : fb; };
  return { w, exact };
};

export const YELLOW = "rgba(250,204,21,0.92)";
export const TERRA = "#EA580C";
export const AMBER = "#F59E0B";
export const SAGE = "#059669";
export const SLATEB = "#475569";
export const FUR = "#9A8778";
export const FUR_D = "#6F5F53";
export const FACE = "#F2A497";

/* organic soft-fur outline: gentle scalloped bumps joined with smooth curves */
export const fuzz = (cx: number, cy: number, rx: number, ry: number, n = 28, amp = 6, seed = 0) => {
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = 1 + (amp / Math.max(rx, ry)) * (0.55 * Math.sin(i * 2.0 + seed) + 0.45 * Math.sin(i * 0.7 + seed * 2));
    pts.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]);
  }
  const mid = (p: [number, number], q: [number, number]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  let m = mid(pts[n - 1], pts[0]);
  let d = `M${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
  for (let i = 0; i < n; i++) { const p = pts[i], q = mid(p, pts[(i + 1) % n]); d += `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`; }
  return d + "Z";
};

/* paper-cutout shape: white margin first, then fill + ink edge */
export const Cut: React.FC<{ d: string; fill: string; edge?: string; margin?: number; sw?: number; opacity?: number }> = ({ d, fill, edge = C.ink, margin = 14, sw = 3, opacity = 1 }) => (
  <g opacity={opacity}>
    <path d={d} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={margin} strokeLinejoin="round" />
    <path d={d} fill={fill} stroke={edge} strokeWidth={sw} strokeLinejoin="round" />
  </g>
);

/* the plush orangutan toy, centred on its belly */
export const Plush: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    {/* legs */}
    <Cut d="M-70 150 C-100 190,-90 230,-40 226 C-10 222,-20 180,-20 160 Z" fill="#C2410C" />
    <Cut d="M70 150 C100 190,90 230,40 226 C10 222,20 180,20 160 Z" fill="#C2410C" />
    {/* long dangling arms, splayed */}
    <Cut d="M-96 -40 C-170 0,-200 100,-190 190 C-188 214,-156 220,-152 196 C-146 120,-130 50,-80 10 Z" fill="#C2410C" />
    <Cut d="M96 -40 C170 0,200 100,190 190 C188 214,156 220,152 196 C146 120,130 50,80 10 Z" fill="#C2410C" />
    <Cut d={fuzz(0, 50, 118, 135, 34, 7, 1)} fill={TERRA} />
    <path d={fuzz(0, 72, 66, 76, 24, 3, 2)} fill="#FB923C" opacity={0.6} />
    {/* head with wide cheek pads */}
    <Cut d={fuzz(0, -128, 82, 74, 30, 6, 3)} fill={TERRA} />
    <circle cx={-80} cy={-128} r={16} fill="#FDBA74" stroke={C.ink} strokeWidth={2.5} />
    <circle cx={80} cy={-128} r={16} fill="#FDBA74" stroke={C.ink} strokeWidth={2.5} />
    <path d="M-62 -120 C-66 -170,66 -170,62 -120 C60 -78,-60 -78,-62 -120 Z" fill="#FDBA74" stroke={C.ink} strokeWidth={2.5} />
    <circle cx={-22} cy={-130} r={7.5} fill={C.ink} /><circle cx={22} cy={-130} r={7.5} fill={C.ink} />
    <circle cx={-20} cy={-132} r={2.2} fill="#FFF" /><circle cx={24} cy={-132} r={2.2} fill="#FFF" />
    <ellipse cx={0} cy={-112} rx={9} ry={5} fill="#9A3412" opacity={0.7} />
    <path d="M-18 -98 Q0 -88 18 -98" fill="none" stroke={C.ink} strokeWidth={3} strokeLinecap="round" />
    <path d="M-30 -196 C-20 -214,0 -206,4 -196 M4 -198 C14 -216,30 -210,30 -196" fill="none" stroke="#C2410C" strokeWidth={6} strokeLinecap="round" />
    {/* stitched seam + tag */}
    <path d="M0 -50 V176" stroke="#9A3412" strokeWidth={2} strokeDasharray="6 6" opacity={0.55} />
    <path d="M150 150 l26 8 l-6 22 l-26 -8 Z" fill="#FFFFFF" stroke={C.ink} strokeWidth={2} />
  </g>
);

/* baby Japanese macaque, sitting, facing right toward the toy; hug=1 wraps the arm forward across it */
export const Macaque: React.FC<{ s?: number; hug?: number; eyes?: "open" | "closed"; tone?: string; rest?: boolean }> = ({ s = 1, hug = 1, eyes = "closed", tone = FUR, rest }) => (
  <g transform={`scale(${s})`}>
    {/* back arm behind */}
    {!rest && <Cut d={`M20 2 C${50 + 40 * hug} -28,${90 + 60 * hug} -32,${112 + 60 * hug} -10 C${122 + 60 * hug} 2,${110 + 60 * hug} 14,${96 + 60 * hug} 6 C${74 + 40 * hug} -8,50 -4,30 16 Z`} fill={FUR_D} margin={8} sw={2.5} />}
    <Cut d={fuzz(0, 40, 58, 70, 30, 4, 4)} fill={tone} />
    {/* feet */}
    <Cut d="M-34 98 C-54 116,-40 130,-12 124 Z" fill={FUR_D} margin={8} sw={2.5} />
    <Cut d="M26 100 C34 124,58 122,54 102 Z" fill={FUR_D} margin={8} sw={2.5} />
    {/* head */}
    <Cut d={fuzz(4, -40, 50, 46, 26, 4, 5)} fill={tone} />
    <circle cx={-44} cy={-46} r={10} fill={FACE} stroke={C.ink} strokeWidth={2} />
    <path d="M-20 -58 C-22 -80,34 -80,32 -58 C36 -38,22 -14,6 -12 C-10 -14,-24 -38,-20 -58 Z" fill={FACE} stroke={C.ink} strokeWidth={2.5} />
    {eyes === "closed"
      ? <><path d="M-12 -52 q6 5 12 0" fill="none" stroke={C.ink} strokeWidth={2.6} strokeLinecap="round" /><path d="M10 -52 q6 5 12 0" fill="none" stroke={C.ink} strokeWidth={2.6} strokeLinecap="round" /></>
      : <><circle cx={-6} cy={-52} r={4.5} fill={C.ink} /><circle cx={16} cy={-52} r={4.5} fill={C.ink} /></>}
    <path d="M2 -32 q4 3 8 0" fill="none" stroke={C.ink} strokeWidth={2} strokeLinecap="round" />
    <path d="M-6 -86 q10 -10 20 -2" fill="none" stroke={FUR_D} strokeWidth={3} strokeLinecap="round" />
    {/* front hugging arm wrapping across */}
    {rest ? <Cut d="M18 6 C40 20,50 60,44 92 C40 104,24 104,24 92 C26 64,20 40,6 28 Z" fill={FUR_D} margin={8} sw={2.5} /> : <Cut d={`M12 26 C${50 + 50 * hug} 4,${96 + 70 * hug} 6,${122 + 70 * hug} 30 C${134 + 70 * hug} 42,${124 + 70 * hug} 58,${108 + 70 * hug} 50 C${86 + 60 * hug} 32,${50 + 30 * hug} 34,16 48 Z`} fill={FUR_D} margin={8} sw={2.5} />}
  </g>
);

/* drifting cherry-blossom petals */
export const Petals: React.FC<{ n?: number; seed?: number; op?: number }> = ({ n = 16, seed = 1, op = 0.8 }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={op}>
      {Array.from({ length: n }, (_, i) => {
        const r = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453, u = r - Math.floor(r);
        const sp = 0.6 + u * 0.8, ph = i / n;
        const p = ((f / 60) * 0.045 * sp + ph) % 1;
        const x = -60 + ((u * 1.7 + p * 0.9) % 1.1) * 2050, y = -40 + p * 1160;
        return <ellipse key={i} cx={x + Math.sin(f / 50 + i) * 24} cy={y} rx={9} ry={5.5} fill="#FBCFE8" stroke="#F9A8D4" strokeWidth={1} transform={`rotate(${f * (0.6 + u) + i * 40} ${x} ${y})`} />;
      })}
    </g>
  );
};

/* small heart shape */
export const heart = (x: number, y: number, s: number) =>
  `M${x} ${y + 6 * s} C${x - 14 * s} ${y - 4 * s},${x - 12 * s} ${y - 16 * s},${x} ${y - 9 * s} C${x + 12 * s} ${y - 16 * s},${x + 14 * s} ${y - 4 * s},${x} ${y + 6 * s} Z`;

/* hand-drawn ink arrow */
export const InkArrow: React.FC<{ d: string; at: number; dur?: number; col?: string; width?: number; head?: [number, number, number] }> = ({ d, at, dur = 0.7, col = C.ink, width = 4, head }) => {
  const f = useCurrentFrame();
  const p = ease(f, S(at), S(at + dur));
  if (p <= 0) return null;
  return (
    <g>
      <path d={d} fill="none" stroke={col} strokeWidth={width} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {head && p > 0.92 && <path d={`M${head[0]} ${head[1]} l${Math.cos(head[2] + 2.6) * 20} ${Math.sin(head[2] + 2.6) * 20} M${head[0]} ${head[1]} l${Math.cos(head[2] - 2.6) * 20} ${Math.sin(head[2] - 2.6) * 20}`} stroke={col} strokeWidth={width} strokeLinecap="round" fill="none" />}
    </g>
  );
};

/* keeper's hand (sleeve + mitten hand), fingers pointing down; place with translate/rotate */
export const Hand: React.FC<{ s?: number; flip?: boolean }> = ({ s = 1, flip }) => (
  <g transform={`scale(${flip ? -s : s} ${s})`}>
    <Cut d="M-46 -260 L46 -260 L40 -40 L-40 -40 Z" fill={SLATEB} />
    <path d="M-40 -60 H40" stroke="#FFFFFF" strokeWidth={4} opacity={0.6} />
    <Cut d="M-38 -44 C-44 0,-40 40,-24 62 C-14 74,10 76,22 62 C38 42,42 0,38 -44 Z" fill="#F1C9A5" />
    <Cut d="M30 -20 C52 -6,58 18,48 30 C40 38,30 30,30 18 Z" fill="#F1C9A5" margin={8} sw={2.5} />
    <path d="M-14 20 V56 M2 22 V62 M18 20 V52" stroke="#C08A68" strokeWidth={2} strokeLinecap="round" />
  </g>
);

/* adult macaque: bigger, eyes open, resting arm; dir -1 faces left */
export const Adult: React.FC<{ s?: number; dir?: 1 | -1; tone?: string; eyes?: "open" | "closed" }> = ({ s = 1.6, dir = 1, tone = "#857263", eyes = "open" }) => (
  <g transform={`scale(${dir} 1)`}><Macaque s={s} hug={0} eyes={eyes} tone={tone} rest /></g>
);

/* torn calendar page cutout */
export const Calendar: React.FC<{ x: number; y: number; month: string; day: string; year: string; p: number; rot?: number; col?: string; w?: number }> = ({ x, y, month, day, year, p, rot = -4, col = "#DC2626", w = 300 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - w * 0.6, width: w, opacity: Math.min(1, p * 2), transform: `rotate(${rot}deg) scale(${0.6 + 0.4 * p})`, filter: "drop-shadow(0 10px 18px rgba(0,0,0,0.14))" }}>
    <div style={{ background: col, color: "#FFF", fontFamily: "'BG Oswald', sans-serif", fontWeight: 700, fontSize: w * 0.15, letterSpacing: 4, textAlign: "center", padding: "6px 0", clipPath: "polygon(0 8%,4% 0,96% 0,100% 8%,100% 100%,0 100%)" }}>{month}</div>
    <div style={{ background: "#FFFFFF", border: `3px solid ${C.ink}`, borderTop: "none", textAlign: "center", paddingBottom: 10, clipPath: "polygon(0 0,100% 0,100% 94%,90% 100%,78% 95%,64% 100%,50% 94%,36% 100%,22% 95%,10% 100%,0 95%)" }}>
      <div style={{ fontFamily: "'BG Oswald', sans-serif", fontWeight: 700, fontSize: w * 0.42, color: C.ink, lineHeight: 1.1 }}>{day}</div>
      <div style={{ fontFamily: "'BG Playfair', serif", fontStyle: "italic", fontSize: w * 0.1, color: "#475569" }}>{year}</div>
    </div>
  </div>
);

/* map helper: lon/lat to screen for world.json coords (x = 10 lon, y = -10 lat) */
export const MapG: React.FC<{ paths: string[]; ox: number; oy: number; k: number; fill?: string; stroke?: string; op?: number }> = ({ paths, ox, oy, k, fill = "#F3F4F6", stroke = "#9CA3AF", op = 1 }) => (
  <g transform={`translate(${ox} ${oy}) scale(${k})`} opacity={op}>
    {paths.map((d, i) => <path key={i} d={d} fill={fill} stroke={stroke} strokeWidth={1.6 / k} strokeLinejoin="round" />)}
  </g>
);
export const ll = (ox: number, oy: number, k: number, lon: number, lat: number): [number, number] => [ox + lon * 10 * k, oy - lat * 10 * k];
