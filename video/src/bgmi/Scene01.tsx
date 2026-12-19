import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import words from "../../public/bgmi/s01_words.json";
import { Background, C, DISPLAY, GRAD, Logo, MONO, S, SANS, Wash, breath, ease, gradText, lin, useSpring, wordFinder } from "./kit";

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

/* bespoke illustration: striped saffron/white canopy with cobalt seams, rigging lines and a classic military helmet */
const Parachute: React.FC<{ x: number; y: number; rot: number; scale: number; op: number; breathe: number }> = ({ x, y, rot, scale, op, breathe }) => {
  const gores = [-90, -45, 0, 45, 90];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`} opacity={op} style={{ filter: "drop-shadow(0 18px 22px rgba(15,23,42,0.12))" }}>
      <defs>
        <linearGradient id="canopyG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FBBF24" /><stop offset="1" stopColor="#D97706" /></linearGradient>
        <linearGradient id="helmG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#334155" /><stop offset="1" stopColor="#0F172A" /></linearGradient>
      </defs>
      {/* rigging */}
      {gores.map((gx) => <line key={gx} x1={gx * (1 + breathe * 0.03)} y1={-150} x2={gx * 0.12} y2={-14} stroke="#475569" strokeWidth={1.4} opacity={0.7} />)}
      {/* canopy panels */}
      {[0, 1, 2, 3].map((i) => {
        const x0 = gores[i] * (1 + breathe * 0.03), x1 = gores[i + 1] * (1 + breathe * 0.03);
        const mid = (x0 + x1) / 2;
        return <path key={i} d={`M${x0} -150 Q${mid} -${236 + breathe * 6 - Math.abs(mid) * 0.5} ${x1} -150 Q${mid} -${138 - breathe * 3} ${x0} -150 Z`}
          fill={i % 2 ? "#FFFFFF" : "url(#canopyG)"} stroke="#2563EB" strokeWidth={2} strokeLinejoin="round" />;
      })}
      <path d={`M-90 -150 Q0 -${262 + breathe * 6} 90 -150`} fill="none" stroke="#2563EB" strokeWidth={2.5} />
      {/* helmet */}
      <path d="M-30 6 C-30 -30,30 -30,30 6 L36 12 C20 16,-20 16,-36 12 Z" fill="url(#helmG)" />
      <path d="M-22 -14 C-12 -24,10 -24,20 -14" fill="none" stroke="#94A3B8" strokeWidth={2.4} strokeLinecap="round" opacity={0.8} />
      <path d="M-30 4 L30 4" stroke="#64748B" strokeWidth={2} />
      <path d="M-24 12 C-20 30,20 30,24 12" fill="none" stroke="#475569" strokeWidth={2} />
    </g>
  );
};

export const Scene01: React.FC = () => {
  const f = useCurrentFrame();
  const spr = useSpring();
  const out = breath(f);
  const glide = ease(f, S(0.1), S(2.5));            // parachute rides the ribbon trail
  const morph = ease(f, S(2.35), S(3.4));           // trail reshapes into the headline underline
  const rise = ease(f, S(2.6), S(4.2));             // parachute lifts away and floats top-right
  const lift = ease(f, S(KEYS[0].t - 0.7), S(KEYS[0].t + 0.4)) * 140;
  const tilt = 16 * (1 - ease(f, S(2.1), S(3.8)));
  const sway = Math.sin(f / 150) * 2.2;
  const push = 1 + ease(f, 0, S(19), 0, 0.05);
  const lock = spr(f, S(tBGMI - 0.15));
  const lockOut = ease(f, S(tBGMI + 2.3), S(tBGMI + 2.9));
  const glowBGMI = lock * (1 - lockOut);
  const sub = ease(f, S(3.3), S(4.4));
  const head = ["How", "PUBG", "Mobile"];
  // brushstroke: a slightly arched path drawn with a tapered gold gradient stroke
  const gold = lerpPts(TRAIL, LINE, morph), blue = lerpPts(TRAIL, LINE, morph, 16 + 2 * (1 - morph));
  const [px, py] = onPath(TRAIL, glide);
  const [qx, qy] = onPath(TRAIL, Math.min(1, glide + 0.01));
  const bank = Math.atan2(qy - py, qx - px) * 12 * (1 - rise) + Math.sin(f / 40) * 3;
  const chuteX = px + (1660 - px) * rise + Math.sin(f / 70) * 10 * rise, chuteY = py + (330 - py) * rise + Math.sin(f / 55) * 8;
  const trailLen = 2200;
  return (
    <AbsoluteFill>
      <Background scene={1} warm={[960, 470 - lift]} cool={[1460, 820]} />
      <AbsoluteFill style={{ opacity: out, transform: `scale(${push})` }}>
        <AbsoluteFill style={{ transform: `translateY(${-lift}px)` }}>
          <Wash x={1130} y={600} w={760} h={360} color="rgba(254,243,199,0.95)" a={glowBGMI} />
          {/* saffron-gold + royal-blue light ribbon trailing the parachute, morphing into the headline underline */}
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <defs>
              <linearGradient id="ribG" x1="0" x2="1"><stop offset="0" stopColor="#F59E0B" stopOpacity={0} /><stop offset="0.14" stopColor="#F59E0B" /><stop offset="0.86" stopColor="#D97706" /><stop offset="1" stopColor="#D97706" stopOpacity={0.25} /></linearGradient>
              <linearGradient id="ribB" x1="0" x2="1"><stop offset="0" stopColor="#2563EB" stopOpacity={0} /><stop offset="0.2" stopColor="#3B82F6" /><stop offset="0.85" stopColor="#2563EB" /><stop offset="1" stopColor="#2563EB" stopOpacity={0.2} /></linearGradient>
            </defs>
            <path d={dOf(gold)} fill="none" stroke="url(#ribG)" strokeWidth={9 - 1 * morph} strokeLinecap="round" strokeDasharray={trailLen} strokeDashoffset={trailLen * (1 - glide)} />
            <path d={dOf(blue)} fill="none" stroke="url(#ribB)" strokeWidth={4 - 1.6 * morph} strokeLinecap="round" strokeDasharray={trailLen} strokeDashoffset={trailLen * (1 - lin(f, S(0.25), S(2.6)))} opacity={0.9} />
            <Parachute x={chuteX} y={chuteY} rot={bank} scale={0.95 - 0.45 * rise} op={1 - 0.35 * rise} breathe={Math.sin(f / 22)} />
          </svg>
          {/* headline on a 3D-tilted plane */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 380, perspective: 1400 }}>
            <div style={{ transform: `rotateX(${tilt}deg) rotateY(${sway}deg)`, transformOrigin: "50% 100%", textAlign: "center" }}>
              <div style={{ height: 142, overflow: "hidden", display: "flex", justifyContent: "center", gap: 26 }}>
                {head.map((wd, i) => {
                  const p = ease(f, S(2.25 + i * 0.14), S(3.05 + i * 0.14));
                  return <span key={wd} style={{ display: "inline-block", transform: `translateY(${(1 - p) * 144}px)`, fontFamily: DISPLAY, fontWeight: 700, fontSize: 112, color: C.ink, letterSpacing: 0 }}>{wd}</span>;
                })}
              </div>
              <div style={{ height: 150, overflow: "hidden", marginTop: 26, display: "flex", justifyContent: "center", gap: 26 }}>
                {(["Became", "BGMI"] as const).map((wd, i) => {
                  const p = ease(f, S(2.7 + i * 0.18), S(3.55 + i * 0.18));
                  const isB = i === 1;
                  return <span key={wd} style={{ display: "inline-block", transform: `translateY(${(1 - p) * 152}px) scale(${isB ? 1 + 0.04 * glowBGMI : 1})`, fontFamily: DISPLAY, fontWeight: 700, fontSize: 120,
                    letterSpacing: isB ? -1 : -2.5, ...(isB ? gradText(GRAD.gold) : { color: C.blue }), filter: isB ? `drop-shadow(0 ${10 * glowBGMI}px ${24 * glowBGMI}px rgba(217,119,6,0.25))` : undefined }}>{wd}</span>;
                })}
              </div>
            </div>
          </div>
          {/* scope reticle on "BGMI" */}
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: Math.min(1, lock * 1.3) * (1 - lockOut) }}>
            <g transform={`translate(1185 612) scale(${1.6 - 0.6 * lock}) rotate(${(1 - lock) * 60 + Math.sin(f / 40) * 3})`}>
              <ellipse rx={176} ry={86} fill="none" stroke={C.gold} strokeWidth={2.5} strokeDasharray="14 10" />
              <path d="M-196 0h-26M196 0h26M0 -100v-24M0 100v24" stroke={C.gold} strokeWidth={3} strokeLinecap="round" />
            </g>
            <text x={1372} y={628} fontFamily={MONO} fontSize={18} fontWeight={700} fill={C.gold} letterSpacing={3} opacity={lin(f, S(tBGMI + 0.2), S(tBGMI + 0.5))}>TARGET LOCKED</text>
          </svg>
          {/* subtitle between hairline rules */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 712, display: "flex", alignItems: "center", justifyContent: "center", gap: 28 }}>
            <div style={{ height: 1.5, width: 150 * sub, background: `linear-gradient(90deg, transparent, ${C.gold})` }} />
            <div style={{ fontFamily: SANS, fontSize: 30, fontWeight: 500, letterSpacing: 6, textTransform: "uppercase", color: C.slate, clipPath: `inset(0 ${(1 - sub) * 50}% 0 ${(1 - sub) * 50}%)` }}>
              The Social, Psychological <span style={{ ...gradText(GRAD.gold), fontWeight: 800 }}>&amp;</span> Gaming Revolution
            </div>
            <div style={{ height: 1.5, width: 150 * sub, background: `linear-gradient(90deg, ${C.gold}, transparent)` }} />
          </div>
        </AbsoluteFill>
        {/* open-type keyword triptych */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 808, display: "flex", justifyContent: "center", alignItems: "center", gap: 70 }}>
          {KEYS.map((k, i) => {
            const s = spr(f, S(k.t - 0.05));
            const p = ease(f, S(k.t - 0.05), S(k.t + 1.0));
            return (
              <React.Fragment key={k.text}>
                {i > 0 && <div style={{ width: 8, height: 8, borderRadius: 4, background: C.glyph, opacity: s }} />}
                <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 18, opacity: Math.min(1, s * 1.4), transform: `translateY(${(1 - s) * 36}px)` }}>
                  <Wash x={150} y={35} w={420} h={170} color={k.wash} a={p * 0.9} />
                  <div style={{ position: "relative" }}><Glyph kind={k.icon} p={p} col={k.col} f={f} /></div>
                  <div style={{ position: "relative", fontFamily: SANS, fontSize: 34, fontWeight: 750, letterSpacing: -0.4, whiteSpace: "nowrap", ...gradText(k.g) }}>{k.text}</div>
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </AbsoluteFill>
      <Logo />
      <Audio src={staticFile("bgmi/s01.wav")} />
    </AbsoluteFill>
  );
};
