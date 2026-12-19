import React from "react";
import { useCurrentFrame } from "remotion";
import { C, COBALT, CORAL, Callout, Count, DISPLAY, EMERALD, Headline, Highlight, Kicker, Line, MONO, S, SERIF, SLATE, Stamp, Svg, clamp01, ease, lin, pseudo, useSpring } from "../bgmi/ui";
import { InkArrow, InkRing, NShell, Page, Tick, Wiggle, YELLOW, useW } from "./common";

/* ACT II - the 10,000-agent swarm and the vortex breakthrough (scenes 7-12) */

/* Scene 7 - the 88-hour sprint: calendar flips to SEP 1 2026; a phyllotaxis constellation of agents lights up */
export const NsScene07: React.FC = () => {
  const f = useCurrentFrame();
  const { w, exact } = useW(7);
  const days = ["AUG 29", "AUG 30", "AUG 31", "SEP 1"];
  const flip = lin(f, S(0.2), S(w("first") + 0.2)) * (days.length - 1);
  const idx = Math.min(days.length - 1, Math.floor(flip));
  const frac = idx === days.length - 1 ? 0 : flip - idx;
  const lit = ease(f, S(w("ten") - 0.3), S(w("agents") + 1.2));
  const CX = 1290, CY = 520, N = 900;
  const page = (date: string, rot: number, op: number, key: string) => (
    <g key={key} transform="translate(440 560)" opacity={op}>
      <g style={{ transform: `perspective(900px) rotateX(${rot}deg)`, transformOrigin: "0px -170px" }}>
        <path d="M-160 -170 H160 V140 Q160 176 124 176 H-160 Z" fill="#FFFFFF" stroke={C.ink} strokeWidth={4} />
        <path d="M-160 -110 H160" stroke={COBALT} strokeWidth={6} />
        <text x={0} y={-128} textAnchor="middle" fontFamily={MONO} fontSize={26} fontWeight={700} fill={COBALT} letterSpacing={6}>2026</text>
        <text x={0} y={52} textAnchor="middle" fontFamily={DISPLAY} fontSize={104} fontWeight={700} fill={C.ink}>{date}</text>
      </g>
    </g>
  );
  return (
    <NShell n={7}>
      <Kicker at={0.2} x={150} y={110} text="Act II · The 10,000-Agent Swarm" tone="blue" />
      <Headline at={0.4} x={150} y={150} size={70} lines={[[["The 88-Hour"], ["Sprint", "blue"]]]} />
      <Svg>
        {[-50, 0, 50].map((x, i) => <circle key={i} cx={440 + x * 2.2} cy={386} r={10} fill="none" stroke={C.ink} strokeWidth={4} />)}
        {page(days[Math.min(days.length - 1, idx + 1)], 0, 1, "u")}
        {page(days[idx], -frac * 110, 1 - frac * 0.8, "t")}
        {/* constellation */}
        {Array.from({ length: N }, (_, i) => {
          const r = 10.5 * Math.sqrt(i), th = i * 2.39996;
          const on = clamp01(lit * N - i * 0.9) ;
          if (on <= 0) return null;
          const tw = 0.6 + 0.4 * Math.sin(f / 9 + i);
          return <circle key={i} cx={CX + Math.cos(th) * r} cy={CY + Math.sin(th) * r * 0.92} r={i % 37 === 0 ? 4.5 : 2.4} fill={i % 37 === 0 ? C.ink : COBALT} opacity={on * tw} />;
        })}
        <circle cx={CX} cy={CY} r={22} fill="#FFFFFF" stroke={COBALT} strokeWidth={5} opacity={lit} />
      </Svg>
      <Callout at={w("openai")} x={160} y={800} text="OpenAI’s computational sprint" tone="ink" size={34} />
      <Count at={w("ten") - 0.1} dur={1.4} to={10000} x={1080} y={860} tone="blue" size={70} label="concurrent AI agents" />
      <Callout at={exact("C", 0, 14.9)} x={1560} y={130} text="Target: Cases C & D" tone="coral" size={32} />
      <Line at={w("nonstop") - 0.6} x={164} y={890} width={760} size={26} text={<>88 hours · <b style={{ color: C.ink }}>2.7 million messages</b></>} />
    </NShell>
  );
};

