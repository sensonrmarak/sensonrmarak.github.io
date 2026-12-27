import React from "react";
import { Img, staticFile } from "remotion";
import { Hi, Logo, Paper, ST, pill } from "../hummingbird/Thumbnail";
import { INK } from "../archive/kit";

/* YouTube thumbnail, 1280x720, in the channel's house layout: a dish of beach sand -> the thorium that could run AI. */
const ring = (w: number): React.CSSProperties => ({ position: "absolute", borderRadius: 10, overflow: "hidden", boxShadow: `0 0 0 ${w}px #FFFFFF, 0 18px 30px rgba(0,0,0,0.32), 0 40px 70px rgba(30,20,5,0.24)` });
const st = (n: string, s: React.CSSProperties) => <Img src={staticFile(`thorium/sticker_${n}.png`)} style={{ position: "absolute", filter: "contrast(1.08) saturate(1.1) drop-shadow(0 16px 16px rgba(0,0,0,0.45))", ...s }} />;
export const ThoriumThumbnail: React.FC = () => <Paper cell={40}>
  <div style={{ ...ring(10), left: 670, top: 140, width: 560, height: 440, transform: "rotate(3deg)" }}><Img src={staticFile("thorium/pic_12.jpg")} style={{ position: "absolute", left: 0, top: -190, width: 560, filter: "saturate(1.35) contrast(1.08) brightness(1.08)" }} /></div>
  {st("tile", { left: 690, top: 178, width: 312, transform: "rotate(-5deg)" })}
  {st("server", { left: 1022, top: 222, height: 326, transform: "rotate(3deg)" })}
  {st("sand", { left: 60, top: 428, width: 290, transform: "rotate(-4deg)" })}
  <svg width={1280} height={720} style={{ position: "absolute" }}>{([["#FFFFFF", 30], ["#E0342B", 16]] as const).map(([c, w]) => <g key={c} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"><path d="M390 590C460 640 560 630 640 548" /><path d="M592 548L642 545L648 596" /></g>)}</svg>
  <div style={{ ...pill(50, 7), left: 740, top: 606, transform: "rotate(-3deg)" }}>FUEL FOR AI?</div>
  <div style={{ ...ST, left: 44, top: 48, transform: "rotate(-2deg)", transformOrigin: "0 0", color: INK, letterSpacing: -2 }}><div style={{ fontSize: 82, lineHeight: 1, textShadow: "0 3px 0 #FFFFFF" }}>INDIA’S</div><div style={{ margin: "14px 0 20px" }}><Hi size={116}>THORIUM</Hi></div><div style={{ fontSize: 82, lineHeight: 1, textShadow: "0 3px 0 #FFFFFF" }}>GAMBLE</div></div>
  <Logo s={96} r={22} t={20} />
</Paper>;
