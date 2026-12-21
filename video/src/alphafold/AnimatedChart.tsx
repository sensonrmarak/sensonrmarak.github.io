import React from "react";
import { CARD, CORAL, CYAN, GOLD, GROW, INK, SANS, SERIF, SNAP, TEAL, clamp01, ramp, useT } from "./theme";

/* every chart / counter grows 0 → 100 % over the first 45 frames (GROW = 1.5 s) of its appearance */

/* All widgets are normal blocks with explicit sizes, so they drop into flex columns and never overlap. */

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

/** white-bordered paper card that springs in */
export const Card: React.FC<{ at: number; width?: number | string; dark?: boolean; accent?: string; out?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, width = "100%", dark, accent, out, children, style }) => {
  const { t, sp } = useT();
  const p = sp(at, SNAP);
  const o = t < at ? 0 : clamp01((t - at) * 6) * (out !== undefined ? 1 - ramp(t, out, 0.3) : 1);
  return (
    <div style={{ width, boxSizing: "border-box", background: dark ? "#132231" : CARD, color: dark ? "#E8F1F7" : INK, borderLeft: accent ? `10px solid ${accent}` : undefined, borderRadius: 10, padding: "22px 28px", boxShadow: dark ? `0 0 0 2px ${accent ?? CYAN}55, 0 18px 40px rgba(0,0,0,0.45)` : "0 0 0 6px #FFFFFF, 0 18px 36px rgba(0,0,0,0.22)", opacity: o, transform: `translateY(${(1 - Math.min(1, p)) * 40}px) scale(${0.85 + 0.15 * Math.min(1.05, p)})`, ...style }}>
      {children}
    </div>
  );
};

/** number that rolls from → to (exponential easing so big jumps feel explosive) */
export const Counter: React.FC<{ at: number; dur?: number; from: number; to: number; size?: number; color?: string; suffix?: string; prefix?: string; log?: boolean }> = ({ at, dur = GROW, from, to, size = 96, color = INK, suffix = "", prefix = "", log }) => {
  const { t } = useT();
  const p = ramp(t, at, dur);
  const v = log ? Math.exp(Math.log(Math.max(1, from)) + (Math.log(to) - Math.log(Math.max(1, from))) * p) : from + (to - from) * p;
  return <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, fontVariantNumeric: "tabular-nums", letterSpacing: -1 }}>{prefix}{fmt(p >= 1 ? to : v)}{suffix}</span>;
};

/** 10^N exponent counter */
export const PowerCounter: React.FC<{ at: number; dur?: number; to: number; size?: number; color?: string }> = ({ at, dur = GROW, to, size = 150, color = GOLD }) => {
  const { t } = useT();
  const p = ramp(t, at, dur);
  const n = Math.round(Math.pow(p, 0.7) * to);
  return (
    <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, lineHeight: 1, textShadow: `0 0 30px ${color}66` }}>
      10<sup style={{ fontSize: size * 0.5, verticalAlign: "super", fontVariantNumeric: "tabular-nums", display: "inline-block", minWidth: size * 0.95 }}>{n}</sup>
    </span>
  );
};

/** semicircle dial: needle sweeps to p of full scale */
export const DialGauge: React.FC<{ at: number; dur?: number; label: string; value: React.ReactNode; color?: string; to?: number }> = ({ at, dur = GROW, label, value, color = CORAL, to = 0.92 }) => {
  const { t } = useT();
  const p = ramp(t, at, dur) * to;
  const r = 78, cx = 95, cy = 92, a = Math.PI * (1 - p);
  const arc = (a0: number, a1: number) => `M${cx + Math.cos(a0) * r} ${cy - Math.sin(a0) * r} A${r} ${r} 0 0 1 ${cx + Math.cos(a1) * r} ${cy - Math.sin(a1) * r}`;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
      <svg width={190} height={108} style={{ flex: "0 0 auto" }}>
        <path d={arc(Math.PI, 0)} fill="none" stroke="#E4DDCB" strokeWidth={22} />
        {p > 0.002 && <path d={arc(Math.PI, a)} fill="none" stroke={color} strokeWidth={22} />}
        <line x1={cx} y1={cy} x2={cx + Math.cos(a) * (r - 14)} y2={cy - Math.sin(a) * (r - 14)} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={11} fill={INK} />
      </svg>
      <div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 22, letterSpacing: 4, color: "#5B6670" }}>{label}</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color, lineHeight: 1.05 }}>{value}</div>
      </div>
    </div>
  );
};

