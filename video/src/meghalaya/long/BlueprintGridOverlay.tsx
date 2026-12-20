import React from "react";
import { AbsoluteFill } from "remotion";
import { useClock } from "../components";
import { EMERALD, INK, SAGE } from "./theme";

/* A fern frond / ficus leaf silhouette drawn as a single path (unit box 0..100) */
const FICUS = "M50 2 C78 18 88 48 74 74 C66 88 56 96 50 98 C44 96 34 88 26 74 C12 48 22 18 50 2 Z";
const FROND = Array.from({ length: 9 }, (_, i) => {
  const y = 12 + i * 9.5, l = 34 - i * 3;
  return `M50 ${y} q${-l * 0.6} ${-6} ${-l} ${4} q${l * 0.5} 3 ${l} ${-4} M50 ${y} q${l * 0.6} ${-6} ${l} ${4} q${-l * 0.5} 3 ${-l} ${-4}`;
}).join(" ") + " M50 6 L50 98";

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * Living field-journal backdrop: a 0.05-opacity botanical blueprint grid that slowly drifts,
 * fern/ficus leaf watermarks that sway, and pollen/mist motes floating up across the frame.
 */
export const BlueprintGridOverlay: React.FC<{ seed?: number; motes?: number; mist?: boolean }> = ({ seed = 0, motes = 26, mist = true }) => {
  const { t } = useClock();
  const dx = (t * 6) % 96, dy = (t * 3) % 96;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id={`bp${seed}`} width={96} height={96} patternUnits="userSpaceOnUse" patternTransform={`translate(${dx} ${dy})`}>
            <path d="M96 0 L0 0 0 96" fill="none" stroke={EMERALD} strokeWidth={1.4} />
            <path d="M48 0 L48 96 M0 48 L96 48" fill="none" stroke={EMERALD} strokeWidth={0.6} strokeDasharray="3 5" />
            <circle cx={0} cy={0} r={2.4} fill={EMERALD} />
          </pattern>
        </defs>
        <rect width={1920} height={1080} fill={`url(#bp${seed})`} opacity={0.05} />
        {/* construction arcs, like a compass sketch on a blueprint */}
        <g opacity={0.05} fill="none" stroke={INK} strokeWidth={1.4}>
          <circle cx={1920 * 0.82} cy={1080 * 0.2} r={260 + Math.sin(t * 0.3) * 6} strokeDasharray="10 8" />
          <circle cx={1920 * 0.14} cy={1080 * 0.86} r={210} strokeDasharray="4 10" />
        </g>
        {/* leaf watermarks */}
        {[0, 1, 2, 3].map((i) => {
          const r = rnd(seed * 7 + i);
          const x = [70, 1640, 1500, 180][i], y = [120, 640, 60, 700][i], s = 2.2 + r * 1.2;
          const rot = (i % 2 ? -1 : 1) * (18 + r * 20) + Math.sin(t * 0.5 + i) * 3;
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${rot} ${50 * s} ${50 * s}) scale(${s})`} opacity={0.05}>
              <path d={i % 2 ? FICUS : FROND} fill={i % 2 ? SAGE : "none"} stroke={EMERALD} strokeWidth={i % 2 ? 0 : 1.6 / s} />
              {i % 2 ? <path d="M50 6 L50 96" stroke={EMERALD} strokeWidth={1.2} /> : null}
            </g>
          );
        })}
      </svg>
      {/* drifting mist */}
      {mist && (
        <AbsoluteFill style={{ opacity: 0.08, background: `radial-gradient(ellipse 45% 18% at ${30 + Math.sin(t * 0.15) * 12}% ${78 + Math.sin(t * 0.2) * 4}%, #FFFFFF 0%, transparent 70%), radial-gradient(ellipse 40% 14% at ${72 + Math.cos(t * 0.12) * 14}% ${30 + Math.cos(t * 0.17) * 5}%, #FFFFFF 0%, transparent 70%)` }} />
      )}
      {/* pollen motes */}
      {Array.from({ length: motes }, (_, i) => {
        const a = rnd(i + seed * 31), b = rnd(i * 3.3 + seed + 9), c = rnd(i * 7.7 + 2);
        const speed = 10 + c * 18;
        const y = ((1180 - ((t * speed + b * 1180) % 1180)) - 50);
        const x = a * 1920 + Math.sin(t * (0.4 + c) + i) * 26;
        const r = 1.6 + c * 2.6;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: "50%", background: i % 3 ? "#FFF8DC" : "#E8D9A8", opacity: 0.22 + 0.18 * Math.sin(t * 1.3 + i) , filter: "blur(0.6px)" }} />;
      })}
    </AbsoluteFill>
  );
};
