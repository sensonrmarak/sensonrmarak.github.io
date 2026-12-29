import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { CameraMotionBlur } from "@remotion/motion-blur";
import { RATIO } from "./art";
import { KineticTextAE, TextPreset } from "../components/KineticTextAE";
import { SANS, SERIF, clamp01, lerp, rnd, useSceneDur, useT } from "../stepwell/theme";

/* Thorium film: archival prints on a cream engineering desk; the world-models layout engine, refitted for upright pictures and After Effects style headlines. */
export { SANS, SERIF, clamp01, lerp, useT };
export const PAPER = "#F3EFE4", GRID = "#E2DDD2", INK = "#18222F", TEAL = "#0F766E", OCEAN = "#0277B5", GOLD = "#F5C518", CORAL = "#DC2626", CARD = "#FCFAF4", MUTED = "#5F6872", SAND = "#E3C9A0", LINE = "rgba(24,34,47,0.28)";
const EZ = Easing.bezier(0.16, 1, 0.3, 1);
/** eased 0→1 (exponential ease-out) starting at `at` seconds */
export const E = (t: number, at: number, d = 0.9) => EZ(clamp01((t - at) / d));
export const LAND = { mass: 0.65, damping: 11, stiffness: 210 };
export const STG = 0.3; // stagger between neighbouring elements
const ST = (n: string) => staticFile(`thorium/sticker_${n}.png`);

