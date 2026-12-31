import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { CORAL, INK, SANS, YEL } from "./kit";
import { Globe, Shade } from "./globe";
/** 1280×720: Earth at its true 23.5° lean, half day and half night, and three words */
const D = Math.PI / 180, cx = 930, cy = 385, r = 262, s = Math.sin(23.5 * D), c = Math.cos(23.5 * D);
export const SeasonsThumbnail: React.FC = () => <AbsoluteFill style={{ background: "#FFF", overflow: "hidden", fontFamily: SANS, fontWeight: 900, color: INK }}>
  <Shade x={cx} y={cy + r + 30} w={520} /><Globe px={r * 2} cam={{ lon: 8, roll: 23.5, nod: 8 }} sun={[1, 0.05, 0.12]} soft={0.05} warm={0.5} style={{ left: cx - r, top: cy - r }} />
  <svg viewBox="0 0 1280 720" width={1280} height={720} style={{ position: "absolute", inset: 0 }}><path d={`M${cx} ${cy - r - 8}V${cy - r - 88}`} stroke={INK} strokeWidth={9} strokeDasharray="16 11" /><g stroke={CORAL} strokeWidth={15} strokeLinecap="round"><path d={`M${cx + s * (r + 2)} ${cy - c * (r + 2)}L${cx + s * (r + 98)} ${cy - c * (r + 98)}`} /><path d={`M${cx - s * (r + 2)} ${cy + c * (r + 2)}L${cx - s * (r + 62)} ${cy + c * (r + 62)}`} /></g><path d={`M${cx} ${cy - r - 62}A${r + 62} ${r + 62} 0 0 1 ${cx + s * (r + 62)} ${cy - c * (r + 62)}`} fill="none" stroke={CORAL} strokeWidth={10} /></svg>
  <div style={{ position: "absolute", left: 52, top: 150, fontSize: 104, lineHeight: "112px", letterSpacing: -5, whiteSpace: "nowrap" }}>WHY WE</div>
  <div style={{ position: "absolute", left: 52, top: 262, fontSize: 104, lineHeight: "112px", letterSpacing: -5, whiteSpace: "nowrap" }}>HAVE</div>
  <div style={{ position: "absolute", left: 42, top: 392, background: YEL, padding: "0 20px", fontSize: 122, lineHeight: "142px", letterSpacing: -6, whiteSpace: "nowrap" }}>SEASONS</div>
  <div style={{ position: "absolute", right: 22, top: 20, width: 118, height: 118, borderRadius: "50%", background: "#FFF", boxShadow: "0 3px 12px rgba(0,0,0,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 108, height: 108 }} /></div>
</AbsoluteFill>;
