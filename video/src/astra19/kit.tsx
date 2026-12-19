import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

/* Light-mode design system: GPT-6 Astra documentary, 24 scenes x 19 s (18 s of animation + 1 s breath), 1920x1080 @ 60 fps. */
export const FPS = 60;
export const SCENE_SEC = 19;
export const ANIM_END = 18; // main animation finishes here; 18-19 s is the breath into the next scene
export const C = {
  bg: "#FFFFFF", grid: "#E2E8F0", glyph: "#CBD5E1", ink: "#0F172A", slate: "#475569", card: "#F8FAFC", line: "#E2E8F0",
  astra: "#2563EB", err: "#DC2626", warn: "#D97706", ok: "#059669",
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

/* white canvas, 50 px blueprint grid, slow-drifting glyphs on the documentary-global clock (continuous across scene joins) */
const GLYPHS = ["∫", "∇", "∂", "∑", "ℏ", "ψ"];
export const Background: React.FC<{ scene: number }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (scene - 1) * SCENE_SEC + f / FPS;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="g50" width={50} height={50} patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke={C.grid} strokeWidth={1} /></pattern>
          <pattern id="g250" width={250} height={250} patternUnits="userSpaceOnUse"><path d="M250 0H0V250" fill="none" stroke={C.grid} strokeWidth={1.6} /></pattern>
        </defs>
        <rect width={1920} height={1080} fill="url(#g50)" opacity={0.45} />
        <rect width={1920} height={1080} fill="url(#g250)" opacity={0.35} />
      </svg>
      {Array.from({ length: 20 }, (_, i) => {
        const depth = 0.35 + ((i * 37) % 10) / 15;
        const x = ((((i * 211 + 90) % 1920) + t * 6 * depth) % 2000 + 2000) % 2000 - 40;
        const y = ((((i * 137 + 60) % 1080) + Math.sin(t * 0.25 * depth + i) * 30 * depth - t * 3 * depth) % 1160 + 1160) % 1160 - 40;
        return <div key={i} style={{ position: "absolute", left: x, top: y, fontFamily: MONO, fontSize: 26 + depth * 34, color: C.glyph,
          opacity: 0.3 * (0.6 + depth * 0.4) }}>{GLYPHS[i % GLYPHS.length]}</div>;
      })}
    </AbsoluteFill>
  );
};

/* frosted white card */
export const Paper: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div style={{ background: rgba(C.card, 0.92), border: `1px solid ${C.line}`, backdropFilter: "blur(10px)", borderRadius: 16,
    boxShadow: "0 1px 2px rgba(15,23,42,0.05), 0 12px 32px rgba(15,23,42,0.08)", ...style }}>{children}</div>
);

/* channel logo (dark-ink version for the white canvas), bottom-right inside the safe area */
export const Logo: React.FC<{ instant?: boolean }> = ({ instant }) => {
  const f = useCurrentFrame();
  return <Img src={staticFile("astra19/senson_logo_ink.png")} style={{ position: "absolute", right: SAFE - 24, bottom: SAFE - 48, width: 124, height: 124,
    opacity: (instant ? 1 : ease(f, S(1.0), S(2.0))) * 0.9 }} />;
};

/* the 1 s breath: content settles out over 18.2-19 s so the next scene opens on a clean canvas */
export const breath = (f: number) => 1 - ease(f, S(ANIM_END + 0.2), S(SCENE_SEC) - 1);

type Word = { w: string; s: number; e: number };
export const wordFinder = (words: Word[]) => (word: string, k = 0, fallback = 5) => {
  const m = words.filter((x) => x.w.toLowerCase().replace(/[^a-z0-9.%-]/g, "").startsWith(word.toLowerCase()));
  return m[k] ? m[k].s : m.length ? m[m.length - 1].s : fallback;
};
