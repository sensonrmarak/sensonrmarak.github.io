import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { C, COBALT, CORAL, Callout, Count, DISPLAY, EMERALD, Headline, Highlight, Kicker, Line, Ripple, S, SERIF, Stamp, Svg, clamp01, ease, useSpring } from "../bgmi/ui";
import { AMBER, InkArrow, PShell, Petals, SAGE, SLATEB, TERRA, YELLOW, heart, useW } from "./common";

/* Punch documentary, rebuilt around the creator's watercolour sticker art.
   Every sticker PNG is white-to-alpha processed (scripts/punch_stickers.py), so it sits on the paper with no box. */

/* sticker sizes (px) of the processed PNGs: used to keep aspect ratios and map points on the art */
const DIM: Record<string, [number, number]> = {
  hug: [792, 869], japan_thermo: [921, 958], abandon: [1190, 728], hands: [968, 754], harlow: [1183, 757], wire: [529, 721], cloth: [560, 628],
  base: [1139, 809], phone: [925, 943], mirror: [1199, 662], cards: [951, 788], troop: [1677, 730], circle: [908, 865], groom: [935, 915],
  brother: [868, 834], steth: [992, 800], candle: [792, 840], globe: [918, 753], trio: [967, 789], gold_heart: [803, 719], gold_heart2: [561, 435],
  phone_small: [631, 644], map_sheet: [635, 637], candle_branch: [571, 470],
};
/* screen point of a fractional position (fx, fy) on a sticker centred at (x, y) with width w */
const pt = (src: string, x: number, y: number, w: number, fx: number, fy: number): [number, number] => {
  const [W, H] = DIM[src];
  const h = (w * H) / W;
  return [x - w / 2 + fx * w, y - h / 2 + fy * h];
};

type From = "drop" | "pop" | "left" | "right" | "rise" | "fade";
export const Sticker: React.FC<{ src: string; x: number; y: number; w: number; at: number; rot?: number; from?: From; float?: number; out?: number; filter?: string; z?: number }> = ({
  src, x, y, w, at, rot = 0, from = "pop", float = 5, out = 0, filter, z }) => {
  const f = useCurrentFrame();
  const spr = useSpring();
  const p = from === "fade" ? ease(f, S(at), S(at + 1)) : spr(f, S(at));
  if (f < S(at)) return null;
  const q = 1 - p;
  const fl = Math.sin(f / 46 + x * 0.013) * float;
  let tx = 0, ty = 0, sc = 1, r = rot;
  if (from === "drop") { ty = -q * 520; r = rot - q * 9; }
  if (from === "pop") { sc = 0.6 + 0.4 * p; r = rot - q * 12; }
  if (from === "left") { tx = -q * 640; r = rot - q * 10; }
  if (from === "right") { tx = q * 640; r = rot + q * 10; }
  if (from === "rise") { ty = q * 260; sc = 0.9 + 0.1 * p; }
  const [W, H] = DIM[src];
  return (
    <Img src={staticFile(`punch/stk/${src}.png`)} style={{
      position: "absolute", left: x - w / 2, top: y - (w * H) / W / 2, width: w, zIndex: z,
      transform: `translate(${tx}px, ${ty + fl}px) rotate(${r}deg) scale(${sc})`,
      opacity: clamp01(p * 1.6) * (1 - out), filter,
    }} />
  );
};

/* gold doodle hearts drifting up around a point */
const FloatHearts: React.FC<{ x: number; y: number; at: number; n?: number; spread?: number; col?: string }> = ({ x, y, at, n = 10, spread = 360, col = "#E0B34A" }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const st = at + i * 0.35;
        const life = ((f / 60 - st) % 3.6 + 3.6) % 3.6;
        if (f / 60 < st) return null;
        const u = life / 3.6;
        const a = i * 2.4;
        const hx = x + Math.cos(a) * spread * (0.6 + 0.4 * ((i * 37) % 10) / 10) + Math.sin(f / 30 + i) * 10;
        const hy = y + Math.sin(a) * spread * 0.55 - u * 120;
        return <path key={i} d={heart(hx, hy, 1.1 + (i % 3) * 0.4)} fill={col} opacity={Math.sin(u * Math.PI) * 0.85} />;
      })}
    </g>
  );
};

/* hand-drawn ink ellipse that draws itself around something */
const InkCircle: React.FC<{ x: number; y: number; rx: number; ry: number; at: number; col?: string; rot?: number; dur?: number }> = ({ x, y, rx, ry, at, col = CORAL, rot = -6, dur = 0.8 }) => {
  const f = useCurrentFrame();
  const p = ease(f, S(at), S(at + dur));
  if (p <= 0) return null;
  const d = `M${x + rx} ${y} C${x + rx} ${y - ry * 1.1},${x - rx * 1.05} ${y - ry * 1.05},${x - rx} ${y + ry * 0.05} C${x - rx * 0.95} ${y + ry * 1.1},${x + rx * 1.1} ${y + ry},${x + rx * 1.02} ${y - ry * 0.2} L${x + rx * 0.9} ${y - ry * 0.55}`;
  return <path d={d} transform={`rotate(${rot} ${x} ${y})`} fill="none" stroke={col} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
};

/* serif caption strip at the bottom of the frame (open text, never boxed) */
const Caption: React.FC<{ at: number; y?: number; children: React.ReactNode; size?: number }> = ({ at, y = 968, children, size = 34 }) => {
  const f = useCurrentFrame();
  const p = ease(f, S(at), S(at + 0.6));
  return <div style={{ position: "absolute", left: 0, right: 0, top: y + (1 - p) * 16, textAlign: "center", fontFamily: SERIF, fontWeight: 800, fontSize: size, color: C.ink, opacity: p }}>{children}</div>;
};
const Hi: React.FC<{ f: number; a: number; b: number; children: React.ReactNode }> = ({ f, a, b, children }) => <Highlight p={ease(f, S(a), S(Math.max(a + 0.2, b)))} color={YELLOW}>{children}</Highlight>;
const Dot = () => <span style={{ color: SLATEB, fontWeight: 400 }}> • </span>;

/* ───────────────────────── ACT I ───────────────────────── */