/** progress bar that crawls to a tiny fraction and stalls */
export const ProgressBar: React.FC<{ at: number; frac: number; dur?: number; color?: string; dark?: boolean }> = ({ at, frac, dur = GROW, color = CORAL, dark }) => {
  const { t } = useT();
  const p = ramp(t, at, dur);
  const stall = p >= 1 ? Math.sin(t * 9) * 0.0012 : 0;
  return (
    <div style={{ width: "100%", height: 34, borderRadius: 17, background: dark ? "#22313F" : "#E4DDCB", overflow: "hidden", position: "relative" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${Math.max(0.6, (frac * p + stall) * 100)}%`, minWidth: 14 * p, background: color, borderRadius: 17 }} />
      {p >= 1 && <div style={{ position: "absolute", left: 22, top: 0, bottom: 0, display: "flex", alignItems: "center", fontFamily: SANS, fontWeight: 800, fontSize: 18, letterSpacing: 3, color: dark ? "#9FB3C3" : "#6B7280" }}>STALLED…</div>}
    </div>
  );
};

/** CASP accuracy bars 1994–2016 flat-lining under 40 GDT, then the 2018 AlphaFold bar */
const CASP = [[1994, 21], [1996, 24], [1998, 26], [2000, 28], [2002, 30], [2004, 31], [2006, 33], [2008, 34], [2010, 35], [2012, 36], [2014, 37], [2016, 39]] as const;
export const CaspChart: React.FC<{ at: number; markAt: number; width: number; height: number; lineAt?: number }> = ({ at, markAt, width, height, lineAt }) => {
  const { t, sp } = useT();
  const L = 74, B = height - 56, T = 30, R = width - 20;
  const y = (v: number) => B - ((B - T) * v) / 100;
  const bw = (R - L) / 14 - 10;
  const xOf = (i: number) => L + 10 + i * ((R - L) / 14);
  const line40 = ramp(t, lineAt ?? at + 0.5, 1.0);
  const m = sp(markAt, SNAP);
  return (
    <svg width={width} height={height} style={{ display: "block", overflow: "visible" }}>
      {[0, 20, 40, 60, 80, 100].map((v) => (
        <g key={v}>
          <line x1={L} x2={R} y1={y(v)} y2={y(v)} stroke={INK} strokeOpacity={0.12} strokeDasharray="3 7" />
          <text x={L - 14} y={y(v) + 8} textAnchor="end" fontFamily={SANS} fontWeight={700} fontSize={22} fill="#6B7280">{v}</text>
        </g>
      ))}
      <text x={L - 60} y={T - 8} fontFamily={SANS} fontWeight={800} fontSize={18} letterSpacing={3} fill="#6B7280">GDT SCORE</text>
      {CASP.map(([yr, v], i) => {
        const p = clamp01((t - at - i * 0.08) / 0.6), h = (B - y(v)) * (1 - Math.pow(1 - p, 3));
        return (
          <g key={yr}>
            <rect x={xOf(i)} y={B - h} width={bw} height={h} fill="#B9B1A0" stroke="#FFFFFF" strokeWidth={3} />
            {(i % 2 === 0 || i === CASP.length - 1) && <text x={xOf(i) + bw / 2} y={B + 32} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={20} fill="#4B5563">{yr}</text>}
          </g>
        );
      })}
      {line40 > 0 && <>
        <line x1={L} x2={L + (R - L) * line40} y1={y(40)} y2={y(40)} stroke={CORAL} strokeWidth={4} strokeDasharray="12 8" />
        <text x={L + 12} y={y(40) - 14} fontFamily={SANS} fontWeight={900} fontSize={26} fill={CORAL} opacity={line40}>STUCK BELOW 40</text>
      </>}
      {m > 0 && (() => {
        const i = 12.6, mm = ramp(t, markAt, GROW), h = (B - y(58)) * (1 - Math.pow(1 - mm, 3));
        return (
          <g>
            <rect x={xOf(i)} y={B - h} width={bw + 18} height={h} fill={CYAN} stroke="#FFFFFF" strokeWidth={3} />
            <rect x={xOf(i) - 6} y={B - h - 6} width={bw + 30} height={h + 6} fill="none" stroke={CYAN} strokeWidth={3} opacity={0.6 * (1 - ((t - markAt) % 1.2) / 1.2)} />
            <text x={xOf(i) + bw / 2 + 9} y={B + 32} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={22} fill="#0369A1">2018</text>
          </g>
        );
      })()}
      <line x1={L} x2={R} y1={B} y2={B} stroke={INK} strokeWidth={3} />
    </svg>
  );
};

/** dramatic vertical score bar with the lab-accuracy line */
export const ScoreBar: React.FC<{ at: number; value: number; width: number; height: number; color?: string }> = ({ at, value, width, height, color = CYAN }) => {
  const { t, sp } = useT();
  const g = ramp(t, at, GROW), p = 1 - Math.pow(1 - g, 3);
  const B = height - 50, T = 70, y = (v: number) => B - ((B - T) * v) / 100;
  const v = value * p;
  const bx = width / 2 - 75;
  return (
    <svg width={width} height={height} style={{ display: "block", overflow: "visible" }}>
      <line x1={20} x2={width - 20} y1={y(90)} y2={y(90)} stroke={GOLD} strokeWidth={3} strokeDasharray="10 8" />
      <text x={width - 20} y={y(90) - 12} textAnchor="end" fontFamily={SANS} fontWeight={800} fontSize={20} letterSpacing={2} fill={GOLD}>LAB-LEVEL ≈ 90</text>
      <rect x={bx} y={y(v)} width={150} height={B - y(v)} fill={color} rx={6} />
      <rect x={bx - 8} y={y(v) - 8} width={166} height={B - y(v) + 8} fill="none" stroke={color} strokeOpacity={0.35} strokeWidth={6} rx={10} />
      <text x={width / 2} y={y(v) - 22} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={68} fill="#FFFFFF">{(Math.round(v * 10) / 10).toFixed(1)}</text>
      <line x1={20} x2={width - 20} y1={B} y2={B} stroke="#9FB3C3" strokeWidth={3} />
      <text x={width / 2} y={B + 36} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={22} letterSpacing={3} fill="#9FB3C3">CASP14 · MEDIAN GDT</text>
      {t < at && <text x={width / 2} y={B - 20} textAnchor="middle" fontFamily={SANS} fontSize={20} fill="#9FB3C3">…</text>}
    </svg>
  );
};

/** attention graph: nodes in 3D-ish projection, edges draw on and pulse (drawn over the 3D ribbon) */
export const AttentionGraph: React.FC<{ at: number; width: number; height: number; n?: number }> = ({ at, width, height, n = 16 }) => {
  const { t } = useT();
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + t * 0.25, r = 0.36 + 0.08 * Math.sin(i * 2.3);
    const z = Math.sin(i * 1.7 + t * 0.6);
    return [width / 2 + Math.cos(a) * width * r, height / 2 + Math.sin(a) * height * r * 0.8 + z * 30, z] as const;
  });
  const edges: [number, number][] = [];
  for (let i = 0; i < n; i++) for (const d of [3, 5, 7]) edges.push([i, (i + d) % n]);
  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
      {edges.map(([a, b], k) => {
        const p = clamp01((t - at - k * 0.02) / 0.6);
        if (p <= 0) return null;
        const [x1, y1] = pts[a], [x2, y2] = pts[b];
        const w = 0.25 + 0.75 * Math.max(0, Math.sin(t * 2 + k));
        return <line key={k} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={k % 3 ? TEAL : GOLD} strokeOpacity={0.25 + 0.5 * w} strokeWidth={1.5 + w * 2} />;
      })}
      {pts.map(([x, y, z], i) => t > at + i * 0.04 && <circle key={i} cx={x} cy={y} r={6 + 3 * (z + 1)} fill={i % 4 ? CYAN : GOLD} stroke="#FFFFFF" strokeWidth={2} opacity={0.9} />)}
    </svg>
  );
};

/** docking lock-on rings that contract onto a target point */
export const LockOnRings: React.FC<{ at: number; x: number; y: number; r?: number; color?: string }> = ({ at, x, y, r = 120, color = GOLD }) => {
  const { t } = useT();
  if (t < at) return null;
  const lock = ramp(t, at, 1.2);
  const locked = t > at + 1.3;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}>
      {[0, 1, 2].map((i) => {
        const rr = r * (1 + i * 0.45) * (1 + (1 - lock) * 1.8);
        return <circle key={i} cx={x} cy={y} r={rr} fill="none" stroke={i === 0 ? color : CYAN} strokeWidth={i === 0 ? 6 : 3} strokeDasharray={i === 1 ? "28 18" : i === 2 ? "6 14" : undefined} transform={`rotate(${t * (i % 2 ? -40 : 30)} ${x} ${y})`} opacity={0.9 - i * 0.22} />;
      })}
      {[0, 90, 180, 270].map((d) => (
        <g key={d} transform={`rotate(${d + (1 - lock) * 90} ${x} ${y})`}>
          <path d={`M${x - r - 34} ${y - 22} L${x - r - 34} ${y - r * 0.15 - 30} M${x - r - 34} ${y - 22} L${x - r - 8} ${y - 22}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      ))}
      {locked && <circle cx={x} cy={y} r={r * (1 + ((t - at - 1.3) % 1.2) / 1.2 * 0.8)} fill="none" stroke={color} strokeWidth={4} opacity={1 - ((t - at - 1.3) % 1.2) / 1.2} />}
    </svg>
  );
};

