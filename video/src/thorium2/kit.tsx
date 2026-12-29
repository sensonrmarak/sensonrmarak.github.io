import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { CameraMotionBlur } from "@remotion/motion-blur";
import { RATIO } from "../thorium/art";
import { E, GOLD, INK, K, LAND, SANS, TEAL, clamp01, lerp, useT } from "../thorium/kit";
import type { TextPreset } from "../components/KineticTextAE";

/* Second thorium film. One rule drives the layout: at most three things on screen — one picture card, one short headline, one large graphic.
   The card is persistent: it glides between the left and right side, turns over to change picture, and leaves when a graphic needs the whole width. */
export type Lay = "L" | "R" | "W" | "M";
export type Shot = { at: number; lay: Lay; pic?: string; k: string; head: string; hi?: string; fx?: TextPreset; body?: React.ReactNode };
export const CW = 1040, WW = 1560; // graphic width beside a card / on its own
const CY = 585, cardX = (l: Lay) => (l === "L" ? 390 : l === "R" ? 1420 : 960);
/** whole picture, never cropped: the largest frame of the picture's own shape that fits its zone */
const size = (pic: string, l: Lay) => { const [zw, zh] = l === "M" ? [1060, 680] : [600, 640], r = RATIO[pic], w = Math.min(zw, (zh - 16) * r + 16); return [w, (w - 16) / r + 16]; };
const Blur: React.FC<{ on: boolean; children: React.ReactNode }> = ({ on, children }) => on ? <CameraMotionBlur samples={8} shutterAngle={180}>{children}</CameraMotionBlur> : <>{children}</>;

