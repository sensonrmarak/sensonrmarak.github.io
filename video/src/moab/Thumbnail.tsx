import React from "react";
import { AbsoluteFill, continueRender, delayRender, Img, staticFile } from "remotion";
import { Cam, Shadow, Stage3D, VIEW } from "../trieste/gl";
import { Moab } from "./model";
/** 1280×720, white studio: the film's own model with its skin opened along the side */
if (typeof document !== "undefined" && typeof FontFace !== "undefined") {
  const h = delayRender("moab thumbnail fonts");
  Promise.all([new FontFace("Archivo JT", `url(${staticFile("fonts/Archivo.woff2")})`, { weight: "100 900", stretch: "62% 125%" }).load(), new FontFace("RMono JT", `url(${staticFile("fonts/RobotoMono-500.woff2")})`, { weight: "500" }).load()]).then((f) => { f.forEach((x) => document.fonts.add(x)); continueRender(h); });
}
const INK = "#1A1D20", K = 0.88;
const word: React.CSSProperties = { position: "absolute", fontFamily: "Archivo JT", fontStretch: "78%", fontWeight: 800, color: INK, whiteSpace: "nowrap", letterSpacing: -4 };
const CAM: Cam = { pos: [-11.5, 4.2, 8.2], look: [-0.5, 0, 0], fov: 32 };
export const MoabThumbnail: React.FC<{ last?: string }> = ({ last = "FORCE" }) => <AbsoluteFill style={{ background: "#FFFFFF", overflow: "hidden" }}>
  <div style={{ position: "absolute", left: 486, top: 10, width: VIEW.w, height: VIEW.h, transform: `scale(${K})`, transformOrigin: "0 0" }}><div style={{ position: "absolute", left: -VIEW.x, top: -VIEW.y }}><Stage3D t={7.3} cam={CAM} span={7} target={[0, 1, -0.5]}>
    <Shadow p={[0, -2.2, 0]} w={11} d={5} o={0.28} /><Moab cut={2.9} half={1.5} turn={[0.15, -0.1, 0.12, -0.15]} />
  </Stage3D></div></div>
  <svg viewBox="0 0 1280 720" width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
    <defs><filter id="brushM" x="-5%" y="-10%" width="110%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.32" numOctaves={3} seed={11} /><feDisplacementMap in="SourceGraphic" scale={15} xChannelSelector="R" yChannelSelector="G" /></filter>
      <pattern id="dots" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><circle cx="3.5" cy="3.5" r="1.1" fill={INK} /></pattern></defs>
    <g filter="url(#brushM)" stroke="#FFD60A" strokeLinecap="butt" fill="none"><path d="M50 168L622 159" strokeWidth={56} /><path d="M38 212L638 203" strokeWidth={56} /><path d="M50 256L618 248" strokeWidth={44} /></g>
    <rect width="1280" height="720" fill="url(#dots)" opacity={0.045} />
  </svg>
  {["11 TONS", "OF", last].map((w, i) => <div key={w} style={{ ...word, left: 62, top: 122 + i * 158, fontSize: 166, lineHeight: "166px" }}>{w}</div>)}
  <div style={{ position: "absolute", right: 22, top: 14, width: 98, height: 98, borderRadius: "50%", background: "#FFF", boxShadow: "0 2px 8px rgba(23,28,32,.28)", display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 90, height: 90 }} /></div>
</AbsoluteFill>;