/* 1 - Cold open: Punch hugging his plush, gold hearts, headline stamped on the right */
export const PunchScene01: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(1);
  const tP = w("passing"), tM = w("millions");
  const X = 560, Y = 560, WD = 700;
  const glow = ease(f, S(w("heart") - 0.4), S(w("heart") + 0.8)) * (1 - 0.5 * ease(f, S(tP), S(tP + 1.2)));
  return (
    <PShell n={1}>
      <Svg>
        <defs><radialGradient id="g1"><stop offset="0" stopColor={AMBER} stopOpacity={0.42} /><stop offset="0.6" stopColor="#FDE68A" stopOpacity={0.2} /><stop offset="1" stopColor="#FFF" stopOpacity={0} /></radialGradient></defs>
        <circle cx={X} cy={Y} r={470} fill="url(#g1)" opacity={glow} />
        <FloatHearts x={X} y={Y - 40} at={w("heart") - 0.2} n={12} spread={400} />
        {Array.from({ length: 40 }, (_, i) => {
          const a = i * 2.39996, st = tM - 0.2 + (i % 10) * 0.07;
          const p = clamp01((f / 60 - st) / 2.6);
          if (p <= 0) return null;
          const r = 380 + p * (520 + (i % 5) * 60);
          return <path key={i} d={heart(X + Math.cos(a) * r, Y + Math.sin(a) * r * 0.7, 1 + (i % 3) * 0.35)} fill={i % 4 ? COBALT : AMBER} opacity={(1 - p) * 0.7} />;
        })}
      </Svg>
      <Sticker src="hug" x={X} y={Y} w={WD} at={0.15} from="drop" rot={-2} filter={`saturate(${1 - 0.25 * ease(f, S(tP), S(tP + 1.2))})`} />
      <Kicker at={0.4} x={1010} y={190} text="Remembering Punch" tone="gold" />
      <Headline at={0.55} x={1010} y={235} size={82} stagger={0.14} lines={[[["How a Baby Monkey"]], [["& a Stuffed Toy"]], [["Touched the World", "gold"]]]} />
      <div style={{ position: "absolute", left: 1010, top: 548, width: 760, height: 16, transformOrigin: "left", transform: `scaleX(${ease(f, S(1.4), S(2.3))})`, background: YELLOW, borderRadius: 8, opacity: 0.9 }} />
      <Line at={w("smallest") - 0.1} x={1012} y={600} width={760} size={32} text={<i>Sometimes the smallest creatures leave the deepest mark on the human heart.</i>} />
      <div style={{ position: "absolute", left: 1012, top: 760, opacity: ease(f, S(tP - 0.2), S(tP + 0.8)), fontFamily: SERIF, color: SLATEB }}>
        <div style={{ fontSize: 50, fontWeight: 800, letterSpacing: 1, color: C.ink }}>Punch <span style={{ color: SLATEB }}>· 2025 – 2026</span></div>
        <div style={{ fontSize: 28, fontStyle: "italic" }}>a life that united millions of strangers</div>
      </div>
    </PShell>
  );
};

/* 2 - Japan map + heatwave thermometer, linked by an ink arrow and a serif date stamp */
export const PunchScene02: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(2);
  const X = 640, Y = 540, WD = 760;
  const [px, py] = pt("japan_thermo", X, Y, WD, 0.615, 0.58);
  const [tx, ty] = pt("japan_thermo", X, Y, WD, 0.84, 0.42);
  const tB = w("born"), tH = w("heatwaves");
  const heat = ease(f, S(w("punishing") - 0.5), S(tH + 0.5));
  return (
    <PShell n={2}>
      <Svg>
        <defs><radialGradient id="g2"><stop offset="0" stopColor={TERRA} stopOpacity={0.35} /><stop offset="1" stopColor="#FFF" stopOpacity={0} /></radialGradient></defs>
        <circle cx={tx} cy={ty + 90} r={260 * heat} fill="url(#g2)" />
      </Svg>
      <Sticker src="japan_thermo" x={X} y={Y} w={WD} at={0.1} from="pop" rot={-3} float={3} />
      <Svg>
        <Ripple x={px} y={py} col={CORAL} at={w("ichikawa") - 0.2} r={70} />
        {/* heat shimmer beside the thermometer */}
        {[0, 1, 2].map((i) => <path key={i} d={`M${tx + 70 + i * 30} ${ty + 160} c 14 -24, -14 -44, 0 -68 c 14 -24, -14 -44, 0 -68`} fill="none" stroke={TERRA} strokeWidth={4} strokeLinecap="round" opacity={heat * (0.5 + 0.5 * Math.sin(f / 8 + i * 2))} transform={`translate(0 ${-((f / 2 + i * 12) % 20)})`} />)}
        <InkArrow at={w("near") - 0.2} d={`M${px + 16} ${py + 40} C ${px + 70} ${py + 210}, 1080 ${py + 230}, 1165 ${py + 70}`} head={[1165, py + 70, -1.1]} />
      </Svg>
      <Kicker at={0.3} x={1180} y={180} text="Act I · A Lonely Beginning" tone="ink" />
      <Headline at={0.4} x={1180} y={225} size={76} lines={[[["His Name Was"]], [["Punch", "gold"]]]} />
      <Callout at={w("affectionately") - 0.1} x={1184} y={440} text={<>known as <span style={{ background: YELLOW, padding: "0 8px" }}>Punch-kun</span></>} tone="ink" size={44} sub="kun · a warm Japanese suffix for boys" />
      <div style={{ position: "absolute", left: 1184, top: 610, fontFamily: SERIF, color: C.ink, opacity: ease(f, S(tB - 0.2), S(tB + 0.5)) }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 96, letterSpacing: 2, lineHeight: 1, color: CORAL }}>JULY 26</div>
        <div style={{ fontSize: 40, fontWeight: 800 }}>2025</div>
      </div>
      <Caption at={w("zoo") - 0.3} y={880} size={38}>July 26, 2025<Dot />Ichikawa City Zoo<Dot /><Hi f={f} a={w("punishing")} b={tH + 0.4}>Record Heatwave</Hi></Caption>
    </PShell>
  );
};

