import React from "react";
import { AbsoluteFill, Img } from "remotion";
import { ChannelLogo } from "../meghalaya/components";
import { CYAN, PAPER, SLATE, SNAP, clamp01, ramp, useSceneDur, useT } from "./theme";

/* ── layout zones (1920x1080) ─────────────────────────────────────────────
 *   TOP BAND   y 40–200     kinetic headlines (one at a time)
 *   CONTENT    y 230–890    cards, stickers, charts — flex rows, never overlapping
 *   LOGO       bottom-right corner (x ≥ 1746, y ≥ 912), kept clear
 * ─────────────────────────────────────────────────────────────────────── */
export const CONTENT_TOP = 230, CONTENT_H = 660;
export const COL_L = 968, COL_R = 704; // 55 % / 40 % of the 1760 px inner width (padding 0 80px, gap 48)

/** the strict non-overlapping split: display flex, space-between, gap 48, padding 0 80px */
export const Split: React.FC<{ children: React.ReactNode; top?: number; height?: number; align?: React.CSSProperties["alignItems"] }> = ({ children, top = CONTENT_TOP, height = CONTENT_H, align = "center" }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, height, boxSizing: "border-box", padding: "0 80px", display: "flex", justifyContent: "space-between", alignItems: align, gap: 48 }}>{children}</div>
);
export const Col: React.FC<{ w: number | string; children?: React.ReactNode; z?: number; gap?: number; justify?: React.CSSProperties["justifyContent"]; align?: React.CSSProperties["alignItems"] }> = ({ w, children, z = 1, gap = 28, justify = "center", align = "center" }) => (
  <div style={{ width: w, flex: `0 0 ${typeof w === "number" ? `${w}px` : w}`, height: "100%", display: "flex", flexDirection: "column", justifyContent: justify, alignItems: align, gap, position: "relative", zIndex: z }}>{children}</div>
);

/** dark lab slate with a faint glowing blueprint grid */
export const DarkLab: React.FC = () => {
  const { t } = useT();
  const drift = (t * 6) % 60;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 70% at 50% 45%, #15263A 0%, ${SLATE} 70%)` }}>
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(${CYAN}14 1px, transparent 1px), linear-gradient(90deg, ${CYAN}14 1px, transparent 1px)`, backgroundSize: "60px 60px", backgroundPosition: `${drift}px ${drift}px` }} />
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(${CYAN}26 1.5px, transparent 1.5px), linear-gradient(90deg, ${CYAN}26 1.5px, transparent 1.5px)`, backgroundSize: "300px 300px", backgroundPosition: `${drift}px ${drift}px` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 80% at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};

/** warm cream paper with a light grid and registration crosshairs in the corners */
export const CreamPaper: React.FC = () => {
  const cross = (x: number, y: number) => (
    <g key={`${x}-${y}`} stroke="#9C9381" strokeWidth={2} fill="none"><circle cx={x} cy={y} r={14} /><line x1={x - 26} y1={y} x2={x + 26} y2={y} /><line x1={x} y1={y - 26} x2={x} y2={y + 26} /></g>
  );
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(80,70,50,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(80,70,50,0.06) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 80% at 50% 45%, transparent 60%, rgba(120,100,60,0.16) 100%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>{[cross(44, 44), cross(1876, 44), cross(44, 1036)]}</svg>
    </AbsoluteFill>
  );
};

/* continuous camera move on every scene image: scale 1.00 → 1.12 plus a gentle pan, across the whole scene */
const panDir = (src: string) => { let h = 0; for (const c of src) h = (h * 31 + c.charCodeAt(0)) >>> 0; return [h % 2 ? 1 : -1, (h >> 1) % 2 ? 1 : -1]; };
export const plateMotion = (t: number, from: number, end: number, src: string) => {
  const u = clamp01((t - from) / Math.max(1, end - from));
  const e = u * u * (3 - 2 * u) * 0.35 + u * 0.65; // steady drift with a soft start
  const [dx, dy] = panDir(src);
  return { k: 1 + 0.12 * e, tx: dx * 70 * e, ty: dy * 24 * e };
};

