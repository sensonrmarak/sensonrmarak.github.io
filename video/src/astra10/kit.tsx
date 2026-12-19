import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

/* Shared design system for the 24-scene GPT-6 Astra documentary (1920x1080, 60 fps, 25 s per scene). */
export const FPS = 60;
export const SCENE_SEC = 25;
export const HOLD_SEC = 3;
export const C = {
  bg: "#070B14", grid: "#1E293B", txt: "#F8FAFC", astra: "#38BDF8", human: "#94A3B8",
  err: "#EF4444", warn: "#F59E0B", ok: "#10B981",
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
  return (f: number, start: number) => spring({ frame: f - start, fps, config: { damping: 14, stiffness: 120, mass: 0.8 } });
};
export const mix = (a: string, b: string, t: number) => {
  const h = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const [x, y] = [h(a), h(b)], k = Math.max(0, Math.min(1, t));
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(",")})`;
};

/* background: grid, vignette, slow parallax glyphs (scene-global clock keeps the drift continuous across scenes) */
const GLYPHS = ["∫", "∇", "∂", "∑", "ℏ", "ψ"];
export const Background: React.FC<{ scene: number }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (scene - 1) * SCENE_SEC + f / FPS;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="g50" width={50} height={50} patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke={C.grid} strokeWidth={1.2} /></pattern>
          <radialGradient id="vg" cx="50%" cy="50%" r="70%"><stop offset="55%" stopColor={C.bg} stopOpacity={0} /><stop offset="100%" stopColor={C.bg} stopOpacity={0.85} /></radialGradient>
        </defs>
        <rect width={1920} height={1080} fill="url(#g50)" opacity={0.45} />
        <rect width={1920} height={1080} fill="url(#vg)" />
      </svg>
      {Array.from({ length: 22 }, (_, i) => {
        const depth = 0.35 + ((i * 37) % 10) / 15;
        const x = ((((i * 211 + 90) % 1920) + t * 6 * depth) % 2000 + 2000) % 2000 - 40;
        const y = ((((i * 137 + 60) % 1080) + Math.sin(t * 0.25 * depth + i) * 30 * depth - t * 3 * depth) % 1160 + 1160) % 1160 - 40;
        return <div key={i} style={{ position: "absolute", left: x, top: y, fontFamily: MONO, fontSize: 26 + depth * 34, color: C.astra,
          opacity: 0.035 + depth * 0.04, filter: `blur(${(1.2 - depth) * 2}px)` }}>{GLYPHS[i % GLYPHS.length]}</div>;
      })}
    </AbsoluteFill>
  );
};

export const Glass: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div style={{ background: "rgba(148,163,184,0.08)", border: "1px solid rgba(248,250,252,0.14)", backdropFilter: "blur(14px)", borderRadius: 18,
    boxShadow: "0 20px 60px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.06)", ...style }}>{children}</div>
);

/* channel logo, inside the safe area */
export const Logo: React.FC = () => {
  const f = useCurrentFrame();
  return <Img src={staticFile("noksa/noksa_logo.png")} style={{ position: "absolute", right: SAFE - 20, bottom: SAFE - 40, width: 100, height: 100,
    opacity: ease(f, S(0.8), S(1.8)) * 0.95, filter: "drop-shadow(0 6px 18px rgba(0,0,0,0.5))" }} />;
};

/* content fades out before the 3 s ambient hold */
export const contentOut = (f: number) => 1 - ease(f, S(SCENE_SEC - HOLD_SEC - 1.0), S(SCENE_SEC - HOLD_SEC));
