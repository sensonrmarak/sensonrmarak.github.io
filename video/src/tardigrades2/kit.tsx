import React, { createContext, useContext } from "react";
import { AbsoluteFill, Easing, Img, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SANS, SERIF, clamp01, lerp, rnd } from "../stepwell/theme";
import ART from "./art.json";

/* Second tardigrade film: tactile cut-outs on cream paper, 1920×1080 at 60 fps.
   Every graphic is an `El` with a fixed screen box. A script reads the same boxes and proves that nothing overlaps or leaves the safe area. */
export { SANS, SERIF, clamp01, lerp, rnd };
export const PAPER = "#F4F1EA", GRID = "#E4DFD3", INK = "#1A1D20", CYAN = "#00A8E8", CORAL = "#FF5A36", YEL = "#FFE04A", AMBER = "#E8A62B", MUTED = "#5C6268", DEEP = "#00618A", RUST = "#C5371A", CARD = "#FFFDF8";
export const MONO = "JBMono, monospace";
if (typeof document !== "undefined" && typeof FontFace !== "undefined") { const h = delayRender("mono font"); new FontFace("JBMono", `url(${staticFile("tardigrades2/fonts/jetbrains-mono-latin-wght-normal.woff2")})`, { weight: "100 800" }).load().then((f) => { document.fonts.add(f); continueRender(h); }); }

/* ── easing from the brief: no linear moves ── */
const OUT = Easing.bezier(0.16, 1, 0.3, 1), PAN = Easing.bezier(0.65, 0, 0.35, 1);
export const E = (t: number, at: number, d = 0.8) => OUT(clamp01((t - at) / d));
export const Pn = (t: number, at: number, d = 1) => PAN(clamp01((t - at) / d));
/** closed-form spring, stiffness 180 / damping 22 / mass 1 (critically settled, a 2 % overshoot) */
export const Sp = (t: number, at: number) => { const x = t - at; if (x <= 0) return 0; const z = 11, w = Math.sqrt(180 - z * z); return 1 - Math.exp(-z * x) * (Math.cos(w * x) + (z / w) * Math.sin(w * x)); };

/* ── clocks: scene time t, and time since this element appeared ── */
const AtCtx = createContext<{ at: number; out: number }>({ at: 0, out: 99 });
export const DurCtx = createContext(10);
export const useS = () => { const f = useCurrentFrame(), { fps } = useVideoConfig(), a = useContext(AtCtx), t = f / fps; return { t, l: t - a.at, life: a.out - a.at, at: a.at }; };

export type Bx = [x: number, y: number, w: number, h: number];
export type El = { id: string; b: Bx; at: number; out?: number; in?: "pop" | "l" | "r" | "u" | "d" | "fade"; /** ids this one is meant to sit on (labels, leader lines, effects) */ on?: string[]; /** snap-zoom into this point of the box as it leaves */ dive?: [number, number]; n: React.ReactNode };
const One: React.FC<{ e: El; dur: number }> = ({ e, dur }) => {
  const { t } = useS(), out = e.out ?? dur + 1; if (t < e.at || t >= out) return null;
  const mode = e.in ?? "u", s = Sp(t, e.at), p = E(t, e.at, 0.8), q = e.dive ? Pn(t, out - 0.5, 0.5) : Pn(t, out - 0.26, 0.26), [x, y, w, h] = e.b;
  const from = { pop: "", fade: "", l: `translateX(${(1 - p) * -90}px)`, r: `translateX(${(1 - p) * 90}px)`, u: `translateY(${(1 - p) * 44}px)`, d: `translateY(${(1 - p) * -44}px)` }[mode];
  const leave = e.dive ? `scale(${1 + 2.2 * q * q})` : q > 0 ? `translateY(${-18 * q}px)` : "", blur = e.dive ? 16 * q : mode === "pop" ? 7 * (1 - E(t, e.at, 0.45)) : 0;
  return <div style={{ position: "absolute", left: x, top: y, width: w, height: h, zIndex: e.dive && q > 0 ? 9 : undefined, opacity: Math.min(1, E(t, e.at, 0.4) * 1.2) * (e.dive ? 1 - Math.max(0, q * 1.6 - 0.6) : 1 - q), transformOrigin: e.dive ? `${e.dive[0] * 100}% ${e.dive[1] * 100}%` : "50% 50%", transform: `${from} ${leave} ${mode === "pop" ? `scale(${0.72 + 0.28 * s}) rotate(${(1 - s) * -5}deg)` : ""}`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}><AtCtx.Provider value={{ at: e.at, out }}>{e.n}</AtCtx.Provider></div>;
};
export const Stage: React.FC<{ els: El[] }> = ({ els }) => { const dur = useContext(DurCtx); return <AbsoluteFill>{els.map((e) => <One key={e.id} e={e} dur={dur} />)}</AbsoluteFill>; };

/* ── paper desk behind every scene; the grid moves slower than the pictures ── */
export const Desk: React.FC = () => { const t = useCurrentFrame() / useVideoConfig().fps, x = Math.sin(t * 0.11) * 26, y = Math.cos(t * 0.09) * 18; return <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
  <div style={{ position: "absolute", inset: -60, transform: `translate(${x}px,${y}px)`, backgroundImage: `linear-gradient(${GRID} 1.5px, transparent 1.5px), linear-gradient(90deg, ${GRID} 1.5px, transparent 1.5px)`, backgroundSize: "60px 60px" }} />
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 78% 78% at 50% 48%, transparent 58%, rgba(110,90,55,0.13) 100%)" }} />
</AbsoluteFill>; };
/** 3 % paper grain, locked to the page so it stays crisp in the compressed file */
export const Grain: React.FC = () => <AbsoluteFill style={{ backgroundImage: `url(${staticFile("tardigrades2/grain.png")})`, opacity: 0.1, pointerEvents: "none" }} />;