/** full-bleed scene art, always moving (scale 1.0 → 1.12 + pan over the scene); `from`/`out` cross-fade it */
export const FullPlate: React.FC<{ src: string; from?: number; out?: number; focus?: [number, number]; scrim?: number }> = ({ src, from = 0, out, focus = [0.5, 0.5], scrim = 0 }) => {
  const { t } = useT();
  const dur = useSceneDur();
  if (t < from) return null;
  const o = ramp(t, from, 0.5) * (out !== undefined ? 1 - ramp(t, out, 0.5) : 1);
  if (o <= 0) return null;
  const { k, tx, ty } = plateMotion(t, from, dur, src);
  return (
    <AbsoluteFill style={{ opacity: o, overflow: "hidden" }}>
      <Img src={src} style={{ position: "absolute", width: 1920, height: 1080, objectFit: "cover", transform: `translate(${tx}px, ${ty}px) scale(${k})`, transformOrigin: `${focus[0] * 100}% ${focus[1] * 100}%` }} />
      {scrim > 0 && <AbsoluteFill style={{ background: `rgba(8,14,20,${scrim})` }} />}
    </AbsoluteFill>
  );
};
/** screen position of an image point under FullPlate's moving camera */
export const plateAt = (u: number, v: number, m: { k: number; tx: number; ty: number }, focus: [number, number] = [0.5, 0.5]): [number, number] => {
  const ox = focus[0] * 1920, oy = focus[1] * 1080;
  return [ox + (u * 1920 - ox) * m.k + m.tx, oy + (v * 1080 - oy) * m.k + m.ty];
};

/** die-cut card of a scene image (16:9, white border), springs in and pushes in slowly; a flex child */
export const CardPlate: React.FC<{ src: string; width: number; at?: number; from?: "left" | "right" | "drop" | "none"; tilt?: number; out?: number; dark?: boolean }> = ({ src, width, at = 0, from = "drop", tilt = -1.2, out, dark }) => {
  const { t, f, sp } = useT();
  const p = from === "none" ? 1 : sp(at, SNAP);
  const o = (t < at ? 0 : clamp01((t - at) * 5)) * (out !== undefined ? 1 - ramp(t, out, 0.35) : 1);
  const h = (width * 9) / 16;
  const dx = from === "left" ? -900 : from === "right" ? 900 : 0, dy = from === "drop" ? -700 : 0;
  const fs = Math.floor(f / 2) * 2;
  const dur = useSceneDur();
  const m = plateMotion(t, at, out ?? dur, src);
  return (
    <div style={{ width, height: h, flex: "0 0 auto", position: "relative", overflow: "hidden", opacity: o, transform: `translate(${dx * (1 - Math.min(1, p))}px, ${dy * (1 - Math.min(1, p))}px) rotate(${tilt + Math.sin(fs / 40) * 0.25}deg)`, boxShadow: dark ? `0 0 0 6px #FFFFFF, 0 0 50px ${CYAN}33, 0 24px 50px rgba(0,0,0,0.55)` : "0 0 0 8px #FFFFFF, 0 18px 34px rgba(0,0,0,0.22), 0 36px 70px rgba(40,30,10,0.16)" }}>
      <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `translate(${(m.tx * width) / 1920}px, ${(m.ty * width) / 1920}px) scale(${m.k})` }} />
    </div>
  );
};

/** scene shell: background, a 6-frame paper pop on the cut, the channel logo bottom-right */
export const Scene: React.FC<{ dark?: boolean; children: React.ReactNode; hideLogo?: number }> = ({ dark, children, hideLogo }) => {
  const { f } = useT();
  const e = clamp01(f / 6), pop = 1 - Math.pow(1 - e, 3);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: dark ? SLATE : PAPER }}>
      <AbsoluteFill style={{ opacity: 0.5 + 0.5 * pop, transform: `scale(${1.025 - 0.025 * pop})` }}>
        {dark ? <DarkLab /> : <CreamPaper />}
        {children}
      </AbsoluteFill>
      <ChannelLogo hide={hideLogo} />
    </AbsoluteFill>
  );
};
