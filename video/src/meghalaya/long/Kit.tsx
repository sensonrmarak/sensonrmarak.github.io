import React from "react";
import { useClock } from "../components";
import { CARD, EMERALD, INK, OCHRE, RUST, SAGE, SANS, SERIF, clamp01, lerp, outOf, ramp } from "./theme";
import { Leaf } from "./BotanicalCallout";

const paper = { background: CARD, boxShadow: "0 12px 28px rgba(0,0,0,0.28)", border: "4px solid #F9F7F1", outline: `1.5px solid ${INK}`, outlineOffset: -9 } as const;

/** naturalist field-guide card: kicker, serif title, sub line; slides in from a side */
export const FieldCard: React.FC<{
  at: number; x: number; y: number; w: number; kicker?: string; title: React.ReactNode; sub?: React.ReactNode; body?: React.ReactNode;
  from?: "left" | "right" | "up" | "down"; out?: number; accent?: string; titleSize?: number; italic?: boolean; rot?: number;
}> = ({ at, x, y, w, kicker, title, sub, body, from = "right", out, accent = EMERALD, titleSize = 46, italic, rot = -0.6 }) => {
  const { t, spr } = useClock();
  const p = spr(at);
  if (p <= 0) return null;
  const off = (1 - p) * 140;
  const tr = from === "left" ? `translateX(${-off}px)` : from === "right" ? `translateX(${off}px)` : from === "up" ? `translateY(${-off}px)` : `translateY(${off}px)`;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, ...paper, padding: "22px 30px 24px", transform: `${tr} rotate(${rot + (1 - p) * 3}deg)`, opacity: clamp01(p * 1.6) * outOf(t, out) }}>
      {kicker && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: SANS, fontWeight: 700, fontSize: 18, letterSpacing: 4, color: accent, textTransform: "uppercase" }}>
          <svg width={26} height={18} viewBox="-2 -9 28 18"><Leaf x={0} y={0} a={0} color={accent} /></svg>
          {kicker}
        </div>
      )}
      <div style={{ fontFamily: SERIF, fontWeight: 700, fontStyle: italic ? "italic" : "normal", fontSize: titleSize, lineHeight: 1.12, color: INK, marginTop: kicker ? 8 : 0 }}>{title}</div>
      {sub && <div style={{ fontFamily: SERIF, fontWeight: 500, fontSize: titleSize * 0.6, color: accent, marginTop: 6 }}>{sub}</div>}
      {body && <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 24, lineHeight: 1.4, color: INK, marginTop: 12, opacity: 0.88 }}>{body}</div>}
    </div>
  );
};

/** small paper label tag */
export const Tag: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; color?: string; size?: number; out?: number; rot?: number; serif?: boolean; align?: "left" | "center" | "right"; icon?: boolean }> = ({ at, x, y, children, color = EMERALD, size = 30, out, rot = -1, serif = true, align = "left", icon = true }) => {
  const { t, spr } = useClock();
  const p = spr(at);
  if (p <= 0) return null;
  const tx = align === "center" ? "-50%" : align === "right" ? "-100%" : "0";
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(${tx}, ${(1 - p) * 18}px) rotate(${rot}deg) scale(${0.85 + 0.15 * p})`, opacity: clamp01(p * 1.6) * outOf(t, out), background: CARD, borderLeft: `7px solid ${color}`, boxShadow: "0 8px 20px rgba(0,0,0,0.25)", padding: "9px 20px 10px 14px", display: "flex", alignItems: "center", gap: 10, whiteSpace: "nowrap" }}>
      {icon && <svg width={24} height={16} viewBox="-2 -9 28 18"><Leaf x={0} y={0} a={-20} color={color} /></svg>}
      <span style={{ fontFamily: serif ? SERIF : SANS, fontWeight: serif ? 600 : 700, fontSize: size, color: INK, letterSpacing: serif ? 0 : 0.6 }}>{children}</span>
    </div>
  );
};

/** rubber stamp that slams down with overshoot and a faint ink bleed */
export const Stamp: React.FC<{ at: number; x: number; y: number; lines: string[]; color?: string; size?: number; rot?: number; out?: number }> = ({ at, x, y, lines, color = RUST, size = 64, rot = -7, out }) => {
  const { t, spr } = useClock();
  if (t < at) return null;
  const p = spr(at);
  const sc = lerp(2.4, 1, Math.min(1, p));
  const o = clamp01((t - at) * 6) * outOf(t, out);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`, opacity: o * 0.94, border: `7px solid ${color}`, outline: `2.5px solid ${color}`, outlineOffset: 5, padding: "12px 34px", color, fontFamily: SANS, fontWeight: 800, textAlign: "center", background: "rgba(249,247,241,0.93)", whiteSpace: "nowrap" }}>
      {lines.map((l, i) => <div key={i} style={{ fontSize: i === 0 && lines.length > 1 ? size * 0.42 : size, letterSpacing: i === 0 && lines.length > 1 ? 6 : 2, lineHeight: 1.15 }}>{l}</div>)}
    </div>
  );
};

