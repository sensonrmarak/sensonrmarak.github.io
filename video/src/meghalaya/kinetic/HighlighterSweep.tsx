import React from "react";
import { CARD, INK, SANS, SERIF, YELLOW, clamp01, ramp, rnd, useT } from "./motion";

/** golden-yellow marker stroke that physically sweeps behind text (slight skew, ragged ends) */
export const HighlighterSweep: React.FC<{ at: number; children: React.ReactNode; dur?: number; color?: string; opacity?: number; thick?: number }> = ({ at, children, dur = 0.55, color = YELLOW, opacity = 0.92, thick = 0.62 }) => {
  const { t } = useT();
  const p = ramp(t, at, dur);
  return (
    <span style={{ position: "relative", display: "inline-block", padding: "0 0.14em" }}>
      <span style={{ position: "absolute", left: "-0.04em", bottom: "0.04em", height: `${thick * 100}%`, width: `calc(${p * 100}% + 0.08em)`, background: color, opacity, borderRadius: "0.18em 0.5em 0.35em 0.22em", transform: "skewX(-8deg) rotate(-1deg)", boxShadow: p > 0 ? "0 1px 0 rgba(0,0,0,0.05)" : undefined }} />
      <span style={{ position: "relative" }}>{children}</span>
    </span>
  );
};

type Tok = { text: string; hi: boolean; accent: boolean };
const parse = (line: string): Tok[] => {
  const out: Tok[] = [];
  const re = /\[\[(.+?)\]\]|\{\{(.+?)\}\}|(\S+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) out.push(m[1] ? { text: m[1], hi: true, accent: false } : m[2] ? { text: m[2], hi: false, accent: true } : { text: m[3], hi: false, accent: false });
  return out;
};

/**
 * Word-by-word kinetic caption: each word springs up (scale, lift and a tilt that settles) with a stagger.
 * [[phrase]] gets the yellow highlighter sweep, {{word}} the accent colour. Lines can sit on torn paper strips.
 */
export const Kinetic: React.FC<{
  at: number; x: number; y: number; lines: string[]; size?: number; color?: string; accent?: string; align?: "left" | "center" | "right";
  stagger?: number; out?: number; serif?: boolean; strip?: boolean; weight?: number; rot?: number; lineGap?: number; italic?: boolean; maxWidth?: number;
}> = ({ at, x, y, lines, size = 64, color = INK, accent = "#235D3A", align = "left", stagger = 0.075, out, serif, strip = true, weight, rot = -1.5, lineGap = 0.18, italic, maxWidth }) => {
  const { t, sp } = useT();
  if (t < at) return null;
  const o = out !== undefined ? 1 - ramp(t, out, 0.3) : 1;
  const drop = out !== undefined ? ramp(t, out, 0.35) * 40 : 0;
  let k = 0;
  const tx = align === "center" ? "-50%" : align === "right" ? "-100%" : "0";
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(${tx}, ${drop}px) rotate(${rot}deg)`, opacity: o, display: "flex", flexDirection: "column", alignItems: align === "center" ? "center" : align === "right" ? "flex-end" : "flex-start", gap: size * lineGap, maxWidth }}>
      {lines.map((ln, li) => {
        const toks = parse(ln);
        const lineAt = at + k * stagger;
        const ps = sp(lineAt);
        const row = (
          <div key={li} style={{ position: "relative", padding: strip ? `${size * 0.1}px ${size * 0.28}px ${size * 0.14}px` : 0, whiteSpace: "nowrap" }}>
            {strip && <div style={{ position: "absolute", inset: 0, background: CARD, boxShadow: "0 10px 22px rgba(0,0,0,0.22), 0 2px 4px rgba(0,0,0,0.12)", transform: `scaleX(${clamp01(ps * 1.2)}) rotate(${(rnd(li + at) - 0.5) * 1.6}deg)`, transformOrigin: align === "right" ? "right" : align === "center" ? "center" : "left", clipPath: "polygon(0 4%, 3% 0, 30% 3%, 60% 0, 97% 3%, 100% 0, 100% 96%, 98% 100%, 70% 97%, 40% 100%, 5% 97%, 0 100%)" }} />}
            {toks.map((tk, i) => {
              const wAt = at + k++ * stagger;
              const p = sp(wAt);
              if (p <= 0) return <span key={i} style={{ display: "inline-block", opacity: 0, fontSize: size }}>{tk.text}&nbsp;</span>;
              const r = (rnd(i * 3 + li * 11 + at) - 0.5) * 16 * (1 - Math.min(p, 1));
              return (
                <span key={i} style={{ position: "relative", display: "inline-block", transform: `translateY(${(1 - p) * size * 0.8}px) scale(${0.35 + 0.65 * p}) rotate(${r}deg)`, opacity: clamp01(p * 2), fontFamily: serif ? SERIF : SANS, fontWeight: weight ?? (serif ? 700 : 900), fontStyle: italic ? "italic" : "normal", fontSize: size, lineHeight: 1.05, letterSpacing: serif ? 0 : -0.5, color: tk.accent ? accent : color, marginRight: size * 0.24 }}>
                  {tk.hi ? <HighlighterSweep at={wAt + 0.22}>{tk.text}</HighlighterSweep> : tk.text}
                </span>
              );
            })}
          </div>
        );
        return row;
      })}
    </div>
  );
};
