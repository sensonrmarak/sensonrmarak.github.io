import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { INK, SANS, YEL } from "./kit";
/** 1280×720: the supplied relief map with the wind pouring in, and four words */
export const MonsoonThumbnail: React.FC = () => <AbsoluteFill style={{ background: "#FFF", overflow: "hidden", fontFamily: SANS, fontWeight: 900, color: INK }}>
  <Img src={staticFile("monsoon3d/thumb.webp")} style={{ position: "absolute", right: 0, top: 0, height: 720 }} />
  <div style={{ position: "absolute", left: 50, top: 142, fontSize: 92, lineHeight: "100px", letterSpacing: -4, whiteSpace: "nowrap" }}>HOW INDIA'S</div>
  <div style={{ position: "absolute", left: 40, top: 268, background: YEL, padding: "0 20px", fontSize: 118, lineHeight: "138px", letterSpacing: -6, whiteSpace: "nowrap" }}>MONSOON</div>
  <div style={{ position: "absolute", left: 50, top: 434, fontSize: 92, lineHeight: "100px", letterSpacing: -4, whiteSpace: "nowrap" }}>WORKS</div>
  <div style={{ position: "absolute", right: 22, top: 20, width: 118, height: 118, borderRadius: "50%", background: "#FFF", boxShadow: "0 3px 12px rgba(0,0,0,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 108, height: 108 }} /></div>
</AbsoluteFill>;
