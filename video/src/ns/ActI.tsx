import React from "react";
import { useCurrentFrame } from "remotion";
import { C, COBALT, CORAL, Callout, DISPLAY, EMERALD, HAND, Headline, Highlight, Kicker, Line, S, SERIF, SLATE, Stamp, Svg, clamp01, ease, lin, pseudo, useSpring } from "../bgmi/ui";
import { Coin, Equation, InkArrow, InkRing, NShell, Page, Wiggle, YELLOW, stream, useW } from "./common";

/* ACT I - the $1 million fluid mystery (scenes 2-6) */

/* Scene 2 - what is Navier-Stokes: wing, wave and coffee-cup cutouts arrow into the equation */
export const NsScene02: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(2);
  const spr = useSpring();
  const tEq = w("equations"), tAir = w("airplane"), tOc = w("ocean"), tMilk = w("milk");
  const eq = ease(f, S(tEq - 0.4), S(tEq + 0.4));
  const hi = ease(f, S(w("fundamental")), S(w("fundamental") + 0.8));
  const cut = (at: number) => spr(f, S(at - 0.3));
  const a = cut(tAir), o = cut(tOc), m = cut(tMilk);
  return (
    <NShell n={2}>
      <Kicker at={0.2} align="center" x={0} y={80} text="Act I · The $1 Million Fluid Mystery" tone="blue" />
      <Headline at={0.5} align="center" x={0} y={122} size={80} lines={[[["The Laws of"], ["Every Fluid", "blue"]]]} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", opacity: eq, transform: `translateY(${(1 - eq) * 20}px)` }}>
        <Equation size={60} hi={hi} />
      </div>
      <Line at={w("governing") - 0.2} align="center" x={0} y={490} size={28} text="how every fluid moves" />
      <Svg>
        {/* airplane wing with streamlines */}
        <Wiggle seed={21}>
          <g transform={`translate(420 760) scale(${a})`} opacity={clamp01(a * 1.5)}>
            {[-70, -40, 40, 70].map((dy, i) => <path key={i} d={stream(-230, 230, dy + (dy < 0 ? -10 : 8) * Math.exp(0), 6, 40, f / 12 + i)} fill="none" stroke={COBALT} strokeWidth={3} opacity={0.7} pathLength={60} strokeDasharray="6 3" strokeDashoffset={-f * 0.15} />)}
            <path d="M-170 10 C-150 -40,-20 -52,170 -6 C-20 22,-140 34,-170 10 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={16} />
            <path d="M-170 10 C-150 -40,-20 -52,170 -6 C-20 22,-140 34,-170 10 Z" fill="#E5E7EB" stroke={C.ink} strokeWidth={4} />
          </g>
        </Wiggle>
        {/* ocean wave */}
        <Wiggle seed={22}>
          <g transform={`translate(960 770) scale(${o})`} opacity={clamp01(o * 1.5)}>
            <path d="M-170 60 C-120 60,-90 -10,-20 -60 C40 -100,120 -80,110 -20 C100 20,50 10,60 -20 C30 -10,40 40,90 60 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={16} strokeLinejoin="round" />
            <path d="M-170 60 C-120 60,-90 -10,-20 -60 C40 -100,120 -80,110 -20 C100 20,50 10,60 -20 C30 -10,40 40,90 60 Z" fill={COBALT} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
            <path d="M-120 40 C-80 10,-50 -30,0 -50" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
            <path d={stream(-190, 190, 66, 5, 22, f / 9)} fill="none" stroke={COBALT} strokeWidth={4} />
          </g>
        </Wiggle>
        {/* coffee cup with milk swirl */}
        <Wiggle seed={23}>
          <g transform={`translate(1500 770) scale(${m})`} opacity={clamp01(m * 1.5)}>
            <path d="M-110 -50 H110 L94 70 C90 90,74 96,60 96 H-60 C-74 96,-90 90,-94 70 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={16} strokeLinejoin="round" />
            <path d="M-110 -50 H110 L94 70 C90 90,74 96,60 96 H-60 C-74 96,-90 90,-94 70 Z" fill="#FFFFFF" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
            <path d="M110 -20 C160 -20,160 50,100 50" fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
            <ellipse cx={0} cy={-50} rx={110} ry={22} fill="#92400E" stroke={C.ink} strokeWidth={4} />
            <path d={`M0 -50 ${Array.from({ length: 30 }, (_, i) => { const th = i * 0.45 + f / 14, r = i * 3.2; return `L${(Math.cos(th) * r).toFixed(1)} ${(-50 + Math.sin(th) * r * 0.2).toFixed(1)}`; }).join(" ")}`} fill="none" stroke="#FEF3C7" strokeWidth={4} strokeLinecap="round" />
          </g>
        </Wiggle>
        <InkArrow at={tAir + 0.3} d="M420 680 C 430 600, 560 540, 700 470" head={[700, 470, -0.55]} />
        <InkArrow at={tOc + 0.3} d="M960 670 C 950 620, 962 580, 960 545" head={[960, 545, -1.57]} />
        <InkArrow at={tMilk + 0.3} d="M1500 680 C 1490 600, 1360 540, 1220 470" head={[1220, 470, -2.6]} />
      </Svg>
      <Callout at={tAir} x={420} y={890} align="center" text="Air over a wing" tone="ink" size={34} />
      <Callout at={tOc} x={960} y={890} align="center" text="Ocean currents" tone="blue" size={34} />
      <Callout at={tMilk} x={1500} y={890} align="center" text="Milk in your coffee" tone="gold" size={34} />
    </NShell>
  );
};

