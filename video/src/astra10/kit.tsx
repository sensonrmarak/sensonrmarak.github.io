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

/* ---------- shared scene pieces ---------- */
type Word = { w: string; s: number; e: number };
export const wordFinder = (words: Word[]) => (word: string, k = 0, fallback = 5) => {
  const m = words.filter((x) => x.w.toLowerCase().replace(/[^a-z0-9.%-]/g, "").startsWith(word.toLowerCase()));
  return m[k] ? m[k].s : m.length ? m[m.length - 1].s : fallback;
};

export const Header: React.FC<{ kicker: string; title: string; f: number; col?: string }> = ({ kicker, title, f, col = C.astra }) => {
  const a = ease(f, S(0.15), S(0.9));
  return (
    <div style={{ position: "absolute", left: SAFE, right: SAFE, top: 92, opacity: a, transform: `translateY(${(1 - a) * -16}px)` }}>
      <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 4, color: col, textTransform: "uppercase" }}>{kicker}</div>
      <div style={{ fontFamily: SANS, fontSize: 46, fontWeight: 700, color: C.txt, marginTop: 8, letterSpacing: -0.5 }}>{title}</div>
      <div style={{ marginTop: 16, height: 2, width: 140 * a, background: col, boxShadow: `0 0 12px ${col}` }} />
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; h?: number; s: number; col?: string; children: React.ReactNode; origin?: string; style?: React.CSSProperties }> =
  ({ x, y, w, h, s, col, children, origin = "center", style }) => (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `scale(${0.6 + 0.4 * s})`, transformOrigin: origin, opacity: Math.min(1, s * 1.5) }}>
      <Glass style={{ width: "100%", height: "100%", boxSizing: "border-box", padding: "22px 30px", border: col ? `1.5px solid ${col}` : undefined,
        boxShadow: col ? `0 0 28px ${col}33, 0 20px 60px rgba(0,0,0,0.35)` : undefined, ...style }}>{children}</Glass>
    </div>
  );

export const Label: React.FC<{ x: number; y: number; w: number; a: number; col?: string; size?: number; weight?: number; align?: "left" | "center" | "right"; children: React.ReactNode }> =
  ({ x, y, w, a, col = C.txt, size = 34, weight = 600, align = "center", children }) => (
    <div style={{ position: "absolute", left: x, top: y, width: w, textAlign: align, fontFamily: SANS, fontSize: size, fontWeight: weight, color: col,
      opacity: a, transform: `translateY(${(1 - a) * 18}px)`, lineHeight: 1.25 }}>{children}</div>
  );

export const Ring: React.FC<{ cx: number; cy: number; r: number; pct: number; color: string; glow?: number }> = ({ cx, cy, r, pct, color, glow = 0.6 }) => {
  const c = 2 * Math.PI * r;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <g transform={`translate(${cx},${cy}) rotate(-90)`}>
        <circle r={r} fill="none" stroke={C.grid} strokeWidth={22} />
        <circle r={r} fill="none" stroke={color} strokeWidth={22} strokeLinecap="round" strokeDasharray={`${c * pct} ${c}`} style={{ filter: `drop-shadow(0 0 ${14 * glow}px ${color})` }} />
      </g>
    </svg>
  );
};

export const Node: React.FC<{ x: number; y: number; label: string; col: string; s?: number; size?: number; rotY?: number; mark?: string }> = ({ x, y, label, col, s = 1, size = 96, rotY = 0, mark }) => (
  <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, perspective: 800 }}>
    <div style={{ width: size, height: size, borderRadius: size / 2, background: C.bg, border: `3px solid ${col}`, boxShadow: `0 0 20px ${col}`, color: col,
      fontFamily: MONO, fontWeight: 700, fontSize: size * 0.27, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      transform: `scale(${s}) rotateY(${rotY}deg)` }}>
      {label}{mark && <span style={{ fontSize: size * 0.24, marginTop: 2 }}>{mark}</span>}
    </div>
  </div>
);

export const Pane: React.FC<{ x: number; y: number; w: number; h: number; title: string; a?: number; dark?: boolean; children?: React.ReactNode; style?: React.CSSProperties }> =
  ({ x, y, w, h, title, a = 1, dark, children, style }) => (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 18, overflow: "hidden", opacity: a,
      transform: `translateY(${(1 - a) * 30}px)`, background: dark ? "rgba(2,6,15,0.94)" : "rgba(15,23,42,0.85)", border: "1px solid rgba(148,163,184,0.22)",
      boxShadow: "0 30px 80px rgba(0,0,0,0.45)", ...style }}>
      <div style={{ height: 56, display: "flex", alignItems: "center", gap: 12, padding: "0 24px", borderBottom: "1px solid rgba(148,163,184,0.16)",
        fontFamily: SANS, fontWeight: 600, fontSize: 22, color: C.human }}>
        {["#EF4444", "#FBBF24", "#10B981"].map((c) => <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c, opacity: 0.75 }} />)}
        <span style={{ marginLeft: 10 }}>{title}</span>
      </div>
      {children}
    </div>
  );

/* typewriter helper: returns how many characters of `total` are visible */
export const typed = (f: number, a: number, b: number, total: number) => Math.floor(lin(f, S(a), S(b)) * total);

export const sup = (s: string) => <sup style={{ fontSize: "0.62em" }}>{s}</sup>;
export const sub = (s: string) => <sub style={{ fontSize: "0.62em" }}>{s}</sub>;
