import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { GRID, INK, PAPER, Pic, RUST, SANS, YEL } from "./kit";
/** 1280×720: one creature, four words */
export const Tardigrades2Thumbnail: React.FC = () => <AbsoluteFill style={{ background: PAPER, overflow: "hidden", fontFamily: SANS, fontWeight: 900, color: INK }}>
  <AbsoluteFill style={{ backgroundImage: `linear-gradient(${GRID} 2px, transparent 2px), linear-gradient(90deg, ${GRID} 2px, transparent 2px)`, backgroundSize: "60px 60px" }} />
  <div style={{ position: "absolute", left: 588, top: 48, width: 624, height: 624 }}><Pic n="macro" /></div>
  <div style={{ position: "absolute", left: 50, top: 150, fontSize: 102, lineHeight: "114px", letterSpacing: -4, whiteSpace: "nowrap" }}>THIS<br />SURVIVED</div>
  <div style={{ position: "absolute", left: 40, top: 400, background: YEL, padding: "0 22px", fontSize: 168, lineHeight: "178px", letterSpacing: -8, color: RUST, whiteSpace: "nowrap" }}>SPACE</div>
  <div style={{ position: "absolute", right: 22, top: 20, width: 118, height: 118, borderRadius: "50%", background: "#FFF", boxShadow: "0 3px 12px rgba(0,0,0,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 108, height: 108 }} /></div>
</AbsoluteFill>;
