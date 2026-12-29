import React from "react";
import { AbsoluteFill, spring } from "remotion";
import { ChannelLogo } from "../meghalaya/components";
import { plateMotion } from "../alphafold/Canvas";
import { CreamGridBackground } from "./CreamGridBackground";
import { EvidenceCard, OH, OW } from "./EvidenceCard";
import { Kinetic } from "./HighlighterSweep";
import { PureSvgDnaHelix } from "./PureSvgDnaHelix";
import { StickerPop, overshoot } from "./StickerPop";
import { PLANS, phases } from "./plan";
import { GOLD, IMG, INK, SANS, TEAL, clamp01, ramp, useT } from "./theme";

/* ── stage geometry (1920×1080, flat-projection coordinates) ─────────────────────────────────────
 *  top band      y 40–140    kinetic headline (one line)
 *  P1 card       centre (960,560) · 876×500 incl. 8 px border            (panels layout: centre (960,600))
 *  P2/P3 card    centre (620,470) · scale 0.82 → x 261–979, y 265–675
 *  P3 slot       x 261–979, y 705–875   sticker / callout seal + label, arrow draws up into the card
 *  right column  x 1027–1745, y 230–900 (flex row: 718 px card lane · gap 48 · column)
 *  P4 card       centre (920,560) · scale 1.18 → x 403–1437, y 265–855;  side margin x 1468–1760 (z 55), y 250–850
 *  corner helix  x 40–380, y 800–940 · logo: x ≥ 1746, y ≥ 912
 *
 * CSS 3D pop-up diorama: everything sits on a preserve-3d stage under perspective 1200px. The camera drifts
 * (rotateX −4…4°, rotateY −8…8°) and the layers are separated in depth:
 *  grid paper −140 · column +20 · card +50 · arrows +70 · headlines +70 · side stamps +90 · stickers +120
 * so nearer layers parallax against the desk, and every drop shadow is offset by the camera angle.
 * ──────────────────────────────────────────────────────────────────────────────────────────────── */
const POS = { p1: { x: 960, y: 560, s: 1 }, p2: { x: 620, y: 470, s: 0.82 }, p4: { x: 920, y: 560, s: 1.18 } };
const LANE_L = 261, LANE_W = 718, COL_TOP = 230, COL_H = 670, SLOT_TOP = 705, SLOT_H = 170;
const FLY = { mass: 0.6, damping: 10, stiffness: 200 }; // evidence-card physics
const GLIDE = { mass: 1, damping: 18, stiffness: 110 };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** depth layer inside the diorama */
const Z: React.FC<{ z: number; children: React.ReactNode; opacity?: number }> = ({ z, children, opacity = 1 }) => (
  <div style={{ position: "absolute", inset: 0, transform: `translateZ(${z}px)`, transformStyle: "preserve-3d", opacity, pointerEvents: "none" }}>{children}</div>
);

/** the diorama camera for scene n at time t */
export const camera = (t: number, n: number) => {
  const rx = 4 * Math.sin((t * 2 * Math.PI) / 11 + n * 0.9);
  const ry = 8 * Math.sin((t * 2 * Math.PI) / 16 + n * 1.7);
  return { rx, ry, shadow: [-ry * 2.4, rx * 2.6] as [number, number] };
};

const Seal: React.FC<{ color: string; rot: number }> = ({ color, rot }) => (
  <svg width={170} height={170} style={{ overflow: "visible" }}>
    <circle cx={85} cy={85} r={80} fill={color} stroke="#FFFFFF" strokeWidth={7} />
    <g transform={`rotate(${rot} 85 85)`}>
      <circle cx={85} cy={85} r={62} fill="none" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={3} strokeDasharray="6 9" />
      {/* a little double helix inside the seal */}
      {Array.from({ length: 7 }, (_, k) => { const y = 52 + k * 11, a = Math.sin(k * 0.9) * 22; return <line key={k} x1={85 - a} x2={85 + a} y1={y} y2={y} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.85} />; })}
      <path d={Array.from({ length: 13 }, (_, k) => `${k ? "L" : "M"}${85 + Math.sin(k * 0.5) * 24} ${50 + k * 6}`).join(" ")} fill="none" stroke="#FFFFFF" strokeWidth={4} />
      <path d={Array.from({ length: 13 }, (_, k) => `${k ? "L" : "M"}${85 - Math.sin(k * 0.5) * 24} ${50 + k * 6}`).join(" ")} fill="none" stroke="#FFFFFF" strokeWidth={4} />
    </g>
  </svg>
);