/* ── pictures: always whole, resting inside their own box ── */
export const RATIO = Object.fromEntries(Object.entries(ART).map(([k, v]) => [k, v.r])) as Record<keyof typeof ART, number>;
export const Pic: React.FC<{ n: keyof typeof ART; flip?: boolean; dark?: number; style?: React.CSSProperties }> = ({ n, flip, dark, style }) => <Img src={staticFile(`tardigrades2/${n}.webp`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", transform: flip ? "scaleX(-1)" : undefined, filter: dark ? `brightness(${1 - dark})` : undefined, ...style }} />;
/** a cut-out with a slow push towards the viewer and a little drift; it ends the push at 100 % of its box, never beyond */
export const Art: React.FC<{ n: keyof typeof ART; flip?: boolean; dark?: number; seed?: number; sway?: number }> = ({ n, flip, dark, seed = 0, sway = 1 }) => { const { l, life } = useS(), z = 0.93 + 0.055 * Pn(l, 0, Math.min(12, life)); return <div style={{ position: "absolute", inset: 0, transform: `translate(${Math.sin(l * 0.9 + seed) * 4 * sway}px,${Math.sin(l * 0.7 + seed) * 5 * sway}px) scale(${z}) rotate(${Math.sin(l * 0.5 + seed) * 0.5 * sway}deg)` }}><Pic n={n} flip={flip} dark={dark} /></div>; };

/* ── type ── */
/** headline: words rise out of a mask one after another; `hi` words get a yellow highlighter sweep */
export const Hd: React.FC<{ t: string; s?: number; hi?: string; c?: string; a?: "left" | "center" | "right"; hiAt?: number; step?: number }> = ({ t: text, s = 78, hi, c = INK, a = "left", hiAt = 0.45, step = 0.07 }) => { const { l } = useS(), H = hi?.split(" ") ?? []; let k = 0;
  return <div style={{ position: "absolute", inset: 0, fontFamily: SANS, fontWeight: 900, fontSize: s, lineHeight: 1.14, letterSpacing: -s * 0.022, color: c, textAlign: a, whiteSpace: "nowrap" }}>{text.split("\n").map((ln, i) => { const ws = ln.split(" "); return <div key={i} style={{ display: "flex", justifyContent: a === "left" ? "flex-start" : a === "right" ? "flex-end" : "center" }}>{ws.map((w, j) => { const n = k++, p = E(l, n * step, 0.7), on = H.includes(w), next = on && H.includes(ws[j + 1]), sw = Pn(l, hiAt + n * 0.05, 0.5); return <span key={j} style={{ position: "relative", display: "inline-block", overflow: "hidden", marginRight: j < ws.length - 1 ? s * 0.02 : 0, padding: `0 ${s * 0.115}px`, marginLeft: j ? 0 : a === "left" ? -s * 0.115 : 0 }}>{on && <span style={{ position: "absolute", left: 0, right: next ? -s * 0.1 : 0, top: "12%", bottom: "8%", background: YEL, transformOrigin: "0 50%", transform: `scaleX(${sw})` }} />}<span style={{ position: "relative", display: "inline-block", transform: `translateY(${(1 - p) * 110}%)` }}>{w}</span></span>; })}</div>; })}</div>; };
export const Mono: React.FC<{ t: string; s?: number; c?: string; a?: "left" | "center" | "right"; w?: number }> = ({ t: text, s = 30, c = MUTED, a = "left", w = 600 }) => <div style={{ position: "absolute", inset: 0, fontFamily: MONO, fontWeight: w, fontSize: s, lineHeight: 1.35, letterSpacing: -0.3, color: c, textAlign: a, whiteSpace: "pre" }}>{text}</div>;
/** a paper label with a coloured edge, centred in its box */
export const Tag: React.FC<{ t: string; c?: string; s?: number; dark?: boolean }> = ({ t: text, c = CYAN, s = 32, dark }) => <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ background: dark ? INK : CARD, color: dark ? "#FFF" : INK, borderLeft: `8px solid ${c}`, padding: `${s * 0.3}px ${s * 0.7}px`, fontFamily: SANS, fontWeight: 800, fontSize: s, lineHeight: 1.2, whiteSpace: "nowrap", boxShadow: "0 8px 20px rgba(26,29,32,0.18)" }}>{text}</div></div>;
/** chapter chip, top left, there for the whole scene */
export const Chip: React.FC<{ n: number; t: string }> = ({ n, t: text }) => { const { l } = useS(), p = E(l, 0.05, 0.7); return <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 18, fontFamily: MONO, fontWeight: 700, fontSize: 25, whiteSpace: "nowrap" }}><span style={{ background: INK, color: PAPER, padding: "5px 13px" }}>{String(n).padStart(2, "0")}</span><span style={{ color: INK, letterSpacing: 1.5, clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` }}>{text}</span></div>; };
export const useCount = (from: number, to: number, at: number, d = 1.2) => { const { t } = useS(); return lerp(from, to, E(t, at, d)); };
export const Num: React.FC<{ from?: number; to: number; at: number; d?: number; pre?: string; suf?: string; dp?: number; s?: number; c?: string; a?: "left" | "center" }> = ({ from = 0, to, at, d, pre = "", suf = "", dp = 0, s = 150, c = INK, a = "left" }) => { const v = useCount(from, to, at, d); return <div style={{ position: "absolute", inset: 0, fontFamily: SANS, fontWeight: 900, fontSize: s, lineHeight: 1.08, letterSpacing: -s * 0.035, color: c, textAlign: a, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>{pre}{Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp })}{suf}</div>; };

/* ── svg pieces; coordinates are the box's own pixels ── */
export const Svg: React.FC<{ w: number; h: number; children: React.ReactNode }> = ({ w, h, children }) => <svg viewBox={`0 0 ${w} ${h}`} width="100%" height="100%" style={{ position: "absolute", inset: 0, overflow: "visible" }}>{children}</svg>;
/** a dashed line that draws itself: a solid mask is revealed with stroke-dashoffset, so the dashes stay even */
export const Dash: React.FC<{ d: string; at: number; dur?: number; c?: string; w?: number; id: string; dash?: string }> = ({ d, at, dur = 0.8, c = INK, w = 4, id, dash = "14 11" }) => { const { t } = useS(), p = Pn(t, at, dur); if (p <= 0) return null; return <g fill="none"><mask id={id} maskUnits="userSpaceOnUse" x={-2000} y={-2000} width={6000} height={6000}><path d={d} pathLength={1} stroke="#FFF" strokeWidth={w * 4} strokeDasharray="1 1" strokeDashoffset={1 - p} fill="none" /></mask><path d={d} stroke={c} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" mask={`url(#${id})`} /></g>; };
export const Line: React.FC<{ d: string; at: number; dur?: number; c?: string; w?: number; fill?: string }> = ({ d, at, dur = 0.8, c = INK, w = 4, fill = "none" }) => { const { t } = useS(), p = Pn(t, at, dur); return p <= 0 ? null : <path d={d} fill={fill} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />; };
/** leader: dashed line from a label to a dot on the picture; the dot pulses */
export const Lead: React.FC<{ d: string; to: [number, number]; at: number; c?: string; id: string }> = ({ d, to, at, c = INK, id }) => { const { t } = useS(), k = Sp(t, at + 0.65), pu = ((t - at - 1) % 1.8) / 1.8; return <><Dash d={d} at={at} c="#FFF" w={9} id={`${id}w`} dash="1 0" /><Dash d={d} at={at} c={c} id={id} />{k > 0 && <><circle cx={to[0]} cy={to[1]} r={11 * k} fill={c} stroke="#FFF" strokeWidth={4} />{pu > 0 && <circle cx={to[0]} cy={to[1]} r={11 + 30 * OUT(pu)} fill="none" stroke={c} strokeWidth={3} opacity={1 - pu} />}</>}</>; };
export const Tx: React.FC<{ x: number; y: number; s?: number; c?: string; a?: "start" | "middle" | "end"; w?: number; o?: number; mono?: boolean; children: React.ReactNode }> = ({ x, y, s = 30, c = INK, a = "middle", w = 700, o = 1, mono, children }) => <text x={x} y={y} fontSize={s} fontFamily={mono ? MONO : SANS} fontWeight={w} fill={c} textAnchor={a} opacity={o}>{children}</text>;
