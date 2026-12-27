import React from "react";
import { AbsoluteFill, Img, continueRender, delayRender, staticFile } from "remotion";
import { Logo } from "../hummingbird/Thumbnail";
import { SERIF } from "../stepwell/theme";
import INDIA from "./india.json";

/* YouTube thumbnail, 1280x720: paper-grid documentary layout. Header on top, thorium stickers left, the claim and badges right.
   Badges stay clear of the bottom-right corner, where YouTube prints the running time. */
const INK = "#18222F", GOLD = "#F5C518", RED = "#C8281E", TEAL = "#0F766E", SLATE = "#7C8A99", C = "'TH Oswald', sans-serif";
const wait = delayRender("Oswald");
if (typeof document !== "undefined") { const f = new FontFace("TH Oswald", `url(${staticFile("fonts/Oswald-Bold.woff2")})`, { weight: "700" }); f.load().then((x) => { document.fonts.add(x); continueRender(wait); }); }
const T: React.FC<{ x: number; y: number; s: number; c?: string; f?: string; w?: number; ls?: number; children: React.ReactNode }> = ({ x, y, s, c = INK, f = C, w = 700, ls = 0, children }) => <text x={x} y={y} textAnchor="middle" fontFamily={f} fontWeight={w} fontSize={s} fill={c} letterSpacing={ls}>{children}</text>;
/** white die-cut edge + soft shadow around any drawing */
const Defs = () => <defs>
  <filter id="die" x="-30%" y="-30%" width="160%" height="160%"><feMorphology in="SourceAlpha" operator="dilate" radius="8" result="d" /><feGaussianBlur in="d" stdDeviation="1.4" result="b" /><feComponentTransfer in="b" result="e"><feFuncA type="linear" slope="6" intercept="-2.4" /></feComponentTransfer><feFlood floodColor="#FFF" /><feComposite in2="e" operator="in" result="w" /><feDropShadow in="w" dx="0" dy="11" stdDeviation="9" floodColor="#1E140A" floodOpacity="0.42" result="s" /><feMerge><feMergeNode in="s" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
  <filter id="rough" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4" /><feDisplacementMap in="SourceGraphic" scale="6" /></filter>
  <filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="8" result="n" /><feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -7 4.9" result="m" /><feComposite in="SourceGraphic" in2="m" operator="in" /></filter>
  <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" seed="2" /><feColorMatrix values="0 0 0 0 0.36  0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0.08 0" /></filter>
  <radialGradient id="amb" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#FFF3C4" /><stop offset="0.35" stopColor="#FFC23C" /><stop offset="0.75" stopColor="#E8820F" /><stop offset="1" stopColor="#9A4504" /></radialGradient>
  <radialGradient id="dk" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#FFE0A0" /><stop offset="0.4" stopColor="#E8921C" /><stop offset="1" stopColor="#7E3503" /></radialGradient>
  <radialGradient id="halo"><stop offset="0" stopColor="#FFC43A" stopOpacity="0.95" /><stop offset="0.55" stopColor="#FFB52A" stopOpacity="0.5" /><stop offset="1" stopColor="#FFB52A" stopOpacity="0" /></radialGradient>
  <linearGradient id="green" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#12A06B" /><stop offset="1" stopColor="#06603F" /></linearGradient>
  <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE07A" /><stop offset="0.5" stopColor="#E3A712" /><stop offset="1" stopColor="#B67A06" /></linearGradient>
</defs>;
const BALLS = Array.from({ length: 64 }, (_, i) => { const y = 1 - (2 * i + 1) / 64, r = Math.sqrt(1 - y * y), a = i * 2.39996; return { x: Math.cos(a) * r, y, z: Math.sin(a) * r, k: i % 5 < 2 }; }).sort((a, b) => a.z - b.z).filter((b) => b.z > -0.35);
const Atom: React.FC<{ x: number; y: number }> = ({ x, y }) => <g transform={`translate(${x} ${y}) scale(0.9)`}><circle r={215} fill="url(#halo)" opacity={0.75} /><g filter="url(#die)">
  {[20, 80, 140].map((d) => <g key={d} transform={`rotate(${d})`}><ellipse rx={158} ry={56} fill="none" stroke="#D98A12" strokeWidth={7} /><circle cx={158 * Math.cos(d / 30)} cy={56 * Math.sin(d / 30)} r={12} fill="url(#amb)" stroke="#8A4204" strokeWidth={2} /></g>)}
  {BALLS.map((b, i) => <circle key={i} cx={b.x * 66} cy={b.y * 66} r={21 + b.z * 3} fill={`url(#${b.k ? "dk" : "amb"})`} stroke="#8A4204" strokeWidth={1.2} />)}</g>
  <circle r={120} fill="url(#halo)" opacity={0.75} style={{ mixBlendMode: "screen" }} /></g>;
