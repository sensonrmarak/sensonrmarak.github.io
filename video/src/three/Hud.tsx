import React from "react";
import { AbsoluteFill } from "remotion";
import { ChannelLogo } from "../meghalaya/components";
import { SANS, clamp01, ramp, useT } from "../stepwell/theme";

/* Minimal architectural HUD: dark-slate glass, gold hairlines, corners only. */
export const AU = "#D4AF37", IVORY = "#F4EFE4";
type Corner = "tl" | "tr" | "bl";
const POS: Record<Corner, React.CSSProperties> = { tl: { left: 56, top: 52, alignItems: "flex-start" }, tr: { right: 56, top: 52, alignItems: "flex-end" }, bl: { left: 56, bottom: 52, alignItems: "flex-start" } };
/** stack of panels in one corner */
export const Dock: React.FC<{ c: Corner; children: React.ReactNode }> = ({ c, children }) => <div style={{ position: "absolute", display: "flex", flexDirection: "column", gap: 16, ...POS[c] }}>{children}</div>;
export const Panel: React.FC<{ at: number; out?: number; k: string; v: React.ReactNode; sub?: React.ReactNode; size?: number; color?: string; right?: boolean; dot?: string }> = ({ at, out, k, v, sub, size = 40, color = IVORY, right, dot }) => {
  const { t } = useT(); if (t < at || (out !== undefined && t > out + 0.4)) return null;
  const p = ramp(t, at, 0.45), w = ramp(t, at, 0.7), o = p * (out === undefined ? 1 : 1 - ramp(t, out, 0.35));
  const tick = (s: React.CSSProperties) => <div style={{ position: "absolute", width: 12, height: 12, borderColor: AU, borderStyle: "solid", borderWidth: 0, ...s }} />;
  return <div style={{ position: "relative", background: "rgba(15,20,26,0.75)", padding: "16px 26px 18px", maxWidth: 900, fontFamily: SANS, color: IVORY, textAlign: right ? "right" : "left", opacity: o, clipPath: `inset(-8px ${right ? -8 : (1 - w) * 100 - 8 * w}% -8px ${right ? (1 - w) * 100 - 8 * w : -8}%)`, border: `1px solid ${AU}` }}>
    {tick({ left: -4, top: -4, borderLeftWidth: 3, borderTopWidth: 3 })}{tick({ right: -4, bottom: -4, borderRightWidth: 3, borderBottomWidth: 3 })}
    <div style={{ fontWeight: 600, fontSize: 19, letterSpacing: 4, color: AU, whiteSpace: "nowrap" }}>{dot && <span style={{ display: "inline-block", width: 13, height: 13, borderRadius: 7, background: dot, marginRight: 12, boxShadow: `0 0 12px ${dot}` }} />}{k}</div>
    <div style={{ fontWeight: 700, fontSize: size, lineHeight: 1.14, whiteSpace: "nowrap", color, marginTop: 4, fontVariantNumeric: "tabular-nums" }}>{v}</div>
    {sub && <div style={{ fontWeight: 400, fontSize: 23, lineHeight: 1.3, color: "#CFC8B8", marginTop: 5 }}>{sub}</div>}
  </div>;
};
export const Num: React.FC<{ at: number; dur?: number; from?: number; to: number; pre?: string; suf?: string }> = ({ at, dur = 1.4, from = 0, to, pre = "", suf = "" }) => { const { t } = useT(), p = ramp(t, at, dur); return <>{pre}{Math.round(from + (to - from) * p).toLocaleString("en-US")}{suf}</>; };
/** vertical depth / level scale for the right edge */
export const Scale: React.FC<{ at: number; v: number; top: string; bottom: string; label: string; n?: number; color?: string }> = ({ at, v, top, bottom, label, n = 8, color = "#38D6EE" }) => { const { t } = useT(), h = 330; return <div style={{ position: "absolute", right: 56, top: 52, opacity: ramp(t, at, 0.5), background: "rgba(15,20,26,0.75)", border: `1px solid ${AU}`, padding: "14px 20px", fontFamily: SANS, color: IVORY, fontSize: 20, fontWeight: 600, textAlign: "right", letterSpacing: 1 }}>{top}<svg width={128} height={h} style={{ display: "block", overflow: "visible" }}>
  <line x1={120} x2={120} y1={8} y2={h - 8} stroke={AU} strokeWidth={1.5} />{Array.from({ length: n }, (_, i) => <line key={i} x1={i % 7 ? 110 : 100} x2={120} y1={8 + ((h - 16) * i) / (n - 1)} y2={8 + ((h - 16) * i) / (n - 1)} stroke={AU} strokeWidth={1.5} />)}
  <g transform={`translate(0 ${8 + (h - 16) * clamp01(v)})`}><path d="M122 0 L104 -9 V9Z" fill={color} /><text x={96} y={7} textAnchor="end" fill={color} fontFamily={SANS} fontWeight={800} fontSize={21}>{label}</text></g></svg>{bottom}</div>; };
/** lens vignette + short dip between scenes + HUD layer + logo */
export const Cinema: React.FC<{ dur: number; world: React.ReactNode; hudOut?: number; hideLogo?: number; dark?: number; children?: React.ReactNode }> = ({ dur, world, hudOut, hideLogo, dark = 0, children }) => {
  const { t } = useT(), dip = Math.max(1 - ramp(t, 0, 0.35), ramp(t, dur - 0.22, 0.2) * 0.9);
  return <AbsoluteFill style={{ background: "#12161C" }}>{world}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 78% 78% at 50% 48%, transparent 55%, rgba(8,10,14,0.55) 100%)" }} />
    {dark > 0 && <AbsoluteFill style={{ background: `rgba(10,13,18,${dark})` }} />}
    {dip > 0 && <AbsoluteFill style={{ background: "#0B0E12", opacity: dip }} />}
    <AbsoluteFill style={{ opacity: hudOut === undefined ? 1 : 1 - ramp(t, hudOut, 0.4) }}>{children}</AbsoluteFill>
    {(hideLogo === undefined || t < hideLogo) && <ChannelLogo />}
  </AbsoluteFill>;
};