/* ── one continuous desk behind all scenes ── */
const Corner: React.FC<{ size: number; rot: number; style: React.CSSProperties }> = ({ size, rot, style }) => <svg viewBox="-100 -100 200 200" width={size} height={size} style={{ position: "absolute", opacity: 0.34, ...style }}><g fill="none" stroke={TEAL} strokeWidth={0.9}><circle r={96} strokeDasharray="1 4" />{[0, 60, 120].map((d, i) => { const a = (rot * 5 + i * 120) * Math.PI / 180; return <g key={d} transform={`rotate(${d + rot})`}><ellipse rx={88} ry={32} /><circle cx={Math.cos(a) * 88} cy={Math.sin(a) * 32} r={4} fill={GOLD} /></g>; })}<circle r={9} fill={TEAL} fillOpacity={0.35} /></g></svg>;
export const Desk: React.FC<{ total: number }> = ({ total }) => {
  const f = useCurrentFrame(), t = f / 30, d = (f / total) * 144; // 12 px of drift per scene
  return <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${GRID} 1px, transparent 1px), linear-gradient(90deg, ${GRID} 1px, transparent 1px)`, backgroundSize: "48px 48px", backgroundPosition: `${d}px ${d * 0.6}px` }} />
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(#D3CCBD 1.3px, transparent 1.3px), linear-gradient(90deg, #D3CCBD 1.3px, transparent 1.3px)", backgroundSize: "240px 240px", backgroundPosition: `${d}px ${d * 0.6}px` }} />
    <Corner size={420} rot={t * 1.4} style={{ right: -130, top: -130 }} /><Corner size={360} rot={-t * 1.1} style={{ left: -120, bottom: -120 }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 75% at 50% 48%, transparent 60%, rgba(120,90,50,0.13) 100%)" }} />
  </AbsoluteFill>;
};
/** hairline frame, crosshairs and 20 drifting gold / teal bokeh lights, in the margins only */
export const DeskTop: React.FC = () => { const t = useCurrentFrame() / 30; return <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
  {Array.from({ length: 20 }, (_, i) => { const y = ((i * 116 + rnd(i, 3) * 60 - t * (4 + rnd(i, 7) * 5) + 23200) % 1160) - 40, right = i % 2, o = right ? clamp01((850 - y) / 60) : 1, x = (right ? 1868 : 50) + Math.sin(t * 0.5 + i) * 8, R = 5 + rnd(i, 5) * 11, c = i % 3 ? GOLD : "#2BA89C"; return <g key={i} opacity={o * (0.32 + 0.14 * Math.sin(t * 0.8 + i * 2))}><circle cx={x} cy={y} r={R} fill={c} fillOpacity={0.45} /><circle cx={x} cy={y} r={R} fill="none" stroke={c} strokeWidth={1.4} /></g>; })}
  <rect x={20} y={20} width={1880} height={1040} fill="none" stroke={INK} strokeOpacity={0.5} strokeWidth={1.5} /><rect x={27} y={27} width={1866} height={1026} fill="none" stroke={INK} strokeOpacity={0.3} strokeWidth={1} />
  {[[20, 20], [960, 20], [1900, 20], [20, 540], [1900, 540], [20, 1060], [960, 1060], [1900, 1060]].map(([x, y], i) => <path key={i} d={`M${x - 13} ${y}h26M${x} ${y - 13}v26`} stroke={INK} strokeWidth={2} />)}</svg>; };

/** real sub-frame blur (8 samples, 180° shutter) only while something moves fast; plain afterwards, so nothing softens at rest */
const Blur: React.FC<{ on: boolean; children: React.ReactNode }> = ({ on, children }) => on ? <CameraMotionBlur samples={8} shutterAngle={180}>{children}</CameraMotionBlur> : <>{children}</>;

/* ── After Effects style text, starting at `at` seconds ── */
export const K: React.FC<{ at: number; out?: number; text: string; preset?: TextPreset; hi?: string; size?: number; c?: string; blur?: boolean }> = ({ at, out, text, preset, hi, size, c, blur }) => { const { t } = useT(), dur = useSceneDur(), f0 = Math.round(at * 30); return <Sequence from={f0} durationInFrames={Math.max(1, Math.round((out ?? dur + 0.5) * 30) - f0)} layout="none"><Blur on={!!blur && t < at + 0.55}><KineticTextAE text={text} preset={preset} highlightWord={hi} fontSize={size} color={c} /></Blur></Sequence>; };
export type H = { at: number; k: string; text: string; preset?: TextPreset; hi?: string };
const Head: React.FC<{ h: H; out?: number }> = ({ h, out }) => { const { t } = useT(), o = out === undefined ? 1 : 1 - E(t, out - 0.35, 0.35); if (t < h.at || o <= 0) return null;
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 200, opacity: o, whiteSpace: "nowrap" }}><div style={{ position: "absolute", left: 80, top: 50, fontFamily: SANS, fontWeight: 700, fontSize: 28, letterSpacing: 4, color: TEAL, opacity: E(t, h.at, 0.6) }}>{h.k}</div><div style={{ position: "absolute", left: h.preset === "nullDrift" ? 125 : 80, top: 90 }}><K at={h.at + 0.1} out={out} text={h.text} preset={h.preset} hi={h.hi} size={56} /></div></div>; };

/* ── the archival print ── */
export type Shot = number[] /* time, then the area being talked about: left, top, right, bottom (0-1) */;
export type Ptr = { at: number; out?: number; y: number; u: number; v: number; c?: string; x?: number };
export type Pt = (u: number, v: number) => [number, number];
/** the print whips in from the side and settles; its shadow follows a few frames behind */
const Card: React.FC<{ side: number; rot: number; pose: string; box: React.CSSProperties; children: React.ReactNode }> = ({ side, rot, pose, box, children }) => { const { sp } = useT(), land = sp(0.2, LAND), sh = sp(0.3, LAND); return <AbsoluteFill><div style={{ position: "absolute", ...box, boxSizing: "border-box", border: "8px solid #FFFFFF", borderRadius: 12, overflow: "hidden", background: "#FFF", boxShadow: `0 ${24 * sh}px ${60 * sh}px rgba(24,34,47,${0.24 * Math.min(1, sh)}), 0 3px 8px rgba(24,34,47,0.18)`, transform: `translateX(${(1 - land) * 1500 * side}px) ${pose} rotate(${rot + (1 - land) * 6 * side}deg)` }}>{children}</div></AbsoluteFill>; };
export const Scene: React.FC<{ n: number; dur: number; pic: string; pw?: number; split: number; heads: H[]; ptrs?: Ptr[]; out?: number; panels?: [at: number, panel: string][]; inner?: (w: number, h: number) => React.ReactNode; over?: (pin: (u?: number) => [number, number]) => React.ReactNode; children?: React.ReactNode }> = ({ n, pic, pw = 620, split, heads, ptrs = [], out, panels, inner, over, children }) => {
  const { t } = useT(), dur = useSceneDur(), p = E(t, split, 1.2);
  /* the picture is ALWAYS shown whole: the frame has the picture's own shape and never zooms into it. With `panels`, exactly one picture is on screen; the print turns over like a card and shows the next one */
  const pi = panels ? panels.reduce((a, q, i) => (t >= q[0] ? i : a), 0) : 0, src = panels ? panels[pi][1] : pic, ratio = RATIO[src], toNext = panels?.[pi + 1] ? panels[pi + 1][0] - t : 9, since = panels && pi > 0 ? t - panels[pi][0] : 9;
  const flip = toNext < 0.2 ? 90 * Math.pow(1 - toNext / 0.2, 2) : since < 0.45 ? -90 * Math.pow(1 - since / 0.45, 3) : 0;
  const fit = (w: number, h: number) => Math.min(w, (h - 16) * ratio + 16), W = lerp(fit(1120, 720), fit(pw, 720), p), HH = (W - 16) / ratio + 16, left = lerp(1760, pw, p), side = n % 2 ? -1 : 1, cx = 80 + left / 2, cy = 580;
  const tx = Math.sin(t * 0.55) * 5, ty = Math.sin(t * 0.4 + 1) * 3, grow = 1 + 0.03 * clamp01(t / dur);
  const fade = out === undefined ? 1 : 1 - E(t, out, 0.8), bob = Math.sin((t * 30) / 14) * 2 /* the hover from the brief, kept small so labels stay readable */, ih = HH - 16, fw = W - 16, y = cy + bob, rot = lerp(-0.7, -0.35, p);
  const pt: Pt = (u, v) => [cx + (u - 0.5) * fw, y + (v - 0.5) * ih];
  /** labels sit in the clear paper just below the print, never on the picture; u = position along its width */
  const pin = (u = 0.5): [number, number] => [cx + (u - 0.5) * fw, y + (HH / 2) * grow + 58];
  return <AbsoluteFill>
    <div style={{ opacity: fade }}>
      {/* flex row: print on the left, engineering column on the right; the column slides in as the print makes room */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "hidden", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 48, padding: "0 80px" }}>
        <div style={{ width: left, height: 1080, flex: "0 0 auto", position: "relative" }}>
          <Blur on={t < 0.6}><Card side={side} rot={rot} pose={`perspective(1800px) rotateY(${tx + flip}deg) rotateX(${ty}deg) scale(${grow * (1 - Math.abs(flip) / 900)})`} box={{ left: left / 2 - W / 2, top: y - HH / 2, width: W, height: HH }}>
            <Img src={staticFile(`thorium/pic_${src}.jpg`)} style={{ position: "absolute", width: "100%", height: "100%", left: 0, top: 0 }} />
            {inner && <div style={{ position: "absolute", inset: 0 }}>{inner(fw, ih)}</div>}
            <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 0 1px rgba(24,34,47,0.35), inset 0 0 60px rgba(24,34,47,0.18)" }} />
          </Card></Blur>
        </div>
        <div style={{ width: 1712 - pw, height: 740, flex: "0 0 auto", position: "relative", marginTop: 80, opacity: clamp01(p * 1.4 - 0.1) }}>{children}</div>
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>{ptrs.map((q, i) => { const o = q.out === undefined ? 1 : 1 - E(t, q.out, 0.4); if (t < q.at || o <= 0) return null; const [x1, y1] = pt(q.u, q.v), x0 = q.x ?? 742, k = E(t, q.at, 0.9), d = E(t, q.at + 0.65, 0.5), pu = (t - q.at - 0.8) % 1.8, c = q.c ?? INK, path = `M${x0} ${q.y} H${x0 - 46} L${x1} ${y1}`;
        return <g key={i} opacity={o} fill="none"><path d={path} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} stroke="#FFF" strokeWidth={8} strokeLinejoin="round" opacity={0.85} /><path d={path} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} stroke={c} strokeWidth={3.5} strokeLinejoin="round" />{d > 0 && <><circle cx={x1} cy={y1} r={11 * d} fill={c} stroke="#FFF" strokeWidth={4} />{pu > 0 && <circle cx={x1} cy={y1} r={11 + E(pu, 0, 1.5) * 34} stroke={c} strokeWidth={3} opacity={1 - clamp01(pu / 1.4)} />}</>}</g>; })}</svg>
      {over?.(pin)}
      {heads.map((h, i) => <Head key={i} h={h} out={heads[i + 1]?.at} />)}
    </div>
  </AbsoluteFill>;
};
/* ── label pinned to a point of the photograph ── */
export const Tag: React.FC<{ at: number; out?: number; p: [number, number]; c?: string; dark?: boolean; children: React.ReactNode }> = ({ at, out, p, c = TEAL, children }) => { const { t, sp } = useT(), o = out === undefined ? 1 : 1 - E(t, out, 0.4); if (t < at || o <= 0) return null; const s = sp(at, LAND); return <div style={{ position: "absolute", left: p[0], top: p[1], transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * s})`, opacity: o * clamp01(s * 2), background: CARD, borderLeft: `8px solid ${c}`, padding: "12px 22px", fontFamily: SANS, fontWeight: 800, fontSize: 34, color: INK, whiteSpace: "nowrap", boxShadow: "0 12px 28px rgba(24,34,47,0.3)" }}>{children}</div>; };
/* ── right column ── */
/** card label: 27 px, a little less only when a long one would not fit `w` */
const kSize = (k: string, w = 960) => Math.min(27, (w - 1.5 * k.length) / (0.71 * k.length));
/** a set of stacked panels shown between `at` and `out` */
export const Page: React.FC<{ at: number; out?: number; children: React.ReactNode; gap?: number }> = ({ at, out, children, gap = 22 }) => { const { t } = useT(), o = out === undefined ? 1 : 1 - E(t, out - 0.25, 0.25); if (t < at - 0.05 || o <= 0) return null; return <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap, opacity: o, transform: `translateY(${(1 - o) * -16}px)` }}>{children}</div>; };
export const Box: React.FC<{ at: number; k?: string; c?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ at, k, c, style, children }) => { const { t } = useT(), p = E(t, at, 0.9); return <div style={{ boxSizing: "border-box", width: "100%", background: CARD, border: `1.5px solid ${LINE}`, borderTop: c ? `6px solid ${c}` : `1.5px solid ${LINE}`, padding: "18px 24px", boxShadow: "0 16px 38px rgba(24,34,47,0.13)", opacity: p, transform: `translateX(${(1 - p) * 46}px)`, fontFamily: SANS, color: INK, ...style }}>{k && <div style={{ fontWeight: 700, fontSize: kSize(k), letterSpacing: 1.5, color: MUTED, marginBottom: 8, whiteSpace: "nowrap" }}>{k}</div>}{children}</div>; };
export const Stat: React.FC<{ at: number; k: string; v: React.ReactNode; sub?: React.ReactNode; c?: string; size?: number; icon?: React.ReactNode }> = ({ at, k, v, sub, c = OCEAN, size = 44, icon }) => { const { t } = useT(), p = E(t, at, 0.9), q = E(t, at + 0.25, 0.8); return <div style={{ boxSizing: "border-box", width: "100%", display: "flex", alignItems: "center", gap: 22, background: CARD, border: `1.5px solid ${LINE}`, padding: "16px 24px 18px 32px", position: "relative", boxShadow: "0 16px 38px rgba(24,34,47,0.13)", opacity: p, transform: `translateX(${(1 - p) * 46}px)`, fontFamily: SANS }}>
  <div style={{ position: "absolute", left: 0, top: 0, width: 9, height: `${q * 100}%`, background: c }} />{icon}
  <div style={{ minWidth: 0 }}><div style={{ fontWeight: 700, fontSize: kSize(k, icon ? 440 : 640), letterSpacing: 1.5, color: MUTED, whiteSpace: "nowrap" }}>{k}</div><div style={{ fontWeight: 900, fontSize: size, lineHeight: 1.12, color: c, opacity: q }}>{v}</div>{sub && <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 31, color: INK, marginTop: 3 }}>{sub}</div>}</div></div>; };
