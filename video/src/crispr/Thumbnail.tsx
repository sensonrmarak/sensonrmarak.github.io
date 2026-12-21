import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { CORAL, GOLD, GRID, IMG, INK, PAPER, SANS, TEAL } from "./theme";

/* YouTube thumbnail, 1280x720, on the video's cream grid: one broken letter → CRISPR's molecular scissors. */

/** white-bordered photo card: region (fx,fy) of a 16:9 plate at zoom z */
const Photo: React.FC<{ src: string; x: number; y: number; w: number; h: number; z: number; fx: number; fy: number; rot: number; border?: number }> = ({ src, x, y, w, h, z, fx, fy, rot, border = 10 }) => {
  const pw = w * z, ph = (pw * 9) / 16;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", borderRadius: 8, transform: `rotate(${rot}deg)`, boxShadow: `0 0 0 ${border}px #FFFFFF, 0 18px 30px rgba(0,0,0,0.32), 0 40px 70px rgba(30,20,5,0.24)` }}>
      <Img src={src} style={{ position: "absolute", width: pw, height: ph, left: w / 2 - fx * pw, top: h / 2 - fy * ph, }} />
    </div>
  );
};

export const CrisprThumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${GRID} 1px, transparent 1px), linear-gradient(90deg, ${GRID} 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 85% at 60% 45%, transparent 55%, rgba(120,100,60,0.18) 100%)" }} />

    {/* hero: the scissors through the double helix */}
    <Photo src={IMG("thumb_scissors_gold")} x={632} y={132} w={612} h={470} z={1.5} fx={0.52} fy={0.45} rot={3} />

    {/* the problem: one broken letter */}
    <Photo src={IMG("scene_2_single_letter_typo")} x={56} y={462} w={300} h={190} z={2.1} fx={0.49} fy={0.52} rot={-5} border={8} />
    <div style={{ position: "absolute", left: 48, top: 626, transform: "rotate(-5deg)", background: CORAL, color: "#FFFFFF", borderRadius: 999, padding: "4px 26px 8px", boxShadow: "0 0 0 6px #FFFFFF, 0 10px 20px rgba(0,0,0,0.3)", fontFamily: SANS, fontWeight: 900, fontSize: 40, whiteSpace: "nowrap" }}>BROKEN GENE</div>

    <svg width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
      {[["#FFFFFF", 18], [INK, 9]].map(([c, w]) => (
        <g key={c} fill="none" stroke={c as string} strokeWidth={w as number} strokeLinecap="round" strokeLinejoin="round">
          <path d="M382 560 C 440 520, 500 600, 594 540" /><path d="M566 536 L596 539 L592 568" />
        </g>
      ))}
    </svg>

    <div style={{ position: "absolute", left: 850, top: 566, transform: "rotate(-4deg)", background: TEAL, color: "#FFFFFF", borderRadius: 999, padding: "6px 38px 10px", boxShadow: "0 0 0 7px #FFFFFF, 0 14px 26px rgba(0,0,0,0.35)", fontFamily: SANS, fontWeight: 900, fontSize: 68, whiteSpace: "nowrap" }}>CRISPR</div>

    <div style={{ position: "absolute", left: 40, top: 40, transform: "rotate(-2deg)", transformOrigin: "0 0", fontFamily: SANS, fontWeight: 900, color: INK, letterSpacing: -2 }}>
      <div style={{ fontSize: 80, lineHeight: 1, textShadow: "0 3px 0 #FFFFFF" }}>WE CAN NOW</div>
      <div style={{ display: "inline-block", marginTop: 12, background: GOLD, padding: "0 28px 10px", boxShadow: "0 0 0 6px #FFFFFF, 0 12px 22px rgba(0,0,0,0.3)", fontSize: 150, lineHeight: 1 }}>EDIT</div>
      <div style={{ fontSize: 86, lineHeight: 1, marginTop: 18, textShadow: "0 3px 0 #FFFFFF" }}>HUMAN DNA</div>
    </div>

    {/* channel logo, top-right (bottom-right is covered by YouTube's timestamp) */}
    <div style={{ position: "absolute", right: 22, top: 20, width: 96, height: 96, borderRadius: "50%", background: "#FFFFFF", boxShadow: "0 4px 14px rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 88, height: 88 }} />
    </div>
  </AbsoluteFill>
);
