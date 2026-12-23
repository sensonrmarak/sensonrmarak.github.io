import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { SANS } from "../stepwell/theme";
import { GOLD, GRID, INK, PAPER } from "../archive/kit";

const CORAL = "#E0342B", TEAL = "#0F766E", STK = (n: string) => staticFile(`punch/stk/${n}.png`);

/* YouTube thumbnail, 1280x720, in the channel's house layout: rejected at birth -> loved by millions. */
const card = (border: number): React.CSSProperties => ({ position: "absolute", borderRadius: 8, boxShadow: `0 0 0 ${border}px #FFFFFF, 0 18px 30px rgba(0,0,0,0.32), 0 40px 70px rgba(30,20,5,0.24)` });
const pill = (bg: string, size: number, ring: number): React.CSSProperties => ({ position: "absolute", background: bg, color: "#FFFFFF", borderRadius: 999, boxShadow: `0 0 0 ${ring}px #FFFFFF, 0 12px 24px rgba(0,0,0,0.35)`, fontFamily: SANS, fontWeight: 900, fontSize: size, whiteSpace: "nowrap" });

export const PunchThumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${GRID} 1px, transparent 1px), linear-gradient(90deg, ${GRID} 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 85% at 60% 45%, transparent 55%, rgba(120,100,60,0.18) 100%)" }} />

    {/* hero: Punch holding his plush, standing out of a deep blue card */}
    <div style={{ ...card(10), left: 660, top: 150, width: 580, height: 440, transform: "rotate(3deg)", background: "radial-gradient(circle at 50% 48%, #3F86A8 0%, #1C4C68 55%, #12324A 100%)" }} />
    <Img src={STK("hug_solid")} style={{ position: "absolute", left: 676, top: 24, height: 590, filter: "saturate(1.25) contrast(1.06) brightness(1.04) drop-shadow(0 16px 18px rgba(0,0,0,0.4))" }} />

    {/* the problem: his mother walks away */}
    <div style={{ ...card(8), left: 54, top: 440, width: 340, height: 214, transform: "rotate(-4deg)", background: "linear-gradient(#B9C6CF, #8FA2B0)", overflow: "hidden" }}>
      <Img src={STK("abandon_solid")} style={{ position: "absolute", left: 6, top: -6, width: 328, filter: "contrast(1.08)" }} />
    </div>
    <div style={{ ...pill(CORAL, 38, 6), left: 48, top: 634, transform: "rotate(-4deg)", padding: "4px 24px 8px" }}>REJECTED AT BIRTH</div>

    <svg width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
      {[["#FFFFFF", 18], [INK, 9]].map(([c, w]) => (
        <g key={c} fill="none" stroke={c as string} strokeWidth={w as number} strokeLinecap="round" strokeLinejoin="round">
          <path d="M424 540 C 480 500, 540 580, 622 520" /><path d="M592 516 L624 519 L618 550" />
        </g>
      ))}
    </svg>

    <div style={{ ...pill(TEAL, 50, 7), left: 664, top: 586, transform: "rotate(-3deg)", padding: "6px 30px 10px" }}>LOVED BY MILLIONS</div>

    <div style={{ position: "absolute", left: 40, top: 44, transform: "rotate(-2deg)", transformOrigin: "0 0", fontFamily: SANS, fontWeight: 900, color: INK, letterSpacing: -2 }}>
      <div style={{ fontSize: 92, lineHeight: 1, textShadow: "0 3px 0 #FFFFFF" }}>HIS FIRST</div>
      <div style={{ display: "inline-block", marginTop: 12, background: GOLD, padding: "0 28px 10px", boxShadow: "0 0 0 6px #FFFFFF, 0 12px 22px rgba(0,0,0,0.3)", fontSize: 122, lineHeight: 1.08 }}>FRIEND</div>
      <div style={{ fontSize: 92, lineHeight: 1, marginTop: 18, textShadow: "0 3px 0 #FFFFFF" }}>WAS A TOY</div>
    </div>

    {/* channel logo, top-right (bottom-right is covered by YouTube's timestamp) */}
    <div style={{ position: "absolute", right: 22, top: 20, width: 96, height: 96, borderRadius: "50%", background: "#FFFFFF", boxShadow: "0 4px 14px rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 88, height: 88 }} />
    </div>
  </AbsoluteFill>
);
