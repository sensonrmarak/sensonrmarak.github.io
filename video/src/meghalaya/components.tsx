import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DISPLAY, SANS, SERIF } from "../bgmi/kit";
import { SCENES } from "./data";

/* ── Living Root Bridges of Meghalaya: shared editorial components (Vox explainer + cinematic hybrid) ── */

export const PAPER = "#F4F1EA", INK = "#1A1A1A", YELLOW = "#F5C518", FOREST = "#1E4D3B", RUST = "#B23A3A", MUTED = "#8A8F98";
export { DISPLAY, SANS, SERIF };

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
/** eased 0→1 ramp starting at `a` seconds lasting `d` seconds */
export const ramp = (t: number, a: number, d = 0.6) => smooth((t - a) / d);

/** scene clock in seconds + snappy editorial spring (damping 14, stiffness 130) */
export const useClock = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const spr = (at: number) => (t < at ? 0 : spring({ frame: f - at * fps, fps, config: { damping: 14, stiffness: 130, mass: 1 } }));
  return { f, t, fps, spr };
};

/** word timing lookup for scene n: w("token", k) → start time (s) of the k-th word starting with token */
export const useWords = (n: number) => {
  const ws = SCENES[n - 1].words;
  const norm = (s: string) => s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9-]/g, "");
  return (tok: string, k = 0, fb = 1) => {
    const m = ws.filter((x) => norm(x.w).startsWith(norm(tok)));
    return m[k] ? m[k].s : m.length ? m[m.length - 1].s : fb;
  };
};
export const sceneDur = (n: number) => SCENES[n - 1].dur;

/* ── Ken Burns camera: maps image fractions to screen points so overlays stay locked to the photo ── */
export type Cam = { s: number; tx: number; ty: number };
export const camPoint = (c: Cam, fx: number, fy: number): [number, number] => [960 + (fx * 1920 - 960) * c.s + c.tx, 540 + (fy * 1080 - 540) * c.s + c.ty];

export const KenBurns: React.FC<{ src: string; cam: Cam; filter?: string }> = ({ src, cam, filter }) => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <Img src={staticFile(src)} style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, objectFit: "cover", transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.s})`, transformOrigin: "960px 540px", filter }} />
  </AbsoluteFill>
);

/** film grain + soft vignette (photo) or paper-texture grain (graphic sections) */
export const Grain: React.FC<{ paper?: boolean; vignette?: number }> = ({ paper, vignette = 0.35 }) => {
  const { f } = useClock();
  const gx = (f * 37) % 512, gy = (f * 61) % 512;
  return (
    <>
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile("bgmi/grain.png")})`, backgroundSize: "512px 512px", backgroundPosition: `${gx}px ${gy}px`, opacity: paper ? 0.32 : 0.16, mixBlendMode: paper ? "multiply" : "overlay", pointerEvents: "none" }} />
      {vignette > 0 && <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,${vignette}) 100%)`, pointerEvents: "none" }} />}
    </>
  );
};

/** torn-edge paper texture used for every cutout */
const TORN = "polygon(0% 6%, 3% 0%, 18% 4%, 36% 0%, 55% 3%, 74% 0%, 92% 4%, 100% 1%, 99% 30%, 100% 62%, 98% 96%, 82% 100%, 63% 97%, 44% 100%, 25% 96%, 8% 100%, 0% 95%, 1% 60%, 0% 28%)";
export const paperStyle = (rot = 0): React.CSSProperties => ({
  background: PAPER, backgroundImage: `url(${staticFile("bgmi/grain.png")})`, backgroundSize: "300px 300px", backgroundBlendMode: "multiply",
  clipPath: TORN, transform: `rotate(${rot}deg)`,
});

/* ── <PaperTag/>: paper-cutout label that springs onto the frame ── */
export const PaperTag: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; rot?: number; size?: number; align?: "left" | "center" | "right"; out?: number; serif?: boolean; color?: string; accent?: string }> = ({
  at, x, y, children, rot = -1.5, size = 30, align = "left", out, serif, color = INK, accent }) => {
  const { t, spr } = useClock();
  const p = spr(at);
  if (p <= 0) return null;
  const o = out !== undefined ? 1 - ramp(t, out, 0.4) : 1;
  const tx = align === "center" ? "-50%" : align === "right" ? "-100%" : "0%";
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(${tx}, ${(1 - p) * 26}px) scale(${0.85 + 0.15 * p})`, transformOrigin: "left center", opacity: clamp01(p * 1.6) * o, filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.35))" }}>
      <div style={{ ...paperStyle(rot), padding: `${size * 0.42}px ${size * 0.7}px`, fontFamily: serif ? SERIF : SANS, fontWeight: serif ? 800 : 700, fontSize: size, color, lineHeight: 1.15, whiteSpace: "nowrap", borderLeft: accent ? `${size * 0.22}px solid ${accent}` : undefined }}>{children}</div>
    </div>
  );
};

