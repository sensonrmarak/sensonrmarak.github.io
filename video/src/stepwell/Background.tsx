import React from "react";
import { AbsoluteFill } from "remotion";
import { GRID, INK, PAPER, TERRA, useT } from "./theme";

/** corner line art: a stepwell-plan mandala inside a compass rose */
const Mandala: React.FC<{ size: number; rot: number; style: React.CSSProperties }> = ({ size, rot, style }) => (
  <svg viewBox="-100 -100 200 200" width={size} height={size} style={{ position: "absolute", opacity: 0.3, ...style }}>
    <g transform={`rotate(${rot})`} fill="none" stroke={TERRA} strokeWidth={0.9}>
      <circle r={96} /><circle r={91} strokeDasharray="1 4" /><circle r={66} />
      {Array.from({ length: 16 }, (_, i) => <path key={i} transform={`rotate(${i * 22.5})`} d={i % 4 ? "M0 -66 L5 -78 L0 -90 L-5 -78Z" : "M0 -66 L8 -78 L0 -96 L-8 -78Z"} />)}
      {[46, 38, 30, 22, 14, 6].map((r) => <rect key={r} x={-r} y={-r} width={2 * r} height={2 * r} />)}
      {[0, 90, 180, 270].map((a) => <path key={a} transform={`rotate(${a})`} d="M-46 -46 L-23 -14 L0 -46 L23 -14 L46 -46" />)}
    </g>
  </svg>
);
export const BlueprintBackground: React.FC = () => {
  const { f } = useT(), sx = (f * 0.6) % 300, sy = (f * 0.35) % 300;
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(${GRID} 1px, transparent 1px), linear-gradient(90deg, ${GRID} 1px, transparent 1px)`, backgroundSize: "60px 60px", backgroundPosition: `${sx}px ${sy}px` }} />
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(#D6CFC0 1.5px, transparent 1.5px), linear-gradient(90deg, #D6CFC0 1.5px, transparent 1.5px)", backgroundSize: "300px 300px", backgroundPosition: `${sx}px ${sy}px` }} />
      <Mandala size={430} rot={f * 0.1} style={{ right: -120, top: -130 }} /><Mandala size={380} rot={-f * 0.08} style={{ left: -120, bottom: -120 }} />
    </AbsoluteFill>
  );
};
/** thin double-hairline frame + registration crosshairs (drawn above the models) */
export const BlueprintFrame: React.FC = () => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, zIndex: 15, pointerEvents: "none" }}>
    <rect x={20} y={20} width={1880} height={1040} fill="none" stroke={INK} strokeOpacity={0.55} strokeWidth={1.5} /><rect x={27} y={27} width={1866} height={1026} fill="none" stroke={INK} strokeOpacity={0.35} strokeWidth={1} />
    {[[20, 20], [960, 20], [1900, 20], [20, 540], [1900, 540], [20, 1060], [960, 1060], [1900, 1060]].map(([x, y], i) => <path key={i} d={`M${x - 13} ${y}h26M${x} ${y - 13}v26`} stroke={INK} strokeWidth={2} />)}
  </svg>
);