/* 3 - Rejected at birth: lonely baby in the cool shadow while his mother walks away */
export const PunchScene03: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(3);
  const X = 900, Y = 500, WD = 1120;
  const [bx, by] = pt("abandon", X, Y, WD, 0.25, 0.6);
  const [mx, my] = pt("abandon", X, Y, WD, 0.72, 0.4);
  const cool = ease(f, S(w("rejected") - 0.3), S(w("alone") + 0.5));
  return (
    <PShell n={3}>
      <Svg>
        <defs><radialGradient id="g3"><stop offset="0" stopColor={SLATEB} stopOpacity={0.16} /><stop offset="1" stopColor="#FFF" stopOpacity={0} /></radialGradient></defs>
        <circle cx={bx} cy={by} r={420} fill="url(#g3)" opacity={cool} />
      </Svg>
      <Sticker src="abandon" x={X} y={Y} w={WD} at={0.1} from="fade" float={2} filter={`saturate(${1 - 0.35 * cool})`} />
      <Svg>
        {/* the mother's path away: dashed ink trail */}
        <InkArrow at={w("rejected")} d={`M${mx + 160} ${my + 150} C ${mx + 260} ${my + 140}, ${mx + 320} ${my + 120}, ${mx + 380} ${my + 90}`} head={[mx + 380, my + 90, -0.45]} col={SLATEB} />
        <InkCircle x={bx} y={by - 10} rx={210} ry={230} at={w("fragile") - 0.2} col={CORAL} />
        {/* shiver marks */}
        {[0, 1, 2].map((i) => <path key={i} d={`M${bx - 250 - i * 16} ${by - 90 + i * 50} q -10 10 0 20 q 10 10 0 20`} fill="none" stroke={COBALT} strokeWidth={3} strokeLinecap="round" opacity={ease(f, S(w("cling") - 0.4), S(w("cling"))) * (0.5 + 0.5 * Math.sin(f / 5 + i))} />)}
      </Svg>
      <Callout at={w("first-time") - 0.1} x={1480} y={220} text="first-time mother" tone="ink" size={36} sub="exhausted by the heat" />
      <Callout at={w("cling") - 0.2} x={bx + 70} y={by - 360} text="no warm fur to cling to" tone="blue" size={36} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 880, textAlign: "center", fontFamily: SERIF, fontWeight: 800, fontSize: 52, color: C.ink, opacity: ease(f, S(w("rejected") - 0.2), S(w("rejected") + 0.4)) }}>
        <span style={{ color: CORAL }}>Abandoned at Birth</span>
        <span style={{ opacity: ease(f, S(w("zookeepers") - 0.3), S(w("zookeepers") + 0.3)) }}><Dot /><Hi f={f} a={w("hand-raise") - 0.3} b={w("hand-raise") + 0.6}>Hand-Raised by Keepers</Hi></span>
      </div>
    </PShell>
  );
};

/* 4 - Enter the plush orangutan: gloved hands place it beside baby Punch */
export const PunchScene04: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(4);
  const X = 720, Y = 600, WD = 940;
  const [ox, oy] = pt("hands", X, Y, WD, 0.42, 0.4);
  const [bx, by] = pt("hands", X, Y, WD, 0.72, 0.55);
  const tO = w("offering"), tI = w("instantly");
  const glow = ease(f, S(tI - 0.4), S(tI + 1));
  return (
    <PShell n={4}>
      <Svg>
        <defs><radialGradient id="g4"><stop offset="0" stopColor="#FDE68A" stopOpacity={0.6} /><stop offset="1" stopColor="#FFF" stopOpacity={0} /></radialGradient></defs>
        <circle cx={X + 60} cy={Y} r={520 * (0.6 + 0.4 * glow)} fill="url(#g4)" opacity={glow} />
        <FloatHearts x={bx} y={by - 120} at={tI + 0.2} n={8} spread={260} />
      </Svg>
      <Sticker src="hands" x={X} y={Y} w={WD} at={tO - 0.9} from="drop" float={3} />
      <div style={{ position: "absolute", left: 160, top: 96, fontFamily: SERIF, fontSize: 34, color: C.ink, opacity: ease(f, S(w("grip") - 0.3), S(w("grip") + 0.3)) }}>
        <div style={{ fontStyle: "italic", color: SLATEB }}>Instinct: grip mother&apos;s fur to survive</div>
      </div>
      <div style={{ position: "absolute", left: 160, top: 150, fontFamily: SERIF, fontWeight: 800, fontSize: 40, color: SLATEB, opacity: ease(f, S(w("towels") - 0.4), S(w("towels"))) * (1 - 0.6 * ease(f, S(tO), S(tO + 0.6))) }}>
        <span style={{ position: "relative" }}>Rolled-up towels
          <svg width={330} height={40} style={{ position: "absolute", left: -10, top: 8 }}><path d="M4 26 C 90 14, 200 22, 322 10" stroke={CORAL} strokeWidth={6} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, S(w("before") - 0.1), S(w("before") + 0.4))} /></svg>
        </span>
      </div>
      <Svg>
        <InkArrow at={w("orangutan") - 0.1} d={`M1232 292 C 1120 280, ${ox + 120} ${oy - 170}, ${ox + 40} ${oy - 100}`} head={[ox + 40, oy - 100, 2.4]} col={TERRA} />
      </Svg>
      <Callout at={w("soft") - 0.1} x={1250} y={250} text="Soft IKEA Orangutan Plushie" tone="gold" size={46} sub="a soft, orange stand-in mother" />
      <Callout at={tI} x={1290} y={560} text="Instant Comfort" tone="ink" size={56} />
      <Line at={w("wrapped") - 0.2} x={1294} y={650} width={560} size={34} text={<>Punch wrapped his tiny arms around it —<br /><b style={{ color: C.ink }}><Hi f={f} a={w("refused")} b={w("go") + 0.4}>and refused to let go.</Hi></b></>} />
    </PShell>
  );
};

/* ───────────────────────── ACT II ───────────────────────── */

/* 5 - Harlow: wire "mother" with milk vs soft cloth mother */
export const PunchScene05: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(5);
  const tC = w("soft"), tF = w("food");
  const div = ease(f, S(w("harlow") - 0.2), S(w("harlow") + 0.8));
  const win = ease(f, S(tC), S(tC + 1));
  return (
    <PShell n={5}>
      <Kicker at={0.3} x={150} y={120} text="Act II · The Science of Attachment" tone="ink" />
      <Headline at={0.4} x={150} y={160} size={68} lines={[[["1950s Harry Harlow Study"]]]} />
      <Sticker src="wire" x={560} y={560} w={420} at={w("harlow") + 0.2} from="left" rot={-3} filter={`grayscale(${0.3 * win})`} out={0.35 * win} />
      <Sticker src="cloth" x={1340} y={560} w={460} at={w("harlow") + 0.6} from="right" rot={3} />
      <Svg>
        <path d={`M950 ${330} V ${330 + 470 * div}`} stroke={C.ink} strokeWidth={3} strokeDasharray="10 12" opacity={0.6} />
        <defs><radialGradient id="g5"><stop offset="0" stopColor="#FDE68A" stopOpacity={0.55} /><stop offset="1" stopColor="#FFF" stopOpacity={0} /></radialGradient></defs>
        <circle cx={1340} cy={560} r={330 * win} fill="url(#g5)" style={{ mixBlendMode: "multiply" }} />
      </Svg>
      <Callout at={tF - 0.2} x={560} y={830} text="wire + milk = food" tone="ink" size={38} align="center" sub="food alone" />
      <Callout at={tC} x={1340} y={830} text="soft cloth = comfort" tone="gold" size={38} align="center" sub="preferred · even without milk" />
      <Caption at={w("regulate") - 0.3} y={960} size={40}><Hi f={f} a={w("regulate")} b={w("world") + 0.3}>Soft Comfort Beats Fear</Hi></Caption>
    </PShell>
  );
};

