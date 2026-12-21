import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile } from "remotion";
import { ChannelLogo } from "../meghalaya/components";
import { AnimatedProteinSVG } from "./AnimatedProteinSVG";
import { Captions } from "./Captions";
import { plateMotion } from "./Canvas";
import { Kinetic } from "./HighlighterSweep";
import { P2, P3, P4, PLANS } from "./plan";
import { CYAN, GOLD, INK, PAPER, SANS, SLATE, STICKER, clamp01, ramp, useT } from "./theme";

/* ── stage geometry (1920×1080) ─────────────────────────────────────────────────────────────
 *  top band     y 40–140     kinetic headline (one line)
 *  P1 card      centre (960,560) · 876×500 incl. 8 px white border
 *  P2/P3 card   centre (620,470) · scale 0.82 → x 261–979, y 265–675   (translateX −340, scale 0.82, lifted 90 px)
 *  P3 slot      x 261–979, y 705–875   sticker / callout seal + label, arrow draws up into the card
 *  right column x 1027–1840, y 230–900  (flex row: 718 px card lane · gap 48 · column) — never overlaps the card
 *  P4 card      centre (960,560) · scale 1.18 → x 443–1477, y 265–855  (camera punch-in)
 *  corner wave  x 40–380, y 800–940 · captions pill: centred, ≤1100 px, bottom 34 · logo: x ≥1746, y ≥912
 * ─────────────────────────────────────────────────────────────────────────────────────────── */
