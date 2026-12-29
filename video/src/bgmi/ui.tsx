import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { Background, C, DISPLAY, GRAD, HAND, Logo, MONO, S, SANS, SERIF, Wash, breath, ease, gradText, jitter, lin, torn, useSpring, wordFinder } from "./kit";
import { WORDS } from "./words";

/* Shared editorial building blocks for BGMI scenes 2-26: open-canvas typography, hairlines and soft washes only (no boxes). */
export { C, DISPLAY, GRAD, HAND, MONO, S, SANS, SERIF, Wash, ease, gradText, jitter, lin, torn, useSpring };
export const EMERALD = "#059669", CORAL = "#DC2626", SAFFRON = "#EA580C", COBALT = "#2563EB", SLATE = "#4B5563", YELLOW = "#FACC15";
export const WASH = { gold: "rgba(254,243,199,0.95)", blue: "rgba(219,234,254,0.95)", coral: "rgba(254,226,226,0.95)", emerald: "rgba(209,250,229,0.95)", slate: "rgba(226,232,240,0.9)" };
export type Tone = "gold" | "blue" | "coral" | "emerald" | "ink";
export const TONE: Record<Tone, { col: string; g?: string; wash: string; hi: string }> = {
  gold: { col: "#EA580C", wash: WASH.gold, hi: "rgba(250,204,21,0.92)" },
  blue: { col: "#2563EB", wash: WASH.blue, hi: "rgba(250,204,21,0.92)" },
  coral: { col: "#DC2626", wash: WASH.coral, hi: "rgba(250,204,21,0.92)" },
  emerald: { col: "#059669", wash: WASH.emerald, hi: "rgba(250,204,21,0.92)" },
  ink: { col: C.ink, wash: WASH.slate, hi: "rgba(250,204,21,0.92)" },
};
const hash = (t: string) => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 9973; return h; };
/* highlighter swipe (rough-edged marker stroke) behind inline content */
const HL = "polygon(0% 18%, 4% 10%, 20% 14%, 40% 8%, 62% 13%, 80% 7%, 97% 12%, 100% 30%, 98% 70%, 100% 88%, 82% 93%, 60% 88%, 38% 94%, 18% 89%, 3% 93%, 1% 70%)";
export const Highlight: React.FC<{ p: number; color: string; children: React.ReactNode }> = ({ p, color, children }) => (
  <span style={{ position: "relative", display: "inline-block" }}>
    <span style={{ position: "absolute", left: "-4%", right: "-4%", top: "16%", bottom: "4%", background: color, clipPath: HL, transformOrigin: "0 50%", transform: `scaleX(${p}) rotate(-1deg)`, mixBlendMode: "multiply" }} />
    <span style={{ position: "relative" }}>{children}</span>
  </span>
);
export const toneText = (t: Tone): React.CSSProperties => ({ color: TONE[t].col });

/* word timing for scene n: w("ban") -> seconds; exact(token) for spelled-out acronyms */
export const useWords = (n: number) => {
  const ws = WORDS[n];
  const w = wordFinder(ws);
  const exact = (tok: string, k = 0, fb = 5) => { const m = ws.filter((x) => x.w === tok); return m[k] ? m[k].s : fb; };
  return { w, exact, end: ws.length ? ws[ws.length - 1].e : 17 };
};

export const dash = (len: number, q: number) => ({ strokeDasharray: len, strokeDashoffset: len * (1 - Math.max(0, Math.min(1, q))) });
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const pseudo = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* scene frame: background, breath fade, slow camera push, 3D tilt drift, logo, narration */
export const Shell: React.FC<{ n: number; warm?: [number, number]; cool?: [number, number]; children: React.ReactNode; dir?: string; flow?: boolean; bloom?: boolean }> = ({ n, warm, cool, children, dir = "bgmi", flow, bloom }) => {
  const f = useCurrentFrame();
  const push = 1 + ease(f, 0, S(19), 0, 0.045);
  return (
    <AbsoluteFill>
      <Background scene={n} warm={warm} cool={cool} flow={flow} bloom={bloom} />
      <AbsoluteFill style={{ opacity: breath(f), transform: `scale(${push})` }}>{children}</AbsoluteFill>
      <Logo instant />
      <Audio src={staticFile(`${dir}/s${String(n).padStart(2, "0")}.wav`)} />
    </AbsoluteFill>
  );
};

