import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";

/**
 * Pure-SVG folding protein wave: two sine-wave strands that start as one straight line and morph into a twisted
 * double helix (amplitude grows, twist phase scrolls every frame), with rungs between them and a soft pulse.
 * `at` = scene-local second the morph begins.
 */
export const AnimatedProteinSVG: React.FC<{ at: number; width?: number; height?: number; dark?: boolean; opacity?: number }> = ({ at, width = 340, height = 140, dark = true, opacity = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps - at;
  if (t < 0) return null;
  const grow = interpolate(t, [0, 1.5], [0, 1], { extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) });
  const amp = (height / 2 - 16) * grow;
  const phase = frame / 9;
  const k = (Math.PI * 2 * 2.5) / width; // 2.5 twists across the width
  const N = 64;
  const strand = (off: number) => {
    let d = "";
    for (let i = 0; i <= N; i++) {
      const x = (i / N) * width;
      const env = Math.sin((i / N) * Math.PI); // taper at both ends
      const y = height / 2 + Math.sin(k * x + phase + off) * amp * (0.35 + 0.65 * env);
      d += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)} `;
    }
    return d;
  };
  const rungs = Array.from({ length: 18 }, (_, i) => {
    const x = ((i + 0.5) / 18) * width, env = Math.sin(((i + 0.5) / 18) * Math.PI);
    const a = Math.sin(k * x + phase) * amp * (0.35 + 0.65 * env);
    return { x, y1: height / 2 + a, y2: height / 2 - a, depth: Math.cos(k * x + phase) };
  });
  const pulse = 1 + 0.05 * Math.sin(frame / 7);
  const gid = `apg${at.toString().replace(".", "_")}`;
  return (
    <svg width={width} height={height} style={{ overflow: "visible", opacity: opacity * interpolate(t, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }), transform: `scale(${pulse})`, transformOrigin: "50% 50%" }}>
      <defs>
        <linearGradient id={`${gid}a`} x1="0" x2="1"><stop offset="0" stopColor="#14B8A6" /><stop offset="0.5" stopColor="#38BDF8" /><stop offset="1" stopColor="#F5C518" /></linearGradient>
        <linearGradient id={`${gid}b`} x1="0" x2="1"><stop offset="0" stopColor="#F43F5E" /><stop offset="0.5" stopColor="#A78BFA" /><stop offset="1" stopColor="#38BDF8" /></linearGradient>
        <filter id={`${gid}g`} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>
      {rungs.map((r, i) => <line key={i} x1={r.x} x2={r.x} y1={r.y1} y2={r.y2} stroke={dark ? "#CFE3F0" : "#5B6670"} strokeOpacity={0.25 + 0.35 * (r.depth + 1) / 2} strokeWidth={4} strokeLinecap="round" />)}
      <path d={strand(0)} stroke={`url(#${gid}a)`} strokeWidth={14} fill="none" filter={`url(#${gid}g)`} opacity={dark ? 0.7 : 0.35} />
      <path d={strand(Math.PI)} stroke={`url(#${gid}b)`} strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d={strand(0)} stroke={`url(#${gid}a)`} strokeWidth={9} fill="none" strokeLinecap="round" />
      {rungs.filter((_, i) => i % 3 === 0).map((r, i) => <circle key={i} cx={r.x} cy={r.y1} r={6} fill="#FFFFFF" opacity={0.85} />)}
    </svg>
  );
};
