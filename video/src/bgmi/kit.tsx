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
  bg: "#EEE6D6", grid: "#D9CDB6", glyph: "#B9AB92", ink: "#1C1917", slate: "#57534E", card: "#FBF7EE", line: "#D9CDB6",
  gold: "#C2410C", blue: "#1D4ED8", astra: "#1D4ED8", err: "#DC2626", warn: "#D97706", ok: "#047857", paper: "#FBF7EE",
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

/* ---------- collage scraps that live on the desk around the frame edges ---------- */
const HEADS = ["MOBILE GAMING CRAZE", "118 APPS BLOCKED", "SQUADS GO SILENT", "KRAFTON TAKES CHARGE", "A NEW IDENTITY", "BACK ON THE STORE", "ESPORTS GOES BIG", "SCREEN-TIME DEBATE", "INDIA'S GAMING BOOM"];
const Clipping: React.FC<{ seed: number; w: number; h: number; head: string }> = ({ seed, w, h, head }) => (
  <div style={{ width: w, height: h, background: "#F4EEE1", clipPath: torn(seed, 22, 2.2), padding: "26px 28px", boxSizing: "border-box", overflow: "hidden" }}>
    <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 15, letterSpacing: 3, color: "#57534E", borderBottom: "2px solid #A8A29E", paddingBottom: 6 }}>THE DAILY DISPATCH</div>
    <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 40, lineHeight: 1.05, color: "#292524", margin: "14px 0 12px" }}>{head}</div>
    <div style={{ display: "flex", gap: 14 }}>
      {[0, 1, 2].map((c) => (
        <div key={c} style={{ flex: 1 }}>
          {Array.from({ length: 22 }, (_, i) => <div key={i} style={{ height: 5, margin: "6px 0", background: "#A8A29E", opacity: 0.55, width: `${70 + rnd(seed + c * 30 + i) * 30}%` }} />)}
        </div>
      ))}
    </div>
  </div>
);
const contour = (cx: number, cy: number, r: number, ph: number) => {
  let d = "";
  for (let i = 0; i <= 64; i++) {
    const th = (i / 64) * Math.PI * 2;
    const k = 1 + 0.14 * Math.sin(3 * th + ph) + 0.07 * Math.sin(5 * th - ph * 1.7);
    d += `${i ? "L" : "M"}${(cx + Math.cos(th) * r * k).toFixed(1)} ${(cy + Math.sin(th) * r * k * 0.8).toFixed(1)}`;
  }
  return d + "Z";
};
const MapScrap: React.FC<{ seed: number; w: number; h: number }> = ({ seed, w, h }) => (
  <div style={{ width: w, height: h, background: "#DCE5E2", clipPath: torn(seed + 7, 20, 2.6), position: "relative" }}>
    <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
      {[0, 1, 2].map((j) => Array.from({ length: 7 }, (_, i) => (
        <path key={`${j}${i}`} d={contour(w * (0.25 + j * 0.3), h * (0.35 + (j % 2) * 0.3), 18 + i * 22, seed + j + i * 0.3)} fill="none" stroke="#7C9A92" strokeWidth={i % 3 === 2 ? 2 : 1} opacity={0.7} />
      )))}
      <path d={`M0 ${h * 0.7} C ${w * 0.3} ${h * 0.6}, ${w * 0.6} ${h * 0.85}, ${w} ${h * 0.55}`} fill="none" stroke="#6B8FB5" strokeWidth={6} opacity={0.6} />
    </svg>
  </div>
);
const GraphScrap: React.FC<{ seed: number; w: number; h: number }> = ({ seed, w, h }) => (
  <div style={{ width: w, height: h, clipPath: torn(seed + 3, 16, 3), background: "#F7F4EC",
    backgroundImage: "linear-gradient(rgba(59,130,246,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.22) 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
);
const Halftone: React.FC<{ w: number; h: number; color: string }> = ({ w, h, color }) => (
  <div style={{ width: w, height: h, borderRadius: "50%", backgroundImage: `radial-gradient(${color} 32%, transparent 36%)`, backgroundSize: "16px 16px",
    WebkitMaskImage: "radial-gradient(closest-side, black 30%, transparent 100%)", maskImage: "radial-gradient(closest-side, black 30%, transparent 100%)" }} />
);
export const Tape: React.FC<{ w?: number; rot?: number; style?: React.CSSProperties }> = ({ w = 150, rot = 0, style }) => (
  <div style={{ position: "absolute", width: w, height: 38, background: "rgba(232,220,190,0.78)", clipPath: "polygon(2% 8%,10% 0,22% 9%,35% 1%,50% 7%,64% 0,78% 8%,90% 1%,98% 9%,100% 92%,88% 100%,74% 93%,60% 100%,45% 94%,30% 100%,16% 92%,4% 100%,0 90%)",
    transform: `rotate(${rot}deg)`, boxShadow: "0 1px 2px rgba(0,0,0,0.08)", ...style }} />
);

type Slot = { x: number; y: number; rot: number };
const SLOTS: Slot[] = [{ x: -120, y: -70, rot: -7 }, { x: 1560, y: -90, rot: 6 }, { x: -150, y: 760, rot: 5 }, { x: 1590, y: 700, rot: -6 }, { x: 640, y: 960, rot: 2 }, { x: 760, y: -150, rot: -3 }];

export const Background: React.FC<{ scene: number; warm?: [number, number]; cool?: [number, number] }> = ({ scene, warm = [560, 420], cool = [1380, 700] }) => {
  const f = useCurrentFrame();
  const t = (scene - 1) * SCENE_SEC + f / FPS;
  const order = [0, 1, 2, 3, 4, 5].map((i) => (i + scene) % 6);
  const scraps = order.map((kind, i) => {
    const sl = SLOTS[i], seed = scene * 13 + i * 5;
    const [jx, jy, jr] = jitter(f, seed, 1.4, 6);
    const dx = Math.sin(t * 0.05 + i) * 14, dy = Math.cos(t * 0.04 + i) * 10;
    const el = kind === 0 ? <Clipping seed={seed} w={430} h={360} head={HEADS[(scene + i) % HEADS.length]} />
      : kind === 1 ? <MapScrap seed={seed} w={460} h={330} />
      : kind === 2 ? <GraphScrap seed={seed} w={380} h={300} />
      : kind === 3 ? <Clipping seed={seed + 2} w={400} h={340} head={HEADS[(scene * 2 + i) % HEADS.length]} />
      : kind === 4 ? <MapScrap seed={seed + 1} w={520} h={260} />
      : <GraphScrap seed={seed + 1} w={420} h={260} />;
    return (
      <div key={i} style={{ position: "absolute", left: sl.x + dx + jx, top: sl.y + dy + jy, transform: `rotate(${sl.rot + jr}deg)`, opacity: 0.78, filter: "drop-shadow(3px 6px 4px rgba(60,40,20,0.18))" }}>
        {el}
        {i % 2 === 0 && <Tape w={130} rot={-sl.rot * 2 + 8} style={{ left: 120, top: -12 }} />}
      </div>
    );
  });
  const [gx, gy] = jitter(f, 99, 60, 2);
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      {/* paper mottling */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <filter id={`pm${scene}`}><feTurbulence type="fractalNoise" baseFrequency="0.0035 0.005" numOctaves={4} seed={scene} /><feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.33  0 0 0 0 0.18  0 0 0 0.55 -0.12" /></filter>
        <rect width={1920} height={1080} filter={`url(#pm${scene})`} />
      </svg>
      {/* warm/cool light pools */}
      <div style={{ position: "absolute", left: warm[0] - 600, top: warm[1] - 450, width: 1200, height: 900, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(255,236,190,0.75), rgba(255,236,190,0))" }} />
      <div style={{ position: "absolute", left: cool[0] - 520, top: cool[1] - 420, width: 1040, height: 840, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(205,222,240,0.55), rgba(205,222,240,0))" }} />
      {/* halftone fields */}
      <div style={{ position: "absolute", left: 1180 + Math.sin(t * 0.07) * 20, top: 120, opacity: 0.35 }}><Halftone w={520} h={520} color="#E8B04B" /></div>
      <div style={{ position: "absolute", left: 160, top: 560 + Math.cos(t * 0.06) * 20, opacity: 0.25 }}><Halftone w={460} h={460} color="#7AA2D6" /></div>
      {scraps}
      {/* central sheet of paper the story is told on */}
      <div style={{ position: "absolute", left: 150, top: 70, width: 1620, height: 940, background: "rgba(251,247,238,0.82)", clipPath: torn(scene * 3 + 1, 40, 0.9),
        filter: "drop-shadow(0 10px 16px rgba(60,40,20,0.20))", transform: `rotate(${-0.4 + jitter(f, scene, 0.12, 8)[2] * 0.3}deg)` }} />
      {/* vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(70,48,20,0.28) 100%)" }} />
      {/* jittery film grain */}
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile("bgmi/grain.png")})`, backgroundSize: "512px 512px", backgroundPosition: `${gx}px ${gy}px`, opacity: 0.55, mixBlendMode: "multiply" }} />
    </AbsoluteFill>
  );
};

/* soft paint blot behind a subject */
export const Wash: React.FC<{ x: number; y: number; w: number; h: number; color: string; a: number }> = ({ x, y, w, h, color, a }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: "50%", opacity: a * 0.7, transform: `scale(${0.7 + 0.3 * a})`,
    background: `radial-gradient(closest-side, ${color}, ${color.replace(/[\d.]+\)$/, "0)")})` }} />
);
export const SHADOW = "3px 6px 0 rgba(60,40,20,0.15)";
export const GRAD = { gold: "linear-gradient(100deg,#EA580C,#C2410C)", coral: "linear-gradient(100deg,#EF4444,#B91C1C)", emerald: "linear-gradient(100deg,#059669,#047857)" };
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