/* ── <CalloutLine/>: white (or ink) vector leader that draws from a target point to a label ── */
export const CalloutLine: React.FC<{ at: number; from: [number, number]; to: [number, number]; color?: string; dur?: number; bend?: number; out?: number }> = ({ at, from, to, color = "#FFFFFF", dur = 0.6, bend = 0.25, out }) => {
  const { t } = useClock();
  const p = ramp(t, at, dur);
  if (p <= 0) return null;
  const o = out !== undefined ? 1 - ramp(t, out, 0.4) : 1;
  const mx = (from[0] + to[0]) / 2 + (to[1] - from[1]) * bend, my = (from[1] + to[1]) / 2 - (to[0] - from[0]) * bend;
  const d = `M${from[0]} ${from[1]} Q${mx} ${my} ${to[0]} ${to[1]}`;
  const pulse = 1 + 0.25 * Math.sin(t * 5);
  const shadow = color === "#FFFFFF" ? "drop-shadow(0 0 3px rgba(0,0,0,0.75))" : undefined;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: o, filter: shadow }}>
      <circle cx={from[0]} cy={from[1]} r={16 * pulse} fill="none" stroke={color} strokeWidth={2} opacity={0.6 * p} />
      <circle cx={from[0]} cy={from[1]} r={7} fill={color} opacity={p} />
      <path d={d} fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    </svg>
  );
};

/* ── <HighlighterText/>: yellow marker swipe behind words ── */
export const HighlighterText: React.FC<{ at: number; children: React.ReactNode; dur?: number; color?: string }> = ({ at, children, dur = 0.55, color = YELLOW }) => {
  const { t } = useClock();
  const p = ramp(t, at, dur);
  return (
    <span style={{ position: "relative", display: "inline-block", padding: "0 0.12em" }}>
      <span style={{ position: "absolute", left: 0, right: 0, top: "12%", bottom: "6%", background: color, transformOrigin: "left center", transform: `scaleX(${p}) skewX(-6deg)`, borderRadius: 4, clipPath: "polygon(0 12%, 6% 0, 100% 6%, 99% 88%, 94% 100%, 0 94%)" }} />
      <span style={{ position: "relative" }}>{children}</span>
    </span>
  );
};

/* ── <TitleCard/>: serif title on a paper strip with a sans kicker ── */
export const TitleCard: React.FC<{ at: number; title: React.ReactNode; sub?: string; kicker?: string; x?: number; y?: number; width?: number; out?: number }> = ({ at, title, sub, kicker, x = 960, y = 540, width = 1180, out }) => {
  const { t, spr } = useClock();
  const p = spr(at);
  if (p <= 0) return null;
  const o = out !== undefined ? 1 - ramp(t, out, 0.5) : 1;
  return (
    <div style={{ position: "absolute", left: x - width / 2, top: y, width, transform: `translateY(-50%) translateY(${(1 - p) * 40}px) rotate(-1deg)`, opacity: clamp01(p * 1.5) * o, filter: "drop-shadow(0 14px 22px rgba(0,0,0,0.45))" }}>
      <div style={{ ...paperStyle(0), padding: "40px 64px 46px", textAlign: "center" }}>
        {kicker && <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 24, letterSpacing: 6, color: FOREST, textTransform: "uppercase", marginBottom: 12 }}>{kicker}</div>}
        <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 76, lineHeight: 1.05, color: INK }}>{title}</div>
        {sub && <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 32, color: "#3A3A3A", marginTop: 16 }}>{sub}</div>}
      </div>
    </div>
  );
};

/* ── <Stamp/>: editorial rubber stamp that slams down ── */
export const Stamp: React.FC<{ at: number; x: number; y: number; top: string; big: string; rot?: number; col?: string }> = ({ at, x, y, top, big, rot = -8, col = "#D7261E" }) => {
  const { spr } = useClock();
  const p = spr(at);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: clamp01(p * 2), filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.5))" }}>
      <div style={{ border: `7px solid ${col}`, outline: `3px solid ${col}`, outlineOffset: 6, padding: "14px 34px", background: "rgba(245,197,24,0.92)", color: col, textAlign: "center", fontFamily: DISPLAY, fontWeight: 700, lineHeight: 1 }}>
        <div style={{ fontSize: 30, letterSpacing: 8 }}>{top}</div>
        <div style={{ fontSize: 86, letterSpacing: 3, marginTop: 6 }}>{big}</div>
      </div>
    </div>
  );
};

