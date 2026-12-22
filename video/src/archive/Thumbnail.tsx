import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { SANS } from "../stepwell/theme";
import { GOLD, GRID, INK, PAPER } from "./kit";

const CORAL = "#E0342B", TEAL = "#0F766E", IMG = (n: number) => staticFile(`stepwells/scene_${n}.jpg`);

/* YouTube thumbnail, 1280x720, in the channel's house layout: a dry, scorched land -> the temple dug down to its water. */

/** white-bordered photo card: region (fx,fy) of a photo with aspect `ar` at zoom z */
const Photo: React.FC<{ src: string; x: number; y: number; w: number; h: number; z: number; ar: number; fx: number; fy: number; rot: number; border?: number }> = ({ src, x, y, w, h, z, ar, fx, fy, rot, border = 10 }) => {
  const pw = w * z, ph = pw / ar;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", borderRadius: 8, transform: `rotate(${rot}deg)`, boxShadow: `0 0 0 ${border}px #FFFFFF, 0 18px 30px rgba(0,0,0,0.32), 0 40px 70px rgba(30,20,5,0.24)` }}>
      <Img src={src} style={{ position: "absolute", width: pw, height: ph, filter: "saturate(1.4) contrast(1.1) brightness(1.1)", left: w / 2 - fx * pw, top: h / 2 - fy * ph, }} />
    </div>
  );
};

export const ArchiveThumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${GRID} 1px, transparent 1px), linear-gradient(90deg, ${GRID} 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 85% at 60% 45%, transparent 55%, rgba(120,100,60,0.18) 100%)" }} />

    {/* hero: thousands of steps going down to green water */}
    <Photo src={IMG(6)} x={632} y={132} w={612} h={470} ar={1.484} z={1.45} fx={0.53} fy={0.6} rot={3} />

    {/* the problem: nine dry months */}
    <Photo src={IMG(2)} x={56} y={462} w={300} h={190} ar={2.043} z={2.3} fx={0.24} fy={0.66} rot={-5} border={8} />
    <div style={{ position: "absolute", left: 48, top: 626, transform: "rotate(-5deg)", background: CORAL, color: "#FFFFFF", borderRadius: 999, padding: "4px 26px 8px", boxShadow: "0 0 0 6px #FFFFFF, 0 10px 20px rgba(0,0,0,0.3)", fontFamily: SANS, fontWeight: 900, fontSize: 40, whiteSpace: "nowrap" }}>45°C DESERT</div>

    <svg width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
      {[["#FFFFFF", 18], [INK, 9]].map(([c, w]) => (
        <g key={c} fill="none" stroke={c as string} strokeWidth={w as number} strokeLinecap="round" strokeLinejoin="round">
          <path d="M382 560 C 440 520, 500 600, 594 540" /><path d="M566 536 L596 539 L592 568" />
        </g>
      ))}
    </svg>

    <div style={{ position: "absolute", left: 690, top: 562, transform: "rotate(-4deg)", background: TEAL, color: "#FFFFFF", borderRadius: 999, padding: "6px 38px 10px", boxShadow: "0 0 0 7px #FFFFFF, 0 14px 26px rgba(0,0,0,0.35)", fontFamily: SANS, fontWeight: 900, fontSize: 56, whiteSpace: "nowrap" }}>13 STORIES DEEP</div>

    <div style={{ position: "absolute", left: 40, top: 40, transform: "rotate(-2deg)", transformOrigin: "0 0", fontFamily: SANS, fontWeight: 900, color: INK, letterSpacing: -2 }}>
      <div style={{ fontSize: 80, lineHeight: 1, textShadow: "0 3px 0 #FFFFFF" }}>THEY BUILT</div>
      <div style={{ display: "inline-block", marginTop: 12, background: GOLD, padding: "0 28px 10px", boxShadow: "0 0 0 6px #FFFFFF, 0 12px 22px rgba(0,0,0,0.3)", fontSize: 106, lineHeight: 1.08 }}>TEMPLES</div>
      <div style={{ fontSize: 80, lineHeight: 1, marginTop: 18, textShadow: "0 3px 0 #FFFFFF" }}>UPSIDE DOWN</div>
    </div>

    {/* channel logo, top-right (bottom-right is covered by YouTube's timestamp) */}
    <div style={{ position: "absolute", right: 22, top: 20, width: 96, height: 96, borderRadius: "50%", background: "#FFFFFF", boxShadow: "0 4px 14px rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 88, height: 88 }} />
    </div>
  </AbsoluteFill>
);
