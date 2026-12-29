import React from "react";
import { useCurrentFrame } from "remotion";
import { C, COBALT, CORAL, Callout, Count, DISPLAY, EMERALD, Headline, Highlight, Kicker, Line, MONO, S, SERIF, SLATE, Stamp, Svg, clamp01, ease, pseudo, useSpring } from "../bgmi/ui";
import { Code, InkArrow, InkRing, NShell, Tick, Wiggle, YELLOW, stream, useW } from "./common";

/* ACT IV - scrutiny, Lean gaps and the future of maths (scenes 19-24) */

/* Scene 19 - mathematicians audit the proof: magnifier sweeps Lean code vs the written theorem; amber discrepancies */
export const NsScene19: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(19);
  const tG = w("gaps");
  const sweep = ease(f, S(w("independent") - 0.4), S(w("code") + 0.6));
  const mx = 300 + sweep * 1150, my = 560 + Math.sin(sweep * Math.PI * 3) * 120;
  const clock = ease(f, S(w("two") - 0.4), S(w("review") + 0.4));
  return (
    <NShell n={19}>
      <Kicker at={w("october") - 0.3} x={150} y={110} text="October 2026" tone="gold" />
      <Headline at={0.3} x={150} y={150} size={66} lines={[[["Auditing the"], ["AI Proof", "gold"]]]} />
      <Code x={150} y={400} at={0.8} size={23} amber={[1]} amberAt={tG} />
      <div style={{ position: "absolute", left: 1100, top: 400, width: 680, fontFamily: SERIF, fontSize: 30, lineHeight: 1.5, color: C.ink, opacity: ease(f, S(1.2), S(2)) }}>
        <b>Theorem 1.1.</b> <i>There exist smooth, divergence-free initial data</i> u₀ <i>and a</i>{" "}
        <span style={{ background: `rgba(245,158,11,${0.35 * ease(f, S(tG + 0.3), S(tG + 0.9))})` }}><i>smooth, bounded force</i> f</span>{" "}
        <i>such that</i> ‖u(t)‖<sub>∞</sub> → ∞ <i>as</i> t → T* &lt; ∞.
      </div>
      <Svg>
        <InkArrow at={tG + 0.6} d="M820 470 C 920 430, 1000 440, 1090 520" head={[1090, 520, 0.7]} col="#D97706" />
        {/* magnifying glass */}
        <g transform={`translate(${mx} ${my}) rotate(-20)`} opacity={ease(f, S(w("independent") - 0.6), S(w("independent") - 0.2)) * (1 - clock * 0.8)}>
          <circle r={86} fill="rgba(219,234,254,0.35)" stroke="#FFFFFF" strokeWidth={22} />
          <circle r={86} fill="none" stroke={C.ink} strokeWidth={8} />
          <path d="M0 94 V230" stroke={C.ink} strokeWidth={22} strokeLinecap="round" />
        </g>
        {/* 2-year review clock */}
        <g transform="translate(1440 860)" opacity={clock}>
          <circle r={70} fill="#FFFFFF" stroke={C.ink} strokeWidth={6} />
          <path d={`M0 0 V-48 M0 0 L${Math.sin(f / 20) * 34} ${-Math.cos(f / 20) * 34}`} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <circle r={70} fill="none" stroke={EMERALD} strokeWidth={8} transform="rotate(-90)" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clock * 0.15} />
        </g>
      </Svg>
      <Callout at={tG} x={150} y={760} text="Subtle gaps: written theorem vs Lean code" tone="gold" size={32} />
      <div style={{ position: "absolute", left: 1000, width: 360, top: 812, textAlign: "right", opacity: clock }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 48, color: C.ink, lineHeight: 1 }}>2-Year</div>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 26, color: SLATE }}>human peer-review clock</div>
      </div>
    </NShell>
  );
};

