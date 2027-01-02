import React from "react";
import { AbsoluteFill, continueRender, delayRender, Img, staticFile } from "remotion";
import { Cam, Stage3D, VIEW } from "../trieste/gl";
import { ARCH, Cracks, Dam, FLAT, GORGE, LV, Rock, Water } from "./model";
/** 1280×720, white studio: the two real 3D models side by side, a flat wall cracking and an arch holding */
if (typeof document !== "undefined" && typeof FontFace !== "undefined") {
  const h = delayRender("dam thumbnail fonts");
  Promise.all([new FontFace("Archivo JT", `url(${staticFile("fonts/Archivo.woff2")})`, { weight: "100 900", stretch: "62% 125%" }).load(), new FontFace("RMono JT", `url(${staticFile("fonts/RobotoMono-500.woff2")})`, { weight: "500" }).load()]).then((f) => { f.forEach((x) => document.fonts.add(x)); continueRender(h); });
}
const INK = "#1A1D20", K = 0.655, FL = { ...FLAT, bow: 0.62 };
const word: React.CSSProperties = { position: "absolute", fontFamily: "Archivo JT", fontStretch: "78%", fontWeight: 800, color: INK, whiteSpace: "nowrap" };
const Half: React.FC<{ x: number; cam: Cam; children: React.ReactNode }> = ({ x, cam, children }) => <div style={{ position: "absolute", left: x, top: 162, width: VIEW.w, height: VIEW.h, transform: `scale(${K})`, transformOrigin: "0 0" }}><div style={{ position: "absolute", left: -VIEW.x, top: -VIEW.y }}><Stage3D t={7.3} cam={cam} span={7} target={[0, 1, -0.5]}><Rock c={GORGE} />{children}</Stage3D></div></div>;
export const DamThumbnail: React.FC = () => <AbsoluteFill style={{ background: "#FFFFFF", overflow: "hidden" }}>
  <Half x={4} cam={{ pos: [-1.7, 9.6, 18.4], look: [0.3, 1.25, -0.6], fov: 32 }}><Dam c={GORGE} d={FL} st={(s, v, side) => side * (1 - s * s) * (0.2 + 0.8 * v)} /><Cracks c={GORGE} d={FL} k={0.72} /><Water c={GORGE} d={FL} L={LV} /></Half>
  <Half x={650} cam={{ pos: [1.7, 9.6, 18.4], look: [-0.3, 1.25, -0.6], fov: 32 }}><Dam c={GORGE} d={ARCH} st={(s, v) => -(0.62 + 0.3 * Math.abs(s) + 0.08 * Math.sin(3 * v))} /><Water c={GORGE} d={ARCH} L={LV} /></Half>
  <svg viewBox="0 0 1280 720" width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
    <defs><filter id="brushD" x="-5%" y="-10%" width="110%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.32" numOctaves={3} seed={11} /><feDisplacementMap in="SourceGraphic" scale={15} xChannelSelector="R" yChannelSelector="G" /></filter></defs>
    <g filter="url(#brushD)" stroke="#FFD60A" strokeLinecap="butt" fill="none"><path d="M646 60L1086 54" strokeWidth={48} /><path d="M634 98L1096 92" strokeWidth={48} /><path d="M644 134L1084 128" strokeWidth={42} /></g>
  </svg>
  <div style={{ ...word, left: 48, top: 26, fontSize: 122, lineHeight: "136px", letterSpacing: -3 }}>FLAT <span style={{ color: "#FF5A36" }}>OR</span></div>
  <div style={{ ...word, left: 656, top: 26, fontSize: 122, lineHeight: "136px", letterSpacing: -3 }}>CURVED?</div>
  <div style={{ position: "absolute", right: 22, top: 14, width: 98, height: 98, borderRadius: "50%", background: "#FFF", boxShadow: "0 2px 8px rgba(23,28,32,.28)", display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 90, height: 90 }} /></div>
</AbsoluteFill>;