/** checklist rows that tick on cue */
export const Checklist: React.FC<{ title: string; items: { at: number; text: string; sub?: string }[] }> = ({ title, items }) => {
  const { t, sp } = useT();
  return (
    <div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 22, letterSpacing: 5, color: "#6B7280", marginBottom: 18 }}>{title}</div>
      {items.map((it, i) => {
        const p = sp(it.at, SNAP), on = t >= it.at;
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, padding: "14px 0", borderTop: i ? "2px dashed #DDD5C2" : undefined, opacity: on ? 1 : 0.28 }}>
            <div style={{ width: 52, height: 52, flex: "0 0 auto", borderRadius: 10, border: `4px solid ${on ? TEAL : "#B9B1A0"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {on && <svg width={34} height={34} style={{ transform: `scale(${p})` }}><path d="M5 18 L14 27 L30 7" fill="none" stroke={TEAL} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></svg>}
            </div>
            <div>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 36, color: INK }}>{it.text}</div>
              {it.sub && <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 24, color: "#4B5563" }}>{it.sub}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** small rounded pill badge */
export const Pill: React.FC<{ at: number; text: string; color?: string; icon?: string; size?: number }> = ({ at, text, color = TEAL, icon, size = 30 }) => {
  const { t, sp } = useT();
  const p = sp(at, SNAP);
  if (t < at) return <div style={{ visibility: "hidden", fontSize: size, padding: "12px 26px" }}>{text}</div>;
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 12, background: color, color: "#FFFFFF", borderRadius: 999, padding: "12px 28px", fontFamily: SANS, fontWeight: 900, fontSize: size, letterSpacing: 1, whiteSpace: "nowrap", boxShadow: "0 0 0 5px #FFFFFF, 0 12px 26px rgba(0,0,0,0.3)", transform: `scale(${p}) rotate(${(1 - Math.min(1, p)) * -8}deg)` }}>
      {icon && <span>{icon}</span>}{text}
    </div>
  );
};
