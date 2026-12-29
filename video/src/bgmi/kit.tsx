import React from "react";
import { AbsoluteFill, Easing, Img, cancelRender, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
/* fonts are bundled locally (public/bgmi/fonts) so renders never depend on the network */
const FONTS: [string, string, string][] = [
  ["BG Oswald", "Oswald.woff2", "200 700"], ["BG Franklin", "LibreFranklin.woff2", "100 900"], ["BG Courier", "CourierPrime-400.woff2", "400"],
  ["BG Courier", "CourierPrime-700.woff2", "700"], ["BG Playfair", "PlayfairDisplay.woff2", "400 900"], ["BG Marker", "PermanentMarker.woff2", "400"],
];
if (typeof document !== "undefined" && typeof FontFace !== "undefined") {
  const h = delayRender("bgmi fonts");
  Promise.all(FONTS.map(([fam, file, weight]) => new FontFace(fam, `url(${staticFile(`bgmi/fonts/${file}`)})`, { weight }).load().then((ff) => { document.fonts.add(ff); })))
    .then(() => continueRender(h)).catch((e) => cancelRender(e));
}

export const FPS = 60;
export const SCENE_SEC = 19;
export const ANIM_END = 18;
export const C = {
  bg: "#FFFFFF", grid: "#E5E7EB", glyph: "#D1D5DB", ink: "#111827", slate: "#4B5563", card: "#FFFFFF", line: "#E5E7EB",
  gold: "#EA580C", blue: "#2563EB", astra: "#2563EB", err: "#DC2626", warn: "#EAB308", ok: "#059669", paper: "#FFFFFF", hi: "#FACC15",
};
export const SANS = "'BG Franklin', sans-serif";
export const DISPLAY = "'BG Oswald', sans-serif";
export const MONO = "'BG Courier', monospace";
export const SERIF = "'BG Playfair', serif";
export const HAND = "'BG Marker', cursive";
export const SAFE = 100;
export const S = (sec: number) => Math.round(sec * FPS);
export const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const ease = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
export const lin = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
export const useSpring = () => {
  const { fps } = useVideoConfig();
  return (f: number, start: number) => spring({ frame: f - start, fps, config: { damping: 15, stiffness: 140, mass: 0.8 } });
};
export const mix = (a: string, b: string, t: number) => {
  const h = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const [x, y] = [h(a), h(b)], k = Math.max(0, Math.min(1, t));
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(",")})`;
};
export const rgba = (hex: string, a: number) => `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(",")},${a})`;
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/* stop-motion jitter: changes every `step` frames, like hand-placed paper under a rostrum camera */
export const jitter = (f: number, seed: number, amp = 1.5, step = 5) => {
  const k = Math.floor(f / step);
  return [(rnd(k * 7.3 + seed) - 0.5) * 2 * amp, (rnd(k * 3.1 + seed * 1.7) - 0.5) * 2 * amp, (rnd(k * 5.9 + seed * 2.3) - 0.5) * 0.5];
};
/* jagged torn-paper polygon for clip-path (percent coords) */
export const torn = (seed: number, n = 18, depth = 1.6) => {
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) pts.push(`${(i / n) * 100}% ${rnd(seed + i) * depth}%`);
  for (let i = 0; i <= n / 3; i++) pts.push(`${100 - rnd(seed + 40 + i) * depth * 0.8}% ${(i / (n / 3)) * 100}%`);
  for (let i = n; i >= 0; i--) pts.push(`${(i / n) * 100}% ${100 - rnd(seed + 80 + i) * depth}%`);
  for (let i = Math.floor(n / 3); i >= 0; i--) pts.push(`${rnd(seed + 120 + i) * depth * 0.8}% ${(i / (n / 3)) * 100}%`);
  return `polygon(${pts.join(",")})`;
};

/* ---------- canvas: crisp white newsprint ----------
   archival paper grain, faint drifting topographic lines and editorial registration crosshairs in the corners. */
const contour = (cx: number, cy: number, r: number, ph: number, t: number) => {
  let d = "";
  for (let i = 0; i <= 80; i++) {
    const th = (i / 80) * Math.PI * 2;
    const k = 1 + 0.13 * Math.sin(3 * th + ph + t * 0.05) + 0.07 * Math.sin(5 * th - ph * 1.7 + t * 0.035) + 0.035 * Math.sin(8 * th + ph * 2.3);
    d += `${i ? "L" : "M"}${(cx + Math.cos(th) * r * k).toFixed(1)} ${(cy + Math.sin(th) * r * k * 0.82).toFixed(1)}`;
  }
  return d + "Z";
};
const HILLS = [{ cx: 300, cy: 230, R: 46, n: 8, p: 0.3 }, { cx: 1650, cy: 280, R: 50, n: 8, p: 2.1 }, { cx: 1520, cy: 930, R: 44, n: 8, p: 4.0 }, { cx: 380, cy: 950, R: 40, n: 7, p: 5.2 }, { cx: 960, cy: 560, R: 72, n: 6, p: 1.3 }];
const Crosshair: React.FC<{ x: number; y: number; f: number; seed: number }> = ({ x, y, f, seed }) => {
  const [jx, jy] = jitter(f, seed, 0.6, 5);
  return (
    <g transform={`translate(${x + jx} ${y + jy})`} stroke="#111827" strokeWidth={1.4} fill="none" opacity={0.42}>
      <circle r={11} /><path d="M-20 0 H20 M0 -20 V20" />
    </g>
  );
};
export const Background: React.FC<{ scene: number; warm?: [number, number]; cool?: [number, number]; flow?: boolean; bloom?: boolean }> = ({ scene, flow, bloom }) => {
  const f = useCurrentFrame();
  const t = (scene - 1) * SCENE_SEC + f / FPS;
  const dx = Math.sin(t * 0.03) * 26, dy = Math.cos(t * 0.025) * 18;
  const [gx, gy] = jitter(f, 99, 60, 5);
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      {/* newsprint fibre mottling */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <filter id={`pm${scene}`}><feTurbulence type="fractalNoise" baseFrequency="0.006 0.009" numOctaves={3} seed={scene} /><feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.33  0 0 0 0 0.30  0 0 0 0.09 -0.03" /></filter>
        <rect width={1920} height={1080} filter={`url(#pm${scene})`} />
      </svg>
      {/* faint fluid streamlines (Navier-Stokes film) */}
      {flow && (
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 16 }, (_, i) => {
            const y0 = 40 + i * 66, ph = i * 0.9, A = 18 + (i % 4) * 9;
            let d = "";
            for (let x = -40; x <= 1960; x += 20) {
              const y = y0 + A * Math.sin(x / (210 + (i % 3) * 60) + ph + t * 0.22) + 10 * Math.sin(x / 90 - t * 0.4 + i);
              d += `${x < -30 ? "M" : "L"}${x} ${y.toFixed(1)}`;
            }
            return <path key={i} d={d} fill="none" stroke={i % 5 === 2 ? "#DBEAFE" : "#E5E7EB"} strokeWidth={i % 4 === 1 ? 2 : 1.2} opacity={0.8} />;
          })}
        </svg>
      )}
      {/* faint cherry-blossom branches (Punch film) */}
      {bloom && (
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: 0.55 }}>
          {[[0, 0, 1], [1920, 1080, -1]].map(([ox, oy, k], j) => (
            <g key={j} transform={`translate(${ox} ${oy}) scale(${k})`}>
              <path d="M-10 160 C 120 150, 220 120, 330 60 M150 145 C 190 190, 250 210, 300 205 M240 105 C 260 60, 300 30, 350 20" fill="none" stroke="#D6D3D1" strokeWidth={4} strokeLinecap="round" />
              {[[330, 60], [300, 205], [350, 20], [200, 128], [260, 150], [110, 152]].map(([x, y], i) => (
                <g key={i} transform={`translate(${x} ${y}) rotate(${i * 23 + Math.sin(t * 0.3 + i) * 6})`}>
                  {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-11} rx={7} ry={11} fill="#FCE7F3" stroke="#F9A8D4" strokeWidth={1} transform={`rotate(${a})`} />)}
                  <circle r={3} fill="#F59E0B" opacity={0.6} />
                </g>
              ))}
            </g>
          ))}
        </svg>
      )}
      {/* faint topographic lines */}
      {!flow && <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, transform: `translate(${dx}px, ${dy}px)` }}>
        {HILLS.map((h, j) => Array.from({ length: h.n }, (_, i) => (
          <path key={`${j}-${i}`} d={contour(h.cx, h.cy, h.R * (i + 1), h.p + i * 0.35, t)} fill="none" stroke="#E5E7EB" strokeWidth={i % 4 === 3 ? 2 : 1.2} opacity={0.75} />
        )))}
      </svg>}
      {/* registration crosshairs */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Crosshair x={52} y={52} f={f} seed={1} /><Crosshair x={1868} y={52} f={f} seed={2} /><Crosshair x={52} y={1028} f={f} seed={3} /><Crosshair x={1868} y={1028} f={f} seed={4} />
        {[[960, 30], [960, 1050]].map(([x, y], i) => <path key={i} d={`M${x - 14} ${y} H${x + 14}`} stroke="#111827" strokeWidth={1.2} opacity={0.3} />)}
      </svg>
      {/* archival grain (stop-motion offset at 12 fps) */}
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile("bgmi/grain.png")})`, backgroundSize: "512px 512px", backgroundPosition: `${gx}px ${gy}px`, opacity: 0.3, mixBlendMode: "multiply" }} />
    </AbsoluteFill>
  );
};

/* soft paint blot behind a subject */
export const Wash: React.FC<{ x: number; y: number; w: number; h: number; color: string; a: number }> = ({ x, y, w, h, color, a }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: "50%", opacity: a * 0.7, transform: `scale(${0.7 + 0.3 * a})`,
    background: `radial-gradient(closest-side, ${color}, ${color.replace(/[\d.]+\)$/, "0)")})` }} />
);
export const SHADOW = "0 12px 24px rgba(0,0,0,0.12)";
export const GRAD = { gold: "linear-gradient(100deg,#F97316,#EA580C)", coral: "linear-gradient(100deg,#EF4444,#DC2626)", emerald: "linear-gradient(100deg,#10B981,#059669)" };
export const gradText = (g: string): React.CSSProperties => ({ backgroundImage: g, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" });

export const Paper: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div style={{ background: C.paper, clipPath: torn(5), ...style }}>{children}</div>
);

/* channel logo, bottom-right */
export const Logo: React.FC<{ instant?: boolean }> = ({ instant }) => {
  const f = useCurrentFrame();
  return <Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ position: "absolute", right: SAFE - 30, bottom: SAFE - 62, width: 150, height: 150,
    opacity: instant ? 1 : ease(f, S(1.0), S(2.0)) }} />;
};

export const breath = (f: number) => 1 - ease(f, S(ANIM_END + 0.2), S(SCENE_SEC) - 1);

type Word = { w: string; s: number; e: number };
export const wordFinder = (words: Word[]) => (word: string, k = 0, fallback = 5) => {
  const m = words.filter((x) => x.w.toLowerCase().replace(/[^a-z0-9.%-]/g, "").startsWith(word.toLowerCase()));
  return m[k] ? m[k].s : m.length ? m[m.length - 1].s : fallback;
};
