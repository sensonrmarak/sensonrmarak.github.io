import React from "react";
import { useClock } from "../components";
import { CARD, EMERALD, SANS, SERIF, clamp01, outOf } from "./theme";
import { Leaf } from "./BotanicalCallout";

/** organic emerald pill that pops in with a spring: big metric + small label */
export const StatPill: React.FC<{ at: number; x: number; y: number; big: string; small: string; color?: string; out?: number; serifBig?: boolean }> = ({ at, x, y, big, small, color = EMERALD, out, serifBig }) => {
  const { t, spr } = useClock();
  const p = spr(at);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, 0) scale(${0.6 + 0.4 * p}) rotate(${(1 - p) * -6}deg)`, opacity: clamp01(p * 1.5) * outOf(t, out), display: "flex", alignItems: "center", gap: 14, background: color, color: CARD, padding: "12px 30px 12px 18px", borderRadius: "48px 40px 46px 38px", boxShadow: "0 10px 24px rgba(24,38,30,0.32)", border: `3px solid ${CARD}`, whiteSpace: "nowrap" }}>
      <svg width={34} height={34} viewBox="-2 -14 30 28"><Leaf x={0} y={0} a={-30} s={1.1} color="#BFD8B8" /></svg>
      <span style={{ fontFamily: serifBig ? SERIF : SANS, fontWeight: 800, fontSize: 44, letterSpacing: serifBig ? 0 : -0.5 }}>{big}</span>
      <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 24, opacity: 0.92, letterSpacing: 0.4 }}>{small}</span>
    </div>
  );
};
