import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import words from "../../public/astra10/s01_words.json";
import { Background, C, Glass, S, SANS, contentOut, ease, useSpring } from "./kit";

/* Scene 1 (0:00-0:25) — Cold open hook. Narration-synced: teaser chips land on "graduate-level", "measured" and "flipped". */
const at = (w: string, n = 0) => (words.words as { w: string; s: number }[]).filter((x) => x.w.toLowerCase().startsWith(w))[n].s;
const CHIPS = [
  { t: at("graduate"), label: "A Graduate-Level Physics Exam", col: C.human },
  { t: at("measured"), label: "AI Measured by Human Tests", col: C.astra },
  { t: at("flipped"), label: "Now the Roles Flipped", col: C.warn },
];

export const Scene01: React.FC = () => {
  const f = useCurrentFrame();
  const spr = useSpring();
  const out = contentOut(f);
  const lineW = ease(f, 0, S(0.8)) * 1100;
  const up = ease(f, S(0.7), S(1.6));
  const badge = spr(f, S(2.4));
  const pulse = 0.5 + 0.5 * Math.sin(((f - S(2.4)) / 60) * Math.PI * 1.1);
  const lift = ease(f, S(CHIPS[0].t - 0.6), S(CHIPS[0].t + 0.3)) * 150;
  const push = 1 + ease(f, S(2), S(22), 0, 0.05);
  const g0 = at("correcting"); const astraGlow = ease(f, S(g0 - 0.1), S(g0 + 0.4)) * (1 - ease(f, S(g0 + 1.6), S(g0 + 2.6)));
  return (
    <AbsoluteFill>
      <Background scene={1} />
      <AbsoluteFill style={{ opacity: out, transform: `scale(${push * (1 + (1 - out) * 0.04)})`, filter: `blur(${(1 - out) * 6}px)` }}>
        <AbsoluteFill style={{ transform: `translateY(${-lift}px)` }}>
          <div style={{ position: "absolute", left: 960 - lineW / 2, top: 539, width: lineW, height: 3,
            background: `linear-gradient(90deg, transparent, ${C.astra} 15%, ${C.astra} 85%, transparent)`,
            boxShadow: `0 0 ${24 + astraGlow * 30}px ${C.astra}, 0 0 ${60 + astraGlow * 60}px ${C.astra}` }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 410, height: 115, overflow: "hidden", textAlign: "center" }}>
            <div style={{ transform: `translateY(${(1 - up) * 120}px)`, fontFamily: SANS, fontWeight: 800, fontSize: 92, color: C.txt, letterSpacing: -2 }}>When AI Corrected</div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 556, height: 115, overflow: "hidden", textAlign: "center" }}>
            <div style={{ transform: `translateY(${(up - 1) * 120}px)`, fontFamily: SANS, fontWeight: 800, fontSize: 92, color: C.astra, letterSpacing: -2,
              textShadow: `0 0 ${astraGlow * 40}px ${C.astra}` }}>Top Physicists</div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 730, display: "flex", justifyContent: "center" }}>
            <Glass style={{ borderRadius: 999, padding: "16px 40px", transform: `scale(${badge})`, opacity: Math.min(1, badge * 1.5),
              border: `1px solid rgba(56,189,248,${0.25 + 0.45 * pulse})`, boxShadow: `0 0 ${16 + 26 * pulse}px rgba(56,189,248,${0.18 + 0.25 * pulse})` }}>
              <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, color: C.txt, display: "flex", alignItems: "center", gap: 16 }}>
                <span style={{ width: 12, height: 12, borderRadius: 6, background: C.astra, boxShadow: `0 0 ${8 + 10 * pulse}px ${C.astra}` }} />
                A True Story from Frontier Physics
              </span>
            </Glass>
          </div>
        </AbsoluteFill>
        {/* teaser chips */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center", gap: 36 }}>
          {CHIPS.map((c) => {
            const s = spr(f, S(c.t - 0.05));
            return (
              <div key={c.label} style={{ transform: `translateY(${(1 - s) * 40}px) scale(${0.9 + 0.1 * s})`, opacity: Math.min(1, s * 1.4) }}>
                <Glass style={{ padding: "20px 30px", display: "flex", alignItems: "center", gap: 16, border: `1.5px solid ${c.col}` }}>
                  <span style={{ width: 14, height: 14, borderRadius: 7, background: c.col, boxShadow: `0 0 12px ${c.col}` }} />
                  <span style={{ fontFamily: SANS, fontSize: 30, fontWeight: 600, color: C.txt }}>{c.label}</span>
                </Glass>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      <Audio src={staticFile("astra10/s01.wav")} />
    </AbsoluteFill>
  );
};