/* Scene 8 - swarm architecture: branching ink tree of rival hypotheses; dead ends crossed in crimson, breakthrough circled in emerald */
export const NsScene08: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(8);
  const root: [number, number] = [230, 600];
  const L1 = [[620, 380], [620, 600], [620, 820]] as [number, number][];
  const L2 = Array.from({ length: 9 }, (_, i) => [1040, 300 + i * 75] as [number, number]);
  const dead = [0, 2, 3, 5, 6, 8];
  const win: [number, number] = [1440, 600];
  const tS = w("subgroups"), tX = w("discarding"), tP = w("promising");
  const edge = (a: [number, number], b: [number, number], at: number, col = C.ink, wdt = 3.5) => {
    const p = ease(f, S(at), S(at + 0.6));
    const d = `M${a[0]} ${a[1]} C ${(a[0] + b[0]) / 2} ${a[1]}, ${(a[0] + b[0]) / 2} ${b[1]}, ${b[0]} ${b[1]}`;
    return <path d={d} fill="none" stroke={col} strokeWidth={wdt} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
  };
  const node = (p: [number, number], at: number, col = C.ink, r = 14) => <circle cx={p[0]} cy={p[1]} r={r * ease(f, S(at), S(at + 0.3))} fill="#FFFFFF" stroke={col} strokeWidth={4} />;
  return (
    <NShell n={8}>
      <Headline at={0.3} x={150} y={100} size={66} lines={[[["Not One Chatbot."], ["A Swarm.", "blue"]]]} />
      <Svg>
        {L1.map((p, i) => <g key={i}>{edge(root, p, tS + i * 0.2)}</g>)}
        {L2.map((p, i) => <g key={i}>{edge(L1[Math.floor(i / 3)], p, w("competing") + i * 0.12)}</g>)}
        {[1, 4, 7].map((i, k) => <g key={i}>{edge(L2[i], win, tP - 0.6 + k * 0.15, EMERALD, 5)}</g>)}
        {/* messages travelling along the tree */}
        {Array.from({ length: 40 }, (_, i) => {
          const on = ease(f, S(w("exchanging") - 0.3), S(w("exchanging") + 0.5));
          const q = (f / 50 + pseudo(i)) % 1;
          const leaf = L2[i % 9], mid = L1[Math.floor((i % 9) / 3)];
          const a = q < 0.5 ? root : mid, b = q < 0.5 ? mid : leaf, u = q < 0.5 ? q * 2 : q * 2 - 1;
          return <circle key={i} cx={a[0] + (b[0] - a[0]) * u} cy={a[1] + (b[1] - a[1]) * (u * u * (3 - 2 * u))} r={4} fill={COBALT} opacity={on * 0.8} />;
        })}
        {node(root, 0.5, C.ink, 20)}
        {L1.map((p, i) => <g key={i}>{node(p, tS + i * 0.2 + 0.5, COBALT)}</g>)}
        {L2.map((p, i) => <g key={i}>{node(p, w("competing") + i * 0.12 + 0.5, dead.includes(i) && f > S(tX + i * 0.1) ? "#9CA3AF" : C.ink, 10)}</g>)}
        {dead.map((i, k) => {
          const p = ease(f, S(tX + k * 0.12), S(tX + k * 0.12 + 0.3));
          const [x, y] = L2[i];
          return <path key={i} d={`M${x - 16} ${y - 16} L${x + 16} ${y + 16} M${x + 16} ${y - 16} L${x - 16} ${y + 16}`} stroke={CORAL} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
        })}
        {node(win, tP, EMERALD, 26)}
        <InkRing x={win[0]} y={win[1]} rx={70} ry={58} at={w("lemmas")} col={EMERALD} />
      </Svg>
      {["Hypothesis A", "Hypothesis B", "Hypothesis C"].map((t, i) => <div key={t} style={{ position: "absolute", left: L1[i][0] - 80, top: L1[i][1] - 56, fontFamily: MONO, fontSize: 18, fontWeight: 700, color: COBALT, letterSpacing: 2, opacity: ease(f, S(tS + i * 0.2 + 0.4), S(tS + i * 0.2 + 0.8)) }}>{t.toUpperCase()}</div>)}
      <Callout at={tX} x={1110} y={950} text="Dead ends discarded" tone="coral" size={32} />
      <Callout at={w("lemmas")} x={1380} y={700} text="Promising lemma" tone="emerald" size={34} />
      <Count at={w("three") - 0.2} dur={1} to={3} prefix="~" suffix="M" x={1450} y={210} tone="blue" size={84} label="messages exchanged" />
      <Line at={w("clock") - 0.6} x={1384} y={790} width={380} size={24} text="…around the clock." />
    </NShell>
  );
};

