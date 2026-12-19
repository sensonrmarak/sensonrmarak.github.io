import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

/* Light-mode design system: PUBG Mobile -> BGMI documentary, 26 scenes x 19 s (18 s of animation + 1 s breath), 1920x1080 @ 60 fps. */
export const FPS = 60;
export const SCENE_SEC = 19;
export const ANIM_END = 18; // main animation finishes here; 18-19 s is the breath into the next scene
export const C = {
  bg: "#FFFFFF", grid: "#E2E8F0", glyph: "#CBD5E1", ink: "#0F172A", slate: "#475569", card: "#F8FAFC", line: "#E2E8F0",
  gold: "#D97706", blue: "#2563EB", astra: "#2563EB", err: "#DC2626", warn: "#D97706", ok: "#059669",
};
export const SANS = "Inter, 'Inter Display', sans-serif";
export const MONO = "'JetBrains Mono', monospace";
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

/* ---------- editorial canvas ----------
   luminous white, slow-breathing topographic contours (battle-royale map feel), floating dust motes,
   soft saffron / sky mist washes and a paper-grain overlay. Everything runs on the documentary-global clock. */
const HILLS = [
  { cx: 330, cy: 250, R: 46, n: 9, p: 0.3 }, { cx: 1620, cy: 300, R: 52, n: 8, p: 2.1 },
  { cx: 1500, cy: 900, R: 44, n: 9, p: 4.0 }, { cx: 420, cy: 930, R: 40, n: 7, p: 5.2 }, { cx: 960, cy: 560, R: 70, n: 6, p: 1.3 },
];
const contour = (cx: number, cy: number, r: number, ph: number, t: number) => {
  let d = "";
  for (let i = 0; i <= 96; i++) {
    const th = (i / 96) * Math.PI * 2;
    const k = 1 + 0.13 * Math.sin(3 * th + ph + t * 0.05) + 0.07 * Math.sin(5 * th - ph * 1.7 + t * 0.035) + 0.035 * Math.sin(8 * th + ph * 2.3);
    d += `${i ? "L" : "M"}${(cx + Math.cos(th) * r * k).toFixed(1)} ${(cy + Math.sin(th) * r * k * 0.82).toFixed(1)}`;
  }
  return d + "Z";
};
export const Background: React.FC<{ scene: number; warm?: [number, number]; cool?: [number, number] }> = ({ scene, warm = [560, 420], cool = [1380, 700] }) => {
  const f = useCurrentFrame();
  const t = (scene - 1) * SCENE_SEC + f / FPS;
  const dx = Math.sin(t * 0.03) * 30, dy = Math.cos(t * 0.025) * 20;
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      {/* mist washes */}
      <div style={{ position: "absolute", left: warm[0] - 520 + Math.sin(t * 0.21) * 40, top: warm[1] - 420 + Math.cos(t * 0.17) * 30, width: 1040, height: 840, borderRadius: "50%",
        background: "radial-gradient(closest-side, rgba(254,243,199,0.95), rgba(254,243,199,0.35) 55%, rgba(254,243,199,0) 100%)" }} />
      <div style={{ position: "absolute", left: cool[0] - 520 + Math.cos(t * 0.19) * 40, top: cool[1] - 420 + Math.sin(t * 0.15) * 30, width: 1040, height: 840, borderRadius: "50%",
        background: "radial-gradient(closest-side, rgba(219,234,254,0.95), rgba(219,234,254,0.35) 55%, rgba(219,234,254,0) 100%)" }} />
      {/* topographic contours */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, transform: `translate(${dx}px, ${dy}px)` }}>
        {HILLS.map((h, j) => Array.from({ length: h.n }, (_, i) => (
          <path key={`${j}-${i}`} d={contour(h.cx, h.cy, h.R * (i + 1), h.p + i * 0.35, t)} fill="none" stroke={C.grid} strokeWidth={i % 4 === 3 ? 2 : 1.2} opacity={0.5} />
        )))}
      </svg>
      {/* dust motes */}
      {Array.from({ length: 34 }, (_, i) => {
        const depth = 0.3 + ((i * 53) % 10) / 13;
        const x = (((i * 263 + 40) % 1920) + Math.sin(t * 0.3 * depth + i) * 40 + t * 4 * depth) % 1960 - 20;
        const y = ((((i * 149 + 80) % 1080) - t * 9 * depth) % 1120 + 1120) % 1120 - 20;
        const r = 1.2 + depth * 2.4;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: r,
          background: i % 4 === 0 ? "#F59E0B" : "#94A3B8", opacity: (0.12 + 0.18 * depth) * (0.6 + 0.4 * Math.sin(t * 0.8 + i)), filter: depth < 0.6 ? "blur(1px)" : undefined }} />;
      })}
      {/* paper grain */}
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile("bgmi/grain.png")})`, backgroundSize: "512px 512px", opacity: 0.35, mixBlendMode: "multiply" }} />
    </AbsoluteFill>
  );
};

/* soft colour wash that blooms behind a subject */
export const Wash: React.FC<{ x: number; y: number; w: number; h: number; color: string; a: number }> = ({ x, y, w, h, color, a }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: "50%", opacity: a, transform: `scale(${0.7 + 0.3 * a})`,
    background: `radial-gradient(closest-side, ${color}, ${color.replace(/[\d.]+\)$/, "0)")})` }} />
);
export const SHADOW = "0 20px 50px rgba(15,23,42,0.08)";
export const GRAD = { gold: "linear-gradient(100deg,#F59E0B,#D97706)", coral: "linear-gradient(100deg,#EF4444,#DC2626)", emerald: "linear-gradient(100deg,#10B981,#059669)" };
export const gradText = (g: string): React.CSSProperties => ({ backgroundImage: g, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" });

/* frosted white card */
export const Paper: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div style={{ background: rgba(C.card, 0.92), border: `1px solid ${C.line}`, backdropFilter: "blur(10px)", borderRadius: 16,
    boxShadow: "0 1px 2px rgba(15,23,42,0.05), 0 12px 32px rgba(15,23,42,0.08)", ...style }}>{children}</div>
);

/* channel logo (dark-ink version for the white canvas), bottom-right inside the safe area */
export const Logo: React.FC<{ instant?: boolean }> = ({ instant }) => {
  const f = useCurrentFrame();
  return <Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ position: "absolute", right: SAFE - 30, bottom: SAFE - 62, width: 150, height: 150,
    opacity: instant ? 1 : ease(f, S(1.0), S(2.0)) }} />;
};

/* the 1 s breath: content settles out over 18.2-19 s so the next scene opens on a clean canvas */
export const breath = (f: number) => 1 - ease(f, S(ANIM_END + 0.2), S(SCENE_SEC) - 1);

type Word = { w: string; s: number; e: number };
export const wordFinder = (words: Word[]) => (word: string, k = 0, fallback = 5) => {
  const m = words.filter((x) => x.w.toLowerCase().replace(/[^a-z0-9.%-]/g, "").startsWith(word.toLowerCase()));
  return m[k] ? m[k].s : m.length ? m[m.length - 1].s : fallback;
};