/** live counter: ticks a number up with an ease-out */
export const Counter: React.FC<{ at: number; to: number; dur?: number; suffix?: string; prefix?: string; size?: number; color?: string; done?: string; style?: React.CSSProperties }> = ({ at, to, dur = 2.2, suffix = "", prefix = "", size = 96, color = INK, done, style }) => {
  const { t } = useClock();
  const p = clamp01((t - at) / dur);
  const v = Math.round(to * (1 - Math.pow(1 - p, 3)));
  return <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, color, fontVariantNumeric: "tabular-nums", letterSpacing: -1, ...style }}>{p >= 1 && done ? done : `${prefix}${v.toLocaleString("en-US")}${suffix}`}</span>;
};

/** circular magnifier ring that closes in on a point, with a handle */
export const MagnifierRing: React.FC<{ at: number; x: number; y: number; r?: number; color?: string; out?: number; handle?: boolean }> = ({ at, x, y, r = 80, color = "#FFFFFF", out, handle = true }) => {
  const { t, spr } = useClock();
  const p = spr(at);
  if (p <= 0) return null;
  const rr = r * lerp(2.2, 1, Math.min(p, 1.2));
  const pulse = (t - at) % 2.2 / 2.2;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: clamp01(p * 1.5) * outOf(t, out) }}>
      <circle cx={x} cy={y} r={rr} fill="rgba(255,255,255,0.08)" stroke={INK} strokeWidth={9} opacity={0.35} />
      <circle cx={x} cy={y} r={rr} fill="none" stroke={color} strokeWidth={6} />
      <circle cx={x} cy={y} r={rr + 18 * pulse} fill="none" stroke={color} strokeWidth={3} opacity={(1 - pulse) * 0.7} />
      {handle && <line x1={x + rr * 0.71} y1={y + rr * 0.71} x2={x + rr * 0.71 + 60} y2={y + rr * 0.71 + 60} stroke={color} strokeWidth={14} strokeLinecap="round" />}
    </svg>
  );
};

/** concentric rings pulsing outward from a point (cell-wall growth, stress waves) */
export const PulseRings: React.FC<{ at: number; x: number; y: number; r?: number; color?: string; out?: number; period?: number; rx?: number }> = ({ at, x, y, r = 160, color = EMERALD, out, period = 1.8, rx = 1 }) => {
  const { t } = useClock();
  if (t < at) return null;
  const o = clamp01((t - at) * 2) * outOf(t, out);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: o }}>
      {[0, 1, 2].map((i) => {
        const k = (((t - at) / period + i / 3) % 1);
        return <ellipse key={i} cx={x} cy={y} rx={r * k * rx} ry={r * k} fill="none" stroke={color} strokeWidth={6 - 4 * k} opacity={(1 - k) * 0.9} />;
      })}
      <circle cx={x} cy={y} r={9} fill={OCHRE} stroke={CARD} strokeWidth={3} />
    </svg>
  );
};

