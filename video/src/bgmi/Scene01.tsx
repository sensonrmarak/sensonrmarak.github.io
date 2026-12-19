import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import words from "../../public/bgmi/s01_words.json";
import { Background, C, DISPLAY, GRAD, Logo, S, SERIF, breath, ease, jitter, useSpring, wordFinder } from "./kit";

/* Scene 1 (0:00-0:19) - Cold open hook, editorial / no-box art direction.
   A saffron-gold brushstroke sweeps the canvas behind a crosshair, the headline rises word by word on a 3D-tilted plane,
   the subtitle unfurls between hairline rules, a gold scope locks onto "BGMI" as it is spoken, and three open-type
   keywords with hand-drawn vector glyphs bloom on "nationwide ban", "rebuild" and "psychological". Done by 18 s, then a 1 s breath. */
type Wd = { w: string; s: number };
const W = words.words as Wd[];
const w = wordFinder(words.words);
const tBGMI = (W.find((x) => x.w === "B") || { s: 11.4 }).s;
const KEYS = [
  { t: w("nationwide"), text: "A Nationwide Ban", g: GRAD.coral, col: C.err, wash: "rgba(254,226,226,0.9)", icon: "ban" },
  { t: w("rebuild"), text: "Rebuilt as BGMI", g: GRAD.gold, col: C.gold, wash: "rgba(254,243,199,0.95)", icon: "rebuild" },
  { t: w("psychological"), text: "Psychological · Social · Economic", g: GRAD.emerald, col: C.ok, wash: "rgba(209,250,229,0.9)", icon: "ripple" },
] as const;

/* hand-drawn vector glyphs, drawn on with stroke-dashoffset */
const Glyph: React.FC<{ kind: string; p: number; col: string; f: number }> = ({ kind, p, col, f }) => {
  const dash = (len: number, q: number) => ({ strokeDasharray: len, strokeDashoffset: len * (1 - Math.max(0, Math.min(1, q))) });
  if (kind === "ban") return (
    <svg width={70} height={70} viewBox="0 0 70 70">
      <circle cx={35} cy={35} r={27} fill="none" stroke={col} strokeWidth={6} strokeLinecap="round" style={dash(170, p * 1.4)} transform="rotate(-90 35 35)" />
      <path d="M16 54 L54 16" stroke={col} strokeWidth={6} strokeLinecap="round" style={dash(54, p * 1.6 - 0.6)} />
    </svg>
  );
  if (kind === "rebuild") return (
    <svg width={70} height={70} viewBox="0 0 70 70">
      <path d="M57 35 A22 22 0 1 1 46 16" fill="none" stroke={col} strokeWidth={6} strokeLinecap="round" style={dash(120, p * 1.3)} />
      <path d="M40 8 L48 17 L37 22" fill="none" stroke={col} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" style={dash(30, p * 1.6 - 0.6)} />
      <path d="M27 42 L35 30 L43 42" fill="none" stroke={col} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" style={dash(30, p * 1.8 - 0.8)} />
    </svg>
  );
  const k = (f % 90) / 90;
  return (
    <svg width={70} height={70} viewBox="0 0 70 70">
      <circle cx={35} cy={35} r={7} fill={col} opacity={Math.min(1, p * 2)} />
      {[0, 1 / 3, 2 / 3].map((o) => { const q = (k + o) % 1; return <circle key={o} cx={35} cy={35} r={9 + q * 24} fill="none" stroke={col} strokeWidth={4 * (1 - q) + 1} opacity={p * (1 - q)} />; })}
    </svg>
  );
};


/* ribbon geometry: two cubic segments, so the descent trail can morph point-for-point into the headline underline */
type Pt = [number, number];
const TRAIL: Pt[] = [[150, 40], [430, 20], [560, 360], [900, 330], [1240, 300], [1380, 520], [1640, 520]];
const LINE: Pt[] = [[300, 548], [560, 528], [760, 560], [960, 546], [1160, 532], [1400, 552], [1620, 536]];
const bez = (a: Pt, b: Pt, c: Pt, d: Pt, u: number): Pt => {
  const v = 1 - u;
  return [0, 1].map((k) => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]) as Pt;
};
const onPath = (P: Pt[], u: number): Pt => (u < 0.5 ? bez(P[0], P[1], P[2], P[3], u * 2) : bez(P[3], P[4], P[5], P[6], u * 2 - 1));
const lerpPts = (A: Pt[], B: Pt[], m: number, dy = 0): Pt[] => A.map((a, i) => [a[0] + (B[i][0] - a[0]) * m, a[1] + (B[i][1] - a[1]) * m + dy] as Pt);
const dOf = (P: Pt[]) => `M${P[0][0]} ${P[0][1]} C${P[1][0]} ${P[1][1]},${P[2][0]} ${P[2][1]},${P[3][0]} ${P[3][1]} C${P[4][0]} ${P[4][1]},${P[5][0]} ${P[5][1]},${P[6][0]} ${P[6][1]}`;

