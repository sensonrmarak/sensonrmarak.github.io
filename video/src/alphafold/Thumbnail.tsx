import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { CARD, CORAL, GOLD, INK, PAPER, SANS, TEAL } from "./theme";

/* YouTube thumbnail, 1280x720, on the video's cream blueprint grid:
 * an impossible maze (10^300 shapes) → AI → the folded code of life. */
const IMGP = (name: string) => staticFile(`alphafold/img/${name}.png`);

/** die-cut photo card: shows region (fx,fy) of a 16:9 plate at zoom z */
const Photo: React.FC<{ src: string; x: number; y: number; w: number; h: number; z: number; fx: number; fy: number; rot: number; border?: number }> = ({ src, x, y, w, h, z, fx, fy, rot, border = 10 }) => {
  const pw = w * z, ph = (pw * 9) / 16;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", borderRadius: 8, transform: `rotate(${rot}deg)`, boxShadow: `0 0 0 ${border}px #FFFFFF, 0 18px 30px rgba(0,0,0,0.30), 0 40px 70px rgba(30,20,5,0.22)` }}>
      <Img src={src} style={{ position: "absolute", width: pw, height: ph, left: w / 2 - fx * pw, top: h / 2 - fy * ph }} />
    </div>
  );
};

export const AlphaFoldThumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
    {/* blueprint grid */}
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(#E2DDD2 1px, transparent 1px), linear-gradient(90deg, #E2DDD2 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(#D6CFC0 1.5px, transparent 1.5px), linear-gradient(90deg, #D6CFC0 1.5px, transparent 1.5px)", backgroundSize: "200px 200px" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 85% at 60% 45%, transparent 55%, rgba(120,100,60,0.18) 100%)" }} />

    {/* hero: sequence turning into a folded protein */}
    <Photo src={IMGP("scene_13_writing_code_of_life")} x={668} y={124} w={576} h={430} z={1.5} fx={0.55} fy={0.5} rot={3} />

    {/* the problem: an impossible maze of shapes */}
    <Photo src={IMGP("scene_3_levinthal_paradox")} x={54} y={452} w={300} h={200} z={1.5} fx={0.5} fy={0.5} rot={-5} border={8} />
    <div style={{ position: "absolute", left: 70, top: 612, transform: "rotate(-5deg)", background: CORAL, color: "#FFFFFF", borderRadius: 999, padding: "4px 22px 8px", boxShadow: "0 0 0 6px #FFFFFF, 0 10px 20px rgba(0,0,0,0.3)", fontFamily: SANS, fontWeight: 900, fontSize: 40, whiteSpace: "nowrap" }}>
      10<sup style={{ fontSize: 26 }}>300</sup> SHAPES
    </div>

    {/* hand-drawn arrow: maze → solved */}
    <svg width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
      <path d="M372 520 C 460 470, 560 580, 650 480" fill="none" stroke="#FFFFFF" strokeWidth={18} strokeLinecap="round" />
      <path d="M372 520 C 460 470, 560 580, 650 480" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <path d="M626 474 L652 478 L644 503" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    </svg>

    {/* SOLVED stamp on the hero */}
    <div style={{ position: "absolute", left: 880, top: 520, transform: "rotate(-4deg)", background: TEAL, color: CARD, borderRadius: 999, padding: "8px 34px 12px", boxShadow: "0 0 0 7px #FFFFFF, 0 14px 26px rgba(0,0,0,0.35)", fontFamily: SANS, fontWeight: 900, fontSize: 62, whiteSpace: "nowrap" }}>
      SOLVED ✓
    </div>

    {/* headline */}
    <div style={{ position: "absolute", left: 40, top: 34, transform: "rotate(-2deg)", transformOrigin: "0 0" }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 96, lineHeight: 0.95, color: INK, letterSpacing: -2, textShadow: "0 3px 0 #FFFFFF" }}>AI CRACKED</div>
      <div style={{ display: "inline-block", marginTop: 14, background: GOLD, padding: "2px 22px 8px", boxShadow: "0 0 0 6px #FFFFFF, 0 12px 22px rgba(0,0,0,0.3)", fontFamily: SANS, fontWeight: 900, fontSize: 92, lineHeight: 1, color: INK, letterSpacing: -1 }}>THE CODE</div>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 92, lineHeight: 1.05, marginTop: 10, color: INK, letterSpacing: -1, textShadow: "0 3px 0 #FFFFFF" }}>OF LIFE</div>
    </div>

    {/* channel logo, top-right (bottom-right is covered by YouTube's timestamp) */}
    <div style={{ position: "absolute", right: 22, top: 20, width: 96, height: 96, borderRadius: "50%", background: "#FFFFFF", boxShadow: "0 4px 14px rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 88, height: 88 }} />
    </div>
  </AbsoluteFill>
);