/* 6 - Secure base: plush on the left, Punch exploring his branch, dashed exploration loops */
export const PunchScene06: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(6);
  const X = 960, Y = 590, WD = 1080;
  const [px, py] = pt("base", X, Y, WD, 0.22, 0.55);
  const [mx, my] = pt("base", X, Y, WD, 0.68, 0.4);
  const tB = w("buried"), tC = w("calmed");
  const glow = ease(f, S(tB - 0.3), S(tB + 0.6)) * (0.8 + 0.2 * Math.sin(f / 12));
  const loop = ease(f, S(tC), S(w("explore") + 0.6));
  return (
    <PShell n={6}>
      <Svg>
        <defs><radialGradient id="g6"><stop offset="0" stopColor="#FDE68A" stopOpacity={0.65} /><stop offset="1" stopColor="#FFF" stopOpacity={0} /></radialGradient></defs>
        <circle cx={px} cy={py} r={300} fill="url(#g6)" opacity={glow} />
      </Svg>
      <Sticker src="base" x={X} y={Y} w={WD} at={0.1} from="rise" float={3} />
      <Svg>
        {/* extra exploration loops: out from the plush, around the enclosure and home again */}
        <path d={`M${px + 120} ${py - 40} C ${px + 300} ${py - 380}, ${mx + 360} ${my - 380}, ${mx + 300} ${my - 60} C ${mx + 260} ${my + 220}, ${px + 400} ${py + 300}, ${px + 150} ${py + 80}`} fill="none" stroke={COBALT} strokeWidth={4} strokeDasharray="14 14" strokeDashoffset={-f * 1.2} pathLength={undefined} opacity={loop} />
        <circle cx={px + 150} cy={py + 80} r={10} fill={COBALT} opacity={loop} />
      </Svg>
      <Headline at={0.3} x={150} y={110} size={64} lines={[[["Psychological “Secure Base”"]]]} />
      <div style={{ position: "absolute", left: 150, top: 196, width: 860, height: 14, transformOrigin: "left", transform: `scaleX(${ease(f, S(w("secure") - 0.1), S(w("base") + 0.5))})`, background: YELLOW, borderRadius: 7 }} />
      <Callout at={w("frightened") - 0.1} x={px - 170} y={py + 300} text="frightened → buries face in plush" tone="gold" size={32} />
      <Callout at={w("borrowed") - 0.1} x={mx + 10} y={my - 340} text="borrowed courage" tone="blue" size={44} sub="step out · climb · explore" />
    </PShell>
  );
};

/* 7 - Going viral: map of Japan → phone with heart waves over the globe */
export const PunchScene07: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(7);
  const tL = w("love"), tW = w("weeks");
  const cities: [string, string, number, number][] = [["tokyo", "Tokyo", 1640, 330], ["mumbai", "Mumbai", 1700, 560], ["new", "New York", 1640, 790]];
  return (
    <PShell n={7}>
      <Sticker src="map_sheet" x={420} y={520} w={540} at={0.1} from="left" rot={-5} float={3} />
      <Sticker src="phone" x={1120} y={540} w={620} at={w("internet") - 0.6} from="pop" rot={4} />
      <Svg>
        {/* pulsing cobalt waves from the map to the phone */}
        {Array.from({ length: 4 }, (_, i) => {
          const u = ((f / 60 - w("posted")) * 0.6 + i / 4) % 1;
          if (f / 60 < w("posted")) return null;
          const r = 60 + u * 260;
          return <path key={i} d={`M${700 + r * 0.25} ${520 - r} A ${r} ${r} 0 0 1 ${700 + r * 0.25} ${520 + r}`} fill="none" stroke={COBALT} strokeWidth={6} strokeLinecap="round" opacity={(1 - u) * 0.8} />;
        })}
        <FloatHearts x={1120} y={420} at={tL - 0.1} n={12} spread={360} col="#F87171" />
        {cities.map(([k, , x, y], i) => {
          const t = w(k);
          const p = ease(f, S(t - 0.25), S(t + 0.3));
          return <g key={k} opacity={p}><path d={`M1380 540 Q ${(1380 + x) / 2} ${y - 60} ${x - 40} ${y}`} fill="none" stroke={COBALT} strokeWidth={3} strokeDasharray="8 8" pathLength={1} /><circle cx={x - 40} cy={y} r={9} fill={i === 0 ? CORAL : COBALT} /><Ripple x={x - 40} y={y} col={COBALT} at={t} r={30} /></g>;
        })}
      </Svg>
      {cities.map(([k, name, x, y]) => <div key={k} style={{ position: "absolute", left: x - 16, top: y - 26, fontFamily: DISPLAY, fontWeight: 700, fontSize: 40, color: C.ink, opacity: ease(f, S(w(k) - 0.2), S(w(k) + 0.3)) }}>{name}</div>)}
      <Headline at={0.3} x={150} y={110} size={60} lines={[[["Going Viral", "blue"], ["Worldwide"]]]} />
      <Callout at={w("dragging") - 0.1} x={160} y={860} text="dragging his oversized toy everywhere" tone="gold" size={32} />
      <Caption at={tW - 0.2} y={960} size={42}><Hi f={f} a={w("hashtag")} b={w("trended") + 0.4}>#HangInTherePunch</Hi><Dot /><span style={{ color: COBALT }}>Millions Watching Worldwide</span></Caption>
    </PShell>
  );
};

