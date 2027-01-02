import React from "react";
import { AbsoluteFill, continueRender, delayRender, Img, staticFile } from "remotion";
import { Cam, Stage3D, VIEW } from "../trieste/gl";
import { Engine } from "./model";
import { Bypass, Core } from "./worlds";
/** 1280×720, white studio: the real 3D engine cut open on the right, cool air round it, fire inside it */
if (typeof document !== "undefined" && typeof FontFace !== "undefined") {
  const h = delayRender("jet thumbnail fonts");
  Promise.all([new FontFace("Archivo JT", `url(${staticFile("fonts/Archivo.woff2")})`, { weight: "100 900", stretch: "62% 125%" }).load(), new FontFace("RMono JT", `url(${staticFile("fonts/RobotoMono-500.woff2")})`, { weight: "500" }).load()]).then((f) => { f.forEach((x) => document.fonts.add(x)); continueRender(h); });
}
const INK = "#1A1D20", RED = "#FF5A36", K = 0.9, L = 1341 - VIEW.w * K, TP = -2, cam: Cam = { pos: [-5.2, 3.1, 13.1], look: [-0.05, 0, 0], fov: 32 };
const word: React.CSSProperties = { position: "absolute", left: 50, fontFamily: "Archivo JT", fontStretch: "78%", fontWeight: 800, color: INK, whiteSpace: "nowrap" };
export const JetThumbnail: React.FC = () => <AbsoluteFill style={{ background: "#FFFFFF", overflow: "hidden" }}>
  <div style={{ position: "absolute", left: L, top: TP, width: VIEW.w, height: VIEW.h, transform: `scale(${K})`, transformOrigin: "0 0" }}><div style={{ position: "absolute", left: -VIEW.x, top: -VIEW.y }}><Stage3D t={7.3} cam={cam} span={6}><Engine cut={1} heat={1} /><Bypass n={150} x0={-4.1} x1={5} /><Core n={70} x0={-4} x1={4.9} /></Stage3D></div></div>
  <svg viewBox="0 0 1280 720" width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
    <defs><filter id="brushJ" x="-5%" y="-10%" width="110%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.32" numOctaves={3} seed={11} /><feDisplacementMap in="SourceGraphic" scale={17} xChannelSelector="R" yChannelSelector="G" /></filter></defs>
    <g filter="url(#brushJ)" stroke="#FFD60A" strokeLinecap="butt" fill="none"><path d="M42 226L468 216" strokeWidth={50} /><path d="M30 266L480 258" strokeWidth={50} /><path d="M40 302L470 296" strokeWidth={46} /><path d="M30 336L464 326" strokeWidth={42} /></g>
  </svg>
  <div style={{ ...word, top: 188, fontSize: 138, lineHeight: "178px", letterSpacing: -5 }}>1,700°C</div>
  <div style={{ ...word, top: 376, fontSize: 138, lineHeight: "142px", letterSpacing: -2 }}>INSIDE</div>
  <div style={{ position: "absolute", left: 52, top: 540, height: 52, display: "flex", alignItems: "center", background: "#FFF", borderLeft: `13px solid ${RED}`, borderRadius: 4, boxShadow: "0 4px 12px rgba(23,28,32,.24)", padding: "0 18px 0 14px", font: "500 27px 'RMono JT'", color: INK, whiteSpace: "nowrap" }}>METAL MELTS AT 1,350°C</div>
  <div style={{ position: "absolute", right: 22, top: 14, width: 98, height: 98, borderRadius: "50%", background: "#FFF", boxShadow: "0 2px 8px rgba(23,28,32,.28)", display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 90, height: 90 }} /></div>
</AbsoluteFill>;