export const Count: React.FC<{ at: number; from?: number; to: number; d?: number; pre?: string; suf?: string }> = ({ at, from = 0, to, d = 1.8, pre = "", suf = "" }) => { const { t } = useT(); return <>{pre}{Math.round(lerp(from, to, E(t, at, d))).toLocaleString("en-US").replace("-", "−")}{suf}</>; };
/** a stroke that draws itself */
export const Draw: React.FC<{ d: string; at: number; dur?: number; c?: string; w?: number; o?: number }> = ({ d, at, dur = 1.2, c = INK, w = 3, o = 1 }) => { const { t } = useT(); return t < at ? null : <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - E(t, at, dur)} opacity={o} />; };
export const Arrow: React.FC<{ x: number; y: number; len: number; at: number; c: string; w?: number; ang?: number; pulse?: number }> = ({ x, y, len, at, c, w = 13, ang = 0, pulse = 0 }) => { const { t } = useT(), p = E(t, at, 0.8); if (p <= 0) return null; const L = len * p, s = Math.sin(t * 2.4 + pulse) * 4; return <g transform={`translate(${x} ${y}) rotate(${ang}) translate(${s} 0)`} fill={c}><rect x={0} y={-w / 2} width={Math.max(0, L - w * 1.7)} height={w} rx={2} /><path d={`M${L} 0 L${L - w * 2} ${-w * 1.35} V${w * 1.35}Z`} /></g>; };
export const T: React.FC<{ x: number; y: number; s?: number; c?: string; a?: "start" | "middle" | "end"; w?: number; o?: number; children: React.ReactNode }> = ({ x, y, s = 22, c = INK, a = "start", w = 700, o = 1, children }) => <text x={x} y={y} fontFamily={SANS} fontSize={s} fontWeight={w} fill={c} textAnchor={a} opacity={o}>{children}</text>;
export const Sticker: React.FC<{ n: string; at: number; h: number; rot?: number; children?: React.ReactNode }> = ({ n, at, h, rot = -4, children }) => { const { t, sp } = useT(), s = sp(at, LAND); return <div style={{ position: "relative", flex: "0 0 auto", height: h, transform: `scale(${s}) rotate(${rot + (1 - s) * -14 + Math.sin(t * 0.9) * 0.8}deg)`, opacity: clamp01(s * 3) }}><Img src={ST(n)} style={{ height: h, display: "block", filter: "drop-shadow(0 12px 16px rgba(24,34,47,0.32))" }} />{children}</div>; };