/** dashed directional flow lines that stream along a quadratic path */
export const FlowLines: React.FC<{ at: number; paths: [number, number, number, number, number, number][]; color?: string; out?: number; width?: number; speed?: number }> = ({ at, paths, color = EMERALD, out, width = 6, speed = 90 }) => {
  const { t } = useClock();
  const p = ramp(t, at, 1.0);
  if (p <= 0) return null;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: outOf(t, out) }}>
      <defs><marker id={`fl${at}`} markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill={color} /></marker></defs>
      {paths.map(([x0, y0, cx, cy, x1, y1], i) => (
        <g key={i}>
          <path d={`M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}`} fill="none" stroke="#F9F7F1" strokeWidth={width + 4} strokeDasharray="22 16" strokeDashoffset={-(t - at) * speed - i * 9} strokeLinecap="round" opacity={0.7 * p} pathLength={undefined} />
          <path d={`M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}`} fill="none" stroke={color} strokeWidth={width} strokeDasharray="22 16" strokeDashoffset={-(t - at) * speed - i * 9} strokeLinecap="round" opacity={p} markerEnd={`url(#fl${at})`} />
        </g>
      ))}
    </svg>
  );
};

/** bold downward pulse arrow (pressure) that repeats */
export const PressArrow: React.FC<{ at: number; x: number; y: number; len?: number; color?: string; out?: number; phase?: number }> = ({ at, x, y, len = 70, color = EMERALD, out, phase = 0 }) => {
  const { t } = useClock();
  if (t < at) return null;
  const k = (((t - at) / 1.2 + phase) % 1);
  const press = Math.sin(k * Math.PI);
  const o = clamp01((t - at) * 2) * outOf(t, out);
  return (
    <svg width={60} height={len + 30} style={{ position: "absolute", left: x - 30, top: y + press * 14, overflow: "visible", opacity: o }}>
      <path d={`M30 0 L30 ${len - 18}`} stroke={CARD} strokeWidth={16} strokeLinecap="round" />
      <path d={`M30 0 L30 ${len - 18}`} stroke={color} strokeWidth={10} strokeLinecap="round" />
      <path d={`M8 ${len - 26} L30 ${len} L52 ${len - 26} Z`} fill={color} stroke={CARD} strokeWidth={3} strokeLinejoin="round" />
    </svg>
  );
};

/** architectural span ruler that stretches out from its centre */
export const SpanRuler: React.FC<{ at: number; x0: number; x1: number; y: number; label: string; color?: string; dur?: number; out?: number }> = ({ at, x0, x1, y, label, color = INK, dur = 1.6, out }) => {
  const { t } = useClock();
  const p = ramp(t, at, dur);
  if (p <= 0) return null;
  const cx = (x0 + x1) / 2, hw = ((x1 - x0) / 2) * p;
  const a = cx - hw, b = cx + hw;
  const ticks = 20;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: outOf(t, out) }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <rect x={a} y={y - 26} width={b - a} height={52} fill="rgba(249,247,241,0.78)" />
        <line x1={a} y1={y} x2={b} y2={y} stroke={color} strokeWidth={4} />
        <path d={`M${a + 22} ${y - 13} L${a} ${y} L${a + 22} ${y + 13}`} fill="none" stroke={color} strokeWidth={4} />
        <path d={`M${b - 22} ${y - 13} L${b} ${y} L${b - 22} ${y + 13}`} fill="none" stroke={color} strokeWidth={4} />
        <line x1={a} y1={y - 30} x2={a} y2={y + 30} stroke={color} strokeWidth={3} />
        <line x1={b} y1={y - 30} x2={b} y2={y + 30} stroke={color} strokeWidth={3} />
        {Array.from({ length: ticks + 1 }, (_, i) => {
          const x = x0 + ((x1 - x0) * i) / ticks;
          if (x < a || x > b) return null;
          return <line key={i} x1={x} y1={y + 6} x2={x} y2={y + (i % 5 ? 14 : 24)} stroke={color} strokeWidth={2} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: cx, top: y - 82, transform: `translateX(-50%) scale(${0.7 + 0.3 * p})`, opacity: clamp01((p - 0.4) * 2), background: INK, color: CARD, fontFamily: SANS, fontWeight: 800, fontSize: 38, letterSpacing: 2, padding: "6px 22px", whiteSpace: "nowrap" }}>{label}</div>
    </div>
  );
};

