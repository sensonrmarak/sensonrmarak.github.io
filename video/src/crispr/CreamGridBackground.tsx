import React from "react";
import { AbsoluteFill } from "remotion";
import { GRID, PAPER, SLATE, useT } from "./theme";

/* one continuous cream blueprint for every scene: a scrolling #E2DDD2 grid, 20 drifting teal / gold molecular
 * bokeh particles and slow-rotating slate DNA line art in two corners */
const BOKEH = Array.from({ length: 20 }, (_, i) => {
  const r = (k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  return { x: r(1) * 1920, y: r(2) * 1080, size: 22 + r(3) * 64, sp: 0.4 + r(4) * 0.9, ph: r(5) * 6.28, amp: 30 + r(6) * 70, gold: i % 2 === 1 };
});

/** corner line-art: a short double helix drawn as two sine strands + rungs, rotating slowly */
const CornerDna: React.FC<{ size: number; rot: number; phase: number; style: React.CSSProperties }> = ({ size, rot, phase, style }) => {
  const N = 40, L = size * 0.9, amp = size * 0.13, x0 = size * 0.05, cy = size / 2;
  const strand = (off: number) => Array.from({ length: N + 1 }, (_, i) => {
    const x = x0 + (i / N) * L, y = cy + Math.sin((i / N) * Math.PI * 3 + phase + off) * amp;
    return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");
  const rungs = Array.from({ length: 14 }, (_, i) => {
    const u = (i + 0.5) / 14, x = x0 + u * L, a = Math.sin(u * Math.PI * 3 + phase) * amp;
    return <line key={i} x1={x} x2={x} y1={cy + a} y2={cy - a} stroke={SLATE} strokeWidth={2} strokeOpacity={0.55} />;
  });
  return (
    <svg width={size} height={size} style={{ position: "absolute", transform: `rotate(${rot}deg)`, opacity: 0.42, ...style }}>
      <circle cx={size / 2} cy={size / 2} r={size / 2 - 4} fill="none" stroke={SLATE} strokeWidth={1.5} strokeDasharray="3 9" />
      {rungs}
      <path d={strand(0)} fill="none" stroke={SLATE} strokeWidth={3} strokeLinecap="round" />
      <path d={strand(Math.PI)} fill="none" stroke={SLATE} strokeWidth={3} strokeLinecap="round" />
    </svg>
  );
};

export const CreamGridBackground: React.FC = () => {
  const { f } = useT();
  const sx = (f * 0.6) % 300, sy = (f * 0.35) % 300; // the grid scrolls every frame
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(${GRID} 1px, transparent 1px), linear-gradient(90deg, ${GRID} 1px, transparent 1px)`, backgroundSize: "60px 60px", backgroundPosition: `${sx}px ${sy}px` }} />
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(#D6CFC0 1.5px, transparent 1.5px), linear-gradient(90deg, #D6CFC0 1.5px, transparent 1.5px)", backgroundSize: "300px 300px", backgroundPosition: `${sx}px ${sy}px` }} />
      {BOKEH.map((b, i) => {
        const x = b.x + Math.sin((f / 60) * b.sp + b.ph) * b.amp, y = b.y + Math.cos((f / 75) * b.sp + b.ph) * b.amp * 0.7;
        const c = b.gold ? "#F5C518" : "#0F766E", o = 0.11 + 0.06 * Math.sin(f / 40 + b.ph);
        return <div key={i} style={{ position: "absolute", left: x - b.size / 2, top: y - b.size / 2, width: b.size, height: b.size, borderRadius: "50%", background: `radial-gradient(circle, ${c} 0%, ${c}00 70%)`, opacity: o, filter: "blur(2px)" }} />;
      })}
      <CornerDna size={320} rot={-30 + f * 0.12} phase={f / 30} style={{ right: -70, top: -60 }} />
      <CornerDna size={280} rot={150 - f * 0.1} phase={-f / 34} style={{ left: -60, bottom: -60 }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 80% at 50% 45%, transparent 62%, rgba(120,100,60,0.12) 100%)" }} />
    </AbsoluteFill>
  );
};