/* typewriter kicker: characters type on, with a stamped rule */
export const Kicker: React.FC<{ at: number; text: string; x: number; y: number; tone?: Tone; align?: "left" | "center" }> = ({ at, text, x, y, tone = "gold", align = "left" }) => {
  const f = useCurrentFrame();
  const n = Math.floor(lin(f, S(at), S(at + 0.04 * text.length + 0.1)) * text.length);
  const p = ease(f, S(at), S(at + 0.6));
  const col = TONE[tone].col;
  return (
    <div style={{ position: "absolute", left: align === "center" ? 0 : x, right: align === "center" ? 0 : undefined, top: y, display: "flex", justifyContent: align === "center" ? "center" : "flex-start", alignItems: "center", gap: 14, opacity: p }}>
      <div style={{ width: 46 * p, height: 3, background: col }} />
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 30, fontWeight: 700, letterSpacing: 0.5, color: col, whiteSpace: "pre" }}>
        {text.slice(0, n)}
      </div>
    </div>
  );
};

/* headline: words rise from behind a mask, one by one. A segment is [text, tone]. */
export type Seg = [string, Tone?];
export const Headline: React.FC<{ at: number; lines: Seg[][]; x: number; y: number; size?: number; align?: "left" | "center"; stagger?: number; weight?: number; width?: number }> = ({
  at, lines, x, y, size = 78, align = "left", stagger = 0.09, weight = 700, width }) => {
  const f = useCurrentFrame();
  const sz = size * 1.02;
  let k = 0;
  return (
    <div style={{ position: "absolute", left: align === "center" ? 0 : x, right: align === "center" ? 0 : undefined, top: y, width }}>
      {lines.map((ln, li) => (
        <div key={li} style={{ display: "flex", flexWrap: "nowrap", justifyContent: align === "center" ? "center" : "flex-start", gap: sz * 0.22, height: sz * 1.2, overflow: "hidden" }}>
          {ln.flatMap(([txt, tone]) => txt.split(" ").map((wd) => {
            const t0 = at + stagger * k; k++;
            const p = ease(f, S(t0), S(t0 + 0.7));
            const hp = ease(f, S(t0 + 0.45), S(t0 + 0.95));
            const word = <span style={{ fontFamily: DISPLAY, fontWeight: weight, fontSize: sz, lineHeight: 1.12, letterSpacing: 0, color: C.ink, textTransform: "none" }}>{wd}</span>;
            return <span key={k} style={{ display: "inline-block", transform: `translateY(${(1 - p) * sz * 1.25}px)` }}>{tone ? <Highlight p={hp} color={TONE[tone].hi}>{word}</Highlight> : word}</span>;
          }))}
        </div>
      ))}
    </div>
  );
};

/* body line that fades/slides in */
export const Line: React.FC<{ at: number; x: number; y: number; text: React.ReactNode; size?: number; color?: string; width?: number; align?: "left" | "center" }> = ({ at, x, y, text, size = 30, color = C.slate, width, align = "left" }) => {
  const f = useCurrentFrame();
  const p = ease(f, S(at), S(at + 0.9));
  return <div style={{ position: "absolute", left: align === "center" ? 0 : x, right: align === "center" ? 0 : undefined, top: y + (1 - p) * 24, width, opacity: p, textAlign: align, fontFamily: SERIF, fontSize: size * 1.02, fontWeight: 500, color: color === C.slate ? "#374151" : color, lineHeight: 1.36 }}>{text}</div>;
};