/* Scene 9 - the figure-skater vortex: an hourglass vortex tube stretches and spins faster as its waist shrinks */
export const NsScene09: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(9);
  const spr = useSpring();
  const tube = ease(f, S(w("inward") - 0.5), S(w("vortex") + 0.8));
  const shrink = ease(f, S(w("stretches") - 0.2), S(w("zero") + 0.4));
  const spin = f * (0.05 + 0.22 * shrink * shrink);
  const sk = spr(f, S(w("figure") - 0.3));
  const arms = ease(f, S(w("pulling") - 0.2), S(w("arms") + 0.4));
  const CX = 960, Y0 = 200, Y1 = 920, MID = 560;
  const rad = (y: number) => {
    const u = Math.abs(y - MID) / (MID - Y0);
    return (40 + 190 * Math.pow(u, 1.4)) * (1 - 0.82 * shrink * (1 - u * 0.7)) + 6;
  };
  const helix = (k: number) => {
    let d = "";
    for (let y = Y0; y <= Y1; y += 8) {
      const ph = (y - Y0) / 55 + k * (Math.PI / 3) + spin;
      d += `${y === Y0 ? "M" : "L"}${(CX + rad(y) * Math.sin(ph)).toFixed(1)} ${(y + Math.cos(ph) * rad(y) * 0.12).toFixed(1)}`;
    }
    return d;
  };
  return (
    <NShell n={9}>
      <Headline at={0.3} x={1240} y={110} size={66} lines={[[["The Figure-Skater"]], [["Vortex", "blue"]]]} />
      <Svg>
        <g opacity={tube}>
          {[Y0, MID, Y1].map((y) => <ellipse key={y} cx={CX} cy={y} rx={rad(y)} ry={rad(y) * 0.22} fill="none" stroke={C.ink} strokeWidth={2.5} opacity={0.6} />)}
          <path d={`M${CX - rad(Y0)} ${Y0} ${Array.from({ length: 46 }, (_, i) => { const y = Y0 + i * 16; return `L${CX - rad(y)} ${y}`; }).join(" ")}`} fill="none" stroke={C.ink} strokeWidth={4} />
          <path d={`M${CX + rad(Y0)} ${Y0} ${Array.from({ length: 46 }, (_, i) => { const y = Y0 + i * 16; return `L${CX + rad(y)} ${y}`; }).join(" ")}`} fill="none" stroke={C.ink} strokeWidth={4} />
          {Array.from({ length: 6 }, (_, k) => <path key={k} d={helix(k)} fill="none" stroke={k % 2 ? COBALT : "#60A5FA"} strokeWidth={3} opacity={0.85} />)}
          <path d={`M${CX} ${Y0 + 40} V${Y1 - 40}`} stroke={CORAL} strokeWidth={3 + 5 * shrink} opacity={shrink} strokeLinecap="round" />
        </g>
        {/* paper-cutout figure skater pulling in her arms */}
        <Wiggle seed={9}>
          <g transform={`translate(380 640) scale(${sk})`} opacity={clamp01(sk * 1.5)}>
            <circle cx={0} cy={-170} r={30} fill={C.ink} stroke="#FFFFFF" strokeWidth={8} />
            <path d="M-30 -130 H30 L44 40 L80 70 H-80 L-44 40 Z" fill={COBALT} stroke="#FFFFFF" strokeWidth={8} strokeLinejoin="round" />
            <path d="M-30 -130 H30 L44 40 L80 70 H-80 L-44 40 Z" fill={COBALT} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
            {[-1, 1].map((sd) => <path key={sd} d={`M${sd * 26} -110 L${sd * (150 - 120 * arms)} ${-100 - 40 * arms}`} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />)}
            <path d="M-12 70 L-18 190 M14 70 L24 190" stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
            <path d="M-50 196 H10 M0 196 H60" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
            {[0, 1, 2].map((i) => <path key={i} d={`M${-110 - i * 22} ${-30 + i * 30} a ${120 + i * 20} 40 0 0 0 ${220 + i * 44} 0`} fill="none" stroke={COBALT} strokeWidth={3} strokeDasharray="6 10" strokeDashoffset={-f * (0.6 + 2 * arms)} opacity={0.6} />)}
          </g>
        </Wiggle>
        <InkArrow at={w("radius")} d={`M${CX + 230} ${MID} C ${CX + 180} ${MID - 10}, ${CX + 120} ${MID - 4}, ${CX + rad(MID) + 16} ${MID}`} head={[CX + rad(MID) + 16, MID, Math.PI]} />
      </Svg>
      <Callout at={w("counterexample")} x={1240} y={330} text="A counterexample" sub="found by the swarm" tone="ink" size={38} />
      <Callout at={w("spinning")} x={1240} y={430} text="Spins faster and faster" tone="blue" size={36} />
      <div style={{ position: "absolute", left: CX + 250, top: MID - 34, fontFamily: SERIF, fontStyle: "italic", fontWeight: 800, fontSize: 48, color: CORAL, opacity: ease(f, S(w("radius")), S(w("radius") + 0.4)) }}>r → 0</div>
      <Callout at={w("figure")} x={230} y={900} text="like a figure skater" tone="ink" size={32} />
    </NShell>
  );
};

