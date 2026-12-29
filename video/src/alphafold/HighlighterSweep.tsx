import React from "react";
import { CARD, GOLD, GROW, INK, SANS, SERIF, SNAP, clamp01, ramp, useT } from "./theme";

/** golden highlighter that sweeps left → right behind its text */
export const HighlighterSweep: React.FC<{ at: number; dur?: number; color?: string; children: React.ReactNode }> = ({ at, dur = GROW, color = GOLD, children }) => {
  const { t } = useT();
  const p = ramp(t, at, dur);
  return (
    <span style={{ position: "relative", display: "inline-block", padding: "0 0.12em" }}>
      <span style={{ position: "absolute", left: 0, top: "12%", bottom: "6%", width: `${p * 100}%`, background: color, borderRadius: 4, transform: "skewX(-6deg)", opacity: 0.95 }} />
      <span style={{ position: "relative" }}>{children}</span>
    </span>
  );
};

/**
 * Kinetic headline: words spring in one by one on paper strips. [[phrase]] gets the golden highlighter sweep,
 * {{phrase}} the accent colour. Sits in the top band; `out` fades it.
 */
export const Kinetic: React.FC<{
  at: number; lines: string[]; x?: number; y?: number; size?: number; out?: number; accent?: string; serif?: boolean; strip?: boolean;
  align?: "left" | "center"; dark?: boolean; stagger?: number; rot?: number;
}> = ({ at, lines, x = 90, y = 46, size = 60, out, accent = "#0E7490", serif, strip = true, align = "left", dark, stagger = 0.07, rot = -1 }) => {
  const { t, sp } = useT();
  if (t < at) return null;
  const o = out !== undefined ? 1 - ramp(t, out - 0.15, 0.2) : 1; // gone before the next headline lands
  if (o <= 0) return null;
  let k = 0;
  const word = (w: string, color: string, last: boolean) => {
    const p = sp(at + (k++) * stagger, SNAP);
    return <span key={k} style={{ display: "inline-block", opacity: clamp01(p * 2), transform: `translateY(${-(1 - Math.min(1, p)) * size * 1.2}px) scale(${1.55 - 0.55 * Math.min(1.08, p)})` /* slams down */, marginRight: last ? 0 : size * 0.24, color }}>{w}</span>;
  };
  const base = dark ? "#F3EFE4" : INK;
  return (
    <div style={{ position: "absolute", left: align === "center" ? 0 : x, right: align === "center" ? 0 : undefined, top: y, opacity: o, textAlign: align, transform: `rotate(${rot}deg)`, transformOrigin: align === "center" ? "50% 0" : "0 0", zIndex: 20, fontFamily: serif ? SERIF : SANS, fontWeight: serif ? 700 : 900, fontSize: size, lineHeight: 1.08, letterSpacing: serif ? 0 : 0.5 }}>
      {lines.map((line, li) => (
        <div key={li} style={{ marginBottom: size * 0.16 }}>
          <span style={{ display: "inline-block", background: strip ? (dark ? "rgba(14,22,30,0.88)" : CARD) : undefined, padding: strip ? `${size * 0.1}px ${size * 0.26}px` : 0, boxShadow: strip ? "0 10px 24px rgba(0,0,0,0.25)" : undefined }}>
            {line.split(/(\[\[.*?\]\]|\{\{.*?\}\})/).filter(Boolean).map((seg, si, all) => {
              const hi = seg.startsWith("[["), ac = seg.startsWith("{{");
              const ws = (hi || ac ? seg.slice(2, -2) : seg).trim().split(/\s+/).filter(Boolean);
              const lastSeg = si === all.length - 1;
              if (hi) {
                const start = at + k * stagger;
                const inner = ws.map((w, i) => word(w, INK, i === ws.length - 1));
                return <React.Fragment key={`s${si}`}><HighlighterSweep at={start + 0.2 + ws.length * stagger}>{inner}</HighlighterSweep>{!lastSeg && <span style={{ marginRight: size * 0.24 }} />}</React.Fragment>;
              }
              return <React.Fragment key={`s${si}`}>{ws.map((w, i) => word(w, ac ? accent : base, lastSeg && i === ws.length - 1))}</React.Fragment>;
            })}
          </span>
        </div>
      ))}
    </div>
  );
};
