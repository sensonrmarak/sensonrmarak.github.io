import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Background, C, MONO, Paper, S, SANS, ease, lin, rgba, useSpring } from "./kit";

const THUMB = "M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z";
const BELL = "M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z";

/* Animated like & subscribe card: a cursor clicks Like, then Subscribe, then rings the bell.
   `at` = start time in seconds within the scene; total on-screen time ~7 s. */
export const LikeSubscribe: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const f = useCurrentFrame();
  const spr = useSpring();
  const t0 = S(at);
  const tLike = at + 1.3, tSub = at + 2.6, tBell = at + 3.7, tOut = at + 6.6;
  const inn = spr(f, t0), out = ease(f, S(tOut), S(tOut + 0.5));
  const liked = f >= S(tLike), subbed = f >= S(tSub), rung = f >= S(tBell);
  const pop = (tt: number) => { const k = (f - S(tt)) / 12; return k >= 0 && k < 1 ? 1 + 0.18 * Math.sin(k * Math.PI) : 1; };
  const ring = rung ? Math.sin((f - S(tBell)) / 3) * 22 * Math.exp(-(f - S(tBell)) / 40) : 0;
  // cursor path: enters, Like (x 330), Subscribe (x 520), Bell (x 700)
  const keys = [[at + 0.3, 760, 150], [tLike - 0.15, 352, 70], [tSub - 0.15, 560, 70], [tBell - 0.15, 735, 70], [tOut, 820, 160]] as const;
  let cx = keys[0][1], cy = keys[0][2];
  for (let i = 0; i < keys.length - 1; i++) {
    const p = ease(f, S(keys[i][0]), S(keys[i + 1][0] - 0.1));
    if (f >= S(keys[i][0])) { cx = keys[i][1] + (keys[i + 1][1] - keys[i][1]) * p; cy = keys[i][2] + (keys[i + 1][2] - keys[i][2]) * p; }
  }
  const press = [tLike, tSub, tBell].some((tt) => f >= S(tt) && f < S(tt) + 8) ? 0.85 : 1;
  if (f < t0 - 2 || f > S(tOut + 0.6)) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 820, height: 150, opacity: Math.min(1, inn * 1.5) * (1 - out), transform: `translateY(${(1 - inn) * 40 + out * 20}px)` }}>
      <Paper style={{ position: "absolute", left: 0, top: 0, width: 800, height: 128, borderRadius: 64, display: "flex", alignItems: "center", gap: 16, padding: "0 22px", boxSizing: "border-box" }}>
        <div style={{ width: 92, height: 92, borderRadius: 46, background: "#FFFFFF", border: `1px solid ${C.line}`, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Img src={staticFile("astra19/senson_logo_ink.png")} style={{ width: 88, height: 88 }} />
        </div>
        <div style={{ width: 205, lineHeight: 1.15, whiteSpace: "nowrap" }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 24, color: C.ink }}>Senson R. Marak</div>
          <div style={{ fontFamily: MONO, fontSize: 14, color: C.slate, marginTop: 4 }}>YouTube</div>
        </div>
        {/* like */}
        <div style={{ height: 64, padding: "0 22px", borderRadius: 32, display: "flex", alignItems: "center", gap: 10, background: liked ? rgba(C.astra, 0.1) : "#F1F5F9",
          border: `1.5px solid ${liked ? C.astra : C.line}`, transform: `scale(${pop(tLike)})` }}>
          <svg width={30} height={30} viewBox="0 0 24 24"><path d={THUMB} fill={liked ? C.astra : C.slate} /></svg>
          <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 22, color: liked ? C.astra : C.slate }}>{liked ? "Liked" : "Like"}</span>
        </div>
        {/* subscribe */}
        <div style={{ height: 64, padding: "0 28px", borderRadius: 32, display: "flex", alignItems: "center", background: subbed ? "#E2E8F0" : "#DC2626",
          transform: `scale(${pop(tSub)})`, fontFamily: SANS, fontWeight: 800, fontSize: 22, color: subbed ? C.slate : "#FFFFFF", letterSpacing: 0.3 }}>{subbed ? "Subscribed" : "SUBSCRIBE"}</div>
        {/* bell */}
        <div style={{ width: 64, height: 64, borderRadius: 32, display: "flex", alignItems: "center", justifyContent: "center", background: rung ? rgba(C.warn, 0.12) : "#F1F5F9",
          border: `1.5px solid ${rung ? C.warn : C.line}`, transform: `scale(${pop(tBell)})` }}>
          <svg width={32} height={32} viewBox="0 0 24 24" style={{ transform: `rotate(${ring}deg)`, transformOrigin: "50% 15%" }}><path d={BELL} fill={rung ? C.warn : C.slate} /></svg>
        </div>
      </Paper>
      {/* cursor */}
      <svg width={40} height={48} viewBox="0 0 20 24" style={{ position: "absolute", left: cx, top: cy, transform: `scale(${press})`, transformOrigin: "0 0", filter: "drop-shadow(0 3px 4px rgba(15,23,42,0.3))" }}>
        <path d="M1 1 L1 19 L6 14.5 L9.5 22 L12.5 20.7 L9 13.3 L15.5 13 Z" fill="#FFFFFF" stroke={C.ink} strokeWidth={1.4} strokeLinejoin="round" />
      </svg>
      {[tLike, tSub].map((tt) => <Sequence key={tt} from={S(tt)} durationInFrames={20} layout="none"><Audio src={staticFile("astra19/click.wav")} volume={0.6} /></Sequence>)}
      <Sequence from={S(tBell)} durationInFrames={80} layout="none"><Audio src={staticFile("astra19/click.wav")} volume={0.5} /><Audio src={staticFile("astra19/bell.wav")} volume={0.35} /></Sequence>
    </div>
  );
};

/* 4 s branded intro: logo draws in on the white canvas, ring sweeps, tagline settles */
export const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const spr = useSpring();
  const s = spr(f, S(0.35));
  const ringP = ease(f, S(0.2), S(1.4));
  const tag = ease(f, S(1.3), S(2.0));
  const out = ease(f, S(3.4), S(4) - 1);
  const R = 300, circ = 2 * Math.PI * R;
  return (
    <AbsoluteFill>
      <Background scene={0} />
      <AbsoluteFill style={{ opacity: 1 - out, transform: `scale(${1 + lin(f, 0, S(4), 0, 0.04)})` }}>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <circle cx={960} cy={480} r={R} fill="none" stroke={C.astra} strokeWidth={3} strokeDasharray={`${circ * ringP} ${circ}`} transform="rotate(-90 960 480)" strokeLinecap="round" />
        </svg>
        <Img src={staticFile("astra19/senson_logo_ink.png")} style={{ position: "absolute", left: 960 - 260, top: 480 - 260, width: 520, height: 520, opacity: Math.min(1, s * 1.4), transform: `scale(${0.85 + 0.15 * s})` }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 830, textAlign: "center", opacity: tag, transform: `translateY(${(1 - tag) * 16}px)` }}>
          <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: 8, color: C.slate, fontWeight: 600 }}>A SENSON R. MARAK DOCUMENTARY</div>
        </div>
      </AbsoluteFill>
      <Audio src={staticFile("astra19/intro.wav")} />
    </AbsoluteFill>
  );
};
