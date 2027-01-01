import React from "react";
import { AbsoluteFill, continueRender, delayRender, Img, staticFile } from "remotion";
/** 1280×720, white studio: a realistic Earth on its true 23.5° lean, and "23.5° changed everything" */
if (typeof document !== "undefined" && typeof FontFace !== "undefined") {
  const h = delayRender("axis thumbnail fonts");
  Promise.all([new FontFace("Archivo TH", `url(${staticFile("fonts/Archivo.woff2")})`, { weight: "100 900", stretch: "62% 125%" }).load(), new FontFace("RMono TH", `url(${staticFile("fonts/RobotoMono-500.woff2")})`, { weight: "500" }).load()]).then((f) => { f.forEach((x) => document.fonts.add(x)); continueRender(h); });
}
const INK = "#171C20", RED = "#F2603B", GREY = "#6B7680", D = Math.PI / 180, cx = 905, cy = 384, r = 262;
const at = (deg: number, d: number): [number, number] => [cx + d * Math.sin(deg * D), cy - d * Math.cos(deg * D)], T = 23.5;
const head = (x: number, y: number, a: number, s: number, c: string) => <path d="M0 0L-15 -6.5L-15 6.5Z" transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`} fill={c} />;
const word: React.CSSProperties = { position: "absolute", left: 50, fontFamily: "Archivo TH", fontStretch: "78%", fontWeight: 800, color: INK, whiteSpace: "nowrap" };
export const SeasonsThumbnailAxis: React.FC = () => {
  const top = at(T, r + 72), bot = at(T, -(r + 42)), arc = r + 44, a0 = at(0.6, arc), a1 = at(T - 0.8, arc), [wx, wy] = at(T, r), ring = at(T, r + 20);
  return <AbsoluteFill style={{ background: "linear-gradient(135deg,#FFF 0%,#FBFCFD 35%,#F0F4F7 70%,#E3E8EC 100%)", overflow: "hidden" }}>
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(#C9D1D8 1.3px,transparent 1.3px),linear-gradient(90deg,#C9D1D8 1.3px,transparent 1.3px)", backgroundSize: "52px 52px", backgroundPosition: `${cx % 52}px ${cy % 52}px`, opacity: 0.62, maskImage: "linear-gradient(90deg,transparent 22%,#000 58%)", WebkitMaskImage: "linear-gradient(90deg,transparent 22%,#000 58%)" }} />
    <div style={{ position: "absolute", left: cx - 470, top: cy - 420, width: 560, height: 560, background: "radial-gradient(closest-side,rgba(255,240,190,.75),rgba(255,246,214,0))" }} />
    <div style={{ position: "absolute", left: cx - r + 30, top: cy - r + 46, width: r * 2, height: r * 2, borderRadius: "50%", background: "rgba(38,52,68,.42)", filter: "blur(34px)" }} />
    <svg viewBox="0 0 1280 720" width={1280} height={720} style={{ position: "absolute", inset: 0 }}><g stroke={GREY} strokeWidth={2.2} strokeDasharray="9 7" fill="none"><path d={`M${cx - r - 62} ${cy}H${cx + r + 74}`} /><path d={`M${cx} 22V704`} /><path d={`M${cx + 172} ${cy - r}H${cx + r + 58}M${cx + 40} ${cy + r}H${cx + r + 58}`} /></g></svg>
    <Img src={staticFile("seasons/thumb_earth.webp")} style={{ position: "absolute", left: cx - r, top: cy - r, width: r * 2, height: r * 2 }} />
    <svg viewBox="0 0 1280 720" width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
      <path d={`M${cx} ${cy}V${cy - r}A${r} ${r} 0 0 1 ${wx} ${wy}Z`} fill="#F4705A" opacity={0.62} />
      <path d={`M${cx} ${cy - r}V${cy + r}`} stroke="#FFF" strokeOpacity={0.75} strokeWidth={2.2} strokeDasharray="9 7" />
      <path d={`M${bot}L${top}`} stroke={RED} strokeWidth={6} strokeLinecap="round" />
      <path d={`M${a0}A${arc} ${arc} 0 0 1 ${a1}`} fill="none" stroke={RED} strokeWidth={4.5} />{head(a0[0] - 1, a0[1], 180, 1.25, RED)}{head(a1[0] + 1, a1[1], T, 1.25, RED)}
      <g transform={`translate(${ring}) rotate(${T})`} fill="none" stroke={RED} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round"><path d="M-12 -12C-36 -10 -50 -3 -46 4C-41 13 -14 16 8 14.500C20 13.500 30 11 37 7.500" /><path d="M12 -12C24 -11 35 -9 42 -5" /><path d="M26 2L39 6.500L31 18" /></g>
      <g stroke={GREY} strokeWidth={2.6}><path d={`M${cx + r + 40} ${cy - r + 8}V${cy + r - 8}`} /></g>{head(cx + r + 40, cy - r + 1, -90, 1, GREY)}{head(cx + r + 40, cy + r - 1, 90, 1, GREY)}
      <text x={cx + 66} y={58} textAnchor="middle" fill={RED} style={{ fontFamily: "Archivo TH", fontStretch: "80%", fontWeight: 800, fontSize: 44 }}>23.5°</text>
      <defs><filter id="brush" x="-5%" y="-10%" width="110%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.32" numOctaves={3} seed={7} /><feDisplacementMap in="SourceGraphic" scale={17} xChannelSelector="R" yChannelSelector="G" /></filter></defs>
      <g filter="url(#brush)" stroke="#FFDD1F" strokeLinecap="butt" fill="none"><path d="M42 186L408 176" strokeWidth={50} /><path d="M30 226L424 218" strokeWidth={50} /><path d="M40 260L400 256" strokeWidth={40} /><path d="M30 296L398 288" strokeWidth={46} /></g>
    </svg>
    <div style={{ ...word, top: 151, fontSize: 178, lineHeight: "178px", letterSpacing: -5 }}>23.5°</div>
    <div style={{ ...word, top: 328, fontSize: 98, lineHeight: "100px", letterSpacing: -1 }}>CHANGED</div>
    <div style={{ ...word, top: 420, fontSize: 98, lineHeight: "100px", letterSpacing: -1 }}>EVERYTHING</div>
    <div style={{ position: "absolute", left: 52, top: 538, height: 46, display: "flex", alignItems: "center", background: "#FFF", borderLeft: `13px solid ${RED}`, borderRadius: 4, boxShadow: "0 4px 12px rgba(23,28,32,.24)", padding: "0 18px 0 14px", font: "500 24px 'RMono TH'", color: INK, whiteSpace: "nowrap" }}>EARTH'S AXIS &amp; THE SEASONS</div>
    <div style={{ position: "absolute", right: 22, top: 10, width: 98, height: 98, borderRadius: "50%", background: "#FFF", boxShadow: "0 2px 8px rgba(23,28,32,.28)", display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 90, height: 90 }} /></div>
  </AbsoluteFill>;
};
