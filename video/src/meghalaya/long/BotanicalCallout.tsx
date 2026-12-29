import React from "react";
import { useClock } from "../components";
import { EMERALD, clamp01, outOf, ramp } from "./theme";

type P = [number, number];
const bez = (a: P, c1: P, c2: P, b: P, u: number): P => {
  const v = 1 - u;
  return [v * v * v * a[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * b[0], v * v * v * a[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * b[1]];
};

/** small almond leaf drawn at (x,y) pointing along angle a (deg) */
export const Leaf: React.FC<{ x: number; y: number; a: number; s?: number; color?: string; p?: number }> = ({ x, y, a, s = 1, color = EMERALD, p = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s * p})`}>
    <path d="M0 0 C6 -9 18 -9 24 0 C18 9 6 9 0 0 Z" fill={color} />
    <path d="M0 0 L22 0" stroke="#F9F7F1" strokeWidth={1.2} opacity={0.7} />
  </g>
);

/**
 * A vector callout that grows like a botanical tendril: an organic S-curve revealed with
 * strokeDashoffset, tiny leaves budding along it and leaf-node dots at both endpoints.
 */
export const BotanicalCallout: React.FC<{
  at: number;
  from: P;
  to: P;
  color?: string;
  dur?: number;
  curl?: number; // sideways bow of the tendril
  width?: number;
  out?: number;
  leaves?: number;
}> = ({ at, from, to, color = EMERALD, dur = 1.1, curl = 0.22, width = 4, out, leaves = 2 }) => {
  const { t } = useClock();
  const p = ramp(t, at, dur);
  if (p <= 0) return null;
  const o = outOf(t, out);
  const dx = to[0] - from[0], dy = to[1] - from[1];
  const nx = -dy * curl, ny = dx * curl;
  const c1: P = [from[0] + dx * 0.3 + nx, from[1] + dy * 0.3 + ny];
  const c2: P = [from[0] + dx * 0.7 - nx, from[1] + dy * 0.7 - ny];
  const d = `M${from[0]} ${from[1]} C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${to[0]} ${to[1]}`;
  const sway = Math.sin(t * 1.4 + from[0] * 0.01) * 3;
  const endDot = clamp01((p - 0.85) / 0.15);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: o }}>
      <path d={d} pathLength={1} fill="none" stroke="#F9F7F1" strokeWidth={width + 4} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} opacity={0.75} />
      <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
      {Array.from({ length: leaves }, (_, i) => {
        const u = (i + 1) / (leaves + 1);
        const lp = clamp01((p - u) / 0.15);
        if (lp <= 0) return null;
        const [x, y] = bez(from, c1, c2, to, u);
        const [x2, y2] = bez(from, c1, c2, to, Math.min(1, u + 0.02));
        const ang = (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI + (i % 2 ? -55 : 55) + sway;
        return <Leaf key={i} x={x} y={y} a={ang} s={0.8} color={color} p={lp} />;
      })}
      <circle cx={from[0]} cy={from[1]} r={7} fill={color} stroke="#F9F7F1" strokeWidth={3} />
      {endDot > 0 && (
        <g>
          <circle cx={to[0]} cy={to[1]} r={9 * endDot} fill={color} stroke="#F9F7F1" strokeWidth={3} />
          <circle cx={to[0]} cy={to[1]} r={9 + 14 * ((t * 0.8) % 1)} fill="none" stroke={color} strokeWidth={2} opacity={(1 - ((t * 0.8) % 1)) * 0.6 * endDot} />
        </g>
      )}
    </svg>
  );
};