/* Scene 10 - tiny pulses, infinite speed: wave pulses on an outer ring pump energy into a crimson wild core */
export const NsScene10: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(10);
  const CX = 1180, CY = 560, R = 330;
  const ring = ease(f, S(w("ring") - 0.6), S(w("ring") + 0.4));
  const pulses = ease(f, S(w("pulses") - 0.3), S(w("pulses") + 0.6));
  const pump = ease(f, S(w("pump") - 0.2), S(w("core") + 0.8));
  const core = 30 + 70 * pump + 8 * Math.sin(f / 5) * pump;
  return (
    <NShell n={10}>
      <Headline at={0.3} x={150} y={110} size={70} lines={[[["Tiny Pulses,"]], [["Infinite Speed", "coral"]]]} />
      <Svg>
        <defs><radialGradient id="ns10c"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.35" stopColor="#F87171" /><stop offset="1" stopColor="#DC2626" stopOpacity={0} /></radialGradient></defs>
        <circle cx={CX} cy={CY} r={R} fill="none" stroke={C.ink} strokeWidth={4} strokeDasharray="2 12" strokeLinecap="round" opacity={ring} />
        {/* inward spiral of energy */}
        {Array.from({ length: 4 }, (_, k) => {
          let d = "";
          for (let i = 0; i <= 80; i++) { const t = i / 80, th = t * 5 + k * Math.PI / 2 - f / 25, r = R * (1 - t) + 30 * t; d += `${i ? "L" : "M"}${(CX + Math.cos(th) * r).toFixed(1)} ${(CY + Math.sin(th) * r).toFixed(1)}`; }
          return <path key={k} d={d} fill="none" stroke={COBALT} strokeWidth={2.5} opacity={0.5 * pump} pathLength={50} strokeDasharray="2 3" strokeDashoffset={f * 0.2} />;
        })}
        {/* wave-like force pulses travelling around the outer ring */}
        {Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * Math.PI * 2 + f / 90;
          const x = CX + Math.cos(a) * R, y = CY + Math.sin(a) * R;
          const amp = 10 + 6 * Math.sin(f / 6 + i);
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI + 90})`} opacity={pulses}>
              <path d={`M-28 0 Q-21 ${-amp} -14 0 T0 0 T14 0 T28 0`} fill="none" stroke={CORAL} strokeWidth={4} strokeLinecap="round" />
              <path d="M0 14 V40" stroke={CORAL} strokeWidth={2.5} opacity={0.6} />
            </g>
          );
        })}
        <circle cx={CX} cy={CY} r={core * 1.8} fill="url(#ns10c)" opacity={0.85 * pump} />
        <circle cx={CX} cy={CY} r={18 + 10 * pump} fill={CORAL} opacity={Math.max(0.2, pump)} />
      </Svg>
      <div style={{ position: "absolute", left: CX - 120, width: 240, top: CY + 120, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 800, fontSize: 40, color: CORAL, opacity: ease(f, S(w("wild")), S(w("wild") + 0.4)) }}>Wild Core</div>
      <Callout at={w("pulses")} x={160} y={380} text="Tiny wave-like force pulses" tone="coral" size={34} />
      <Callout at={w("nonlinear")} x={160} y={470} text="Nonlinear feedback amplifies them" tone="ink" size={30} />
      <div style={{ position: "absolute", left: 160, top: 580, fontFamily: SERIF, fontStyle: "italic", fontWeight: 800, fontSize: 72, color: CORAL, opacity: ease(f, S(w("infinity") - 0.2), S(w("infinity") + 0.4)) }}>speed → ∞</div>
      <div style={{ position: "absolute", left: 160, top: 720, fontFamily: SERIF, fontWeight: 800, fontSize: 40, color: C.ink, opacity: ease(f, S(w("finite") - 0.4), S(w("finite") + 0.2)) }}>
        <Highlight p={ease(f, S(w("finite")), S(w("finite") + 0.7))} color={YELLOW}>total energy stays finite</Highlight>
      </div>
      <Svg style={{ filter: "none" }}><Tick x={640} y={830} p={ease(f, S(w("finite") + 0.3), S(w("finite") + 0.8))} s={0.9} /></Svg>
    </NShell>
  );
};

/* Scene 11 - the 166-page proof: manuscript pages fan out; stamp "166 Pages - 130 Billion Output Tokens" */
export const NsScene11: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(11);
  const fan = ease(f, S(w("proof") - 0.3), S(w("pages") + 0.8));
  const N = 22;
  return (
    <NShell n={11}>
      <Headline at={0.3} x={150} y={110} size={70} lines={[[["The 166-Page"]], [["Proof", "gold"]]]} />
      <Svg>
        {Array.from({ length: N }, (_, i) => {
          const u = i / (N - 1);
          const a = (-70 + u * 140) * fan;
          const rr = 330 * fan;
          const x = 1240 + Math.sin((a * Math.PI) / 180) * rr, y = 820 - Math.cos((a * Math.PI) / 180) * rr * 0.9;
          return <Page key={i} x={x} y={y} rot={a * 0.6} s={1.05} title={i % 3 === 0} seed={i} op={clamp01(fan * 3 - u)} />;
        })}
        <Page x={1240} y={820} s={1.2} title seed={99} />
      </Svg>
      <Count at={w("one") - 0.1} dur={1.2} to={166} x={150} y={330} tone="ink" size={110} label="dense pages" />
      <Count at={w("thirty") - 0.4} dur={1} to={130} suffix="B" x={150} y={560} tone="blue" size={110} label="output tokens" />
      <Callout at={w("replicate") - 0.4} x={160} y={810} text="No human team could search this by hand" tone="coral" size={32} />
      <Stamp at={w("tokens") + 0.2} x={1240} y={560} rot={-10} top="ANALYTICAL PROOF" big="166 PAGES · 130B TOKENS" size={50} col={C.ink} />
    </NShell>
  );
};

/* Scene 12 - GPT-6 Astra and the 17-hour Lean audit: manuscript -> cobalt emblem -> emerald code -> Lean shield */
export const NsScene12: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(12);
  const spr = useSpring();
  const move = ease(f, S(w("routed") - 0.2), S(w("astra") + 0.2));
  const emb = spr(f, S(w("astra") - 0.6));
  const code = ease(f, S(w("translating") - 0.4), S(w("logic") + 0.5));
  const shield = spr(f, S(w("lean") - 0.8));
  const ok = ease(f, S(w("lean") - 0.2), S(w("lean") + 0.5));
  return (
    <NShell n={12}>
      <Kicker at={0.2} align="center" x={0} y={80} text="No hidden algebraic slips" tone="emerald" />
      <Headline at={0.4} align="center" x={0} y={122} size={74} lines={[[["Checking"], ["Every Step", "emerald"]]]} />
      <Svg>
        {/* manuscript stack sliding in */}
        {Array.from({ length: 5 }, (_, i) => <Page key={i} x={300 + move * 520 - i * 6} y={600 - i * 8} rot={-6 + i * 3} s={1.1 * (1 - move * 0.6)} op={1 - move * 0.9} seed={i} title />)}
        {/* Astra emblem */}
        <Wiggle seed={12}>
          <g transform={`translate(860 600) scale(${emb})`} opacity={clamp01(emb * 1.5)}>
            <path d="M0 -130 L113 -65 V65 L0 130 L-113 65 V-65 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={18} strokeLinejoin="round" />
            <path d="M0 -130 L113 -65 V65 L0 130 L-113 65 V-65 Z" fill={COBALT} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
            <path d="M0 -62 L16 -16 L64 -14 L26 14 L40 60 L0 32 L-40 60 L-26 14 L-64 -14 L-16 -16 Z" fill="#FFFFFF" transform={`rotate(${f * 0.4})`} />
          </g>
        </Wiggle>
        {/* emerald code lines streaming to the shield */}
        {Array.from({ length: 7 }, (_, i) => {
          const q = clamp01(code * 1.6 - i * 0.08);
          return <rect key={i} x={1010} y={520 + i * 24} width={300 * q} height={8} rx={4} fill={EMERALD} opacity={0.35 + 0.65 * (i % 2)} />;
        })}
        {/* Lean shield */}
        <g transform={`translate(1490 600) scale(${shield})`} opacity={clamp01(shield * 1.5)}>
          <path d="M0 -140 L120 -96 V10 C120 90,60 132,0 150 C-60 132,-120 90,-120 10 V-96 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={18} strokeLinejoin="round" />
          <path d="M0 -140 L120 -96 V10 C120 90,60 132,0 150 C-60 132,-120 90,-120 10 V-96 Z" fill="#D1FAE5" stroke={EMERALD} strokeWidth={6} strokeLinejoin="round" />
          <text y={-40} textAnchor="middle" fontFamily={DISPLAY} fontSize={52} fontWeight={700} fill={EMERALD}>LEAN</text>
        </g>
        <Tick x={1490} y={640} p={ok} s={1.3} />
      </Svg>
      <div style={{ position: "absolute", left: 660, width: 400, top: 760, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 800, fontSize: 40, color: COBALT, opacity: emb }}>GPT-6 Astra</div>
      <div style={{ opacity: 1 - ease(f, S(w("routed") + 2), S(w("routed") + 2.6)) }}><Callout at={w("routed")} x={300} y={760} align="center" text="The manuscript" tone="ink" size={32} /></div>
      <Count at={w("seventeen") - 0.1} dur={0.9} to={17} prefix="+" suffix=" hrs" x={1300} y={810} tone="emerald" size={70} label="formal verification" />
    </NShell>
  );
};

export const _a2 = [SLATE, InkArrow, MONO];
