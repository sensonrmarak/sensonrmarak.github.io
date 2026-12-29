import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { GRID, INK, Pic, RUST, SANS, YEL } from "./kit";
/** 1280×720: one place, one plane turning away, four words */
export const TibetThumbnail: React.FC = () => <AbsoluteFill style={{ background: "#FFF", overflow: "hidden", fontFamily: SANS, fontWeight: 900, color: INK }}>
  <AbsoluteFill style={{ backgroundImage: `linear-gradient(${GRID} 2px, transparent 2px), linear-gradient(90deg, ${GRID} 2px, transparent 2px)`, backgroundSize: "60px 60px" }} />
  <div style={{ position: "absolute", left: 592, top: 240, width: 670, height: 424 }}><Pic n="block" /></div>
  <div style={{ position: "absolute", left: 610, top: 66, width: 430, height: 132, transform: "rotate(-7deg)" }}><Pic n="plane3" /></div>
  <div style={{ position: "absolute", left: 50, top: 150, fontSize: 104, lineHeight: "112px", letterSpacing: -4, whiteSpace: "nowrap" }}>PLANES</div>
  <div style={{ position: "absolute", left: 40, top: 276, background: YEL, padding: "0 22px", fontSize: 156, lineHeight: "168px", letterSpacing: -7, color: RUST, whiteSpace: "nowrap" }}>AVOID</div>
  <div style={{ position: "absolute", left: 50, top: 466, fontSize: 104, lineHeight: "112px", letterSpacing: -4, whiteSpace: "nowrap" }}>TIBET</div>
  <div style={{ position: "absolute", right: 22, top: 20, width: 118, height: 118, borderRadius: "50%", background: "#FFF", boxShadow: "0 3px 12px rgba(0,0,0,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 108, height: 108 }} /></div>
</AbsoluteFill>;