export const Stage: React.FC<{ n: number; dur: number; builder?: React.ReactNode; side?: React.ReactNode; uiOut?: number; children?: React.ReactNode; overlay?: React.ReactNode; hideLogo?: number }> = ({ n, dur, builder, side, uiOut, children, overlay, hideLogo }) => {
  const { t, f, fps } = useT();
  const P = PLANS[n - 1];
  const { p2, p3, p4 } = phases(P);
  const panels = P.layout === "panels";
  const src = IMG(P.img);
  const ui = uiOut !== undefined ? 1 - ramp(t, uiOut - 0.4, 0.4) : 1;
  const sp = (at: number, cfg: typeof FLY) => (t < at ? 0 : spring({ frame: f - at * fps, fps, config: cfg }));
  const cam = camera(t, n);

  /* evidence card: fly in → slide left → punch in */
  const fly = sp(0.1, FLY), s2 = panels ? 0 : sp(p2, GLIDE), s4 = sp(p4, GLIDE);
  const p1 = panels ? { x: 960, y: 600, s: 1 } : POS.p1;
  const mid = { x: lerp(p1.x, POS.p2.x, s2), y: lerp(p1.y, POS.p2.y, s2), s: lerp(p1.s, POS.p2.s, s2) };
  const pos = { x: lerp(mid.x, POS.p4.x, s4), y: lerp(mid.y, POS.p4.y, s4), s: lerp(mid.s, POS.p4.s, s4) };
  const off = P.from === "bottom" ? [0, 900] : P.from === "left" ? [-1500, 0] : [1500, 0];
  const tilt = 2 * Math.sin(f / 85 + n) + (1 - Math.min(1, fly)) * (P.from === "left" ? -14 : 14);
  const bob = Math.sin(f / 12) * 5;

  /* column / slot / side visibility */
  const colO = ramp(t, p2, 0.4) * (1 - ramp(t, p4 - 0.4, 0.4));
  const slotO = t >= p3 ? 1 - ramp(t, p4 - 0.4, 0.4) : 0;
  const pop = overshoot(t, p3);
  const badgeW = P.sticker ? 230 : 170;
  const ax = LANE_L + badgeW + 14, ay = SLOT_TOP + 40, ex = LANE_L + badgeW + 120, ey = 682;
  const arrowLen = 220, draw = ramp(t, p3 + 0.3, 0.6);

  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#F3EFE4", perspective: 1200, perspectiveOrigin: "50% 48%" }}>
      <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateX(${cam.rx.toFixed(3)}deg) rotateY(${cam.ry.toFixed(3)}deg)` }}>
        {/* the desk: grid paper pushed back (scaled so its edges never show while the camera tilts) */}
        <div style={{ position: "absolute", inset: 0, transform: "translateZ(-140px) scale(1.36)" }}><CreamGridBackground /></div>

        {/* right column builds in P2 (flex lane keeps it clear of the card) */}
        <Z z={20} opacity={colO * ui}>
          <div style={{ position: "absolute", left: 0, right: 0, top: COL_TOP, height: COL_H, boxSizing: "border-box", padding: `0 175px 0 ${LANE_L}px`, display: "flex", gap: 48 }}>
            <div style={{ flex: `0 0 ${LANE_W}px` }} />
            <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 20 }}>{t >= p2 - 0.1 && builder}</div>
          </div>
        </Z>

        {/* the evidence card */}
        <Z z={50}>
          <EvidenceCard src={src} x={pos.x + (1 - Math.min(1, fly)) * off[0]} y={pos.y + bob + (1 - Math.min(1, fly)) * off[1]} s={pos.s} tilt={tilt} opacity={clamp01(fly * 3) * ui}
            shadow={cam.shadow} motion={plateMotion(t, 0, dur, src)} zoom={1 + 0.15 * s4} focus={P.focus} t={t} reticleAt={p4 < 90 && P.ring !== false ? p4 + 0.3 : undefined} />
        </Z>

        {/* P3: sticker / callout seal + label; a curved arrow draws itself up into the card */}
        {slotO > 0 && (
          <Z z={120} opacity={slotO * ui}>
            <div style={{ position: "absolute", left: LANE_L, top: SLOT_TOP, width: LANE_W, height: SLOT_H, display: "flex", alignItems: "center", gap: 130 }}>
              <div style={{ flex: `0 0 ${badgeW}px`, height: SLOT_H, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {P.sticker
                  ? <StickerPop name={P.sticker.name} at={p3} width={badgeW} height={SLOT_H} shadow={cam.shadow} />
                  : <div style={{ transform: `translateY(${Math.sin(f / 10) * 8}px) scale(${pop})`, filter: `drop-shadow(${(cam.shadow[0] * 1.6).toFixed(1)}px ${(12 + cam.shadow[1] * 1.6).toFixed(1)}px 14px rgba(24,34,47,0.3))` }}><Seal color={P.callout!.color} rot={f * 0.8} /></div>}
              </div>
              <div style={{ flex: 1, fontFamily: SANS, fontWeight: 900, fontSize: 34, lineHeight: 1.08, color: INK, opacity: ramp(t, p3 + 0.25, 0.3), transform: `translateX(${(1 - ramp(t, p3 + 0.25, 0.35)) * 30}px)` }}>
                {P.sticker ? P.sticker.label : P.callout!.label}
                <div style={{ height: 6, width: `${ramp(t, p3 + 0.5, 0.6) * 100}%`, background: P.sticker ? GOLD : P.callout!.color, marginTop: 10, borderRadius: 3 }} />
              </div>
            </div>
          </Z>
        )}
        {slotO > 0 && draw > 0 && (
          <Z z={70} opacity={slotO * ui}>
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              <path d={`M${ax} ${ay} C${ax + 70} ${ay - 10}, ${ex - 10} ${ey + 60}, ${ex} ${ey}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeDasharray={arrowLen} strokeDashoffset={arrowLen * (1 - draw)} />
              {draw >= 1 && <path d={`M${ex - 14} ${ey + 14} L${ex} ${ey} L${ex + 14} ${ey + 16}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
            </svg>
          </Z>
        )}

        {/* P4: side stamps in the free right margin + the SVG helix in the corner */}
        {p4 < 90 && t >= p4 && side && (
          <Z z={55} opacity={ramp(t, p4, 0.4) * ui}>
            <div style={{ position: "absolute", left: 1468, top: 250, width: 292, height: 600, display: "flex", flexDirection: "column", justifyContent: "center", gap: 22 }}>{side}</div>
          </Z>
        )}
        {p4 < 90 && (
          <Z z={60} opacity={ui}>
            <div style={{ position: "absolute", left: 40, top: 800, width: 340, height: 130 }}><PureSvgDnaHelix at={p4 + 0.2} /></div>
          </Z>
        )}

        {/* scene-specific layer (badges, finale) */}
        {overlay && <Z z={90}>{overlay}</Z>}

      </div>

      {/* headlines: flat top layer (never clipped by the stage tilt) with a gentle camera-linked parallax;
          one at a time, each slams down; [[…]] gets the gold highlighter sweep */}
      <AbsoluteFill style={{ opacity: ui, transform: `translate(${-cam.ry * 1.6}px, ${cam.rx * 1.6}px)` }}>
        {P.heads.map((h, i) => <Kinetic key={i} at={h.at} out={P.heads[i + 1]?.at} accent={TEAL} size={54} x={80} y={44} lines={[h.text]} />)}
      </AbsoluteFill>
      {children /* flat, camera-independent layer (finale text, fades) */}
      <ChannelLogo hide={hideLogo} />
    </AbsoluteFill>
  );
};