/* editorial callout: serif text, never boxed; an ink underline draws itself beneath it and a small hand-drawn arrow points in */
export const Callout: React.FC<{ at: number; x: number; y: number; text: React.ReactNode; tone?: Tone; size?: number; sub?: string; align?: "left" | "center" | "right"; leader?: number }> = ({
  at, x, y, text, tone = "gold", size = 40, sub, align = "left" }) => {
  const f = useCurrentFrame();
  const spr = useSpring();
  const s = spr(f, S(at));
  const u = ease(f, S(at + 0.25), S(at + 1));
  const seed = hash(typeof text === "string" ? text : String(x + y));
  const [jx, jy, jr] = jitter(f, seed, 0.7, 5);
  const tx = align === "center" ? "-50%" : align === "right" ? "-100%" : "0";
  const fs = size * 0.86;
  const col = TONE[tone].col;
  const wob = (seed % 5) - 2;
  return (
    <div style={{ position: "absolute", left: x + jx, top: y + jy, transform: `translate(${tx}, ${(1 - s) * 34}px) rotate(${jr * 0.6}deg)`, opacity: Math.min(1, s * 1.5), textAlign: align === "center" ? "center" : align }}>
      <div style={{ position: "relative", display: "inline-block" }}>
        <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: fs, letterSpacing: -0.2, whiteSpace: "nowrap", color: tone === "ink" ? C.ink : col, lineHeight: 1.12 }}>{text}</div>
        <div style={{ position: "absolute", left: 0, bottom: -12, width: `${u * 100}%`, height: 18, overflow: "hidden" }}>
          <svg width={2000} height={18} viewBox="0 0 2000 18" style={{ display: "block" }}>
            <path d={`M2 ${9 + wob} C 400 ${4 - wob}, 900 ${14 + wob}, 1400 ${8} S 1800 ${6 + wob}, 2000 9`} fill="none" stroke={col} strokeWidth={3.4} strokeLinecap="round" />
          </svg>
        </div>
      </div>
      {sub && <div style={{ marginTop: 14, fontFamily: MONO, fontSize: 19, fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase", color: "#4B5563", whiteSpace: "nowrap", opacity: u }}>{sub}</div>}
    </div>
  );
};

export const Count: React.FC<{ at: number; dur?: number; to: number; x: number; y: number; prefix?: string; suffix?: string; tone?: Tone; size?: number; label?: string; align?: "left" | "center" }> = ({
  at, dur = 1.8, to, x, y, prefix = "", suffix = "", tone = "gold", size = 120, label, align = "left" }) => {
  const f = useCurrentFrame();
  const p = ease(f, S(at), S(at + dur));
  const v = Math.round(to * p);
  const txt = `${prefix}${to.toLocaleString("en-US")}${suffix}`;
  const sz = size * 1.1;
  const wEst = txt.length * sz * 0.5 + 40, hEst = sz * 0.95;
  const ring = ease(f, S(at + dur * 0.7), S(at + dur * 0.7 + 0.7));
  const col = TONE[tone].col;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: align === "center" ? "translateX(-50%)" : undefined, textAlign: align, opacity: lin(f, S(at), S(at + 0.3)) }}>
      <svg width={wEst + 60} height={hEst + 40} style={{ position: "absolute", left: align === "center" ? "50%" : -30, top: -14, transform: align === "center" ? "translateX(-50%)" : undefined, overflow: "visible" }}>
        <path d={`M ${wEst * 0.1 + 30} ${hEst * 0.12 + 14} C ${wEst * 0.5} ${-4}, ${wEst + 60} ${hEst * 0.05}, ${wEst + 50} ${hEst * 0.55 + 20} S ${wEst * 0.6} ${hEst + 44}, ${wEst * 0.2} ${hEst + 26} S ${4} ${hEst * 0.25 + 10}, ${wEst * 0.42} ${10}`}
          fill="none" stroke={C.ink} strokeWidth={4} strokeLinecap="round" opacity={0.8} strokeDasharray={2 * (wEst + hEst) * 1.4} strokeDashoffset={2 * (wEst + hEst) * 1.4 * (1 - ring)} />
      </svg>
      <div style={{ position: "relative", fontFamily: DISPLAY, fontWeight: 700, fontSize: sz, letterSpacing: 0, lineHeight: 1.05, fontVariantNumeric: "tabular-nums", color: col }}>{prefix}{v.toLocaleString("en-US")}{suffix}</div>
      {label && <div style={{ position: "relative", marginTop: 8, fontFamily: MONO, fontSize: 22, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", color: "#374151", opacity: lin(f, S(at + 0.5), S(at + 1.1)) }}>{label}</div>}
    </div>
  );
};

/* a full-canvas svg layer */
export const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => {
  const f = useCurrentFrame();
  const [jx, jy, jr] = jitter(f, 17, 1.1, 5); // 12 fps stop-motion micro-wiggle on the cut-out layer
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, overflow: "visible", filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.12))", translate: `${jx}px ${jy}px`, rotate: `${jr * 0.15}deg`, ...style }}>{children}</svg>
  );
};