/** vertical blueprint divider that draws top-to-bottom with dimension ticks */
export const BlueprintDivider: React.FC<{ at: number; x: number; y0?: number; y1?: number; color?: string; out?: number }> = ({ at, x, y0 = 40, y1 = 1040, color = INK, out }) => {
  const { t } = useClock();
  const p = ramp(t, at, 1.4);
  if (p <= 0) return null;
  const y = y0 + (y1 - y0) * p;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: outOf(t, out) }}>
      <rect x={x - 9} y={y0} width={18} height={y - y0} fill="#F9F7F1" opacity={0.85} />
      <line x1={x} y1={y0} x2={x} y2={y} stroke={color} strokeWidth={3} strokeDasharray="18 8 4 8" />
      {Array.from({ length: 21 }, (_, i) => {
        const yy = y0 + ((y1 - y0) * i) / 20;
        return yy <= y ? <line key={i} x1={x - (i % 5 ? 8 : 16)} y1={yy} x2={x + (i % 5 ? 8 : 16)} y2={yy} stroke={color} strokeWidth={2} /> : null;
      })}
      <circle cx={x} cy={y} r={7} fill={OCHRE} stroke={color} strokeWidth={2} />
    </svg>
  );
};

/** botanical pin marker that drops in */
export const Pin: React.FC<{ at: number; x: number; y: number; label: string; sub?: string; side?: "left" | "right"; color?: string; out?: number }> = ({ at, x, y, label, sub, side = "right", color = EMERALD, out }) => {
  const { t, spr } = useClock();
  const p = spr(at);
  if (p <= 0) return null;
  const lp = ramp(t, at + 0.3, 0.5);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, opacity: outOf(t, out) }}>
      <svg width={64} height={86} viewBox="-32 -80 64 86" style={{ position: "absolute", left: x - 32, top: y - 80 - (1 - Math.min(p, 1)) * 60, overflow: "visible" }}>
        <ellipse cx={0} cy={2} rx={14 * p} ry={5 * p} fill="rgba(0,0,0,0.3)" />
        <path d="M0 0 C-6 -18 -26 -30 -26 -50 C-26 -66 -14 -76 0 -76 C14 -76 26 -66 26 -50 C26 -30 6 -18 0 0 Z" fill={color} stroke={CARD} strokeWidth={4} />
        <g transform="translate(-11 -50)"><Leaf x={0} y={0} a={-25} s={0.95} color="#E9F2E3" /></g>
      </svg>
      <div style={{ position: "absolute", top: y - 98, left: side === "right" ? x + 30 : undefined, right: side === "left" ? 1920 - x + 30 : undefined, opacity: lp, transform: `translateY(${(1 - lp) * 10}px)`, background: CARD, borderLeft: side === "right" ? `6px solid ${color}` : undefined, borderRight: side === "left" ? `6px solid ${color}` : undefined, boxShadow: "0 6px 16px rgba(0,0,0,0.25)", padding: "6px 16px 8px", whiteSpace: "nowrap", textAlign: side === "left" ? "right" : "left" }}>
        <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 32, color: INK }}>{label}</div>
        {sub && <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 19, color: SAGE, letterSpacing: 1 }}>{sub}</div>}
      </div>
    </div>
  );
};

