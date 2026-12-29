import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { SANS } from "../stepwell/theme";
import { GOLD, GRID, INK, PAPER } from "../archive/kit";

/* Hummingbird covers in the channel's house layout: the bird bursts out of its card while a red arrow pulls it backward. Vertical for the Short, 1280x720 for everywhere else. */
export const CORAL = "#E0342B", TEAL = "#0F766E", ST: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontWeight: 900, whiteSpace: "nowrap" };
export const Paper: React.FC<{ cell: number; children: React.ReactNode }> = ({ cell, children }) => <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
  <AbsoluteFill style={{ backgroundImage: `linear-gradient(${GRID} 1.5px, transparent 1.5px), linear-gradient(90deg, ${GRID} 1.5px, transparent 1.5px)`, backgroundSize: `${cell}px ${cell}px` }} />
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 85% at 55% 48%, transparent 55%, rgba(120,100,60,0.18) 100%)" }} />{children}</AbsoluteFill>;
const Card: React.FC<{ style: React.CSSProperties; ring: number }> = ({ style, ring }) => <div style={{ position: "absolute", borderRadius: 12, boxShadow: `0 0 0 ${ring}px #FFFFFF, 0 18px 30px rgba(0,0,0,0.32), 0 40px 70px rgba(30,20,5,0.24)`, background: "radial-gradient(circle at 62% 38%, #4FA3A0 0%, #1E6470 42%, #123F4E 100%)", ...style }} />;
const Bird: React.FC<{ style: React.CSSProperties }> = ({ style }) => <Img src={staticFile("hummingbird/thumb_bird.png")} style={{ position: "absolute", filter: "saturate(1.22) contrast(1.08) brightness(1.06) drop-shadow(0 18px 20px rgba(0,0,0,0.45))", ...style }} />;
/** block arrow pointing left; (x, y) is the tip */
export const Arrow: React.FC<{ x: number; y: number; s: number; rot: number }> = ({ x, y, s, rot }) => <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><path d="M0 0L150 -110V-48C260 -52 350 -34 430 24C340 10 250 14 150 48V110Z" fill={CORAL} stroke="#FFFFFF" strokeWidth={16} strokeLinejoin="round" paintOrder="stroke" /></g>;
export const Logo: React.FC<{ s: number; r: number; t: number }> = ({ s, r, t }) => <div style={{ position: "absolute", right: r, top: t, width: s, height: s, borderRadius: "50%", background: "#FFFFFF", boxShadow: "0 4px 14px rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: "92%" }} /></div>;
export const Hi: React.FC<{ size: number; children: string }> = ({ size, children }) => <div style={{ display: "inline-block", background: GOLD, padding: `0 ${size * 0.2}px ${size * 0.08}px`, boxShadow: `0 0 0 ${size * 0.055}px #FFFFFF, 0 12px 22px rgba(0,0,0,0.3)`, fontSize: size, lineHeight: 1.08 }}>{children}</div>;
export const pill = (size: number, ring: number): React.CSSProperties => ({ ...ST, background: TEAL, color: "#FFFFFF", borderRadius: 999, boxShadow: `0 0 0 ${ring}px #FFFFFF, 0 12px 24px rgba(0,0,0,0.35)`, fontSize: size, padding: `${size * 0.14}px ${size * 0.6}px ${size * 0.2}px` });

export const HummingbirdCover: React.FC = () => <Paper cell={60}>
  <div style={{ ...ST, left: 70, top: 250, transform: "rotate(-2deg)", transformOrigin: "0 0", color: INK, letterSpacing: -3 }}><div style={{ fontSize: 116, lineHeight: 1, textShadow: "0 4px 0 #FFFFFF" }}>THE ONLY BIRD</div><div style={{ fontSize: 116, lineHeight: 1, margin: "10px 0 26px", textShadow: "0 4px 0 #FFFFFF" }}>THAT FLIES</div><Hi size={142}>BACKWARD</Hi></div>
  <Card ring={14} style={{ left: 90, top: 830, width: 900, height: 600, transform: "rotate(2deg)" }} />
  <Bird style={{ left: 50, top: 760, width: 985 }} />
  <svg width={1080} height={1920} style={{ position: "absolute" }}><Arrow x={80} y={1640} s={1.02} rot={-4} /></svg>
  <div style={{ ...pill(60, 9), right: 60, top: 1412, transform: "rotate(-3deg)" }}>10 MPH IN REVERSE</div>
  <Logo s={150} r={60} t={70} />
</Paper>;
export const HummingbirdThumbnail: React.FC = () => <Paper cell={40}>
  <Card ring={10} style={{ left: 664, top: 150, width: 560, height: 430, transform: "rotate(3deg)" }} />
  <Bird style={{ left: 612, top: 122, width: 644 }} />
  <svg width={1280} height={720} style={{ position: "absolute" }}><Arrow x={190} y={520} s={0.98} rot={-5} /></svg>
  <div style={{ ...pill(50, 7), left: 710, top: 600, transform: "rotate(-3deg)" }}>10 MPH IN REVERSE</div>
  <div style={{ ...ST, left: 44, top: 60, transform: "rotate(-2deg)", transformOrigin: "0 0", color: INK, letterSpacing: -2 }}><div style={{ fontSize: 70, lineHeight: 1, textShadow: "0 3px 0 #FFFFFF" }}>THE ONLY BIRD</div><div style={{ fontSize: 70, lineHeight: 1, margin: "6px 0 18px", textShadow: "0 3px 0 #FFFFFF" }}>THAT FLIES</div><Hi size={84}>BACKWARD</Hi></div>
  <Logo s={96} r={22} t={20} />
</Paper>;