/* Scene 3 - the Millennium Prize: parchment scroll of seven problems, Navier-Stokes highlighted, $1,000,000 tag */
const SEVEN = ["Birch & Swinnerton-Dyer", "Hodge Conjecture", "Navier–Stokes Equations", "P vs NP", "Poincaré Conjecture", "Riemann Hypothesis", "Yang–Mills Mass Gap"];
export const NsScene03: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(3);
  const spr = useSpring();
  const scroll = spr(f, S(0.3));
  const unroll = ease(f, S(0.4), S(1.8));
  const tNS = w("nav-yay"), tM = w("million");
  const tag = spr(f, S(tM - 0.3));
  const swing = Math.sin(f / 22) * 4 * tag;
  return (
    <NShell n={3}>
      <Kicker at={w("2000") - 0.3} x={1080} y={170} text="Year 2000" tone="gold" />
      <Headline at={0.5} x={1080} y={220} size={84} lines={[[["The Millennium"]], [["Prize", "gold"]]]} />
      {/* parchment scroll */}
      <div style={{ position: "absolute", left: 170, top: 150, width: 760, height: 760, opacity: clamp01(scroll * 1.5), transform: `translateY(${(1 - scroll) * 60}px) rotate(-2deg)`, filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.12))" }}>
        <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 ${(1 - unroll) * 82}% 0)` }}>
          <div style={{ position: "absolute", inset: "30px 10px", background: "linear-gradient(180deg,#FEF7E0,#FDEBC4)", clipPath: "polygon(0 2%, 4% 0, 30% 1.5%, 60% 0, 96% 1%, 100% 3%, 99% 40%, 100% 70%, 98% 98%, 70% 100%, 40% 98.5%, 8% 100%, 1% 97%, 0 60%)" }} />
          <div style={{ position: "absolute", left: 70, right: 70, top: 80, textAlign: "center", fontFamily: SERIF, fontWeight: 800, fontSize: 40, color: C.ink, letterSpacing: 1 }}>The Seven Millennium<br />Prize Problems</div>
          <div style={{ position: "absolute", left: 90, right: 70, top: 230, fontFamily: SERIF, fontSize: 32, color: C.ink, lineHeight: 1.75 }}>
            {SEVEN.map((p, i) => (
              <div key={p} style={{ opacity: ease(f, S(w("seven") - 0.3 + i * 0.1), S(w("seven") + i * 0.1)) * (i === 2 ? 1 : 0.85), fontWeight: i === 2 ? 800 : 500 }}>
                <span style={{ fontFamily: DISPLAY, fontSize: 26, marginRight: 16, color: SLATE }}>{i + 1}.</span>
                {i === 2 ? <Highlight p={ease(f, S(tNS), S(tNS + 0.8))} color={YELLOW}>{p}</Highlight> : p}
              </div>
            ))}
          </div>
        </div>
        <div style={{ position: "absolute", left: -6, right: -6, top: 4, height: 40, borderRadius: 20, background: "linear-gradient(180deg,#E9C98B,#C9A061)", border: `3px solid ${C.ink}` }} />
        <div style={{ position: "absolute", left: -6, right: -6, top: 14 + unroll * 690, height: 40, borderRadius: 20, background: "linear-gradient(180deg,#E9C98B,#C9A061)", border: `3px solid ${C.ink}` }} />
      </div>
      <Stamp at={w("clay")} x={720} y={830} rot={-8} top="CLAY MATHEMATICS INSTITUTE" big="EST. PRIZE · 2000" size={44} col={COBALT} />
      {/* $1,000,000 editorial price tag */}
      <Svg>
        <g transform={`translate(1380 ${470 - (1 - tag) * 300}) rotate(${-8 + swing})`} opacity={clamp01(tag * 2)}>
          <path d="M-40 -150 C-20 -110, 20 -110, 30 -70" fill="none" stroke={C.ink} strokeWidth={3} />
          <path d="M-190 -60 H170 L230 0 L170 60 H-190 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={18} strokeLinejoin="round" />
          <path d="M-190 -60 H170 L230 0 L170 60 H-190 Z" fill="#FACC15" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
          <circle cx={178} cy={0} r={12} fill="#FFFFFF" stroke={C.ink} strokeWidth={3} />
          <text x={-10} y={24} textAnchor="middle" fontFamily={DISPLAY} fontSize={70} fontWeight={700} fill={C.ink}>$1,000,000</text>
        </g>
      </Svg>
      <Callout at={w("prove") - 0.2} x={1080} y={640} text="Prove how the equations truly behave" tone="ink" size={36} />
      <Line at={w("offering") - 0.2} x={1084} y={720} width={620} size={28} text="…to anyone who could do it, with full mathematical rigour." />
    </NShell>
  );
};

/* Scene 4 - the blowup question: smooth cobalt wave twists into a crimson infinity spike */
export const NsScene04: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(4);
  const draw = ease(f, S(0.6), S(w("fluid") + 0.6));
  const twist = ease(f, S(w("twist") - 0.2), S(w("singularity") + 0.6));
  const inf = ease(f, S(w("infinity") - 0.2), S(w("infinity") + 0.5));
  const axis = ease(f, S(w("finite") - 0.5), S(w("finite") + 0.4));
  const x1 = 1260, base = 640;
  let d = "";
  for (let x = 150; x <= x1; x += 8) {
    const env = 1 + twist * 1.6 * Math.pow((x - 150) / (x1 - 150), 6);
    d += `${x === 150 ? "M" : "L"}${x} ${(base + Math.sin(x / 60 - f / 10) * 34 * env).toFixed(1)}`;
  }
  const tipY = base - twist * 420, tipX = 1420;
  return (
    <NShell n={4}>
      <Headline at={0.4} x={150} y={120} size={74} lines={[[["Can Smooth Fluids"]], [["Explode Into Chaos?", "coral"]]]} />
      <Svg>
        <path d={d} fill="none" stroke={COBALT} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        {/* the spike */}
        {twist > 0 && (
          <g>
            <path d={`M${x1} ${base} C ${x1 + 90} ${base + 10}, ${tipX - 30} ${base - 40 * twist}, ${tipX} ${tipY}`} fill="none" stroke={CORAL} strokeWidth={7} strokeLinecap="round" />
            <path d={`M${x1 + 20} ${base + 30} C ${x1 + 110} ${base + 40}, ${tipX + 10} ${base - 30 * twist}, ${tipX} ${tipY}`} fill="none" stroke={CORAL} strokeWidth={3} opacity={0.6} />
            <circle cx={tipX} cy={tipY} r={16 + 30 * inf + 6 * Math.sin(f / 4) * inf} fill="rgba(220,38,38,0.18)" />
            <circle cx={tipX} cy={tipY} r={9} fill={CORAL} />
          </g>
        )}
        {/* time axis: t = 0 ... T* (finite) */}
        <g opacity={axis}>
          <path d={`M150 900 H${150 + 1300 * axis}`} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
          <path d="M150 885 V915" stroke={C.ink} strokeWidth={4} />
          <path d={`M${tipX} 880 V920`} stroke={CORAL} strokeWidth={5} />
          <text x={150} y={960} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={32} fill={C.ink}>t = 0</text>
          <text x={tipX} y={960} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={32} fontWeight={800} fill={CORAL}>T* &lt; ∞</text>
          <path d={`M${tipX} 870 V${tipY + 40}`} stroke={CORAL} strokeWidth={2} strokeDasharray="4 8" />
        </g>
      </Svg>
      <div style={{ position: "absolute", left: tipX + 40, top: tipY - 60, opacity: inf, fontFamily: SERIF, fontStyle: "italic", fontWeight: 800, fontSize: 64, color: CORAL }}>v → ∞</div>
      <Callout at={w("smooth")} x={160} y={460} text="Perfectly smooth, well-behaved" tone="blue" size={36} />
      <Callout at={w("blowup")} x={1000} y={330} text="A mathematical “blowup”" tone="coral" size={36} />
      <Callout at={w("singularity") + 0.2} x={1000} y={410} text="a singularity" tone="ink" size={30} />
    </NShell>
  );
};

/* Scene 5 - stuck for decades: paper piles, tangled chalk equations, brick wall, circled note */
const SCRIBBLES = ["∇·u = 0", "‖u‖∞", "∫|∇u|² dx", "ν Δu", "(u·∇)u", "∂ω/∂t", "E(t) ≤ E(0)", "L³", "ω = ∇×u", "Re ≫ 1"];
export const NsScene05: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(5);
  const spr = useSpring();
  const tangle = ease(f, S(w("feeds") - 0.2), S(w("nonlinear") + 1));
  const ring = w("nonlinear");
  const wall = spr(f, S(w("brick") - 0.3));
  const piles = lin(f, S(w("decades") - 0.4), S(w("down")), 0, 1);
  let loop = "";
  for (let i = 0; i <= 200; i++) {
    const t = i / 200 * Math.PI * 10;
    const x = 960 + Math.cos(t) * (200 + 60 * Math.sin(t * 1.7)) + Math.sin(t * 3.1) * 40;
    const y = 520 + Math.sin(t) * (120 + 40 * Math.cos(t * 2.3)) + Math.cos(t * 2.7) * 30;
    loop += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return (
    <NShell n={5}>
      <Headline at={0.4} x={150} y={110} size={70} lines={[[["Why Humans"]], [["Were Stuck", "gold"]]]} />
      <Svg>
        <path d={loop} fill="none" stroke="#9CA3AF" strokeWidth={2.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tangle} />
        {/* paper piles */}
        {[[300, 0], [480, 1], [640, 2]].map(([x, k]) => {
          const n = Math.floor(piles * (8 + k * 3));
          return Array.from({ length: n }, (_, i) => <Page key={`${k}-${i}`} x={x + (pseudo(i + k * 20) - 0.5) * 30} y={930 - i * 16} rot={(pseudo(i * 3 + k) - 0.5) * 16} s={0.75} seed={i + k} />);
        })}
        {/* brick wall */}
        <g transform={`translate(1450 ${950 - wall * 0})`} opacity={clamp01(wall * 1.5)}>
          {Array.from({ length: 7 }, (_, r) => Array.from({ length: 4 }, (_, c) => {
            const on = clamp01(wall * 7 - r);
            return <rect key={`${r}-${c}`} x={-180 + c * 90 + (r % 2) * 45 - 45} y={-r * 46 - 46 + (1 - on) * 30} width={84} height={40} rx={4} fill={r % 3 ? "#FCA5A5" : "#F87171"} stroke={C.ink} strokeWidth={3} opacity={on} />;
          }))}
          <path d="M-330 -150 L-240 -150" stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={wall} />
          <text x={-300} y={-170} fontFamily={HAND} fontSize={30} fill={C.ink} opacity={wall}>pen</text>
        </g>
      </Svg>
      {SCRIBBLES.map((s, i) => {
        const a = (i / SCRIBBLES.length) * Math.PI * 2 + 0.3;
        const on = ease(f, S(w("feeds") + i * 0.25), S(w("feeds") + i * 0.25 + 0.5));
        return <div key={s} style={{ position: "absolute", left: 960 + Math.cos(a) * 330 - 60, top: 520 + Math.sin(a) * 210 - 20, fontFamily: HAND, fontSize: 32, color: i % 3 ? SLATE : C.ink, opacity: on * 0.85, transform: `rotate(${(pseudo(i) - 0.5) * 24}deg)` }}>{s}</div>;
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, textAlign: "center", opacity: ease(f, S(ring - 0.3), S(ring + 0.3)), fontFamily: SERIF, fontStyle: "italic", fontWeight: 800, fontSize: 46, color: C.ink, lineHeight: 1.15 }}>
        Too Nonlinear for<br />Human Pen & Paper
      </div>
      <Svg style={{ filter: "none" }}><InkRing x={960} y={526} rx={300} ry={110} at={ring + 0.3} col={CORAL} /></Svg>
      <Callout at={w("decades")} x={150} y={330} text="For decades…" tone="gold" size={40} />
      <Callout at={w("tame")} x={1240} y={280} text="Stay tame — or break down?" tone="blue" size={34} />
    </NShell>
  );
};

/* Scene 6 - four cases: open-canvas split, unforced A & B (slate) vs forced C & D (cobalt, yellow sweep) */
export const NsScene06: React.FC = () => {
  const f = useCurrentFrame();
  const { w, exact } = useW(6);
  const spr = useSpring();
  const div = ease(f, S(w("four") - 0.3), S(w("four") + 0.6));
  const tA = exact("A", 0, 6.2), tB = exact("B", 0, 6.8), tC = exact("C", 0, 10.9), tD = exact("D", 0, 11.4);
  const L = (t: number) => spr(f, S(t - 0.2));
  const force = ease(f, S(w("force") - 0.3), S(w("force") + 0.6));
  const letter = (x: number, y: number, ch: string, p: number, col: string) => (
    <g transform={`translate(${x} ${y}) scale(${p})`} opacity={clamp01(p * 1.5)}>
      <circle r={74} fill="#FFFFFF" />
      <circle r={64} fill="none" stroke={col} strokeWidth={6} />
      <text y={30} textAnchor="middle" fontFamily={DISPLAY} fontSize={88} fontWeight={700} fill={col}>{ch}</text>
    </g>
  );
  return (
    <NShell n={6}>
      <Kicker at={0.2} align="center" x={0} y={80} text="The official prize rules" tone="ink" />
      <Headline at={0.4} align="center" x={0} y={122} size={80} lines={[[["Four"], ["Cases", "gold"]]]} />
      <Svg>
        <path d="M960 300 C 955 480, 966 700, 958 960" fill="none" stroke={C.ink} strokeWidth={4} strokeDasharray="10 10" pathLength={1} style={{ strokeDasharray: 1, strokeDashoffset: 1 - div }} />
        {/* calm streamlines left */}
        {[0, 1, 2].map((i) => <path key={i} d={stream(140, 860, 720 + i * 50, 6, 90, f / 30 + i)} fill="none" stroke={SLATE} strokeWidth={3} opacity={0.5 * ease(f, S(w("unforced")), S(w("unforced") + 1))} />)}
        {/* pushed streamlines right with force arrows */}
        {[0, 1, 2].map((i) => <path key={i} d={stream(1060, 1780, 720 + i * 50, 6 + 18 * force, 50, f / 10 + i)} fill="none" stroke={COBALT} strokeWidth={4} opacity={0.8 * ease(f, S(tC), S(tC + 1))} />)}
        {[1140, 1340, 1540].map((x, i) => <InkArrow key={x} at={w("push") - 0.3 + i * 0.15} d={`M${x} 610 C ${x + 20} 640, ${x + 30} 660, ${x + 40} 690`} head={[x + 40, 690, 1.2]} col={CORAL} width={4} />)}
        {letter(400, 500, "A", L(tA), SLATE)}
        {letter(600, 500, "B", L(tB), SLATE)}
        {letter(1320, 500, "C", L(tC), COBALT)}
        {letter(1520, 500, "D", L(tD), COBALT)}
      </Svg>
      <div style={{ position: "absolute", left: 140, width: 720, top: 860, textAlign: "center", fontFamily: SERIF, fontWeight: 800, fontSize: 40, color: SLATE, opacity: ease(f, S(w("unforced") - 0.2), S(w("unforced") + 0.4)) }}>
        Unforced Fluid <span style={{ fontStyle: "italic", fontWeight: 500 }}>(A & B)</span>
        <div style={{ fontSize: 24, fontWeight: 500, fontStyle: "italic" }}>moving on their own</div>
      </div>
      <div style={{ position: "absolute", left: 1000, width: 620, top: 860, textAlign: "center", fontFamily: SERIF, fontWeight: 800, fontSize: 34, color: C.ink, opacity: ease(f, S(w("external") - 0.3), S(w("external") + 0.3)) }}>
        <Highlight p={ease(f, S(w("external")), S(w("external") + 0.8))} color={YELLOW}>Smooth External Force</Highlight> <span style={{ fontStyle: "italic", fontWeight: 500 }}>(C & D)</span>
        <div style={{ fontSize: 24, fontWeight: 500, fontStyle: "italic", color: SLATE }}>a push from outside</div>
      </div>
    </NShell>
  );
};

export const _a1 = [Coin, EMERALD, Stamp];