/* 8 - Why we felt it: pull-quote typography beside the "person ↔ Punch" mirror sticker */
export const PunchScene08: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(8);
  const tB = w("belong");
  const words: [string, number][] = [["noisy", w("noisy")], ["isolated", w("isolated")], ["digital", w("digital")]];
  return (
    <PShell n={8}>
      <Sticker src="mirror" x={1300} y={500} w={980} at={w("because") - 0.5} from="right" float={3} />
      <Svg>
        {/* gentle sound waves under the sticker */}
        {[0, 1, 2].map((i) => {
          let d = "";
          for (let x = 820; x <= 1800; x += 10) d += `${x === 820 ? "M" : "L"}${x} ${880 + i * 22 + Math.sin(x / 40 + f / 14 + i) * (10 - i * 3) * ease(f, S(w("watching") - 0.4), S(w("watching") + 0.6))}`;
          return <path key={i} d={d} fill="none" stroke={i === 1 ? COBALT : "#93C5FD"} strokeWidth={3} opacity={0.7} />;
        })}
      </Svg>
      <div style={{ position: "absolute", left: 150, top: 150, fontFamily: SERIF, fontSize: 210, lineHeight: 1, color: YELLOW, opacity: ease(f, S(0.2), S(0.8)) }}>“</div>
      <Line at={0.4} x={156} y={300} width={640} size={40} color={C.ink} text={<b>Why did a baby monkey strike such a raw nerve?</b>} />
      <div style={{ position: "absolute", left: 156, top: 450, display: "flex", gap: 22 }}>
        {words.map(([t, at]) => <span key={t} style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 46, letterSpacing: 2, textTransform: "uppercase", color: SLATEB, opacity: ease(f, S(at - 0.2), S(at + 0.2)), transform: `translateY(${(1 - ease(f, S(at - 0.2), S(at + 0.3))) * 20}px)` }}>{t}</span>)}
      </div>
      <div style={{ position: "absolute", left: 156, top: 560, width: 640, fontFamily: SERIF, fontWeight: 800, fontSize: 54, lineHeight: 1.18, color: C.ink, opacity: ease(f, S(w("mirrored") - 0.4), S(w("mirrored") + 0.2)) }}>
        In a lonely digital world, Punch mirrored our <Hi f={f} a={w("universal")} b={tB + 0.5}>need to belong</Hi>.
      </div>
    </PShell>
  );
};

/* 9 - Global outpouring: bundle of birthday cards, 2,500+ count, IKEA plush sold out */
export const PunchScene09: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(9);
  const spr = useSpring();
  const tS = w("sold");
  return (
    <PShell n={9}>
      {/* small cards fluttering in onto the pile */}
      <Svg>
        {Array.from({ length: 14 }, (_, i) => {
          const st = w("flooded") + i * 0.22;
          const p = clamp01((f / 60 - st) / 0.9);
          if (p <= 0) return null;
          const sx = 100 + ((i * 271) % 1100), sy = -120;
          const ex = 420 + ((i * 97) % 520), ey = 380 + ((i * 53) % 360);
          const x = sx + (ex - sx) * p, y = sy + (ey - sy) * (1 - (1 - p) * (1 - p));
          const r = (1 - p) * (i % 2 ? 160 : -160) + ((i * 13) % 30) - 15;
          return <g key={i} transform={`translate(${x} ${y}) rotate(${r})`} opacity={1 - ease(f, S(st + 1.4), S(st + 2))}><rect x={-46} y={-30} width={92} height={60} rx={4} fill="#FFFBEB" stroke="#B45309" strokeWidth={2} /><path d="M-46 -30 L0 6 L46 -30" fill="none" stroke="#B45309" strokeWidth={2} /><path d={heart(26, 14, 0.7)} fill={CORAL} /></g>;
        })}
      </Svg>
      <Sticker src="cards" x={680} y={560} w={760} at={w("handwritten") - 0.5} from="drop" rot={-4} />
      <Count at={w("two") - 0.1} dur={1.6} to={2500} suffix="+" x={1180} y={180} tone="gold" size={130} label="handwritten birthday cards & gifts" />
      <Sticker src="cloth" x={1500} y={680} w={320} at={w("ikea") - 0.3} from="pop" rot={6} filter={`grayscale(${0.45 * ease(f, S(tS), S(tS + 0.6))})`} />
      <div style={{ position: "absolute", left: 1300, top: 440, width: 400, textAlign: "center", fontFamily: SERIF, fontWeight: 800, fontSize: 36, color: C.ink, opacity: ease(f, S(w("ikea") - 0.2), S(w("ikea") + 0.3)) }}>IKEA orangutan plush</div>
      <div style={{ position: "absolute", left: 1500, top: 740, transform: `rotate(-12deg) scale(${1.6 - 0.6 * spr(f, S(tS))})`, opacity: clamp01(spr(f, S(tS)) * 1.5) }}>
        <Stamp at={tS} x={0} y={0} top="IKEA · GLOBALLY" big="SOLD OUT" col={CORAL} rot={0} size={64} />
      </div>
      <Caption at={w("exact") - 0.3} y={968} size={36}>“the exact stuffed orangutan Punch carried <Hi f={f} a={w("every")} b={w("day") + 0.3}>every day</Hi>”</Caption>
    </PShell>
  );
};

/* ───────────────────────── ACT III ───────────────────────── */

/* 10 - Facing the troop: Punch dragging his plush toward the older macaques */
export const PunchScene10: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(10);
  const X = 960, Y = 600, WD = 1560;
  const [kx, ky] = pt("troop", X, Y, WD, 0.27, 0.5);
  const [ax, ay] = pt("troop", X, Y, WD, 0.75, 0.42);
  const [tx, ty] = pt("troop", X, Y, WD, 0.11, 0.68);
  const tC = w("chased"), tR = w("running");
  return (
    <PShell n={10}>
      <Kicker at={0.3} x={150} y={120} text="Act III · Struggle, Growth & Triumph" tone="ink" />
      <Headline at={0.4} x={150} y={160} size={66} lines={[[["Punch’s Hardest Test"]]]} />
      <Sticker src="troop" x={X} y={Y} w={WD} at={0.2} from="rise" float={2} />
      <Svg>
        {/* tension marks from the troop */}
        {[0, 1, 2].map((i) => <path key={i} d={`M${950 - i * 8} ${300 + i * 52} l -64 ${-12 + i * 10}`} stroke={CORAL} strokeWidth={6} strokeLinecap="round" opacity={ease(f, S(tC - 0.2), S(tC + 0.2)) * (0.6 + 0.4 * Math.sin(f / 4 + i))} />)}
        <InkCircle x={ax} y={ay} rx={330} ry={210} at={w("troop") - 0.2} col={SLATEB} rot={3} />
        <InkArrow at={tR - 0.1} d={`M${kx + 10} ${ky - 190} C ${kx - 60} ${ky - 300}, ${tx + 60} ${ty - 300}, ${tx + 10} ${ty - 110}`} head={[tx + 10, ty - 110, 1.75]} col={CORAL} width={5} />
      </Svg>
      <Callout at={w("older") - 0.1} x={ax - 120} y={ay - 330} text="older monkeys chased him away" tone="coral" size={36} />
      <Callout at={w("companion") - 0.5} x={tx - 40} y={ty + 195} text="back to his stuffed companion" tone="gold" size={34} />
      <Caption at={w("introduced") - 0.2} y={975} size={38}>First Troop Introduction<Dot /><span style={{ color: CORAL }}>Facing Rejection</span></Caption>
    </PShell>
  );
};