/* paper-cutout parachute + helmet: torn-edged paper panels with a white cut margin, soft drop shadow, 12 fps micro-wiggle */
const Parachute: React.FC<{ x: number; y: number; rot: number; scale: number; breathe: number }> = ({ x, y, rot, scale, breathe }) => {
  const gores = [-100, -50, 0, 50, 100];
  const R = 112 * (1 + breathe * 0.025);
  const dome = (x: number) => -150 - 128 * Math.sqrt(Math.max(0, 1 - (x / R) ** 2));
  const panel = (i: number) => {
    const x0 = (gores[i] / 100) * R, x1 = (gores[i + 1] / 100) * R, m = (x0 + x1) / 2;
    const cy = 2 * dome(m) - (dome(x0) + dome(x1)) / 2;
    return `M${x0} -150 L${x0} ${dome(x0)} Q${m} ${cy} ${x1} ${dome(x1)} L${x1} -150 Q${m} ${-136 + breathe * 3} ${x0} -150 Z`;
  };
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`} style={{ filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.12))" }}>
      <defs>
        <filter id="tornEdge"><feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves={2} seed={4} /><feDisplacementMap in="SourceGraphic" scale={5} /></filter>
      </defs>
      {gores.map((gx) => <line key={gx} x1={(gx / 100) * R} y1={-150} x2={gx * 0.12} y2={-18} stroke="#111827" strokeWidth={1.6} opacity={0.75} />)}
      <g filter="url(#tornEdge)">
        {/* white cut margin */}
        {[0, 1, 2, 3].map((i) => <path key={`m${i}`} d={panel(i)} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={14} strokeLinejoin="round" />)}
        {[0, 1, 2, 3].map((i) => <path key={i} d={panel(i)} fill={["#EA580C", "#FFFFFF", "#2563EB", "#FFFFFF"][i]} stroke="#111827" strokeWidth={2} strokeLinejoin="round" />)}
        {/* helmet */}
        <path d="M-36 8 C-36 -36,36 -36,36 8 L44 15 C24 21,-24 21,-44 15 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={12} strokeLinejoin="round" />
        <path d="M-36 8 C-36 -36,36 -36,36 8 L44 15 C24 21,-24 21,-44 15 Z" fill="#111827" />
        <path d="M-26 -16 C-14 -28,12 -28,24 -16" fill="none" stroke="#9CA3AF" strokeWidth={3} strokeLinecap="round" />
        <path d="M-36 5 L36 5" stroke="#4B5563" strokeWidth={2.5} />
        <path d="M-28 15 C-24 36,24 36,28 15" fill="none" stroke="#374151" strokeWidth={2.5} />
      </g>
    </g>
  );
};

export const Scene01: React.FC = () => {
  const f = useCurrentFrame();
  const spr = useSpring();
  const out = breath(f);
  const [jx, jy, jr] = jitter(f, 11, 1.2, 5);
  // the drop: falls in from above along a swaying path, then lands on the page with a spring
  const fall = ease(f, S(0.1), S(2.3));
  const land = spr(f, S(2.1));
  const px = 330 + Math.sin(fall * Math.PI * 2.2) * 110 * (1 - fall) - 30 * fall;
  const py = -260 + fall * 760 + Math.sin(f / 60) * 6 * land;
  const rot = Math.cos(fall * Math.PI * 2.2) * 14 * (1 - fall) + jr * 2 + Math.sin(f / 70) * 2 * land;
  const path = "M330 -120 C 460 20, 180 140, 330 280 S 320 420, 300 500";
  const lift = ease(f, S(KEYS[0].t - 0.7), S(KEYS[0].t + 0.4)) * 140;
  const push = 1 + ease(f, 0, S(19), 0, 0.04);
  const tB = tBGMI;
  const circ = ease(f, S(tB - 0.1), S(tB + 0.7));
  const note = ease(f, S(tB + 0.5), S(tB + 1.3));
  const hl = ease(f, S(3.6), S(4.5));
  const sub = ease(f, S(4.3), S(5.3));
  const stamp = (t: number) => { const k = spr(f, S(t)); return { k, sc: 1 + (1 - Math.min(1, k)) * 0.9, op: Math.min(1, k * 2.2) }; };
  const head: [string, number][] = [["How", 2.2], ["PUBG", 2.4], ["Mobile", 2.6]];
  return (
    <AbsoluteFill>
      <Background scene={1} />
      <AbsoluteFill style={{ opacity: out, transform: `scale(${push})` }}>
        <AbsoluteFill style={{ transform: `translateY(${-lift}px)` }}>
          {/* dashed ink flight path + paper-cutout parachute */}
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <path d={path} fill="none" stroke="#111827" strokeWidth={2.5} strokeDasharray="10 12" strokeLinecap="round" opacity={0.5 * (1 - ease(f, S(4), S(6)))} pathLength={1} style={{ strokeDasharray: "0.012 0.014", strokeDashoffset: 0 }} />
            <Parachute x={px + jx} y={py + jy + lift * 0.85} rot={rot} scale={1.45} breathe={Math.sin(f / 22)} />
          </svg>
          {/* title: condensed sans stamps in, paired with a journalistic serif */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center" }}>
            <div style={{ display: "flex", justifyContent: "center", gap: 30, height: 150 }}>
              {head.map(([wd, t]) => { const st = stamp(t); return <span key={wd} style={{ display: "inline-block", transform: `scale(${st.sc}) rotate(${(1 - Math.min(1, st.k)) * -4}deg)`, opacity: st.op, fontFamily: DISPLAY, fontWeight: 700, fontSize: 132, lineHeight: 1.1, color: C.ink }}>{wd}</span>; })}
            </div>
            <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 30, marginTop: 4, position: "relative" }}>
              {/* Vox yellow highlighter sweep under the second line */}
              <div style={{ position: "absolute", left: "50%", top: 70, width: 720, height: 62, marginLeft: -360, background: "#FACC15", opacity: 0.92, mixBlendMode: "multiply", transformOrigin: "0 50%", transform: `scaleX(${hl}) rotate(-1.2deg)`,
                clipPath: "polygon(0% 22%, 3% 8%, 22% 14%, 45% 6%, 68% 12%, 88% 5%, 99% 14%, 100% 80%, 96% 95%, 74% 88%, 50% 96%, 26% 90%, 4% 96%, 1% 75%)" }} />
              {(() => { const st = stamp(2.95); return <span style={{ position: "relative", display: "inline-block", transform: `scale(${st.sc})`, opacity: st.op, fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 112, color: C.blue }}>Became</span>; })()}
              {(() => { const st = stamp(3.2); return (
                <span style={{ position: "relative", display: "inline-block", transform: `scale(${st.sc}) rotate(${(1 - Math.min(1, st.k)) * 5}deg)`, opacity: st.op, fontFamily: DISPLAY, fontWeight: 700, fontSize: 140, lineHeight: 1.05, color: C.gold }}>
                  BGMI
                  {/* hand-drawn ink circle + annotation when the narrator says it */}
                  <svg width={420} height={230} viewBox="0 0 420 230" style={{ position: "absolute", left: -70, top: -36, overflow: "visible" }}>
                    <path d="M60 60 C 140 0, 330 6, 380 80 C 420 150, 300 214, 180 206 C 70 200, 10 150, 40 96 C 56 70, 90 52, 130 44" fill="none" stroke="#111827" strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - circ} />
                    <path d="M470 110 C 450 100, 430 96, 400 100" fill="none" stroke="#111827" strokeWidth={3.5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - note} />
                    <path d="M400 100 l14 -10 M400 100 l14 9" stroke="#111827" strokeWidth={3.5} strokeLinecap="round" opacity={note > 0.95 ? 1 : 0} />
                  </svg>
                  <span style={{ position: "absolute", left: 412, top: 48, whiteSpace: "nowrap", fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 30, color: C.ink, opacity: note }}>Battlegrounds Mobile India</span>
                </span>
              ); })()}
            </div>
          </div>
          {/* serif subtitle between ink rules */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 676, display: "flex", alignItems: "center", justifyContent: "center", gap: 26 }}>
            <div style={{ height: 2, width: 130 * sub, background: C.ink }} />
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 36, fontWeight: 500, color: "#374151", clipPath: `inset(0 ${(1 - sub) * 50}% 0 ${(1 - sub) * 50}%)` }}>
              The social, psychological <span style={{ color: C.gold, fontWeight: 800 }}>&amp;</span> gaming revolution
            </div>
            <div style={{ height: 2, width: 130 * sub, background: C.ink }} />
          </div>
        </AbsoluteFill>
        {/* keyword triptych: serif, ink glyphs, self-drawing underlines */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 800, display: "flex", justifyContent: "center", alignItems: "center", gap: 64 }}>
          {KEYS.map((k, i) => {
            const s2 = spr(f, S(k.t - 0.05));
            const p = ease(f, S(k.t - 0.05), S(k.t + 1.0));
            const [kx, ky] = jitter(f, 30 + i, 0.8, 5);
            return (
              <div key={k.text} style={{ position: "relative", display: "flex", alignItems: "center", gap: 16, opacity: Math.min(1, s2 * 1.4), transform: `translate(${kx}px, ${(1 - s2) * 36 + ky}px)` }}>
                <Glyph kind={k.icon} p={p} col={k.col} f={f} />
                <div style={{ position: "relative" }}>
                  <div style={{ fontFamily: SERIF, fontSize: 36, fontWeight: 800, whiteSpace: "nowrap", color: k.col }}>{k.text}</div>
                  <div style={{ position: "absolute", left: 0, bottom: -10, width: `${p * 100}%`, height: 14, overflow: "hidden" }}>
                    <svg width={1200} height={14} viewBox="0 0 1200 14" style={{ display: "block" }}><path d="M2 8 C 300 3, 700 12, 1200 6" fill="none" stroke={k.col} strokeWidth={3} strokeLinecap="round" /></svg>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      <Logo />
      <Audio src={staticFile("bgmi/s01.wav")} />
    </AbsoluteFill>
  );
};