/* Scene 20 - Fields Medalists sound the alarm: pull-quote with cutout fountain pens */
const Pen: React.FC<{ x: number; y: number; rot: number; p: number; col: string }> = ({ x, y, rot, p, col }) => (
  <g transform={`translate(${x} ${y + (1 - p) * 80}) rotate(${rot})`} opacity={clamp01(p * 1.5)}>
    <path d="M-16 -150 H16 V70 L0 130 L-16 70 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={14} strokeLinejoin="round" />
    <path d="M-16 -150 H16 V60 H-16 Z" fill={col} stroke={C.ink} strokeWidth={3} />
    <path d="M-16 60 H16 L0 130 Z" fill="#E5E7EB" stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
    <path d="M0 80 V120" stroke={C.ink} strokeWidth={2} />
    <path d="M10 -140 V-40" stroke="#FACC15" strokeWidth={4} strokeLinecap="round" />
  </g>
);
export const NsScene20: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(20);
  const spr = useSpring();
  const q = ease(f, S(w("risk") - 0.4), S(w("risk") + 0.4));
  const hi = ease(f, S(w("comprehension") - 0.2), S(w("comprehension") + 0.8));
  const fork = ease(f, S(w("finding") - 0.3), S(w("understanding") + 0.4));
  return (
    <NShell n={20}>
      <Svg>
        <Wiggle seed={20}>
          <Pen x={230} y={460} rot={-24} p={spr(f, S(w("fields") - 0.3))} col={C.ink} />
          <Pen x={1690} y={430} rot={20} p={spr(f, S(w("fields")))} col={COBALT} />
          <Pen x={1560} y={720} rot={-8} p={spr(f, S(w("fields") + 0.3))} col={CORAL} />
        </Wiggle>
      </Svg>
      <Count at={w("two") - 0.2} dur={1} to={24} suffix="+" x={960} y={110} align="center" tone="ink" size={86} label="Fields Medalists sounded the alarm" />
      <div style={{ position: "absolute", left: 360, right: 360, top: 360, textAlign: "center", fontFamily: SERIF, fontWeight: 800, fontSize: 64, lineHeight: 1.2, color: C.ink, opacity: q, transform: `translateY(${(1 - q) * 20}px)` }}>
        <span style={{ fontSize: 120, color: "#FACC15", lineHeight: 0, verticalAlign: "-0.35em", marginRight: 8 }}>“</span>
        Can humans <Highlight p={hi} color={YELLOW}>understand</Highlight> 166 pages of machine math?
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center", alignItems: "center", gap: 40, opacity: fork }}>
        <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 800, fontSize: 44, color: SLATE }}>Finding answers</span>
        <span style={{ fontFamily: DISPLAY, fontSize: 52, color: CORAL }}>or</span>
        <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 800, fontSize: 44, color: COBALT }}>building understanding?</span>
      </div>
      <Line at={w("machine-generated") - 0.3} align="center" x={0} y={290} size={28} text="Massive machine-generated proofs risk outpacing human comprehension" />
    </NShell>
  );
};

