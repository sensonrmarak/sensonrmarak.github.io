import React from "react";
import { Img, staticFile } from "remotion";
import { INK } from "../archive/kit";
import { Arrow, Hi, Logo, Paper, ST, pill } from "../hummingbird/Thumbnail";

/* Mantis shrimp covers in the channel's house layout: the strike, whole, with the animal behind it as a second print. */
const Print: React.FC<{ src: string; ring: number; style: React.CSSProperties }> = ({ src, ring, style }) => <Img src={staticFile(`mantis/${src}`)} style={{ position: "absolute", borderRadius: 10, boxShadow: `0 0 0 ${ring}px #FFFFFF, 0 18px 30px rgba(0,0,0,0.32), 0 40px 70px rgba(30,20,5,0.24)`, filter: "saturate(1.2) contrast(1.06) brightness(1.05)", ...style }} />;
const Line: React.FC<{ size: number; children: string }> = ({ size, children }) => <div style={{ fontSize: size, lineHeight: 1, textShadow: "0 4px 0 #FFFFFF", marginBottom: size * 0.24 }}>{children}</div>;

export const MantisCover: React.FC = () => <Paper cell={60}>
  <div style={{ ...ST, left: 70, top: 262, transform: "rotate(-2deg)", transformOrigin: "0 0", color: INK, letterSpacing: -3 }}><Line size={108}>THE SHRIMP THAT</Line><Hi size={128}>BOILS WATER</Hi></div>
  <Print src="shrimp_2.jpg" ring={14} style={{ left: 70, top: 640, width: 940, transform: "rotate(2deg)" }} />
  <Print src="shrimp_1.jpg" ring={12} style={{ left: 80, top: 1290, width: 560, transform: "rotate(-3deg)" }} />
  <svg width={1080} height={1920} style={{ position: "absolute" }}><Arrow x={690} y={1150} s={0.8} rot={62} /></svg>
  <div style={{ ...pill(60, 9), left: 280, top: 1730, transform: "rotate(-3deg)" }}>50+ MPH PUNCH</div>
  <Logo s={150} r={60} t={70} />
</Paper>;
export const MantisThumbnail: React.FC = () => <Paper cell={40}>
  <Print src="shrimp_2.jpg" ring={10} style={{ left: 650, top: 176, width: 590, transform: "rotate(2deg)" }} />
  <Print src="shrimp_1.jpg" ring={9} style={{ left: 62, top: 366, width: 460, transform: "rotate(-3deg)" }} />
  <div style={{ ...pill(54, 7), left: 700, top: 588, transform: "rotate(-3deg)" }}>50+ MPH PUNCH</div>
  <div style={{ ...ST, left: 44, top: 70, transform: "rotate(-2deg)", transformOrigin: "0 0", color: INK, letterSpacing: -2 }}><Line size={64}>THE SHRIMP THAT</Line></div>
  <div style={{ ...ST, left: 48, top: 156, transform: "rotate(-2deg)", transformOrigin: "0 0", color: INK, letterSpacing: -2 }}><Hi size={80}>BOILS WATER</Hi></div>
  <Logo s={96} r={22} t={20} />
</Paper>;