/* 11 - Learning to let go: confident Punch in the emerald circle; plush-time bar shrinks week by week */
export const PunchScene11: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(11);
  const tG = w("gradually"), tF = w("flinching");
  const weeks = 8;
  const prog = ease(f, S(w("week") - 0.2), S(w("day") + 0.6));
  return (
    <PShell n={11}>
      <Sticker src="circle" x={560} y={560} w={720} at={0.15} from="pop" float={3} />
      <Headline at={0.4} x={1050} y={150} size={64} lines={[[["Building Independence"]], [["Day by Day", "emerald"]]]} />
      {/* week strip: hours with the plush shrink */}
      <div style={{ position: "absolute", left: 1056, top: 400, fontFamily: DISPLAY, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: SLATEB, opacity: ease(f, S(w("week") - 0.3), S(w("week"))) }}>DAYTIME WITH THE PLUSHIE</div>
      <Svg>
        {Array.from({ length: weeks }, (_, i) => {
          const p = clamp01(prog * weeks - i);
          const hgt = 230 * (1 - i / (weeks + 1.5));
          const x = 1060 + i * 88;
          return <g key={i} opacity={p}>
            <path d={`M${x} 700 L${x} ${700 - hgt * p} L${x + 54} ${700 - hgt * p} L${x + 54} 700`} fill={i < 3 ? TERRA : i < 6 ? AMBER : "#FDE68A"} stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />
            <text x={x + 27} y={736} textAnchor="middle" fontFamily="'BG Oswald', sans-serif" fontSize={22} fill={SLATEB}>W{i + 1}</text>
          </g>;
        })}
        <InkArrow at={tG + 0.4} d="M1080 440 C 1300 470, 1500 560, 1760 640" head={[1760, 640, 0.45]} col={EMERALD} />
      </Svg>
      <Line at={w("confidence") - 0.3} x={1056} y={780} width={720} size={34} text={<>The confidence to sit beside adult monkeys <b style={{ color: C.ink }}><Hi f={f} a={tF - 0.1} b={w("isolation") + 0.4}>without flinching</Hi></b>.</>} />
    </PShell>
  );
};

/* 12 - Grooming & acceptance under the cherry blossoms */
export const PunchScene12: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(12);
  const tG = w("grooming");
  return (
    <PShell n={12}>
      <Svg><Petals n={18} seed={4} op={0.8} /></Svg>
      <Sticker src="groom" x={1290} y={540} w={760} at={0.2} from="pop" float={4} />
      <Svg>
        <FloatHearts x={1290} y={360} at={w("trust") - 0.2} n={8} spread={300} />
        <InkCircle x={1372} y={402} rx={100} ry={88} at={tG - 0.1} col={EMERALD} />
      </Svg>
      <div style={{ position: "absolute", left: 150, top: 180, fontFamily: DISPLAY, fontWeight: 700, fontSize: 56, letterSpacing: 3, color: C.ink, opacity: ease(f, S(0.3), S(0.8)) }}>
        <Hi f={f} a={w("spring") - 0.1} b={w("2026") + 0.4}>SPRING 2026</Hi>
      </div>
      <Headline at={w("millions") - 0.4} x={150} y={280} size={78} lines={[[["Accepted Into"]], [["the Troop", "emerald"]]]} />
      <Callout at={tG} x={1060} y={130} text="grooming Punch’s fur" tone="emerald" size={36} />
      <Line at={w("ultimate") - 0.3} x={154} y={560} width={640} size={36} text={<>The <b style={{ color: C.ink }}>ultimate sign of trust</b> and social acceptance inside Japanese macaque society.</>} />
    </PShell>
  );
};

/* 13 - Gentle big brother: Punch hugging two smaller babies */
export const PunchScene13: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(13);
  return (
    <PShell n={13}>
      <Svg>
        <defs><radialGradient id="g13"><stop offset="0" stopColor="#FDE68A" stopOpacity={0.5} /><stop offset="1" stopColor="#FFF" stopOpacity={0} /></radialGradient></defs>
        <circle cx={620} cy={560} r={460 * ease(f, S(w("warmth") - 0.6), S(w("warmth") + 0.8))} fill="url(#g13)" />
        <FloatHearts x={620} y={450} at={w("gently") - 0.2} n={10} spread={340} />
      </Svg>
      <Sticker src="brother" x={620} y={560} w={720} at={0.2} from="pop" float={4} />
      <div style={{ position: "absolute", left: 1060, top: 200, fontFamily: SERIF, fontSize: 46, fontStyle: "italic", color: SLATEB, opacity: ease(f, S(0.4), S(1)) }}>From Abandoned Infant</div>
      <div style={{ position: "absolute", left: 1060, top: 268, height: 120, width: 4, background: C.ink, transformOrigin: "top", transform: `scaleY(${ease(f, S(w("stronger") - 0.3), S(w("stronger") + 0.5))})`, marginLeft: 20 }} />
      <Headline at={w("gently") - 0.3} x={1060} y={400} size={82} lines={[[["to Gentle"]], [["Protector", "gold"]]]} />
      <Line at={w("passing") - 0.3} x={1064} y={640} width={760} size={34} text={<>passing on the exact <b style={{ color: C.ink }}><Hi f={f} a={w("warmth")} b={w("missed") + 0.3}>warmth and protection</Hi></b> he had once missed.</>} />
    </PShell>
  );
};

