import React, { useMemo } from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { SANS, SceneDurCtx } from "../stepwell/theme";
import { ChandBaori3DMonument } from "./ChandBaori3DMonument";
import { V3, people } from "./kit";

/* YouTube thumbnail, 1280x720: one tiny visitor on the rim of a 13-story pit. Logo top-right; bottom-right kept clear for the duration badge. */
const VIEWS: { pos: V3; look: V3; fov: number; who: V3 }[] = [
  { pos: [-28, 11, 9], look: [-6, -13, 3], fov: 62, who: [-23, 0, 6.3] },
  { pos: [-27, 10.5, 7], look: [-7, -13, 3], fov: 60, who: [-22.9, 0, 4.2] },
];
const T: React.FC<{ s: number; c: string; children: React.ReactNode }> = ({ s, c, children }) => <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: s, lineHeight: 0.98, letterSpacing: -2, color: c, WebkitTextStroke: "14px #0F141A", paintOrder: "stroke fill", whiteSpace: "nowrap", filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.55))" }}>{children}</div>;
export const StepwellThumbnail: React.FC<{ v: number; text: boolean }> = ({ v, text }) => {
  const c = VIEWS[v], who = useMemo(() => people([{ p: c.who, ry: Math.PI / 2, pot: true, h: 2.6 }], 3), [v]);
  return <SceneDurCtx.Provider value={1}><AbsoluteFill style={{ background: "#12161C" }}>
    <div style={{ position: "absolute", inset: 0, transform: "scaleX(-1)", filter: "saturate(1.2) contrast(1.08)" }}><ChandBaori3DMonument path={[[0, c.pos, c.look], [1, c.pos, c.look]]} fov={c.fov} light={1.15}><primitive object={who} /></ChandBaori3DMonument></div>
    {text && <><AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(10,13,18,0.72) 0%, rgba(10,13,18,0.42) 34%, transparent 58%)" }} />
      <div style={{ position: "absolute", left: 48, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 4 }}><T s={112} c="#FFFFFF">WHY DIG</T><T s={210} c="#FFD23F">13</T><T s={118} c="#FFD23F">STORIES</T><T s={138} c="#FFFFFF">DOWN?</T></div>
      <div style={{ position: "absolute", right: 28, top: 26, width: 120, height: 120, borderRadius: "50%", background: "#FFF", border: "3px solid #D4AF37", display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 108, height: 108 }} /></div></>}
  </AbsoluteFill></SceneDurCtx.Provider>;
};