/* Scene 21 - real-world stakes: satellite, jet turbine and artery cutouts lit by cobalt streamlines */
export const NsScene21: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(21);
  const spr = useSpring();
  const tW = w("weather"), tJ = w("jet"), tB = w("blood-flow");
  const a = spr(f, S(tW - 0.6)), b = spr(f, S(tJ - 0.5)), c = spr(f, S(tB - 0.5));
  const lit = (t: number) => ease(f, S(t), S(t + 0.8));
  return (
    <NShell n={21}>
      <Headline at={0.3} align="center" x={0} y={100} size={74} lines={[[["Real-World"], ["Stakes", "blue"]]]} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 230, textAlign: "center", fontFamily: SERIF, fontWeight: 800, fontSize: 38, color: C.ink, opacity: ease(f, S(w("sharper") - 0.3), S(w("sharper") + 0.3)) }}>
        <Highlight p={ease(f, S(w("sharper")), S(w("sharper") + 0.9))} color={YELLOW}>Sharper turbulence & climate models</Highlight>
      </div>
      <Svg>
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={stream(120, 1800, 560 + i * 36, 18, 110, i * 0.8 - f / 20)} fill="none" stroke={COBALT} strokeWidth={3} opacity={0.12 + 0.5 * Math.max(lit(tW), lit(tJ), lit(tB)) * (i % 2 ? 0.6 : 1)} pathLength={80} strokeDasharray="10 4" strokeDashoffset={-f * 0.2} />)}
        {/* weather satellite */}
        <Wiggle seed={31}>
          <g transform={`translate(400 620) scale(${a})`} opacity={clamp01(a * 1.5)}>
            <rect x={-150} y={-36} width={90} height={72} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={14} />
            <rect x={60} y={-36} width={90} height={72} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={14} />
            {[-150, 60].map((x) => <g key={x}><rect x={x} y={-36} width={90} height={72} fill={lit(tW) > 0.5 ? COBALT : "#93C5FD"} stroke={C.ink} strokeWidth={3} /><path d={`M${x + 30} -36 V36 M${x + 60} -36 V36 M${x} 0 H${x + 90}`} stroke="#FFFFFF" strokeWidth={2} /></g>)}
            <path d="M-60 0 H60" stroke={C.ink} strokeWidth={5} />
            <rect x={-40} y={-50} width={80} height={100} rx={10} fill="#E5E7EB" stroke={C.ink} strokeWidth={4} />
            <path d="M0 50 L0 80 M-24 100 A30 18 0 0 1 24 100" fill="none" stroke={C.ink} strokeWidth={4} />
          </g>
        </Wiggle>
        {/* jet turbine */}
        <Wiggle seed={32}>
          <g transform={`translate(960 620) scale(${b})`} opacity={clamp01(b * 1.5)}>
            <ellipse cx={0} cy={0} rx={150} ry={110} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={14} />
            <ellipse cx={0} cy={0} rx={150} ry={110} fill="#E5E7EB" stroke={C.ink} strokeWidth={4} />
            <circle r={92} fill="#FFFFFF" stroke={C.ink} strokeWidth={4} />
            {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 0 C20 -30, 16 -70, 0 -88" fill="none" stroke={lit(tJ) > 0.5 ? COBALT : SLATE} strokeWidth={5} transform={`rotate(${i * 30 + f * (1 + 6 * lit(tJ))})`} />)}
            <circle r={18} fill={C.ink} />
          </g>
        </Wiggle>
        {/* artery with blood flow */}
        <Wiggle seed={33}>
          <g transform={`translate(1520 620) scale(${c})`} opacity={clamp01(c * 1.5)}>
            <path d="M-170 -40 C-80 -60, -20 -10, 60 -40 C110 -60, 140 -90, 170 -100 M-170 40 C-80 30, -20 70, 60 40 C110 20, 140 0, 170 -10" fill="none" stroke="#FFFFFF" strokeWidth={18} />
            <path d="M-170 -40 C-80 -60, -20 -10, 60 -40 C110 -60, 140 -90, 170 -100 M-170 40 C-80 30, -20 70, 60 40 C110 20, 140 0, 170 -10" fill="none" stroke={CORAL} strokeWidth={6} />
            {Array.from({ length: 8 }, (_, i) => { const u = ((f / 80 + i / 8) % 1); return <ellipse key={i} cx={-160 + u * 320} cy={Math.sin(u * 4) * 12 - u * 50} rx={12} ry={7} fill={CORAL} opacity={0.4 + 0.5 * lit(tB)} />; })}
          </g>
        </Wiggle>
      </Svg>
      <Callout at={tW} x={400} y={800} align="center" text="Weather forecasting" tone="blue" size={34} />
      <Callout at={tJ} x={960} y={800} align="center" text="Jet engine aerodynamics" tone="ink" size={34} />
      <Callout at={tB} x={1520} y={800} align="center" text="Blood flow in arteries" tone="coral" size={34} />
    </NShell>
  );
};