/** emerald botanical title banner (bottom third) */
export const TitleBanner: React.FC<{ at: number; title: React.ReactNode; sub?: React.ReactNode; y?: number; out?: number }> = ({ at, title, sub, y = 760, out }) => {
  const { t } = useClock();
  const p = ramp(t, at, 1.1);
  if (p <= 0) return null;
  const vine = ramp(t, at + 0.3, 1.4);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p * outOf(t, out), transform: `translateY(${(1 - p) * 30}px)` }}>
      <div style={{ position: "relative", background: "rgba(35,93,58,0.94)", padding: "26px 64px 28px", boxShadow: "0 14px 34px rgba(0,0,0,0.35)", border: `3px solid ${CARD}`, textAlign: "center", maxWidth: 1500 }}>
        <svg width={1500} height={30} style={{ position: "absolute", left: "50%", top: -15, transform: "translateX(-50%)", overflow: "visible" }}>
          {[-1, 1].map((d) => (
            <g key={d} opacity={vine}>
              {[0, 1, 2, 3, 4].map((i) => <Leaf key={i} x={750 + d * (60 + i * 70 * vine)} y={15 + (i % 2 ? -4 : 4)} a={d > 0 ? (i % 2 ? -30 : 30) : 180 + (i % 2 ? 30 : -30)} s={0.9} color={i % 2 ? "#BFD8B8" : OCHRE} />)}
            </g>
          ))}
        </svg>
        <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 60, color: CARD, lineHeight: 1.12 }}>{title}</div>
        {sub && <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: 38, color: "#E9F2E3", marginTop: 8 }}>{sub}</div>}
      </div>
    </div>
  );
};

/** a quick rust "×" strike mark for failure points */
export const FailMark: React.FC<{ at: number; x: number; y: number; s?: number; out?: number }> = ({ at, x, y, s = 1, out }) => {
  const { t, spr } = useClock();
  const p = spr(at);
  if (p <= 0) return null;
  return (
    <svg width={80} height={80} viewBox="-40 -40 80 80" style={{ position: "absolute", left: x - 40, top: y - 40, transform: `scale(${s * Math.min(p, 1.15)})`, opacity: outOf(t, out) }}>
      <circle r={34} fill="rgba(249,247,241,0.85)" stroke={RUST} strokeWidth={5} />
      <path d="M-16 -16 L16 16 M16 -16 L-16 16" stroke={RUST} strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
};

/** lightning / storm flash */
export const Flash: React.FC<{ times: number[] }> = ({ times }) => {
  const { t } = useClock();
  const o = times.reduce((m, a) => Math.max(m, t >= a && t < a + 0.5 ? (t - a < 0.06 ? 1 : t - a < 0.12 ? 0.3 : t - a < 0.18 ? 0.8 : Math.max(0, 1 - (t - a) / 0.5)) : 0), 0);
  return <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", opacity: o * 0.35, mixBlendMode: "screen" }} />;
};

/** slanted rain streaks */
export const Rain: React.FC<{ at?: number; x0?: number; x1?: number; y0?: number; y1?: number; n?: number; out?: number; opacity?: number }> = ({ at = 0, x0 = 0, x1 = 1920, y0 = 0, y1 = 1080, n = 70, out, opacity = 0.35 }) => {
  const { t } = useClock();
  if (t < at) return null;
  const o = clamp01((t - at) * 1.5) * outOf(t, out, 1);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: o * opacity }}>
      {Array.from({ length: n }, (_, i) => {
        const r = Math.sin(i * 91.7) * 1000; const a = r - Math.floor(r);
        const sp = 900 + a * 500;
        const yy = y0 + (((t * sp) + a * 3000) % (y1 - y0));
        const xx = x0 + ((i * 97.3 + a * 200) % (x1 - x0));
        return <line key={i} x1={xx} y1={yy} x2={xx - 10} y2={yy + 34} stroke="#9FB4C2" strokeWidth={2} strokeLinecap="round" />;
      })}
    </svg>
  );
};

export { SAGE };
