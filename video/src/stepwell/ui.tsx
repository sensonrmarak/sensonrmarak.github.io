import React from "react";
import { AbsoluteFill } from "remotion";
import { Kinetic } from "../alphafold/HighlighterSweep";
import { ChannelLogo } from "../meghalaya/components";
import { BlueprintBackground, BlueprintFrame } from "./Background";
import { CARD, GOLD, INK, MUTED, SANS, SERIF, SNAP, clamp01, ramp, useT } from "./theme";

export const COL = 812, LEFT = 900;
/** background, frame, headline track and logo shared by every scene; `out` fades all UI for the finale */
export const Stage: React.FC<{ heads: { at: number; text: string }[]; full?: React.ReactNode; hideLogo?: number; out?: number; size?: number; children?: React.ReactNode }> = ({ heads, full, hideLogo, out, size = 58, children }) => {
  const { t } = useT(), o = out === undefined ? 1 : 1 - ramp(t, out, 0.5);
  return (
    <AbsoluteFill>
      <BlueprintBackground />
      {full}
      <BlueprintFrame />
      <AbsoluteFill style={{ opacity: o }}>
        {heads.map((h, i) => <Kinetic key={i} at={h.at} out={heads[i + 1]?.at} lines={[h.text]} x={80} y={54} size={size} rot={0} accent="#B4532A" />)}
        {children}
      </AbsoluteFill>
      {(hideLogo === undefined || t < hideLogo) && <div style={{ zIndex: 30 }}><ChannelLogo /></div>}
    </AbsoluteFill>
  );
};
/** the brief's non-overlap rule: model and text column side by side in one flex row */
export const Split: React.FC<{ left: React.ReactNode; right: React.ReactNode; flip?: boolean; lw?: number }> = ({ left, right, flip, lw = LEFT }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 172, height: 850, boxSizing: "border-box", display: "flex", flexDirection: flip ? "row-reverse" : "row", justifyContent: "space-between", alignItems: "center", gap: 48, padding: "0 80px" }}>
    <div style={{ width: lw, flex: "0 0 auto", display: "flex", flexDirection: "column", gap: 26, alignItems: "center", ...(flip ? { alignSelf: "flex-start", marginTop: 12 } : {}) }}>{left}</div>
    <div style={{ flex: "1 1 0", minWidth: 0, height: "100%", display: "flex", flexDirection: "column", gap: 24, justifyContent: "center", paddingBottom: flip ? 0 : 110, boxSizing: "border-box" }}>{right}</div>
  </div>
);
/** framed viewport for a 3D canvas */
export const Viewport: React.FC<{ width: number; height: number; children: React.ReactNode }> = ({ width, height, children }) => {
  const { sp } = useT(), p = sp(0, { mass: 1, damping: 20, stiffness: 110 });
  return <div style={{ width, height, position: "relative", overflow: "hidden", borderRadius: 10, boxShadow: `0 0 0 7px #FFF, 0 0 0 9px ${INK}66, 0 26px 44px rgba(60,40,20,0.32)`, background: "#EFE6D2", transform: `scale(${0.94 + 0.06 * p})`, opacity: clamp01(p * 2) }}>{children}</div>;
};
/** architectural telemetry callout */
export const Tele: React.FC<{ at: number; k: string; v: React.ReactNode; sub?: string; c?: string; size?: number; out?: number; icon?: React.ReactNode; style?: React.CSSProperties }> = ({ at, k, v, sub, c = "#0E7490", size = 50, out, icon, style }) => {
  const { t, sp } = useT(), p = sp(at, SNAP), o = (t < at ? 0 : clamp01((t - at) * 6)) * (out === undefined ? 1 : 1 - ramp(t, out, 0.3));
  return (
    <div style={{ boxSizing: "border-box", width: "100%", display: "flex", alignItems: "center", gap: 24, background: CARD, borderLeft: `10px solid ${c}`, outline: `1.5px solid ${INK}55`, outlineOffset: 5, padding: "18px 26px", boxShadow: "0 14px 28px rgba(60,40,20,0.2)", opacity: o, transform: `translateX(${(1 - Math.min(1, p)) * 60}px) scale(${0.9 + 0.1 * p})`, ...style }}>
      {icon && <div style={{ flex: "0 0 auto", width: 92, height: 92 }}>{icon}</div>}
      <div style={{ minWidth: 0, fontFamily: SANS, color: INK }}>
        <div style={{ fontWeight: 800, fontSize: 21, letterSpacing: 3.4, color: MUTED }}>{k}</div>
        <div style={{ fontWeight: 900, fontSize: size, lineHeight: 1.08, color: c }}>{v}</div>
        {sub && <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 26, color: INK, marginTop: 5 }}>{sub}</div>}
      </div>
    </div>
  );
};
/** horizontal strip of small telemetry cells under a model */
export const Strip: React.FC<{ cells: { at: number; k: string; v: React.ReactNode; c?: string }[] }> = ({ cells }) => {
  const { t } = useT();
  return <div style={{ width: "100%", display: "flex", gap: 16 }}>{cells.map((x, i) => <div key={i} style={{ flex: "1 1 0", minWidth: 0, background: CARD, borderTop: `7px solid ${x.c ?? "#0E7490"}`, boxShadow: "0 10px 22px rgba(60,40,20,0.18)", padding: "12px 18px", fontFamily: SANS, opacity: clamp01((t - x.at) * 5), transform: `translateY(${(1 - ramp(t, x.at, 0.35)) * 30}px)` }}>
    <div style={{ fontWeight: 800, fontSize: 18, letterSpacing: 2, color: MUTED, whiteSpace: "nowrap" }}>{x.k}</div><div style={{ fontWeight: 900, fontSize: 32, color: x.c ?? "#0E7490", whiteSpace: "nowrap" }}>{x.v}</div></div>)}</div>;
};
/** rubber / wax style stamp */
export const Stamp: React.FC<{ at: number; lines: string[]; c?: string; rot?: number; size?: number; solid?: boolean; style?: React.CSSProperties }> = ({ at, lines, c = "#B4231A", rot = -7, size = 60, solid, style }) => {
  const { t } = useT(); if (t < at) return null; const p = ramp(t, at, 0.22);
  return <div style={{ display: "inline-block", border: `7px double ${solid ? INK : c}`, background: solid ? GOLD : "rgba(251,249,243,0.94)", color: solid ? INK : c, padding: "14px 30px", fontFamily: SANS, fontWeight: 900, letterSpacing: 2, textAlign: "center", lineHeight: 1.15, boxShadow: "0 14px 26px rgba(40,25,10,0.3)", opacity: p, transform: `rotate(${rot}deg) scale(${1.9 - 0.9 * p})`, ...style }}>
    {lines.map((l, i) => <div key={i} style={{ fontSize: i ? size * 0.52 : size, whiteSpace: "nowrap" }}>{l}</div>)}</div>;
};
/** numbered step card */
export const Step: React.FC<{ at: number; n: number; title: string; sub: string; c: string; last?: boolean }> = ({ at, n, title, sub, c, last }) => {
  const { t } = useT();
  return <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
    <Tele at={at} k={`STEP ${n}`} v={title} sub={sub} c={c} size={43} icon={<div style={{ width: 92, height: 92, borderRadius: "50%", background: c, color: "#FFF", fontFamily: SANS, fontWeight: 900, fontSize: 54, display: "flex", alignItems: "center", justifyContent: "center" }}>{n}</div>} />
    {!last && <svg width={40} height={34} style={{ opacity: ramp(t, at + 0.6, 0.3), marginTop: 8 }}><path d={`M20 0 V20 M7 14 L20 30 L33 14`} stroke={INK} strokeWidth={6} fill="none" transform={`translate(0 ${2 * Math.sin(t * 5)})`} /></svg>}
  </div>;
};
