import React from "react";
import { AbsoluteFill } from "remotion";
import { CANVAS, EMERALD, SAGE, rnd, useT } from "./motion";

/* corner botanical line art: a fern frond drawn in a single stroke family */
const Frond: React.FC<{ x: number; y: number; rot: number; s: number; sway: number }> = ({ x, y, rot, s, sway }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot + sway}) scale(${s})`} fill="none" stroke={SAGE} strokeWidth={2.2 / s} strokeLinecap="round">
    <path d="M0 0 C20 -60 30 -140 20 -240" />
    {Array.from({ length: 9 }, (_, i) => {
      const yy = -26 - i * 24, l = 52 - i * 4.6, xx = 2 + i * 2.2;
      return (
        <g key={i}>
          <path d={`M${xx} ${yy} C${xx - l * 0.5} ${yy - 14} ${xx - l} ${yy - 6} ${xx - l * 1.1} ${yy + 6}`} />
          <path d={`M${xx} ${yy} C${xx + l * 0.5} ${yy - 16} ${xx + l} ${yy - 10} ${xx + l * 1.15} ${yy}`} />
        </g>
      );
    })}
  </g>
);

/**
 * Living studio desk: warm cream paper, an architectural graph grid that drifts, corner fern line art
 * that sways, and dust/mist motes. `px,py` is a parallax offset so the desk moves against the cards.
 */
export const Desk: React.FC<{ px?: number; py?: number; seed?: number }> = ({ px = 0, py = 0, seed = 0 }) => {
  const { t } = useT();
  const ox = (px * 0.35 + t * 4) % 48, oy = (py * 0.35 + t * 2) % 48;
  return (
    <AbsoluteFill style={{ background: CANVAS, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 45%, rgba(255,255,255,0.55), rgba(0,0,0,0) 60%), radial-gradient(ellipse 120% 100% at 50% 50%, rgba(0,0,0,0) 60%, rgba(90,70,40,0.16))" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id={`dg${seed}`} width={48} height={48} patternUnits="userSpaceOnUse" patternTransform={`translate(${ox} ${oy})`}>
            <path d="M48 0 L0 0 0 48" fill="none" stroke={EMERALD} strokeWidth={0.8} opacity={0.12} />
          </pattern>
          <pattern id={`dG${seed}`} width={240} height={240} patternUnits="userSpaceOnUse" patternTransform={`translate(${ox * 5 % 240} ${oy * 5 % 240})`}>
            <path d="M240 0 L0 0 0 240" fill="none" stroke={EMERALD} strokeWidth={1.4} opacity={0.16} />
            <circle cx={0} cy={0} r={3} fill={EMERALD} opacity={0.25} />
          </pattern>
        </defs>
        <rect width={1920} height={1080} fill={`url(#dg${seed})`} />
        <rect width={1920} height={1080} fill={`url(#dG${seed})`} />
        <g opacity={0.4}>
          <Frond x={40} y={1100} rot={18} s={1.5} sway={Math.sin(t * 0.8) * 2} />
          <Frond x={150} y={1110} rot={34} s={1.0} sway={Math.sin(t * 0.9 + 1) * 3} />
          <Frond x={1880} y={-20} rot={200} s={1.4} sway={Math.sin(t * 0.7 + 2) * 2} />
          <Frond x={1770} y={-30} rot={218} s={0.95} sway={Math.sin(t * 0.85 + 3) * 3} />
        </g>
        <g opacity={0.1} fill="none" stroke="#18261E" strokeWidth={1.2}>
          <circle cx={1920 * 0.86 - px * 0.2} cy={1080 * 0.78 - py * 0.2} r={300} strokeDasharray="10 8" />
          <line x1={0} y1={1080 * 0.5 + Math.sin(t * 0.2) * 30} x2={1920} y2={1080 * 0.5 + Math.sin(t * 0.2) * 30} strokeDasharray="3 9" />
        </g>
      </svg>
      {Array.from({ length: 22 }, (_, i) => {
        const a = rnd(i + seed * 13), c = rnd(i * 7.7 + 2);
        const y = 1130 - ((t * (8 + c * 16) + rnd(i * 3.1) * 1180) % 1180);
        const x = a * 1920 + Math.sin(t * (0.4 + c) + i) * 30 - px * 0.15;
        const r = 1.6 + c * 2.6;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: "50%", background: "#FFF8DC", opacity: 0.45, boxShadow: "0 0 6px rgba(255,248,220,0.8)" }} />;
      })}
    </AbsoluteFill>
  );
};