/* expanding ripple rings (beacons, pulses) */
export const Ripple: React.FC<{ x: number; y: number; col: string; at: number; r?: number; period?: number; n?: number }> = ({ x, y, col, at, r = 60, period = 90, n = 3 }) => {
  const f = useCurrentFrame();
  const on = ease(f, S(at), S(at + 0.6));
  if (on <= 0) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => { const q = (((f - S(at)) / period + i / n) % 1 + 1) % 1; return <circle key={i} cx={x} cy={y} r={6 + q * r} fill="none" stroke={col} strokeWidth={3 * (1 - q) + 0.6} opacity={on * (1 - q) * 0.8} />; })}
      <circle cx={x} cy={y} r={7 * on} fill={col} />
    </g>
  );
};

/* simple person silhouette (head + shoulders), used for crowds, players and families */
export const Person: React.FC<{ x: number; y: number; s?: number; col?: string; op?: number }> = ({ x, y, s = 1, col = C.ink, op = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    <circle cx={0} cy={-46} r={16} fill={col} />
    <path d="M-30 0 C-30 -24,-16 -28,0 -28 C16 -28,30 -24,30 0 Z" fill={col} />
  </g>
);

/* smartphone line silhouette (rounded, 2.5D tilt applied by caller) */
export const Phone: React.FC<{ x: number; y: number; s?: number; children?: React.ReactNode; stroke?: string; fill?: string }> = ({ x, y, s = 1, children, stroke = C.ink, fill = "#FFFFFF" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-70} y={-140} width={140} height={280} rx={24} fill={fill} stroke={stroke} strokeWidth={5} style={{ filter: "drop-shadow(0 20px 30px rgba(15,23,42,0.10))" }} />
    <rect x={-22} y={-128} width={44} height={8} rx={4} fill={stroke} opacity={0.8} />
    {children}
  </g>
);

/* headset line icon */
export const Headset: React.FC<{ x: number; y: number; s?: number; col?: string; p?: number }> = ({ x, y, s = 1, col = C.ink, p = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={col} strokeWidth={6} strokeLinecap="round">
    <path d="M-40 10 C-40 -40,40 -40,40 10" style={dash(140, p)} />
    <path d="M-46 6 v26 M46 6 v26" strokeWidth={14} style={dash(30, p * 1.5 - 0.3)} />
    <path d="M40 34 C40 54,20 60,6 60" style={dash(50, p * 1.6 - 0.6)} />
    <circle cx={2} cy={60} r={4} fill={col} opacity={clamp01(p * 2 - 1)} />
  </g>
);

/* ---------- simplified India outline (lon, lat), stylised for motion graphics ---------- */
const INDIA: [number, number][] = [
  [68.2, 23.7], [70.0, 22.9], [70.2, 20.9], [72.6, 21.2], [72.8, 19.0], [73.4, 16.4], [74.6, 13.4], [75.4, 11.6], [76.3, 9.5], [77.5, 8.1], [78.2, 8.9],
  [79.3, 10.3], [79.9, 11.6], [80.3, 13.2], [80.1, 15.4], [81.3, 16.3], [82.4, 17.0], [84.8, 19.2], [86.4, 20.0], [87.0, 21.5], [88.9, 21.7],
  [88.7, 24.2], [88.2, 26.3], [89.9, 26.2], [90.1, 25.3], [92.0, 25.1], [92.2, 24.0], [92.6, 22.4], [93.4, 22.9], [94.3, 24.1], [95.1, 25.9],
  [96.2, 27.2], [97.3, 28.1], [96.0, 29.3], [94.5, 29.2], [92.0, 27.8], [89.9, 26.9], [88.8, 28.0], [88.1, 27.4], [88.0, 26.5], [85.0, 26.6],
  [84.1, 27.5], [83.3, 27.4], [81.1, 28.4], [80.1, 28.8], [80.3, 30.2], [79.0, 31.2], [78.7, 32.5], [79.4, 32.9], [78.9, 34.3], [77.8, 35.5],
  [76.0, 35.9], [75.0, 36.6], [74.2, 35.1], [73.8, 34.3], [74.2, 33.0], [74.6, 32.5], [75.3, 32.2], [74.5, 31.0], [73.9, 30.0], [73.2, 29.4],
  [72.3, 28.0], [70.8, 27.7], [70.0, 26.6], [70.2, 25.0], [69.0, 24.3],
];
export type Geo = (lon: number, lat: number) => [number, number];
export const geo = (ox: number, oy: number, k: number): Geo => (lon, lat) => [ox + (lon - 68) * k, oy + (37 - lat) * k * 1.06];
export const indiaPath = (g: Geo) => INDIA.map(([lo, la], i) => { const [x, y] = g(lo, la); return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`; }).join(" ") + "Z";
export const CITY = { delhi: [77.2, 28.6], mumbai: [72.9, 19.1], bengaluru: [77.6, 13.0], shillong: [91.9, 25.6], kolkata: [88.4, 22.6], chennai: [80.3, 13.1], hyderabad: [78.5, 17.4], pune: [73.9, 18.5], jaipur: [75.8, 26.9], lucknow: [80.9, 26.8], patna: [85.1, 25.6], guwahati: [91.7, 26.1] } as const;
export const IndiaMap: React.FC<{ g: Geo; p: number; fill?: string; stroke?: string; fillA?: number; id?: string }> = ({ g, p, fill = "#FEF3C7", stroke = C.gold, fillA = 0.55, id = "in" }) => {
  /* paper-cutout map: white cut margin, pale paper tint, halftone dot shading, torn ink outline */
  const op = clamp01(p * 1.6 - 0.6);
  const d = indiaPath(g);
  return (
    <g>
      <defs>
        <pattern id={`${id}H`} width={11} height={11} patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
          <circle cx={5.5} cy={5.5} r={2.1} fill={stroke} opacity={0.42} />
        </pattern>
        <linearGradient id={`${id}F`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={fill} /><stop offset="1" stopColor="#FFFFFF" /></linearGradient>
        <filter id={`${id}T`} x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves={2} seed={4} /><feDisplacementMap in="SourceGraphic" scale={4} /></filter>
      </defs>
      <g opacity={op} filter={`url(#${id}T)`}>
        <path d={d} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={18} strokeLinejoin="round" />
        <path d={d} fill={`url(#${id}F)`} opacity={Math.min(1, fillA * 1.6)} />
        <path d={d} fill={`url(#${id}H)`} />
      </g>
      <path d={d} fill="none" stroke={C.ink} strokeWidth={3} strokeLinejoin="round" style={dash(3200, p)} />
    </g>
  );
};

/* curved arc between two points (quadratic, bowed upward) */
export const arcD = (a: [number, number], b: [number, number], bow = 0.3) => {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1];
  return `M${a[0]} ${a[1]} Q${mx + dy * bow} ${my - Math.abs(dx) * bow} ${b[0]} ${b[1]}`;
};
export const qPoint = (a: [number, number], b: [number, number], bow: number, t: number): [number, number] => {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1];
  const c: [number, number] = [mx + dy * bow, my - Math.abs(dx) * bow];
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
};

/* red editorial ink stamp that slams in (scale 1.7 -> 1) */
export const Stamp: React.FC<{ at: number; x: number; y: number; top: string; big: string; rot?: number; col?: string; size?: number }> = ({ at, x, y, top, big, rot = -9, col = "#DC2626", size = 64 }) => {
  const f = useCurrentFrame();
  const st = useSpring()(f, S(at - 0.15));
  if (st <= 0.001) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${1.7 - 0.7 * st})`, opacity: clamp01(st * 2), border: `6px solid ${col}`, outline: `2px solid ${col}`, outlineOffset: 6, borderRadius: 10, padding: "10px 24px", textAlign: "center", color: col, background: "rgba(255,255,255,0.55)", whiteSpace: "nowrap" }}>
      <div style={{ fontFamily: MONO, fontSize: size * 0.32, fontWeight: 700, letterSpacing: 4 }}>{top}</div>
      <div style={{ fontFamily: DISPLAY, fontSize: size, fontWeight: 700, letterSpacing: 4, lineHeight: 1.02 }}>{big}</div>
    </div>
  );
};