/* ───────────────────────── ACT IV ───────────────────────── */

/* 14 - December 2026: stethoscope + heartbeat sticker, calendar flipping to DECEMBER 2026 */
export const PunchScene14: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(14);
  const spr = useSpring();
  const tD = w("december");
  const months = ["SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];
  const flip = clamp01((f / 60 - (tD - 1.1)) / 1.1);
  const mi = Math.min(3, Math.floor(flip * 3.99));
  const sad = ease(f, S(w("weak") - 0.4), S(w("infection") + 0.6));
  const tale = ease(f, S(w("fairy") - 0.3), S(w("fairy") + 0.3)) * (1 - ease(f, S(w("tragedy")), S(w("struck") + 0.3)));
  return (
    <PShell n={14}>
      <Svg>
        {Array.from({ length: 9 }, (_, i) => { const a = i * 0.7; const x = 1260 + Math.cos(a) * 430, y = 520 + Math.sin(a) * 330; return <path key={i} d={`M${x} ${y} l6 -18 l6 18 l18 6 l-18 6 l-6 18 l-6 -18 l-18 -6 Z`} fill={YELLOW} opacity={tale * (0.6 + 0.4 * Math.sin(f / 6 + i))} />; })}
      </Svg>
      <Sticker src="steth" x={1260} y={540} w={820} at={w("tragedy") - 0.3} from="pop" float={3} filter={`saturate(${1 - 0.4 * sad})`} />
      <Kicker at={0.3} x={150} y={120} text="Act IV · The Sudden Goodbye" tone="ink" />
      <Line at={0.5} x={154} y={170} width={820} size={34} text={<i>Just as his story seemed like a fairy tale…</i>} />
      {/* flipping calendar page */}
      {f / 60 > tD - 1.1 && (() => {
        const p = mi === 3 ? spr(f, S(tD - 0.1)) : 1;
        return (
          <div style={{ position: "absolute", left: 180, top: 330, width: 460, transform: `rotate(-4deg) scale(${0.8 + 0.2 * p})`, filter: "drop-shadow(0 12px 18px rgba(0,0,0,0.14))" }}>
            <div style={{ background: mi === 3 ? SLATEB : "#94A3B8", color: "#FFF", fontFamily: DISPLAY, fontWeight: 700, fontSize: 46, letterSpacing: 4, textAlign: "center", padding: "10px 0", borderRadius: "12px 12px 0 0" }}>{months[mi]}</div>
            <div style={{ background: "#FFF", textAlign: "center", fontFamily: DISPLAY, fontWeight: 700, fontSize: 150, color: C.ink, lineHeight: 1.15, borderRadius: "0 0 12px 12px", clipPath: "polygon(0 0,100% 0,100% 92%,94% 100%,86% 93%,76% 100%,64% 94%,52% 100%,40% 93%,28% 100%,16% 94%,6% 100%,0 93%)" }}>2026</div>
          </div>
        );
      })()}
      <Callout at={w("appetite") - 0.1} x={190} y={720} text="lost his appetite · grew weak" tone="ink" size={34} />
      <Caption at={w("parasitic") - 0.4} y={968} size={36}><Hi f={f} a={w("parasitic")} b={w("infection") + 0.5}>Sudden Parasitic Infection</Hi><Dot /><span style={{ color: SLATEB }}>Round-the-Clock Veterinary Care</span></Caption>
    </PShell>
  );
};

/* 15 - December 11, 2026: the plush, a lit candle and blossoms, in a soft twilight wash */
export const PunchScene15: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(15);
  const X = 960, Y = 470, WD = 600;
  const [cx, cy] = pt("candle", X, Y, WD, 0.65, 0.6);
  const dusk = ease(f, S(w("passed") - 0.6), S(w("passed") + 1.4));
  const flick = 1 + 0.08 * Math.sin(f / 3.3) + 0.05 * Math.sin(f / 1.7);
  return (
    <PShell n={15}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(71,85,105,0.10), rgba(226,232,240,0.0) 70%)", opacity: dusk }} />
      <Svg>
        <defs><radialGradient id="g15"><stop offset="0" stopColor="#FDE68A" stopOpacity={0.7} /><stop offset="0.5" stopColor="#FEF3C7" stopOpacity={0.3} /><stop offset="1" stopColor="#FFF" stopOpacity={0} /></radialGradient></defs>
        <circle cx={cx} cy={cy - 40} r={260 * flick} fill="url(#g15)" opacity={0.5 + 0.5 * dusk} />
        <Petals n={8} seed={9} op={0.5} />
      </Svg>
      <Sticker src="candle" x={X} y={Y} w={WD} at={0.2} from="fade" float={2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 820, textAlign: "center", fontFamily: SERIF, color: C.ink }}>
        <div style={{ fontSize: 66, fontWeight: 800, letterSpacing: 1, opacity: ease(f, S(w("december") - 0.3), S(w("december") + 0.5)) }}>December 11, 2026</div>
        <div style={{ fontSize: 34, fontStyle: "italic", color: SLATEB, marginTop: 6, opacity: ease(f, S(w("sixteen") - 0.3), S(w("sixteen") + 0.5)) }}>
          Age 16 Months<span style={{ opacity: ease(f, S(w("tribute") - 0.3), S(w("tribute") + 0.5)) }}> · A Peaceful Goodbye</span>
        </div>
      </div>
      <Callout at={w("placed") - 0.2} x={250} y={330} text="his beloved plushie" tone="gold" size={36} sub="beside him one final time" />
      <Svg><InkArrow at={w("placed")} d="M520 400 C 600 420, 650 450, 700 480" head={[700, 480, 0.55]} col={TERRA} /></Svg>
    </PShell>
  );
};

