import React from "react";
import { CARD, EMERALD, INK, RUST, SANS, SERIF, SNAP, YELLOW, clamp01, lerp, paperFloat, ramp, useT } from "./motion";
import { HighlighterSweep } from "./HighlighterSweep";

const BOUNCE = { mass: 0.8, damping: 8, stiffness: 200 };

/** circular rubber-stamp badge: text around the rim, big centre line; slams in with a bounce and keeps a slight wobble */
export const StampBadge: React.FC<{ at: number; x: number; y: number; ring: string; center: string[]; color?: string; d?: number; out?: number; rot?: number }> = ({ at, x, y, ring, center, color = EMERALD, d = 380, out, rot = -10 }) => {
  const { t, f, sp } = useT();
  if (t < at) return null;
  const p = sp(at, BOUNCE);
  const o = (out !== undefined ? 1 - ramp(t, out, 0.3) : 1) * clamp01((t - at) * 8);
  const r = d / 2, id = `sb${Math.round(at * 100)}${Math.round(x)}`;
  const fl = paperFloat(f, x, 0.8);
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: d, height: d, opacity: o, transform: `scale(${lerp(2.3, 1, p)}) rotate(${rot + (1 - p) * 25 + fl.rot}deg)`, filter: "drop-shadow(0 10px 18px rgba(0,0,0,0.25))" }}>
      <svg width={d} height={d} viewBox={`0 0 ${d} ${d}`}>
        <defs><path id={id} d={`M${r} ${r} m${-(r - 46)} 0 a${r - 46} ${r - 46} 0 1 1 ${2 * (r - 46)} 0 a${r - 46} ${r - 46} 0 1 1 ${-2 * (r - 46)} 0`} /></defs>
        <circle cx={r} cy={r} r={r - 6} fill={CARD} stroke={color} strokeWidth={9} />
        <circle cx={r} cy={r} r={r - 22} fill="none" stroke={color} strokeWidth={3} />
        <circle cx={r} cy={r} r={r * 0.56} fill="none" stroke={color} strokeWidth={3} strokeDasharray="6 6" />
        <text fill={color} fontFamily={SANS} fontWeight={800} fontSize={d * 0.062} letterSpacing={d * 0.012}><textPath href={`#${id}`} startOffset="0">{ring}</textPath></text>
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color, fontFamily: SANS, fontWeight: 900, textAlign: "center", lineHeight: 1.0 }}>
        {center.map((c, i) => <div key={i} style={{ fontSize: Math.min(i === 0 ? d * 0.19 : d * 0.075, (d * (i === 0 ? 0.6 : 0.56)) / (c.length * 0.64)), letterSpacing: i === 0 ? -1 : 2, marginTop: i ? 6 : 0 }}>{c}</div>)}
      </div>
    </div>
  );
};

/** rectangular ink stamp that slams down */
export const InkStamp: React.FC<{ at: number; x: number; y: number; lines: string[]; color?: string; size?: number; rot?: number; out?: number }> = ({ at, x, y, lines, color = RUST, size = 70, rot = -7, out }) => {
  const { t, sp } = useT();
  if (t < at) return null;
  const p = sp(at, BOUNCE);
  const o = clamp01((t - at) * 7) * (out !== undefined ? 1 - ramp(t, out, 0.3) : 1);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${lerp(2.6, 1, p)})`, opacity: o, border: `8px solid ${color}`, outline: `3px solid ${color}`, outlineOffset: 6, padding: "14px 38px", color, fontFamily: SANS, fontWeight: 900, textAlign: "center", background: "rgba(249,247,241,0.94)", whiteSpace: "nowrap", boxShadow: "0 12px 26px rgba(0,0,0,0.25)" }}>
      {lines.map((l, i) => <div key={i} style={{ fontSize: size, letterSpacing: 2, lineHeight: 1.1 }}>{l}</div>)}
    </div>
  );
};

/** bouncing emerald stat pill */
export const Pill: React.FC<{ at: number; x: number; y: number; big: string; small: string; color?: string; out?: number; size?: number }> = ({ at, x, y, big, small, color = EMERALD, out, size = 52 }) => {
  const { t, f, sp } = useT();
  if (t < at) return null;
  const p = sp(at, BOUNCE);
  const o = clamp01((t - at) * 6) * (out !== undefined ? 1 - ramp(t, out, 0.3) : 1);
  const fl = paperFloat(f, x * 0.01, 0.9);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${p}) rotate(${fl.rot}deg) translateY(${fl.y}px)`, opacity: o, background: color, color: CARD, borderRadius: 999, padding: `${size * 0.22}px ${size * 0.6}px`, boxShadow: `0 0 0 5px ${CARD}, 0 14px 28px rgba(0,0,0,0.28)`, display: "flex", alignItems: "baseline", gap: 14, whiteSpace: "nowrap" }}>
      <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: size }}>{big}</span>
      <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: size * 0.48, letterSpacing: 1 }}>{small}</span>
    </div>
  );
};

/** naturalist / definition card that snaps in from a side */
export const InfoCard: React.FC<{
  at: number; x: number; y: number; w: number; kicker?: string; title: React.ReactNode; sub?: React.ReactNode; body?: React.ReactNode;
  from?: "left" | "right" | "up" | "down"; out?: number; accent?: string; titleSize?: number; italic?: boolean; rot?: number; dark?: boolean;
}> = ({ at, x, y, w, kicker, title, sub, body, from = "left", out, accent = EMERALD, titleSize = 60, italic, rot = -1.5, dark }) => {
  const { t, f, sp } = useT();
  if (t < at) return null;
  const p = sp(at, SNAP);
  const off = (1 - p) * 900;
  const tr = from === "left" ? `translateX(${-off}px)` : from === "right" ? `translateX(${off}px)` : from === "up" ? `translateY(${-off}px)` : `translateY(${off}px)`;
  const o = out !== undefined ? 1 - ramp(t, out, 0.3) : 1;
  const fl = paperFloat(f, y * 0.01, 0.7);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `${tr} rotate(${rot + fl.rot + (1 - Math.min(1, p)) * 6}deg)`, opacity: o, background: dark ? INK : CARD, boxShadow: "0 0 0 6px #FFFFFF, 0 18px 36px rgba(0,0,0,0.26)", padding: "30px 38px 34px" }}>
      {kicker && <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 22, letterSpacing: 5, color: dark ? YELLOW : accent, textTransform: "uppercase" }}>{kicker}</div>}
      <div style={{ fontFamily: SERIF, fontWeight: 700, fontStyle: italic ? "italic" : "normal", fontSize: titleSize, lineHeight: 1.08, color: dark ? CARD : INK, marginTop: kicker ? 10 : 0 }}>{title}</div>
      {sub && <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: titleSize * 0.55, color: dark ? "#E9F2E3" : accent, marginTop: 10 }}>{sub}</div>}
      {body && <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 28, lineHeight: 1.4, color: dark ? "#E8E4D8" : INK, marginTop: 14 }}>{body}</div>}
    </div>
  );
};

export { HighlighterSweep };
