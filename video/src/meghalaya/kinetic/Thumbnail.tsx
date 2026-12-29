import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { CARD, EMERALD, INK, RUST, SANS, YELLOW } from "./motion";

/* YouTube thumbnail, 1280x720: steel fails ✗, living roots last ✓ */
const P = (n: number) => staticFile(`meghalaya/long/img/p${String(n).padStart(2, "0")}.jpg`);

/** cropped die-cut sticker card: shows the region (fx,fy) of a 1920x1080 plate at zoom z */
const Sticker: React.FC<{ src: string; x: number; y: number; w: number; h: number; z: number; fx: number; fy: number; rot: number; border?: number }> = ({ src, x, y, w, h, z, fx, fy, rot, border = 10 }) => {
  const pw = w * z, ph = (pw * 9) / 16;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", transform: `rotate(${rot}deg)`, boxShadow: `0 0 0 ${border}px #FFFFFF, 0 18px 30px rgba(0,0,0,0.35), 0 40px 70px rgba(30,20,5,0.25)` }}>
      <Img src={src} style={{ position: "absolute", width: pw, height: ph, left: w / 2 - fx * pw, top: h / 2 - fy * ph }} />
    </div>
  );
};

export const MeghalayaThumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 90% at 70% 45%, #F7F1E1 0%, #E9DFC7 70%, #D9CBA8 100%)`, overflow: "hidden" }}>
    {/* hero: the double-decker living root bridge */}
    <Sticker src={P(10)} x={600} y={128} w={640} h={470} z={1.55} fx={0.5} fy={0.5} rot={3} />
    {/* the failure it replaces: a snapped steel bridge, stamped */}
    <Sticker src={P(1)} x={40} y={430} w={330} h={220} z={1.25} fx={0.5} fy={0.45} rot={-6} border={8} />
    <svg width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
      <g transform="translate(205 540) rotate(-6)" stroke={RUST} strokeWidth={22} strokeLinecap="round">
        <line x1={-95} y1={-75} x2={95} y2={75} stroke="#FFFFFF" strokeWidth={34} />
        <line x1={95} y1={-75} x2={-95} y2={75} stroke="#FFFFFF" strokeWidth={34} />
        <line x1={-95} y1={-75} x2={95} y2={75} />
        <line x1={95} y1={-75} x2={-95} y2={75} />
      </g>
    </svg>
    {/* headline */}
    <div style={{ position: "absolute", left: 40, top: 34, transform: "rotate(-2deg)", transformOrigin: "0 0" }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 104, lineHeight: 0.95, color: INK, letterSpacing: -1, textShadow: "0 3px 0 #FFFFFF" }}>THEY GROW</div>
      <div style={{ display: "inline-block", marginTop: 10, background: YELLOW, padding: "2px 22px 8px", boxShadow: "0 0 0 6px #FFFFFF, 0 12px 22px rgba(0,0,0,0.3)", fontFamily: SANS, fontWeight: 900, fontSize: 112, lineHeight: 1, color: INK, letterSpacing: -1 }}>BRIDGES</div>
    </div>
    {/* 500+ years pill on the hero */}
    <div style={{ position: "absolute", left: 820, top: 548, transform: "rotate(-4deg)", background: EMERALD, color: CARD, borderRadius: 999, padding: "10px 34px 14px", boxShadow: "0 0 0 7px #FFFFFF, 0 14px 26px rgba(0,0,0,0.35)", display: "flex", alignItems: "baseline", gap: 12, whiteSpace: "nowrap" }}>
      <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 70 }}>500+</span>
      <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34 }}>YEARS</span>
    </div>
    {/* what it replaces: modern bridges' lifespan */}
    <div style={{ position: "absolute", left: 52, top: 352, transform: "rotate(-5deg)", background: CARD, borderLeft: `10px solid ${RUST}`, padding: "6px 18px 8px", boxShadow: "0 0 0 5px #FFFFFF, 0 10px 20px rgba(0,0,0,0.3)", fontFamily: SANS, fontWeight: 900, fontSize: 34, color: RUST, whiteSpace: "nowrap" }}>
      STEEL &amp; CONCRETE <span style={{ color: INK }}>· 50–75 YRS</span>
    </div>
    {/* channel logo, top-right (bottom-right is covered by YouTube's timestamp) */}
    <div style={{ position: "absolute", right: 22, top: 20, width: 96, height: 96, borderRadius: "50%", background: "#FFFFFF", boxShadow: "0 4px 14px rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 88, height: 88 }} />
    </div>
  </AbsoluteFill>
);
