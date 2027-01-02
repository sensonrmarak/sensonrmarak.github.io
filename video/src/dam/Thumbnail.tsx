import React from "react";
import { AbsoluteFill, continueRender, delayRender, Img, staticFile } from "remotion";
import { Arrow, Cam, Shadow, Stage3D, VIEW } from "../trieste/gl";
import { ARCH, Dam, GORGE, LV, Rock, Water, wallP } from "./model";
/** 1280×720, white studio: the film's own arch dam in its glass test chamber, holding back the water */
if (typeof document !== "undefined" && typeof FontFace !== "undefined") {
  const h = delayRender("dam thumbnail fonts");
  Promise.all([new FontFace("Archivo JT", `url(${staticFile("fonts/Archivo.woff2")})`, { weight: "100 900", stretch: "62% 125%" }).load(), new FontFace("RMono JT", `url(${staticFile("fonts/RobotoMono-500.woff2")})`, { weight: "500" }).load()]).then((f) => { f.forEach((x) => document.fonts.add(x)); continueRender(h); });
}
const INK = "#1A1D20", K = 0.86;
const word: React.CSSProperties = { position: "absolute", fontFamily: "Archivo JT", fontStretch: "78%", fontWeight: 800, color: INK, whiteSpace: "nowrap", letterSpacing: -4 };
const CAM: Cam = { pos: [-7.6, 9.4, 14.6], look: [0, 1.75, -0.55], fov: 32 };
export const DamThumbnail: React.FC = () => <AbsoluteFill style={{ background: "#FFFFFF", overflow: "hidden" }}>
  <div style={{ position: "absolute", left: 462, top: -8, width: VIEW.w, height: VIEW.h, transform: `scale(${K})`, transformOrigin: "0 0" }}><div style={{ position: "absolute", left: -VIEW.x, top: -VIEW.y }}><Stage3D t={7.3} cam={CAM} span={7} target={[0, 1, -0.5]}>
    <Shadow p={[0, -1.05, -0.3]} w={9} d={11} o={0.3} /><Rock c={GORGE} /><Dam c={GORGE} d={ARCH} st={(s, v) => -(0.62 + 0.3 * Math.abs(s) + 0.08 * Math.sin(3 * v))} /><Water c={GORGE} d={ARCH} L={LV} />
    {[-0.66, -0.22, 0.22, 0.66].map((s) => { const p = wallP(GORGE, ARCH, s, 0.97, -1); return <Arrow key={s} to={[p[0], p[1] + 0.12, p[2] - 0.05]} dir={[-s * 0.55, -0.12, 1]} len={1.75} s={1.5} c="#FF5A36" />; })}
  </Stage3D></div></div>
  <svg viewBox="0 0 1280 720" width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
    <defs><filter id="brushD" x="-5%" y="-10%" width="110%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.32" numOctaves={3} seed={11} /><feDisplacementMap in="SourceGraphic" scale={15} xChannelSelector="R" yChannelSelector="G" /></filter>
      <pattern id="dots" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><circle cx="3.5" cy="3.5" r="1.1" fill={INK} /></pattern></defs>
    <g filter="url(#brushD)" stroke="#FFD60A" strokeLinecap="butt" fill="none"><path d="M50 304L486 297" strokeWidth={56} /><path d="M38 350L496 343" strokeWidth={56} /><path d="M50 394L484 388" strokeWidth={48} /><path d="M50 474L498 467" strokeWidth={56} /><path d="M38 520L508 513" strokeWidth={56} /><path d="M50 564L494 558" strokeWidth={48} /></g>
    <rect width="1280" height="720" fill="url(#dots)" opacity={0.045} />
  </svg>
  {["3D", "DAM", "TEST"].map((w, i) => <div key={w} style={{ ...word, left: 62, top: 90 + i * 170, fontSize: 196, lineHeight: "170px" }}>{w}</div>)}
  <div style={{ position: "absolute", right: 22, top: 14, width: 98, height: 98, borderRadius: "50%", background: "#FFF", boxShadow: "0 2px 8px rgba(23,28,32,.28)", display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 90, height: 90 }} /></div>
</AbsoluteFill>;
