import React from "react";
import { CARD, EMERALD, INK, SANS, SERIF, clamp01, ramp, useT } from "./motion";

/**
 * Screen-space callout: a pointer line draws from the anchor (pulsing dot) to a label that pops with a spring.
 * Optional number badge for step lists. `bend` bows the line.
 */
export const AnimatedCallout: React.FC<{
  at: number; anchor: [number, number]; label: [number, number]; text: React.ReactNode; color?: string; num?: number; out?: number; bend?: number;
  size?: number; serif?: boolean; align?: "left" | "right" | "center"; lineColor?: string; sub?: string;
}> = ({ at, anchor, label, text, color = EMERALD, num, out, bend = 0.15, size = 30, serif = true, align = "left", lineColor, sub }) => {
  const { t, sp } = useT();
  if (t < at) return null;
  const p = ramp(t, at, 0.5);
  const pl = sp(at + 0.35);
  const o = out !== undefined ? 1 - ramp(t, out, 0.3) : 1;
  const [ax, ay] = anchor, [lx, ly] = label;
  const mx = (ax + lx) / 2 - (ly - ay) * bend, my = (ay + ly) / 2 + (lx - ax) * bend;
  const d = `M${ax} ${ay} Q${mx} ${my} ${lx} ${ly}`;
  const pulse = ((t - at) % 1.4) / 1.4;
  const lc = lineColor ?? color;
  const tx = align === "right" ? "-100%" : align === "center" ? "-50%" : "0";
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o, pointerEvents: "none" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={d} pathLength={1} fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} opacity={0.85} />
        <path d={d} pathLength={1} fill="none" stroke={lc} strokeWidth={4.5} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
        <circle cx={ax} cy={ay} r={10} fill={lc} stroke="#FFFFFF" strokeWidth={3.5} />
        <circle cx={ax} cy={ay} r={10 + 22 * pulse} fill="none" stroke={lc} strokeWidth={3} opacity={1 - pulse} />
      </svg>
      {pl > 0 && (
        <div style={{ position: "absolute", left: lx, top: ly, transform: `translate(${tx}, -50%) scale(${0.5 + 0.5 * pl}) rotate(${(1 - Math.min(pl, 1)) * -8}deg)`, opacity: clamp01(pl * 2), display: "flex", alignItems: "center", gap: 12, background: CARD, padding: `${size * 0.3}px ${size * 0.6}px`, borderLeft: `8px solid ${color}`, boxShadow: "0 10px 22px rgba(0,0,0,0.25)", whiteSpace: "nowrap" }}>
          {num !== undefined && <span style={{ width: size * 1.35, height: size * 1.35, borderRadius: "50%", background: color, color: CARD, fontFamily: SANS, fontWeight: 900, fontSize: size * 0.8, display: "flex", alignItems: "center", justifyContent: "center" }}>{num}</span>}
          <span>
            <span style={{ fontFamily: serif ? SERIF : SANS, fontWeight: serif ? 700 : 800, fontSize: size, color: INK }}>{text}</span>
            {sub && <span style={{ display: "block", fontFamily: SANS, fontWeight: 600, fontSize: size * 0.6, color: "#6B8E6E", letterSpacing: 1 }}>{sub}</span>}
          </span>
        </div>
      )}
    </div>
  );
};
