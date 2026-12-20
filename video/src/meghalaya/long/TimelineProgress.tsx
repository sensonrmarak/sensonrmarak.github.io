import React from "react";
import { useClock } from "../components";
import { CARD, EMERALD, INK, OCHRE, SANS, SERIF, SAGE, clamp01, ramp } from "./theme";

/**
 * Progress bar that sweeps left-to-right through a list of milestones. Each milestone has an x
 * position and the time the sweep reaches it; its label card pops above at that moment.
 */
export const TimelineProgress: React.FC<{
  y: number;
  labelY: number;
  start: number;
  stops: { x: number; at: number; year: string; label: string }[];
}> = ({ y, labelY, start, stops }) => {
  const { t, spr } = useClock();
  const x0 = stops[0].x - 120, x1 = stops[stops.length - 1].x;
  // piecewise-linear head position through the stops
  const pts = [{ x: x0, at: start }, ...stops];
  let head = x0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    if (t >= a.at) head = a.x + (b.x - a.x) * clamp01((t - a.at) / (b.at - a.at)) * 1;
  }
  const show = ramp(t, start - 0.6, 0.6);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: show }}>
        <line x1={x0} y1={y} x2={x1} y2={y} stroke={SAGE} strokeWidth={10} strokeLinecap="round" opacity={0.35} />
        <line x1={x0} y1={y} x2={head} y2={y} stroke={EMERALD} strokeWidth={10} strokeLinecap="round" />
        {stops.map((s, i) => (
          <g key={i}>
            <line x1={s.x} y1={y - 60} x2={s.x} y2={y - 14} stroke={EMERALD} strokeWidth={2} strokeDasharray="5 6" opacity={ramp(t, s.at, 0.4) * 0.7} />
            <circle cx={s.x} cy={y} r={t >= s.at ? 15 : 10} fill={t >= s.at ? OCHRE : CARD} stroke={EMERALD} strokeWidth={4} />
          </g>
        ))}
        <circle cx={head} cy={y} r={8} fill={CARD} stroke={INK} strokeWidth={3} />
      </svg>
      {stops.map((s, i) => {
        const p = spr(s.at);
        if (p <= 0) return null;
        return (
          <div key={i} style={{ position: "absolute", left: s.x, top: labelY, transform: `translate(-50%, ${(1 - p) * 24}px) scale(${0.8 + 0.2 * p})`, opacity: clamp01(p * 1.5), background: CARD, border: `2px solid ${INK}`, boxShadow: "0 8px 18px rgba(24,38,30,0.25)", padding: "8px 22px 10px", textAlign: "center", whiteSpace: "nowrap" }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: EMERALD, letterSpacing: 1 }}>{s.year}</div>
            <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 30, color: INK }}>{s.label}</div>
          </div>
        );
      })}
    </>
  );
};
