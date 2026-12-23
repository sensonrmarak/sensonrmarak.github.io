import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { SANS } from "../stepwell/theme";
import { GOLD, GRID, INK, PAPER } from "../archive/kit";

const CORAL = "#E0342B", TEAL = "#0F766E", IMG = (n: string) => staticFile(`worldmodels/${n}`);

/* YouTube thumbnail, 1280x720, in the channel's house layout: AI that only reads text -> a robot hand that can hold an egg. */
const card = (border: number): React.CSSProperties => ({ position: "absolute", borderRadius: 8, boxShadow: `0 0 0 ${border}px #FFFFFF, 0 18px 30px rgba(0,0,0,0.32), 0 40px 70px rgba(30,20,5,0.24)` });
const pill = (bg: string, size: number, ring: number): React.CSSProperties => ({ position: "absolute", background: bg, color: "#FFFFFF", borderRadius: 999, boxShadow: `0 0 0 ${ring}px #FFFFFF, 0 12px 24px rgba(0,0,0,0.35)`, fontFamily: SANS, fontWeight: 900, fontSize: size, whiteSpace: "nowrap" });

export const WorldModelsThumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${GRID} 1px, transparent 1px), linear-gradient(90deg, ${GRID} 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 85% at 60% 45%, transparent 55%, rgba(120,100,60,0.18) 100%)" }} />

    {/* hero: the robot hand holding an egg, standing out of a deep blue card */}
    <div style={{ ...card(10), left: 660, top: 150, width: 580, height: 440, transform: "rotate(3deg)", background: "radial-gradient(circle at 18% 36%, #FFD84A 0%, rgba(255,196,40,0.9) 14%, rgba(255,190,60,0) 36%), radial-gradient(circle at 40% 45%, #3F86A8 0%, #1C4C68 55%, #12324A 100%)" }} />
    <Img src={IMG("thumb_hand.png")} style={{ position: "absolute", left: 690, top: 84, height: 520, filter: "contrast(1.12) drop-shadow(0 16px 18px rgba(0,0,0,0.45))" }} />

    {/* the problem: a flat ribbon of words */}
    <div style={{ ...card(8), left: 56, top: 446, width: 320, height: 206, transform: "rotate(-5deg)", overflow: "hidden" }}>
      <Img src={IMG("panel_1a.jpg")} style={{ position: "absolute", left: -40, top: -190, width: 400, filter: "brightness(1.5) contrast(1.15) saturate(1.3)" }} />
    </div>
    <div style={{ ...pill(CORAL, 40, 6), left: 48, top: 630, transform: "rotate(-5deg)", padding: "4px 26px 8px" }}>TEXT-ONLY AI</div>

    <svg width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
      {[["#FFFFFF", 18], [INK, 9]].map(([c, w]) => (
        <g key={c} fill="none" stroke={c as string} strokeWidth={w as number} strokeLinecap="round" strokeLinejoin="round">
          <path d="M412 550 C 470 510, 530 590, 622 530" /><path d="M592 526 L624 529 L618 560" />
        </g>
      ))}
    </svg>

    <div style={{ ...pill(TEAL, 54, 7), left: 676, top: 588, transform: "rotate(-3deg)", padding: "6px 32px 10px" }}>WORLD MODELS</div>

    <div style={{ position: "absolute", left: 40, top: 44, transform: "rotate(-2deg)", transformOrigin: "0 0", fontFamily: SANS, fontWeight: 900, color: INK, letterSpacing: -2 }}>
      <div style={{ fontSize: 76, lineHeight: 1, textShadow: "0 3px 0 #FFFFFF" }}>AI IS LEARNING</div>
      <div style={{ display: "inline-block", marginTop: 14, background: GOLD, padding: "0 28px 10px", boxShadow: "0 0 0 6px #FFFFFF, 0 12px 22px rgba(0,0,0,0.3)", fontSize: 112, lineHeight: 1.08 }}>PHYSICS</div>
      <div style={{ fontSize: 62, lineHeight: 1, marginTop: 24, textShadow: "0 3px 0 #FFFFFF" }}>NOT JUST WORDS</div>
    </div>

    {/* channel logo, top-right (bottom-right is covered by YouTube's timestamp) */}
    <div style={{ position: "absolute", right: 22, top: 20, width: 96, height: 96, borderRadius: "50%", background: "#FFFFFF", boxShadow: "0 4px 14px rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 88, height: 88 }} />
    </div>
  </AbsoluteFill>
);