/* Scene 22 - from chess to frontier maths: 1997 Deep Blue -> 2016 AlphaGo -> 2026 swarms + Lean */
export const NsScene22: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(22);
  const spr = useSpring();
  const t1 = w("deep"), t2 = w("alphago"), t3 = w("september");
  const line = ease(f, S(t1 - 0.6), S(t3 + 1));
  const m = (t: number) => spr(f, S(t - 0.3));
  const Y = 640;
  return (
    <NShell n={22}>
      <Headline at={0.3} x={150} y={100} size={70} lines={[[["From Chess to"]], [["Frontier Math", "blue"]]]} />
      <Svg>
        <path d={`M150 ${Y} H${150 + 1620 * line}`} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        {/* 1997 chess knight */}
        <g transform={`translate(420 ${Y - 150}) scale(${m(t1)})`} opacity={clamp01(m(t1) * 1.5)}>
          <path d="M-50 90 H50 L40 60 C40 20,50 -10,30 -40 C10 -70,-20 -80,-40 -60 L-60 -30 L-40 -20 L-30 0 C-40 20,-40 40,-40 60 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={14} strokeLinejoin="round" />
          <path d="M-50 90 H50 L40 60 C40 20,50 -10,30 -40 C10 -70,-20 -80,-40 -60 L-60 -30 L-40 -20 L-30 0 C-40 20,-40 40,-40 60 Z" fill={C.ink} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
          <circle cx={-8} cy={-40} r={5} fill="#FFFFFF" />
        </g>
        {/* 2016 go stones on a grid */}
        <g transform={`translate(960 ${Y - 150}) scale(${m(t2)})`} opacity={clamp01(m(t2) * 1.5)}>
          {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M-80 ${-80 + i * 40} H80 M${-80 + i * 40} -80 V80`} stroke={C.ink} strokeWidth={2} />)}
          {[[-40, -40, 1], [0, -40, 0], [0, 0, 1], [40, 0, 0], [-40, 40, 0], [40, 40, 1], [0, 80, 1]].map(([x, y, k], i) => <circle key={i} cx={x} cy={y} r={17} fill={k ? C.ink : "#FFFFFF"} stroke={C.ink} strokeWidth={3} />)}
        </g>
        {/* 2026 swarm + Lean shield */}
        <g transform={`translate(1500 ${Y - 150}) scale(${m(t3)})`} opacity={clamp01(m(t3) * 1.5)}>
          {Array.from({ length: 60 }, (_, i) => { const r = 14 * Math.sqrt(i), th = i * 2.4 + f / 60; return <circle key={i} cx={Math.cos(th) * r} cy={Math.sin(th) * r} r={3} fill={COBALT} />; })}
          <path d="M0 -50 L42 -34 V4 C42 30,22 46,0 54 C-22 46,-42 30,-42 4 V-34 Z" fill="#D1FAE5" stroke={EMERALD} strokeWidth={5} />
          <Tick x={0} y={2} p={ease(f, S(w("verifiers")), S(w("verifiers") + 0.5))} s={0.6} />
        </g>
        {[[420, t1], [960, t2], [1500, t3]].map(([x, t]) => <circle key={x} cx={x} cy={Y} r={14 * ease(f, S(t), S(t + 0.3))} fill="#FFFFFF" stroke={C.ink} strokeWidth={5} />)}
      </Svg>
      {[[420, t1, "1997", "Deep Blue · chess"], [960, t2, "2016", "AlphaGo · strategy"], [1500, t3, "2026", "Agent swarms + formal proofs"]].map(([x, t, y, l]) => (
        <div key={y as string} style={{ position: "absolute", left: (x as number) - 220, width: 440, top: Y + 40, textAlign: "center", opacity: ease(f, S(t as number), S((t as number) + 0.4)) }}>
          <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 64, color: y === "2026" ? COBALT : C.ink }}>{y}</div>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 28, color: SLATE }}>{l}</div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 1220, width: 560, top: Y + 175, textAlign: "center", fontFamily: SERIF, fontWeight: 800, fontSize: 26, whiteSpace: "nowrap", color: C.ink, opacity: ease(f, S(w("discovery") - 0.4), S(w("discovery"))) }}>
        <Highlight p={ease(f, S(w("discovery") - 0.2), S(w("discovery") + 0.6))} color={YELLOW}>frontier mathematical discovery</Highlight>
      </div>
    </NShell>
  );
};

/* Scene 23 - human intuition + machine scale: two puzzle cutouts snap together */
const PIECE_L = "M-200 -130 H0 V-40 C40 -60,60 -20,40 0 C60 20,40 60,0 40 V130 H-200 Z";
const PIECE_R = "M0 -130 H200 V130 H0 V40 C-40 60,-60 20,-40 0 C-60 -20,-40 -60,0 -40 Z";
export const NsScene23: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(23);
  const spr = useSpring();
  const inL = spr(f, S(w("humans") - 0.4)), inR = spr(f, S(w("machines") - 0.4));
  const snap = spr(f, S(w("pairing") - 0.1));
  const gap = 260 * (1 - snap);
  const burst = ease(f, S(w("pairing") + 0.2), S(w("pairing") + 1));
  return (
    <NShell n={23}>
      <Headline at={0.3} align="center" x={0} y={100} size={74} lines={[[["Human Intuition +"], ["Machine Scale", "emerald"]]]} />
      <Svg>
        <g transform={`translate(${960 - gap - (1 - inL) * 500} 560)`} opacity={clamp01(inL * 1.5)}>
          <path d={PIECE_L} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={20} strokeLinejoin="round" />
          <path d={PIECE_L} fill={COBALT} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
          <circle cx={-100} cy={-30} r={30} fill="none" stroke="#FFFFFF" strokeWidth={5} />
          <path d="M-130 30 Q-100 60 -70 30" fill="none" stroke="#FFFFFF" strokeWidth={5} />
        </g>
        <g transform={`translate(${960 + gap + (1 - inR) * 500} 560)`} opacity={clamp01(inR * 1.5)}>
          <path d={PIECE_R} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={20} strokeLinejoin="round" />
          <path d={PIECE_R} fill={EMERALD} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
          {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={70 + (i % 4) * 28} cy={-42 + Math.floor(i / 4) * 28} r={5} fill="#FFFFFF" opacity={0.6 + 0.4 * Math.sin(f / 6 + i)} />)}
        </g>
        {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <path key={i} d={`M${960 + Math.cos(a) * 230} ${560 + Math.sin(a) * 170} L${960 + Math.cos(a) * (230 + 70 * burst)} ${560 + Math.sin(a) * (170 + 60 * burst)}`} stroke="#FACC15" strokeWidth={6} strokeLinecap="round" opacity={burst * (1 - burst * 0.3)} />; })}
      </Svg>
      <Callout at={w("humans")} x={500} y={790} align="center" text="Human Mathematical Vision" tone="blue" size={36} />
      <Callout at={w("machines")} x={1420} y={790} align="center" text="10,000-Agent Formal Verification" tone="emerald" size={36} />
      <Line at={w("isolation") - 0.3} align="center" x={0} y={280} size={30} text="Not humans or machines in isolation…" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 900, textAlign: "center", fontFamily: SERIF, fontWeight: 800, fontSize: 36, color: C.ink, opacity: ease(f, S(w("tireless") - 0.3), S(w("tireless") + 0.3)) }}>
        <Highlight p={ease(f, S(w("tireless")), S(w("scale") + 0.4))} color={YELLOW}>tireless, formal verification at massive scale</Highlight>
      </div>
    </NShell>
  );
};

/* Scene 24 - closing takeaway and end-screen space */
export const NsScene24: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(24);
  const rise = ease(f, S(11), S(12.6), 0, -190);
  const hi = ease(f, S(w("changed")), S(w("checked") + 0.4));
  const tT = w("thanks"), cm = ease(f, S(w("comments") - 0.6), S(w("comments") + 0.4));
  return (
    <NShell n={24}>
      <Svg>
        {[0, 1, 2, 3].map((i) => <path key={i} d={stream(-20, 1940, 960 + i * 26, 14, 140, i - f / 30)} fill="none" stroke={COBALT} strokeWidth={2} opacity={0.18} />)}
      </Svg>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${rise}px)` }}>
        <Headline at={0.3} align="center" x={0} y={250} size={84} stagger={0.12} lines={[[["AI Isn’t Replacing Mathematicians —"]]]} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 370, textAlign: "center", fontFamily: SERIF, fontWeight: 800, fontSize: 64, color: C.ink, opacity: ease(f, S(w("changed") - 0.4), S(w("changed") + 0.2)) }}>
          It’s changing how <Highlight p={hi} color={YELLOW}>truth is found</Highlight>.
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", opacity: ease(f, S(tT - 0.2), S(tT + 0.6)) }}>
          <span style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 50, fontWeight: 800, color: C.ink }}>Thanks for watching</span>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 650, display: "flex", justifyContent: "center", alignItems: "center", gap: 20, opacity: cm, transform: `translateY(${(1 - cm) * 20}px)` }}>
          <svg width={64} height={60} viewBox="0 0 64 60"><path d="M8 6 H56 C60 6,62 8,62 12 V38 C62 42,60 44,56 44 H26 L12 56 V44 H8 C4 44,2 42,2 38 V12 C2 8,4 6,8 6 Z" fill="#FEF9C3" stroke={C.ink} strokeWidth={3} strokeLinejoin="round" /><circle cx={20} cy={25} r={3.5} fill={C.ink} /><circle cx={32} cy={25} r={3.5} fill={C.ink} /><circle cx={44} cy={25} r={3.5} fill={C.ink} /></svg>
          <span style={{ fontFamily: SERIF, fontSize: 36, fontWeight: 500, color: SLATE }}>Do you trust <b style={{ color: COBALT }}>AI-generated proofs</b>? Tell me in the comments.</span>
        </div>
      </div>
    </NShell>
  );
};

export const _a4 = [CORAL, Kicker, MONO, Stamp, InkArrow, InkRing, pseudo];
