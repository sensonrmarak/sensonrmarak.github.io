import React from "react";
import * as K from "./kit";

/* Scene-component API (same names as the dark documentary's kit) rendered in the light-mode design system.
   Colour roles map: txt -> charcoal ink, human -> slate, astra -> cobalt, err -> crimson, warn -> amber, ok -> emerald. */
export { FPS, S, EASE, ease, lin, useSpring, mix, SANS, MONO, SAFE, wordFinder, Background } from "./kit";
export const C = { bg: K.C.bg, grid: K.C.grid, txt: K.C.ink, astra: K.C.astra, human: K.C.slate, err: K.C.err, warn: K.C.warn, ok: K.C.ok };
const { SANS, MONO, SAFE, ease, lin, S, rgba } = { ...K };
const hexA = (c: string, a: number) => (c.startsWith("#") ? rgba(c, a) : c);

export const Glass: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => <K.Paper style={style}>{children}</K.Paper>;

export const Header: React.FC<{ kicker: string; title: string; f: number; col?: string }> = ({ kicker, title, f, col = C.astra }) => {
  const a = ease(f, S(0.15), S(0.9));
  return (
    <div style={{ position: "absolute", left: SAFE, right: SAFE, top: 92, opacity: a, transform: `translateY(${(1 - a) * -16}px)` }}>
      <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 4, color: col, textTransform: "uppercase", fontWeight: 600 }}>{kicker}</div>
      <div style={{ fontFamily: SANS, fontSize: 46, fontWeight: 800, color: C.txt, marginTop: 8, letterSpacing: -0.5 }}>{title}</div>
      <div style={{ marginTop: 16, height: 3, width: 140 * a, background: col, borderRadius: 2 }} />
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; h?: number; s: number; col?: string; children: React.ReactNode; origin?: string; style?: React.CSSProperties }> =
  ({ x, y, w, h, s, col, children, origin = "center", style }) => (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `scale(${0.6 + 0.4 * s})`, transformOrigin: origin, opacity: Math.min(1, s * 1.5) }}>
      <K.Paper style={{ width: "100%", height: "100%", boxSizing: "border-box", padding: "22px 30px", border: `1px solid ${K.C.line}`,
        borderLeft: col ? `5px solid ${col}` : undefined, boxShadow: `0 1px 2px rgba(15,23,42,0.05), 0 14px 36px rgba(15,23,42,0.09)${col ? `, 0 0 0 1px ${hexA(col, 0.12)}` : ""}`, ...style }}>{children}</K.Paper>
    </div>
  );

export const Label: React.FC<{ x: number; y: number; w: number; a: number; col?: string; size?: number; weight?: number; align?: "left" | "center" | "right"; children: React.ReactNode }> =
  ({ x, y, w, a, col = C.txt, size = 34, weight = 600, align = "center", children }) => (
    <div style={{ position: "absolute", left: x, top: y, width: w, textAlign: align, fontFamily: SANS, fontSize: size, fontWeight: weight, color: col,
      opacity: a, transform: `translateY(${(1 - a) * 18}px)`, lineHeight: 1.25 }}>{children}</div>
  );

export const Ring: React.FC<{ cx: number; cy: number; r: number; pct: number; color: string; glow?: number }> = ({ cx, cy, r, pct, color }) => {
  const c = 2 * Math.PI * r;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <g transform={`translate(${cx},${cy}) rotate(-90)`}>
        <circle r={r} fill="#FFFFFF" stroke={K.C.line} strokeWidth={22} />
        <circle r={r} fill="none" stroke={color} strokeWidth={22} strokeLinecap="round" strokeDasharray={`${c * pct} ${c}`} />
      </g>
    </svg>
  );
};

export const Node: React.FC<{ x: number; y: number; label: string; col: string; s?: number; size?: number; rotY?: number; mark?: string }> = ({ x, y, label, col, s = 1, size = 96, rotY = 0, mark }) => (
  <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, perspective: 800 }}>
    <div style={{ width: size, height: size, borderRadius: size / 2, background: "#FFFFFF", border: `3px solid ${col}`, boxShadow: `0 10px 24px rgba(15,23,42,0.10), 0 0 0 6px ${hexA(col, 0.10)}`, color: col,
      fontFamily: MONO, fontWeight: 700, fontSize: size * 0.27, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      transform: `scale(${s}) rotateY(${rotY}deg)` }}>
      {label}{mark && <span style={{ fontSize: size * 0.24, marginTop: 2 }}>{mark}</span>}
    </div>
  </div>
);

/* light-themed editor / terminal window */
export const Pane: React.FC<{ x: number; y: number; w: number; h: number; title: string; a?: number; dark?: boolean; children?: React.ReactNode; style?: React.CSSProperties }> =
  ({ x, y, w, h, title, a = 1, children, style }) => (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 16, overflow: "hidden", opacity: a,
      transform: `translateY(${(1 - a) * 30}px)`, background: "#FFFFFF", border: `1px solid ${K.C.line}`,
      boxShadow: "0 1px 2px rgba(15,23,42,0.05), 0 24px 60px rgba(15,23,42,0.10)", ...style }}>
      <div style={{ height: 56, display: "flex", alignItems: "center", gap: 12, padding: "0 24px", borderBottom: `1px solid ${K.C.line}`, background: K.C.card,
        fontFamily: SANS, fontWeight: 600, fontSize: 22, color: C.human }}>
        {["#EF4444", "#F59E0B", "#10B981"].map((c) => <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c, opacity: 0.85 }} />)}
        <span style={{ marginLeft: 10 }}>{title}</span>
      </div>
      {children}
    </div>
  );

export const typed = (f: number, a: number, b: number, total: number) => Math.floor(lin(f, S(a), S(b)) * total);
export const sup = (s: string) => <sup style={{ fontSize: "0.62em" }}>{s}</sup>;
export const sub = (s: string) => <sub style={{ fontSize: "0.62em" }}>{s}</sub>;