const CARD_W = 860, BORDER = 8, CARD_H = (CARD_W * 9) / 16;
const OW = CARD_W + BORDER * 2, OH = CARD_H + BORDER * 2;
const POS = { p1: { x: 960, y: 560, s: 1 }, p2: { x: 620, y: 470, s: 0.82 }, p4: { x: 960, y: 560, s: 1.18 } };
const LANE_L = 261, LANE_W = 718, COL_TOP = 230, COL_H = 670, SLOT_TOP = 705, SLOT_H = 170;
const FLY = { mass: 0.6, damping: 10, stiffness: 200 }; // evidence card physics
const GLIDE = { mass: 1, damping: 18, stiffness: 110 }; // phase moves
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/* ── living background: scrolling grid, 25 drifting molecular bokeh, slow-rotating corner rings ── */
const BOKEH = Array.from({ length: 25 }, (_, i) => {
  const r = (k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  return { x: r(1) * 1920, y: r(2) * 1080, size: 18 + r(3) * 70, sp: 0.4 + r(4) * 0.9, ph: r(5) * 6.28, amp: 30 + r(6) * 70, hue: i % 3 };
});
const Ring: React.FC<{ size: number; color: string; rot: number; style: React.CSSProperties }> = ({ size, color, rot, style }) => {
  const hex = (r: number, cx: number, cy: number) => Array.from({ length: 6 }, (_, k) => { const a = (Math.PI / 3) * k + Math.PI / 6; return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`; }).join(" ");
  const c = size / 2;
  return (
    <svg width={size} height={size} style={{ position: "absolute", transform: `rotate(${rot}deg)`, ...style }}>
      <circle cx={c} cy={c} r={c - 4} fill="none" stroke={color} strokeWidth={2} strokeDasharray="4 10" />
      <polygon points={hex(c * 0.42, c, c)} fill="none" stroke={color} strokeWidth={3} />
      <polygon points={hex(c * 0.24, c + c * 0.62, c)} fill="none" stroke={color} strokeWidth={2.5} />
      <polygon points={hex(c * 0.24, c - c * 0.62, c)} fill="none" stroke={color} strokeWidth={2.5} />
      {Array.from({ length: 6 }, (_, k) => { const a = (Math.PI / 3) * k + Math.PI / 6; return <circle key={k} cx={c + c * 0.42 * Math.cos(a)} cy={c + c * 0.42 * Math.sin(a)} r={6} fill={color} />; })}
    </svg>
  );
};
export const LivingBackground: React.FC<{ dark: boolean }> = ({ dark }) => {
  const { f } = useT();
  const line = dark ? "rgba(56,189,248,0.09)" : "rgba(80,70,50,0.07)", major = dark ? "rgba(56,189,248,0.17)" : "rgba(80,70,50,0.12)";
  const sx = (f * 0.6) % 300, sy = (f * 0.35) % 300; // grid scrolls every frame
  const bokeh = dark ? ["#38BDF8", "#14B8A6", "#F5C518"] : ["#14B8A6", "#F5C518", "#F43F5E"];
  const ringC = dark ? "rgba(56,189,248,0.35)" : "rgba(120,100,60,0.28)";
  return (
    <AbsoluteFill style={{ background: dark ? `radial-gradient(ellipse 80% 70% at 50% 45%, #15263A 0%, ${SLATE} 70%)` : PAPER, overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(${line} 1px, transparent 1px), linear-gradient(90deg, ${line} 1px, transparent 1px)`, backgroundSize: "60px 60px", backgroundPosition: `${sx}px ${sy}px` }} />
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(${major} 1.5px, transparent 1.5px), linear-gradient(90deg, ${major} 1.5px, transparent 1.5px)`, backgroundSize: "300px 300px", backgroundPosition: `${sx}px ${sy}px` }} />
      {BOKEH.map((b, i) => {
        const x = b.x + Math.sin(f / 60 * b.sp + b.ph) * b.amp, y = b.y + Math.cos(f / 75 * b.sp + b.ph) * b.amp * 0.7;
        const c = bokeh[b.hue], o = (dark ? 0.16 : 0.12) + 0.08 * Math.sin(f / 40 + b.ph);
        return <div key={i} style={{ position: "absolute", left: x - b.size / 2, top: y - b.size / 2, width: b.size, height: b.size, borderRadius: "50%", background: `radial-gradient(circle, ${c} 0%, ${c}00 70%)`, opacity: o, filter: "blur(2px)" }} />;
      })}
      <Ring size={300} color={ringC} rot={f * 0.25} style={{ right: -90, top: -90 }} />
      <Ring size={260} color={ringC} rot={-f * 0.2} style={{ left: -80, bottom: -80 }} />
      <AbsoluteFill style={{ background: dark ? "radial-gradient(ellipse 90% 80% at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)" : "radial-gradient(ellipse 85% 80% at 50% 45%, transparent 60%, rgba(120,100,60,0.16) 100%)" }} />
    </AbsoluteFill>
  );
};

/* ── P3 badge: die-cut sticker or a spinning callout seal, overshoot pop 0 → 1.15 → 1.0 ── */
const overshoot = (t: number, at: number) => interpolate(t - at, [0, 0.22, 0.42], [0, 1.15, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const Seal: React.FC<{ color: string; rot: number }> = ({ color, rot }) => (
  <svg width={170} height={170} style={{ overflow: "visible" }}>
    <circle cx={85} cy={85} r={80} fill={color} stroke="#FFFFFF" strokeWidth={7} />
    <g transform={`rotate(${rot} 85 85)`}>
      <circle cx={85} cy={85} r={62} fill="none" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={3} strokeDasharray="6 9" />
      {Array.from({ length: 6 }, (_, k) => { const a = (Math.PI / 3) * k; return <circle key={k} cx={85 + 34 * Math.cos(a)} cy={85 + 34 * Math.sin(a)} r={9} fill="#FFFFFF" />; })}
      <polygon points={Array.from({ length: 6 }, (_, k) => { const a = (Math.PI / 3) * k; return `${85 + 34 * Math.cos(a)},${85 + 34 * Math.sin(a)}`; }).join(" ")} fill="none" stroke="#FFFFFF" strokeWidth={4} />
    </g>
  </svg>
);

export const Stage: React.FC<{ n: number; dur: number; builder: React.ReactNode; uiOut?: number; children?: React.ReactNode; hideLogo?: number }> = ({ n, dur, builder, uiOut, children, hideLogo }) => {
  const { t, f, fps } = useT();
  const P = PLANS[n - 1];
  const src = staticFile(`alphafold/img/${P.img}.png`);
  const ui = uiOut !== undefined ? 1 - ramp(t, uiOut - 0.4, 0.4) : 1;
  const sp = (at: number, cfg: typeof FLY) => (t < at ? 0 : spring({ frame: f - at * fps, fps, config: cfg }));

  /* evidence card: fly in → slide left → punch in */
  const fly = sp(0.1, FLY), s2 = sp(P2, GLIDE), s4 = sp(P4, GLIDE);
  const mid = { x: lerp(POS.p1.x, POS.p2.x, s2), y: lerp(POS.p1.y, POS.p2.y, s2), s: lerp(POS.p1.s, POS.p2.s, s2) };
  const pos = { x: lerp(mid.x, POS.p4.x, s4), y: lerp(mid.y, POS.p4.y, s4), s: lerp(mid.s, POS.p4.s, s4) };
  const off = P.from === "bottom" ? [0, 900] : P.from === "left" ? [-1500, 0] : [1500, 0];
  const tilt = 2 * Math.sin(f / 85 + n) + (1 - Math.min(1, fly)) * (P.from === "left" ? -14 : 14);
  const bob = Math.sin(f / 12) * 6;
  const m = plateMotion(t, 0, dur, src);
  const zoomIn = 1 + 0.15 * s4; // punch-in also pushes into the subject inside the frame
  const [fu, fv] = P.focus;

  /* column + slot visibility */
  const colO = ramp(t, P2, 0.4) * (1 - ramp(t, P4 - 0.4, 0.4));
  const slotO = t >= P3 ? 1 - ramp(t, P4 - 0.4, 0.4) : 0;
  const pop = overshoot(t, P3);
  const badgeW = P.sticker ? 230 : 170;
  const ax = LANE_L + badgeW + 14, ay = SLOT_TOP + 40, ex = LANE_L + badgeW + 120, ey = 682;
  const arrowLen = 220, draw = ramp(t, P3 + 0.3, 0.6);
  const accent = P.dark ? CYAN : "#0E7490";

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <LivingBackground dark={P.dark} />

      {/* right column builds in P2 (flex lane keeps it clear of the card) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: COL_TOP, height: COL_H, boxSizing: "border-box", padding: `0 80px 0 ${LANE_L}px`, display: "flex", gap: 48, opacity: colO * ui, pointerEvents: "none" }}>
        <div style={{ flex: `0 0 ${LANE_W}px` }} />
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 20 }}>{t >= P2 - 0.1 && builder}</div>
      </div>

      {/* the evidence card */}
      <div style={{ position: "absolute", left: pos.x - OW / 2 + (1 - Math.min(1, fly)) * off[0], top: pos.y - OH / 2 + bob + (1 - Math.min(1, fly)) * off[1], width: OW, height: OH, transform: `scale(${pos.s}) rotate(${tilt}deg)`, opacity: clamp01(fly * 3) * ui, zIndex: 10 }}>
        <div style={{ width: OW, height: OH, boxSizing: "border-box", border: `${BORDER}px solid #FFFFFF`, borderRadius: 12, overflow: "hidden", boxShadow: "0 24px 60px rgba(0,0,0,0.45)", position: "relative", background: "#000" }}>
          <Img src={src} style={{ width: CARD_W, height: CARD_H, objectFit: "cover", transform: `translate(${(m.tx * CARD_W) / 1920}px, ${(m.ty * CARD_W) / 1920}px) scale(${m.k * zoomIn})`, transformOrigin: `${fu * 100}% ${fv * 100}%` }} />
          {t >= P4 + 0.3 && (() => {
            const d = ramp(t, P4 + 0.3, 0.7), pulse = ((t - P4) % 1.6) / 1.6, cx = fu * CARD_W, cy = fv * CARD_H;
            return (
              <svg width={CARD_W} height={CARD_H} style={{ position: "absolute", inset: 0 }}>
                <circle cx={cx} cy={cy} r={64} fill="none" stroke={GOLD} strokeWidth={5} strokeDasharray={402} strokeDashoffset={402 * (1 - d)} transform={`rotate(-90 ${cx} ${cy})`} />
                <circle cx={cx} cy={cy} r={64 + pulse * 40} fill="none" stroke={GOLD} strokeWidth={3} opacity={(1 - pulse) * 0.6 * d} />
                {[0, 90, 180, 270].map((a) => <line key={a} x1={cx + Math.cos((a * Math.PI) / 180) * 74} y1={cy + Math.sin((a * Math.PI) / 180) * 74} x2={cx + Math.cos((a * Math.PI) / 180) * (74 + 22 * d)} y2={cy + Math.sin((a * Math.PI) / 180) * (74 + 22 * d)} stroke={GOLD} strokeWidth={5} strokeLinecap="round" />)}
              </svg>
            );
          })()}
        </div>
      </div>

      {/* P3: sticker / callout seal + label, with a curved arrow drawing itself up into the card */}
      {slotO > 0 && (
        <div style={{ position: "absolute", left: LANE_L, top: SLOT_TOP, width: LANE_W, height: SLOT_H, display: "flex", alignItems: "center", gap: 130, opacity: slotO * ui, zIndex: 12 }}>
          <div style={{ flex: `0 0 ${badgeW}px`, height: SLOT_H, display: "flex", alignItems: "center", justifyContent: "center", transform: `translateY(${Math.sin(f / 10) * 8}px) scale(${pop}) rotate(${-4 + Math.sin(Math.floor(f / 2) * 2 / 14) * 1.2}deg)` }}>
            {P.sticker
              ? <Img src={STICKER(P.sticker.name)} style={{ maxWidth: badgeW, maxHeight: SLOT_H, filter: "drop-shadow(0 12px 18px rgba(0,0,0,0.35))" }} />
              : <Seal color={P.callout!.color} rot={f * 0.8} />}
          </div>
          <div style={{ flex: 1, fontFamily: SANS, fontWeight: 900, fontSize: 34, lineHeight: 1.08, color: P.dark ? "#F3EFE4" : INK, opacity: ramp(t, P3 + 0.25, 0.3), transform: `translateX(${(1 - ramp(t, P3 + 0.25, 0.35)) * 30}px)` }}>
            {P.sticker ? P.sticker.label : P.callout!.label}
            <div style={{ height: 6, width: `${ramp(t, P3 + 0.5, 0.6) * 100}%`, background: P.sticker ? GOLD : P.callout!.color, marginTop: 10, borderRadius: 3 }} />
          </div>
        </div>
      )}
      {slotO > 0 && draw > 0 && (
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: slotO * ui, zIndex: 13, overflow: "visible" }}>
          <path d={`M${ax} ${ay} C${ax + 70} ${ay - 10}, ${ex - 10} ${ey + 60}, ${ex} ${ey}`} fill="none" stroke={P.dark ? GOLD : INK} strokeWidth={6} strokeLinecap="round" strokeDasharray={arrowLen} strokeDashoffset={arrowLen * (1 - draw)} />
          {draw >= 1 && <path d={`M${ex - 14} ${ey + 14} L${ex} ${ey} L${ex + 14} ${ey + 16}`} fill="none" stroke={P.dark ? GOLD : INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
        </svg>
      )}

      {/* P4: animated SVG protein wave pulsing in the corner */}
      <div style={{ position: "absolute", left: 40, top: 800, width: 340, height: 140, opacity: ui, zIndex: 11 }}>
        <AnimatedProteinSVG at={P4 + 0.2} dark={P.dark} />
      </div>

      {/* headlines: one at a time, each slams down; [[…]] gets the gold highlighter wipe */}
      <div style={{ opacity: ui }}>
        {P.heads.map((h, i) => <Kinetic key={i} at={h.at} out={P.heads[i + 1]?.at} dark={P.dark} accent={accent} size={54} lines={[h.text]} />)}
      </div>

      {children}
      <Captions scene={n} />
      <ChannelLogo hide={hideLogo} />
    </AbsoluteFill>
  );
};