const CardIn: React.FC<{ shots: Shot[]; i: number; end: number; inner?: (w: number, h: number) => React.ReactNode }> = ({ shots, i, end, inner }) => {
  const { t, sp } = useT(), s = shots[i], prev = shots[i - 1], next = shots[i + 1], has = (q?: Shot) => !!q && q.lay !== "W" && !!q.pic;
  const show = has(s) ? s : has(prev) ? prev : null; if (!show) return null;
  const off = (l: Lay) => (l === "R" ? 2500 : -640), dt = t - s.at; let x = cardX(show.lay), roll = 0;
  if (!has(s)) { const p = Easing.in(Easing.cubic)(clamp01(dt / 0.3)); if (p >= 1) return null; x = lerp(x, off(show.lay), p); }
  else if (!has(prev)) { const p = sp(s.at + (i ? 0.12 : 0.05), LAND); x = lerp(off(s.lay), x, p); roll = (1 - p) * (s.lay === "R" ? 6 : -6); }
  else x = lerp(cardX(prev.lay), x, E(t, s.at, 0.95));
  // turn over to a new picture: edge-on exactly at the change
  const ta = has(s) && has(prev) && prev.pic !== s.pic && dt < 0.45 ? -90 * Math.pow(1 - dt / 0.45, 3) : 0, tb = next && has(next) && has(s) && next.pic !== s.pic && next.at - t < 0.18 ? 90 * Math.pow(1 - (next.at - t) / 0.18, 2) : 0, flip = ta + tb;
  // slow push-in over the whole stay of one picture, 1.0 → 1.15 relative
  let a = i, b = i; while (a > 0 && shots[a - 1].pic === s.pic && has(shots[a - 1])) a--; while (shots[b + 1] && shots[b + 1].pic === s.pic && has(shots[b + 1])) b++;
  const z0 = shots[a].at, z1 = shots[b + 1]?.at ?? end, zoom = has(s) ? lerp(0.92, 1.058, clamp01((t - z0) / (z1 - z0))) : 1.058;
  const [w, h] = size(show.pic!, show.lay), sh = has(s) ? E(t, s.at + 0.2, 0.6) : 1;
  return <AbsoluteFill><div style={{ position: "absolute", left: x - w / 2, top: CY + Math.sin(t * 0.9) * 3 - h / 2, width: w, height: h, boxSizing: "border-box", border: "8px solid #FFFFFF", borderRadius: 12, overflow: "hidden", background: "#FFF", boxShadow: `0 ${22 * sh}px ${55 * sh}px rgba(24,34,47,0.22), 0 3px 8px rgba(24,34,47,0.18)`, transform: `perspective(1800px) rotateY(${flip + Math.sin(t * 0.55) * 4}deg) rotateX(${Math.sin(t * 0.4 + 1) * 2.5}deg) rotate(${roll - 0.5}deg) scale(${zoom})` }}>
    <Img src={staticFile(`thorium/pic_${show.pic}.jpg`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />{has(s) && inner && <div style={{ position: "absolute", inset: 0 }}>{inner(w - 16, h - 16)}</div>}
    <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 0 1px rgba(24,34,47,0.35)" }} /></div></AbsoluteFill>;
};
export const Film: React.FC<{ shots: Shot[]; end: number; inner?: (w: number, h: number) => React.ReactNode }> = ({ shots, end, inner }) => {
  const { t } = useT(), i = shots.reduce((a, s, j) => (t >= s.at ? j : a), 0), s = shots[i], next = shots[i + 1]?.at ?? end, prev = shots[i - 1], whip = t - s.at < 0.62 && s.lay !== "W" && (!prev || prev.lay === "W");
  const moved = prev && prev.lay !== s.lay, gate = moved ? E(t, s.at + 0.3, 0.35) : 1 /* the graphic waits until the card has cleared its side */, out = 1 - E(t, next - 0.15, 0.15), hOut = shots[i + 1]?.head === s.head ? 1 : out, first = !(prev && prev.head === s.head), from = first ? s.at : prev!.at, col: React.CSSProperties = s.lay === "L" ? { left: 760, width: 1080 } : s.lay === "R" ? { left: 80, width: 1030 } : { left: 120, width: 1680 };
  return <AbsoluteFill>
    <Blur on={whip}><CardIn shots={shots} i={i} end={end} inner={inner} /></Blur>
    {t < end && <><div style={{ position: "absolute", left: 80, top: 52, opacity: hOut, whiteSpace: "nowrap" }}><div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: 4, color: TEAL, opacity: E(t, from + 0.05, 0.5) }}>{s.k}</div><div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "flex-start", width: 1700, height: 96, marginTop: 2, marginLeft: s.fx === "nullDrift" ? 45 : 0 }}><K key={from} at={from + 0.1} out={next + 0.4} text={s.head} preset={s.fx ?? "rampUp"} hi={s.hi} size={76} blur /></div></div>
      {s.body && <div key={s.at} style={{ position: "absolute", top: 215, height: 740, ...col, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", opacity: out * gate, transform: `translateY(${(1 - out) * -14}px)` }}>{s.body}</div>}</>}
  </AbsoluteFill>;
};
/* ── graphics ── */
export const Svg: React.FC<{ w?: number; h: number; children: React.ReactNode }> = ({ w = CW, h, children }) => <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} style={{ display: "block", overflow: "visible", flex: "0 0 auto" }}>{children}</svg>;
/** a very large word or number with one small line under it */
export const Big: React.FC<{ at: number; text: string; sub?: string; subAt?: number; c?: string; size?: number; fx?: TextPreset; hi?: string }> = ({ at, text, sub, subAt, c = INK, size: z = 190, fx = "rampUp", hi }) => { const { t } = useT(), p = E(t, subAt ?? at + 0.45, 0.7); return <div style={{ textAlign: "center", whiteSpace: "nowrap", fontFamily: SANS }}><div style={{ minHeight: z * 1.22 }}><K at={at} text={text} preset={fx} size={z} c={c} hi={hi} /></div>{sub && <div style={{ fontWeight: 700, fontSize: 44, color: INK, opacity: p, transform: `translateY(${(1 - p) * 22}px)`, marginTop: 10 }}>{sub}</div>}</div>; };
/** scale-in with overshoot around a point */
export const Pop: React.FC<{ at: number; x?: number; y?: number; children: React.ReactNode }> = ({ at, x = 0, y = 0, children }) => { const { t, sp } = useT(), s = sp(at, LAND); return t < at ? null : <g transform={`translate(${x} ${y}) scale(${s})`} opacity={clamp01(s * 3)}>{children}</g>; };
/** highlighter bar that sweeps under a label */
export const Sweep: React.FC<{ x: number; y: number; w: number; h?: number; at: number }> = ({ x, y, w, h = 20, at }) => { const { t } = useT(); return <rect x={x} y={y} width={w * E(t, at, 0.7)} height={h} rx={3} fill={GOLD} />; };
export { interpolate };
