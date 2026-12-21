import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";

/**
 * Pure-SVG double helix (no WebGL): a teal and a gold strand twisting every frame, joined by base-pair rungs.
 * `vertical` stands it upright; `rise` lifts it up from below over the first 1.5 s.
 */
export const PureSvgDnaHelix: React.FC<{ at: number; width?: number; height?: number; vertical?: boolean; rise?: boolean; opacity?: number }> = ({ at, width = 340, height = 130, vertical, rise, opacity = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps - at;
  if (t < 0) return null;
  const grow = interpolate(t, [0, 1.5], [0, 1], { extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) });
  const L = vertical ? height : width, W = vertical ? width : height;
  const amp = (W / 2 - 14) * grow, phase = frame / 10, k = (Math.PI * 2 * 2.5) / L, N = 60;
  const pt = (s: number, off: number) => {
    const env = 0.4 + 0.6 * Math.sin((s / L) * Math.PI);
    const d = W / 2 + Math.sin(k * s + phase + off) * amp * env;
    return vertical ? [d, s] : [s, d];
  };
  const strand = (off: number) => Array.from({ length: N + 1 }, (_, i) => { const [x, y] = pt((i / N) * L, off); return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`; }).join(" ");
  const rungs = Array.from({ length: 16 }, (_, i) => {
    const s = ((i + 0.5) / 16) * L, [x1, y1] = pt(s, 0), [x2, y2] = pt(s, Math.PI);
    const depth = Math.cos(k * s + phase);
    return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={i % 2 ? "#0F766E" : "#C99A06"} strokeOpacity={0.3 + 0.4 * (depth + 1) / 2} strokeWidth={4} strokeLinecap="round" />;
  });
  const lift = rise ? (1 - grow) * 120 : 0;
  return (
    <svg width={width} height={height} style={{ overflow: "visible", opacity: opacity * interpolate(t, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }), transform: `translateY(${lift}px) scale(${1 + 0.04 * Math.sin(frame / 8)})` }}>
      {rungs}
      <path d={strand(Math.PI)} stroke="#C99A06" strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d={strand(0)} stroke="#0F766E" strokeWidth={9} fill="none" strokeLinecap="round" />
    </svg>
  );
};
