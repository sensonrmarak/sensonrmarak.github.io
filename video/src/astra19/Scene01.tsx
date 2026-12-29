import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import words from "../../public/astra19/s01_words.json";
import { Background, C, Logo, Paper, S, SANS, breath, ease, rgba, useSpring, wordFinder } from "./kit";

/* Scene 1 (0:00-0:19) - Cold open hook. Cobalt ink line, mask-wipe headline, pill badge;
   teaser cards land on "graduate-level", "measured" and "flipped". Animation done by 18 s, then a 1 s breath. */
const w = wordFinder(words.words);
const CHIPS = [
  { t: w("graduate"), label: "A Graduate-Level Physics Exam", col: C.slate },
  { t: w("measured"), label: "AI Measured by Human Tests", col: C.astra },
  { t: w("flipped"), label: "Now the Roles Have Flipped", col: C.warn },
];

export const Scene01: React.FC = () => {
  const f = useCurrentFrame();
  const spr = useSpring();
  const out = breath(f);
  const draw = ease(f, S(0.1), S(1.1));
  const up = ease(f, S(0.8), S(1.7));
  const badge = spr(f, S(2.2));
  const pulse = 0.5 + 0.5 * Math.sin(((f - S(2.2)) / 60) * Math.PI * 1.1);
  const lift = ease(f, S(CHIPS[0].t - 0.6), S(CHIPS[0].t + 0.3)) * 150;
  const push = 1 + ease(f, 0, S(19), 0, 0.045); // slow push keeps the frame alive through the breath
  const g0 = w("correcting");
  const glow = ease(f, S(g0 - 0.1), S(g0 + 0.4)) * (1 - ease(f, S(g0 + 1.6), S(g0 + 2.6)));
  const flip = ease(f, S(w("flipped") - 0.1), S(w("flipped") + 0.6));
  const nib = draw > 0 && draw < 1;
  const lineW = 1100 * draw;
  return (
    <AbsoluteFill>
      <Background scene={1} />
      <AbsoluteFill style={{ opacity: out, transform: `scale(${push})` }}>
        <AbsoluteFill style={{ transform: `translateY(${-lift}px)` }}>
          {/* cobalt ink line, drawn left to right with a pen nib at its tip */}
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <path d={`M ${410} 540 C ${700} ${536}, ${1220} ${544}, ${410 + lineW} 540`} stroke={C.astra} strokeWidth={4} strokeLinecap="round" fill="none"
              style={{ filter: `drop-shadow(0 0 ${4 + glow * 10}px ${rgba(C.astra, 0.45)})` }} />
            {nib && (
              <g transform={`translate(${410 + lineW} 540) rotate(-38)`}>
                <path d="M0 0 L-7 -22 L7 -22 Z" fill={C.ink} />
                <rect x={-8} y={-96} width={16} height={74} rx={6} fill={C.astra} />
              </g>
            )}
          </svg>
          {/* mask-wipe headline */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 410, height: 115, overflow: "hidden", textAlign: "center" }}>
            <div style={{ transform: `translateY(${(1 - up) * 120}px)`, fontFamily: SANS, fontWeight: 800, fontSize: 92, color: C.ink, letterSpacing: -2 }}>When AI Corrected</div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 556, height: 115, overflow: "hidden", textAlign: "center" }}>
            <div style={{ transform: `translateY(${(up - 1) * 120}px)`, fontFamily: SANS, fontWeight: 800, fontSize: 92, color: C.astra, letterSpacing: -2,
              textShadow: `0 0 ${glow * 28}px ${rgba(C.astra, 0.35)}` }}>Top Physicists</div>
          </div>
          {/* pill badge */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 730, display: "flex", justifyContent: "center" }}>
            <Paper style={{ borderRadius: 999, padding: "16px 40px", transform: `scale(${badge})`, opacity: Math.min(1, badge * 1.5),
              border: `1px solid ${rgba(C.astra, 0.25 + 0.4 * pulse)}`, boxShadow: `0 0 0 ${3 * pulse}px ${rgba(C.astra, 0.08)}, 0 10px 28px rgba(15,23,42,0.08)` }}>
              <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, color: C.ink, display: "flex", alignItems: "center", gap: 16 }}>
                <span style={{ width: 12, height: 12, borderRadius: 6, background: C.astra, boxShadow: `0 0 0 ${4 + 4 * pulse}px ${rgba(C.astra, 0.15)}` }} />
                A True Story from Frontier Physics
              </span>
            </Paper>
          </div>
        </AbsoluteFill>
        {/* teaser cards, synced to the narration */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center", gap: 36 }}>
          {CHIPS.map((c, i) => {
            const s = spr(f, S(c.t - 0.05));
            const hl = i === 2 ? flip : 0;
            return (
              <div key={c.label} style={{ transform: `translateY(${(1 - s) * 40}px) scale(${0.9 + 0.1 * s})`, opacity: Math.min(1, s * 1.4) }}>
                <Paper style={{ padding: "20px 30px", display: "flex", alignItems: "center", gap: 16, borderTop: `3px solid ${c.col}`,
                  boxShadow: `0 12px 32px rgba(15,23,42,0.08), 0 0 0 ${hl * 4}px ${rgba(C.warn, 0.18)}` }}>
                  <span style={{ width: 14, height: 14, borderRadius: 7, background: c.col }} />
                  <span style={{ fontFamily: SANS, fontSize: 30, fontWeight: 600, color: i === 0 ? C.slate : C.ink }}>{c.label}</span>
                </Paper>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      <Logo />
      <Audio src={staticFile("astra19/s01.wav")} />
    </AbsoluteFill>
  );
};