const orbit = (x: number, y: number, r: number) => <g transform={`translate(${x} ${y})`}>{[10, 70, 130].map((d) => <g key={d} transform={`rotate(${d})`}><ellipse rx={r} ry={r * 0.36} /><circle cx={r * 0.7} cy={r * 0.257} r={4} fill={SLATE} /></g>)}<circle r={7} fill={SLATE} /></g>;
const waves = (x: number, y: number) => [0, 1, 2, 3].map((i) => <path key={i} d={`M${x} ${y + i * 17}${Array.from({ length: 5 }, (_, j) => `q${14} ${-14 - i} ${28} 0t28 0`).join("")}`} />);

const Paper: React.FC<{ children?: React.ReactNode; orbits?: boolean }> = ({ children, orbits = true }) => <>
  <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(120,125,130,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(120,125,130,0.22) 1px, transparent 1px), linear-gradient(rgba(120,125,130,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(120,125,130,0.1) 1px, transparent 1px)", backgroundSize: "80px 80px, 80px 80px, 16px 16px, 16px 16px" }} />
  <svg width={1280} height={720} style={{ position: "absolute" }}><Defs />
    <rect width={1280} height={720} filter="url(#paper)" />
    <g fill="none" stroke={SLATE} strokeWidth={1.8} opacity={0.5}>{orbits && orbit(74, 84, 84)}{orbits && orbit(1206, 84, 84)}{waves(22, 640)}{waves(1000, 640)}</g>
    <rect x={14} y={14} width={1252} height={692} fill="none" stroke={INK} strokeWidth={1.6} />
    <g stroke={INK} strokeWidth={2.6}>{[[14, 14], [640, 14], [1266, 14], [14, 360], [1266, 360], [14, 706], [640, 706], [1266, 706]].map(([x, y]) => <path key={`${x}-${y}`} d={`M${x - 10} ${y}H${x + 10}M${x} ${y - 10}V${y + 10}`} />)}</g>
    {children}
  </svg></>;

export const ThoriumThumbnailVox: React.FC<{ share?: string; of?: string }> = ({ share = "25%", of = "OF WORLD SUPPLY" }) => <AbsoluteFill style={{ background: "#F3EFE4", overflow: "hidden" }}>
  <Paper>
    {/* header */}
    <g filter="url(#rough)" fill={GOLD}><path d="M196 116C420 104 760 110 1088 100L1096 134C800 138 480 134 190 146Z" /><path d="M230 140C500 130 800 138 1050 128L1046 142C780 146 480 142 236 152Z" opacity={0.75} /></g>
    <T x={640} y={126} s={91} ls={1}>BEACH SAND TO AI POWER</T>
    <T x={640} y={194} s={38} f={SERIF} ls={4}>INDIA’S THORIUM GAMBLE</T>

    {/* teal marker arrow, atom -> claim */}
    <g fill="none" stroke={TEAL} strokeLinecap="round" strokeLinejoin="round"><path d="M352 330C430 236 590 218 706 304" strokeWidth={11} /><path d="M664 306L712 309L707 262" strokeWidth={11} /></g>
    <Atom x={208} y={508} />
  </Paper>
  <Img src={staticFile("thorium/sticker_tile.png")} style={{ position: "absolute", left: 410, top: 284, width: 222, transform: "rotate(4deg)", filter: "drop-shadow(0 12px 10px rgba(30,20,10,0.42))" }} />
  <Img src={staticFile("thorium/sticker_sand.png")} style={{ position: "absolute", left: 426, top: 534, width: 186, transform: "rotate(-4deg)", filter: "contrast(1.08) drop-shadow(0 12px 10px rgba(30,20,10,0.42))" }} />
  <svg width={1280} height={720} style={{ position: "absolute" }}>
    <g transform="translate(186 262) rotate(-9)"><ellipse rx={140} ry={58} fill="#F7F2E6" /><g filter="url(#ink)"><ellipse rx={140} ry={58} fill="none" stroke={RED} strokeWidth={7} /><ellipse rx={129} ry={48} fill="none" stroke={RED} strokeWidth={2.4} /><T x={0} y={share.length > 4 ? 3 : 5} s={share.length > 4 ? 42 : 52} c={RED}>{share}</T><T x={0} y={32} s={21} c={RED} ls={0.5}>{of}</T></g></g>

    {/* the claim */}
    <T x={966} y={384} s={196} ls={-2}>40X</T><T x={966} y={474} s={92} ls={1}>MORE ENERGY</T>
    <g transform="translate(878 494)" filter="url(#die)"><path d="M0 0C32 16 66 20 98 18V92C98 140 52 166 0 184C-52 166 -98 140 -98 92V18C-66 20 -32 16 0 0Z" fill="url(#gold)" /><path d="M0 13C30 27 60 31 86 30V91C86 130 46 154 0 170C-46 154 -86 130 -86 91V30C-60 31 -30 27 0 13Z" fill="url(#green)" /><path d="M5 26L-9 49H1L-5 66L12 43H2Z" fill={GOLD} /><T x={0} y={97} s={33} c="#FFF">CLEAN AI</T><T x={0} y={131} s={31} c="#FFE07A">BASELOAD</T></g>
    <g transform="translate(1088 574) rotate(8)"><circle r={76} fill="#F7F2E6" /><g filter="url(#ink)"><circle r={76} fill="none" stroke={INK} strokeWidth={6} /><circle r={66} fill="none" stroke={INK} strokeWidth={2.2} strokeDasharray="5 5" /><T x={0} y={6} s={31}>3-STAGE</T><T x={0} y={42} s={31}>PLAN</T><path d="M-30 -42H30" stroke={INK} strokeWidth={4} />{[-30, 0, 30].map((x) => <circle key={x} cx={x} cy={-42} r={8} fill={TEAL} />)}</g></g>
  </svg>
  <Logo s={88} r={32} t={30} />
</AbsoluteFill>;

/** Simplified version for small screens: sand -> thorium -> 40X. India outline follows India's official boundary; dots mark the beach-sand coasts. */
export const ThoriumThumbnailSimple: React.FC = () => <AbsoluteFill style={{ background: "#F3EFE4", overflow: "hidden" }}>
  <Paper orbits={false}>
    <g filter="url(#rough)" fill={GOLD}><path d="M150 128C420 114 760 120 1090 110L1098 152C800 156 480 152 144 164Z" /></g>
    <T x={596} y={142} s={102} ls={0}>BEACH SAND TO AI POWER</T>
    <g transform="translate(200 312) scale(0.8)"><g filter="url(#die)"><path d={INDIA.d} fill="#E8790C" stroke="#A84F04" strokeWidth={2} strokeLinejoin="round" /><path d={INDIA.islands} fill="#E8790C" stroke="#E8790C" strokeWidth={3.5} strokeLinejoin="round" /></g>{Object.values(INDIA.coast).map(([x, y]) => <g key={x}><circle cx={x} cy={y} r={11} fill={GOLD} stroke={INK} strokeWidth={4} /></g>)}</g>
    <circle cx={590} cy={462} r={250} fill="url(#halo)" opacity={0.9} />
    <g fill="none" stroke={TEAL} strokeLinecap="round" strokeLinejoin="round" strokeWidth={15}><path d="M352 292C450 196 660 186 770 270" /><path d="M714 272L775 275L768 214" /></g>
    <T x={1020} y={458} s={258} ls={-4}>40X</T><T x={1020} y={556} s={76}>MORE ENERGY</T>
  </Paper>
  <Img src={staticFile("thorium/sticker_sand.png")} style={{ position: "absolute", left: 56, top: 456, width: 278, transform: "rotate(-4deg)", filter: "contrast(1.08) brightness(1.08) drop-shadow(0 12px 10px rgba(30,20,10,0.42))" }} />
  <Img src={staticFile("thorium/sticker_tile.png")} style={{ position: "absolute", left: 412, top: 286, width: 356, transform: "rotate(4deg)", filter: "drop-shadow(0 14px 12px rgba(30,20,10,0.45))" }} />
  <Logo s={88} r={32} t={30} />
</AbsoluteFill>;
/** Second film: one question, one arrow, two objects. */
export const Thorium2Thumbnail: React.FC = () => <AbsoluteFill style={{ background: "#F3EFE4", overflow: "hidden" }}>
  <Paper orbits={false}>
    <g filter="url(#rough)" fill={GOLD}><path d="M84 262C330 246 560 250 776 243L780 291C560 296 320 292 80 306Z" /></g>
    <T x={436} y={150} s={118} ls={-1}>CAN SAND</T><T x={436} y={284} s={146} ls={-2}>POWER AI?</T>
    <circle cx={985} cy={400} r={300} fill="url(#halo)" opacity={0.9} />
    <g fill="none" stroke={TEAL} strokeLinecap="round" strokeLinejoin="round" strokeWidth={22}><path d="M512 510C592 436 680 420 772 440" /><path d="M722 388L782 443L716 486" /></g>
  </Paper>
  <Img src={staticFile("thorium/sticker_sand.png")} style={{ position: "absolute", left: 78, top: 346, width: 400, transform: "rotate(-4deg)", filter: "contrast(1.08) brightness(1.08) drop-shadow(0 14px 12px rgba(30,20,10,0.45))" }} />
  <Img src={staticFile("thorium/sticker_server.png")} style={{ position: "absolute", left: 815, top: 150, height: 520, transform: "rotate(3deg)", filter: "drop-shadow(0 18px 16px rgba(30,20,10,0.5))" }} />
  <Logo s={88} r={32} t={30} />
</AbsoluteFill>;