/* 16 - The world mourns: globe ringed with candles + candle & blossom sticker, golden light arcs */
export const PunchScene16: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(16);
  const tF = w("flowers");
  return (
    <PShell n={16}>
      <Sticker src="globe" x={1220} y={500} w={860} at={0.2} from="pop" float={3} />
      <Sticker src="candle_branch" x={420} y={520} w={480} at={w("grief") - 0.4} from="left" rot={-4} />
      <Svg>
        {/* soft golden light arcs from the globe to the candle */}
        {[0, 1, 2].map((i) => {
          const p = ease(f, S(w("outpouring") + i * 0.3), S(w("outpouring") + 1.2 + i * 0.3));
          return <path key={i} d={`M${880} ${380 + i * 110} Q ${720} ${260 + i * 120} ${640} ${430 + i * 60}`} fill="none" stroke="#F59E0B" strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={0.75} />;
        })}
        {/* flowers arriving: falling white blossoms */}
        {Array.from({ length: 16 }, (_, i) => {
          const st = tF - 0.3 + i * 0.12;
          const p = clamp01((f / 60 - st) / 1.6);
          if (p <= 0) return null;
          const x = 300 + ((i * 211) % 1400), y = -40 + p * (820 + (i % 4) * 30);
          return <g key={i} transform={`translate(${x} ${y}) rotate(${f * 2 + i * 40})`} opacity={1 - ease(f, S(st + 1.3), S(st + 1.9))}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-9} rx={6} ry={10} fill="#FFFFFF" stroke="#D6D3D1" strokeWidth={1.2} transform={`rotate(${a})`} />)}<circle r={4} fill={YELLOW} /></g>;
        })}
      </Svg>
      <Headline at={0.3} x={150} y={110} size={62} lines={[[["The World Mourns"]]]} />
      <Callout at={tF - 0.1} x={170} y={780} text="thousands of flowers" tone="gold" size={36} sub="arriving at Ichikawa Zoo" />
      <Caption at={w("memorial") - 0.6} y={968} size={36}>Global Tributes<Dot /><Hi f={f} a={w("memorial") - 0.2} b={w("2027") + 0.4}>Ichikawa Zoo Public Memorial</Hi> <span style={{ color: SLATEB, fontWeight: 500 }}>· early 2027</span></Caption>
    </PShell>
  );
};

/* 17 - What Punch taught us: golden heart + three takeaways under the heart / hands / sprout sticker */
export const PunchScene17: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(17);
  const X = 1250, Y = 470, WD = 820;
  const items: [string, string, number, number][] = [["1. Comfort", "Heals", 0.18, w("comfort")], ["2. Vulnerability", "Connects", 0.5, w("fragile")], ["3. Resilience", "Grows", 0.81, w("grow")]];
  return (
    <PShell n={17}>
      <Sticker src="gold_heart2" x={420} y={560} w={520} at={0.2} from="pop" float={4} />
      <Sticker src="trio" x={X} y={Y} w={WD} at={w("truth") - 0.8} from="rise" float={2} />
      <Headline at={0.3} x={150} y={120} size={60} lines={[[["What Punch Taught Us"]]]} />
      <Line at={w("sixteen") - 0.2} x={154} y={205} width={700} size={30} text={<i>In just sixteen short months…</i>} />
      {items.map(([a, b, fx, t], i) => {
        const [x] = pt("trio", X, Y, WD, fx, 0.9);
        const p = ease(f, S(t - 0.4), S(t + 0.2));
        return (
          <div key={i} style={{ position: "absolute", left: x - 150, width: 300, top: 840, textAlign: "center", opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
            <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 34, color: [CORAL, TERRA, EMERALD][i], letterSpacing: 1 }}>{a}</div>
            <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 42, color: C.ink }}><Hi f={f} a={t} b={t + 0.6}>{b}</Hi></div>
          </div>
        );
      })}
      <Line at={w("luxury") - 0.3} x={154} y={850} width={560} size={30} text={<>“Emotional comfort isn’t a luxury.”</>} />
    </PShell>
  );
};

/* 18 - Closing tribute: golden heart sticker, RIP type, lift at 11 s for end-screen cards with logo + Like & Subscribe */
export const PunchScene18: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(18);
  const spr = useSpring();
  const lift = ease(f, S(11), S(12.6), 0, -200);
  const lp = ease(f, S(11), S(12.6));
  const ls = spr(f, S(11.6));
  const tT = w("thanks"), tS = w("share");
  const fadeOut = 1 - ease(f, S(18.3), S(19));
  return (
    <PShell n={18}>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${-85 * lp}px) scale(${1 - 0.5 * lp})`, transformOrigin: "960px 270px", opacity: fadeOut }}>
        <Svg><FloatHearts x={960} y={250} at={0.6} n={8} spread={300} /></Svg>
        <Sticker src="gold_heart" x={1075} y={255} w={380} at={0.2} from="pop" float={3} />
        <Sticker src="hug" x={835} y={290} w={330} at={0.5} from="pop" rot={-4} float={4} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${lift}px)`, opacity: fadeOut }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 500, textAlign: "center", opacity: ease(f, S(w("rest") - 0.3), S(w("rest") + 0.4)) }}>
          <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 80, color: C.ink, lineHeight: 1.1 }}>Rest in Peace, <Highlight p={ease(f, S(w("sweet")), S(w("punch") + 0.6))} color={YELLOW}>Sweet Punch</Highlight></div>
          <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 44, letterSpacing: 6, color: SLATEB, marginTop: 8 }}>2025 – 2026</div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 730, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 40, color: C.ink, opacity: ease(f, S(tT - 0.2), S(tT + 0.5)) * (1 - ease(f, S(10.8), S(11.4))) }}>Thanks for watching</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 795, textAlign: "center", fontFamily: SERIF, fontSize: 32, color: SLATEB, opacity: ease(f, S(tS - 0.3), S(tS + 0.4)) * (1 - ease(f, S(10.8), S(11.4))) }}>
          Share a tribute or a <span style={{ color: "#F43F5E" }}>♥</span> for Punch in the comments below
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 770, display: "flex", justifyContent: "center", alignItems: "center", gap: 34, opacity: clamp01(ls * 1.4), transform: `scale(${0.8 + 0.2 * ls})` }}>
          <Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 150, height: 150 }} />
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <svg width={56} height={56} viewBox="0 0 44 44"><path d="M6 20 H13 V38 H6 Z M13 20 L20 6 C24 5,27 8,25 13 L23 18 H35 C38 18,40 21,39 24 L36 35 C35 37,33 38,31 38 H13" fill="#FDE68A" stroke={TERRA} strokeWidth={2.6} strokeLinejoin="round" /></svg>
              <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 64, color: C.ink, letterSpacing: 1 }}>LIKE <span style={{ color: SLATEB, fontSize: 48 }}>&</span> <span style={{ background: "#DC2626", color: "#FFF", padding: "0 18px", borderRadius: 10 }}>SUBSCRIBE</span></span>
            </div>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 28, color: SLATEB, marginTop: 6 }}>for more stories that move the world</div>
          </div>
        </div>
      </div>
    </PShell>
  );
};

export const _stk = [SAGE];