/* ── <CrackLine/>: jagged fracture drawn across the frame ── */
export const CrackLine: React.FC<{ at: number; pts: [number, number][]; dur?: number }> = ({ at, pts, dur = 0.7 }) => {
  const { t } = useClock();
  const p = ramp(t, at, dur);
  if (p <= 0) return null;
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <path d={d} fill="none" stroke="rgba(0,0,0,0.75)" strokeWidth={11} strokeLinejoin="miter" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      <path d={d} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinejoin="miter" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    </svg>
  );
};

/* ── <LifespanCounter/>: label + rapidly counting number that resolves into a final string ── */
export const LifespanCounter: React.FC<{ at: number; x: number; y: number; label: string; to: number; final: string; color: string; dur?: number; highlight?: boolean; align?: "left" | "center" }> = ({
  at, x, y, label, to, final, color, dur = 1.4, highlight, align = "center" }) => {
  const { t, spr } = useClock();
  const p = spr(at);
  if (p <= 0) return null;
  const c = ramp(t, at + 0.1, dur);
  const done = c >= 1;
  const txt = done ? final : `${Math.round(to * c)}`;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(${align === "center" ? "-50%" : "0"}, ${(1 - p) * 30}px)`, opacity: clamp01(p * 1.5), filter: "drop-shadow(0 10px 16px rgba(0,0,0,0.45))" }}>
      <div style={{ ...paperStyle(-1), padding: "18px 40px 22px", textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: 5, color: "#444" }}>{label}</div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 104, color, lineHeight: 1.05, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
          {highlight && done ? <HighlighterText at={at + 0.1 + dur}>{txt}</HighlighterText> : txt}
        </div>
      </div>
    </div>
  );
};

/* ── <StatBadge/>: round paper medallion ── */
export const StatBadge: React.FC<{ at: number; x: number; y: number; big: string; small: string; color?: string }> = ({ at, x, y, big, small, color = FOREST }) => {
  const { spr } = useClock();
  const p = spr(at);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x - 125, top: y - 125, width: 250, height: 250, borderRadius: "50%", background: PAPER, backgroundImage: `url(${staticFile("bgmi/grain.png")})`, backgroundBlendMode: "multiply", backgroundSize: "300px", border: `6px solid ${color}`, boxShadow: "0 12px 26px rgba(0,0,0,0.45)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${p}) rotate(${(1 - p) * -20}deg)` }}>
      <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 70, color, lineHeight: 1 }}>{big}</div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 24, letterSpacing: 3, color: INK, marginTop: 6, textTransform: "uppercase" }}>{small}</div>
    </div>
  );
};

/* ── <NewspaperCutout/>: clipped bulletin page with a highlighted headline ── */
export const NewspaperCutout: React.FC<{ at: number; x: number; y: number; w?: number; masthead: string; kicker: string; headline: string; sub: string; hiAt: number }> = ({ at, x, y, w = 720, masthead, kicker, headline, sub, hiAt }) => {
  const { spr } = useClock();
  const p = spr(at);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `translateX(${(1 - p) * 900}px) rotate(${2.5 + (1 - p) * 8}deg)`, filter: "drop-shadow(0 18px 28px rgba(0,0,0,0.5))" }}>
      <div style={{ ...paperStyle(0), background: "#EFEBE0", padding: "28px 40px 36px" }}>
        <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 40, textAlign: "center", color: INK, borderBottom: `3px double ${INK}`, paddingBottom: 8 }}>{masthead}</div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 18, letterSpacing: 4, color: FOREST, marginTop: 16 }}>{kicker}</div>
        <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 50, lineHeight: 1.12, color: INK, marginTop: 8 }}><HighlighterText at={hiAt} dur={0.9}>{headline}</HighlighterText></div>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 28, color: "#333", marginTop: 12 }}>{sub}</div>
        <div style={{ display: "flex", gap: 20, marginTop: 20 }}>
          {[0, 1].map((c) => <div key={c} style={{ flex: 1 }}>{Array.from({ length: 6 }, (_, i) => <div key={i} style={{ height: 9, background: "#B9B3A6", marginTop: 11, width: `${i === 5 ? 60 : 92 + ((i * 7 + c * 3) % 8)}%` }} />)}</div>)}
        </div>
      </div>
    </div>
  );
};

/* ── channel logo, bottom-right, on a soft white disc so it reads over photos ── */
export const ChannelLogo: React.FC<{ hide?: number }> = ({ hide }) => {
  const { t } = useClock();
  const o = hide !== undefined ? 1 - ramp(t, hide, 0.5) : 1;
  return (
    <div style={{ position: "absolute", right: 46, bottom: 40, width: 128, height: 128, borderRadius: "50%", background: "rgba(255,255,255,0.9)", boxShadow: "0 4px 14px rgba(0,0,0,0.35)", opacity: o, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 118, height: 118 }} />
    </div>
  );
};
