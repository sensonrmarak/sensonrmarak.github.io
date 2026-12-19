import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import words from "../../public/bgmi/s01_words.json";
import { Background, C, Logo, MONO, Paper, S, SANS, breath, ease, rgba, useSpring, wordFinder } from "./kit";

/* Scene 1 (0:00-0:19) - Cold open hook. Saffron-gold + charcoal lines draw in behind a crosshair, the headline mask-wipes in,
   a pill badge lands; teaser cards hit on "nationwide ban", "rebuild" and "psychological"; a reticle locks onto "BGMI" as it is spoken.
   Main animation finishes by 18 s, then a 1 s breath. */
const w = wordFinder(words.words);
const tBGMI = ((words.words as { w: string; s: number }[]).find((x) => x.w === "B") || { s: 11.4 }).s; // spoken "B G M I"
const CARDS = [
  { t: w("nationwide"), label: "A Nationwide Ban", col: C.err },
  { t: w("rebuild"), label: "Rebuilt as BGMI", col: C.gold },
  { t: w("psychological"), label: "Psychological · Social · Economic Impact", col: C.ok },
];

export const Scene01: React.FC = () => {
  const f = useCurrentFrame();
  const spr = useSpring();
  const out = breath(f);
  const draw = ease(f, S(0.1), S(1.15));
  const up = ease(f, S(0.85), S(1.75));
  const badge = spr(f, S(2.3));
  const pulse = 0.5 + 0.5 * Math.sin(((f - S(2.3)) / 60) * Math.PI * 1.1);
  const lift = ease(f, S(CARDS[0].t - 0.6), S(CARDS[0].t + 0.3)) * 150;
  const push = 1 + ease(f, 0, S(19), 0, 0.045);
  const lock = spr(f, S(tBGMI - 0.15));
  const lockOut = ease(f, S(tBGMI + 2.2), S(tBGMI + 2.8));
  const glow = lock * (1 - lockOut);
  const L = 1100 * draw, X0 = 410;
  const tipOn = draw > 0 && draw < 1;
  return (
    <AbsoluteFill>
      <Background scene={1} />
      <AbsoluteFill style={{ opacity: out, transform: `scale(${push})` }}>
        <AbsoluteFill style={{ transform: `translateY(${-lift}px)` }}>
          {/* saffron-gold and charcoal lines with a crosshair riding the tip */}
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <line x1={X0} y1={536} x2={X0 + L} y2={536} stroke={C.gold} strokeWidth={5} strokeLinecap="round" />
            <line x1={X0 + 40} y1={546} x2={X0 + 40 + Math.max(0, L - 80)} y2={546} stroke={C.ink} strokeWidth={2} strokeLinecap="round" />
            {tipOn && (
              <g transform={`translate(${X0 + L} 536)`}>
                <circle r={16} fill="none" stroke={C.ink} strokeWidth={2} />
                <path d="M0 -26v12M0 14v12M-26 0h12M14 0h12" stroke={C.ink} strokeWidth={2} />
                <circle r={3} fill={C.gold} />
              </g>
            )}
          </svg>
          {/* mask-wipe headline */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 410, height: 118, overflow: "hidden", textAlign: "center" }}>
            <div style={{ transform: `translateY(${(1 - up) * 120}px)`, fontFamily: SANS, fontWeight: 800, fontSize: 92, color: C.ink, letterSpacing: -2 }}>How PUBG Mobile</div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 556, height: 118, overflow: "hidden", textAlign: "center" }}>
            <div style={{ transform: `translateY(${(up - 1) * 120}px)`, fontFamily: SANS, fontWeight: 800, fontSize: 92, letterSpacing: -2 }}>
              <span style={{ color: C.blue }}>Became </span>
              <span style={{ color: C.gold, textShadow: `0 0 ${glow * 26}px ${rgba(C.gold, 0.4)}` }}>BGMI</span>
            </div>
          </div>
          {/* reticle locking onto "BGMI" */}
          <div style={{ position: "absolute", left: 1010 - 30, top: 560 - 14, width: 300, height: 126, opacity: Math.min(1, lock * 1.4) * (1 - lockOut),
            transform: `scale(${1.5 - 0.5 * lock})`, transformOrigin: "center" }}>
            {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y], k) => (
              <div key={k} style={{ position: "absolute", left: x ? undefined : 0, right: x ? 0 : undefined, top: y ? undefined : 0, bottom: y ? 0 : undefined, width: 34, height: 26,
                borderLeft: !x ? `4px solid ${C.gold}` : undefined, borderRight: x ? `4px solid ${C.gold}` : undefined,
                borderTop: !y ? `4px solid ${C.gold}` : undefined, borderBottom: y ? `4px solid ${C.gold}` : undefined }} />
            ))}
            <div style={{ position: "absolute", left: "100%", marginLeft: 14, top: 50, whiteSpace: "nowrap", fontFamily: MONO, fontSize: 18, fontWeight: 700, color: C.gold, letterSpacing: 2 }}>TARGET LOCKED</div>
          </div>
          {/* pill badge */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 730, display: "flex", justifyContent: "center" }}>
            <Paper style={{ borderRadius: 999, padding: "16px 40px", transform: `scale(${badge})`, opacity: Math.min(1, badge * 1.5),
              border: `1px solid ${rgba(C.gold, 0.25 + 0.4 * pulse)}`, boxShadow: `0 0 0 ${3 * pulse}px ${rgba(C.gold, 0.08)}, 0 10px 28px rgba(15,23,42,0.08)` }}>
              <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, color: C.ink, display: "flex", alignItems: "center", gap: 16 }}>
                <span style={{ width: 12, height: 12, borderRadius: 6, background: C.gold, boxShadow: `0 0 0 ${4 + 4 * pulse}px ${rgba(C.gold, 0.15)}` }} />
                The Social, Psychological &amp; Gaming Revolution
              </span>
            </Paper>
          </div>
        </AbsoluteFill>
        {/* teaser cards, synced to the narration */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center", gap: 32 }}>
          {CARDS.map((c) => {
            const s = spr(f, S(c.t - 0.05));
            return (
              <div key={c.label} style={{ transform: `translateY(${(1 - s) * 40}px) scale(${0.9 + 0.1 * s})`, opacity: Math.min(1, s * 1.4) }}>
                <Paper style={{ padding: "20px 30px", display: "flex", alignItems: "center", gap: 16, borderTop: `3px solid ${c.col}` }}>
                  <span style={{ width: 14, height: 14, borderRadius: 7, background: c.col }} />
                  <span style={{ fontFamily: SANS, fontSize: 30, fontWeight: 600, color: C.ink }}>{c.label}</span>
                </Paper>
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
