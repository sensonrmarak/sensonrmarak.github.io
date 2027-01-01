import React from "react";
import { AbsoluteFill, continueRender, delayRender, Img, staticFile } from "remotion";
import { Cam, Stage3D, VIEW, project } from "./gl";
import { Trieste } from "./model";
/** 1280×720, white studio: the real 3D model, close on the cracked tunnel window and the crew sphere */
if (typeof document !== "undefined" && typeof FontFace !== "undefined") {
  const h = delayRender("trieste thumbnail fonts");
  Promise.all([new FontFace("Archivo TR", `url(${staticFile("fonts/Archivo.woff2")})`, { weight: "100 900", stretch: "62% 125%" }).load(), new FontFace("RMono TR", `url(${staticFile("fonts/RobotoMono-500.woff2")})`, { weight: "500" }).load()]).then((f) => { f.forEach((x) => document.fonts.add(x)); continueRender(h); });
}
const INK = "#171C20", RED = "#F2432B", K = 0.9, L = 1318 - VIEW.w * K, TP = -30, cam: Cam = { pos: [-2.2, -2.75, 5.3], look: [-0.06, -2.66, 0], fov: 33 };
const word: React.CSSProperties = { position: "absolute", left: 50, fontFamily: "Archivo TR", fontStretch: "78%", fontWeight: 800, color: INK, whiteSpace: "nowrap" };
export const TriesteThumbnail: React.FC = () => {
  const [px, py] = project(cam, [-0.92, -2.15, 0.4]), wx = L + (px - VIEW.x) * K, wy = TP + (py - VIEW.y) * K, fade = "linear-gradient(90deg,transparent 2%,#000 27%)";
  return <AbsoluteFill style={{ background: "linear-gradient(135deg,#FFF 0%,#FBFCFD 35%,#EAF1F6 70%,#D5E0E8 100%)", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: L, top: TP, width: VIEW.w, height: VIEW.h, transform: `scale(${K})`, transformOrigin: "0 0", maskImage: fade, WebkitMaskImage: fade }}><div style={{ position: "absolute", left: -VIEW.x, top: -VIEW.y }}><Stage3D t={0} cam={cam} span={11}><Trieste crack={1} /></Stage3D></div></div>
    <svg viewBox="0 0 1280 720" width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
      <circle cx={wx} cy={wy} r={84} fill="none" stroke="#FFF" strokeWidth={17} /><circle cx={wx} cy={wy} r={84} fill="none" stroke={RED} strokeWidth={10} />
      <defs><filter id="brushT" x="-5%" y="-10%" width="110%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.32" numOctaves={3} seed={7} /><feDisplacementMap in="SourceGraphic" scale={17} xChannelSelector="R" yChannelSelector="G" /></filter></defs>
      <g filter="url(#brushT)" stroke="#FFD60A" strokeLinecap="butt" fill="none"><path d="M42 196L486 186" strokeWidth={50} /><path d="M30 236L498 228" strokeWidth={50} /><path d="M40 270L478 266" strokeWidth={40} /><path d="M30 306L476 298" strokeWidth={46} /></g>
    </svg>
    <div style={{ ...word, top: 161, fontSize: 142, lineHeight: "178px", letterSpacing: -5 }}>9,000 m</div>
    <div style={{ ...word, top: 342, fontSize: 112, lineHeight: "112px", letterSpacing: -1 }}>THEN IT</div>
    <div style={{ ...word, top: 446, fontSize: 112, lineHeight: "112px", letterSpacing: -1 }}>CRACKED</div>
    <div style={{ position: "absolute", left: 52, top: 576, height: 48, display: "flex", alignItems: "center", background: "#FFF", borderLeft: `13px solid ${RED}`, borderRadius: 4, boxShadow: "0 4px 12px rgba(23,28,32,.24)", padding: "0 18px 0 14px", font: "500 27px 'RMono TR'", color: INK, whiteSpace: "nowrap" }}>THEY KEPT GOING DOWN</div>
    <div style={{ position: "absolute", right: 22, top: 14, width: 98, height: 98, borderRadius: "50%", background: "#FFF", boxShadow: "0 2px 8px rgba(23,28,32,.28)", display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 90, height: 90 }} /></div>
  </AbsoluteFill>;
};
