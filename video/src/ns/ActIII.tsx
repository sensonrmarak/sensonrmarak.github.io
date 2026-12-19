import React from "react";
import { useCurrentFrame } from "remotion";
import { C, COBALT, CORAL, Callout, Count, DISPLAY, EMERALD, Headline, Highlight, Kicker, Line, MONO, Person, S, SERIF, SLATE, Stamp, Svg, clamp01, ease, pseudo, useSpring } from "../bgmi/ui";
import { Coin, InkArrow, InkRing, NShell, Tick, Wiggle, YELLOW, useW } from "./common";

/* ACT III - the human vs AI controversy (scenes 13-18) */

/* Scene 13 - September 8: a front page slams down, more papers fly in behind */
export const NsScene13: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(13);
  const spr = useSpring();
  const slam = spr(f, S(w("published") - 0.3));
  const hl = ease(f, S(w("headlines")), S(w("headlines") + 0.8));
  const world = ease(f, S(w("erupted") - 0.2), S(w("worldwide") + 1));
  const paper = (x: number, y: number, rot: number, s: number, op: number, key: string, main = false) => (
    <div key={key} style={{ position: "absolute", left: x, top: y, width: 1000 * s, height: 640 * s, transform: `translate(-50%,-50%) rotate(${rot}deg)`, opacity: op, filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.12))" }}>
      <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", clipPath: "polygon(0 1%, 3% 0, 50% 0.6%, 97% 0, 100% 2%, 99.4% 50%, 100% 98%, 96% 100%, 50% 99.3%, 2% 100%, 0 97%, 0.5% 50%)" }} />
      <div style={{ position: "absolute", left: 36 * s, right: 36 * s, top: 22 * s, borderBottom: `${3 * s}px double ${C.ink}`, paddingBottom: 8 * s, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <span style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 52 * s, color: C.ink, letterSpacing: 1 }}>The Morning Edition</span>
        <span style={{ fontFamily: MONO, fontSize: 16 * s, color: C.ink }}>SEPTEMBER 8, 2026</span>
      </div>
      {main && (
        <div style={{ position: "absolute", left: 36, right: 36, top: 120, fontFamily: DISPLAY, fontWeight: 700, fontSize: 56, lineHeight: 1.1, whiteSpace: "nowrap", color: C.ink }}>
          <Highlight p={hl} color={YELLOW}>OPENAI CLAIMS</Highlight><br /><Highlight p={hl} color={YELLOW}>NAVIER–STOKES BREAKTHROUGH</Highlight>
        </div>
      )}
      {Array.from({ length: 3 }, (_, c) => Array.from({ length: main ? 8 : 18 }, (_, r) => (
        <div key={`${c}-${r}`} style={{ position: "absolute", left: (36 + c * 315) * s, top: (main ? 330 : 120) * s + r * 30 * s, width: (290 - ((r * 37 + c * 11) % 50)) * s, height: 9 * s, borderRadius: 4, background: "#D1D5DB" }} />
      )))}
    </div>
  );
  return (
    <NShell n={13}>
      {[[420, 330, -14, 0.55], [1540, 300, 11, 0.5], [330, 800, 9, 0.5], [1590, 790, -8, 0.55]].map(([x, y, r, s], i) => paper(x - (1 - world) * (i % 2 ? -400 : 400), y, r, s, clamp01(world * 2 - i * 0.2) * 0.9, `p${i}`))}
      {paper(960, 520, -2 + (1 - slam) * 6, 0.95 + (1 - slam) * 0.5, clamp01(slam * 2), "main", true)}
      <Line at={w("glance") - 0.3} align="center" x={0} y={880} size={34} text={<i>At first glance, AI had conquered one of math’s greatest mountains…</i>} />
    </NShell>
  );
};

/* Scene 14 - the rival mathematicians: timeline ribbon Sep 7 vs Sep 8 linked by a crimson question mark */
export const NsScene14: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(14);
  const spr = useSpring();
  const rib = ease(f, S(0.4), S(2));
  const X7 = 760, X8 = 1260, Y = 620;
  const m7 = spr(f, S(w("tristan") - 0.4)), m8 = spr(f, S(w("twelve") - 0.4));
  const gap = ease(f, S(w("twelve")), S(w("earlier") + 0.4));
  return (
    <NShell n={14}>
      <Headline at={0.3} x={150} y={110} size={70} lines={[[["Just 12 Hours"]], [["Earlier", "coral"]]]} />
      <Line at={w("dispute") - 0.3} x={154} y={300} width={760} size={28} text="Behind the scenes, a fierce scientific dispute was already boiling." />
      <Svg>
        <path d={`M150 ${Y} H${150 + 1620 * rib}`} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        {["SEP 6", "SEP 7", "SEP 8", "SEP 9"].map((d, i) => {
          const x = 260 + i * 500;
          return (
            <g key={d} opacity={clamp01(rib * 4 - i * 0.6)}>
              <path d={`M${x} ${Y - 16} V${Y + 16}`} stroke={C.ink} strokeWidth={4} />
              <text x={x} y={Y + 58} textAnchor="middle" fontFamily={MONO} fontSize={24} fontWeight={700} fill={C.ink} letterSpacing={3}>{d}</text>
            </g>
          );
        })}
        {/* Sep 7: the mathematicians */}
        <g transform={`translate(${X7} ${Y - 70}) scale(${m7})`} opacity={clamp01(m7 * 1.5)}>
          <Person x={-34} y={0} s={1.1} col={SLATE} />
          <Person x={34} y={0} s={1.1} col={C.ink} />
        </g>
        {/* Sep 8: the AI lab tower */}
        <g transform={`translate(${X8} ${Y - 40}) scale(${m8})`} opacity={clamp01(m8 * 1.5)}>
          {[0, 1, 2, 3].map((i) => <g key={i}><rect x={-46} y={-40 - i * 36} width={92} height={30} rx={4} fill="#FFFFFF" stroke={C.ink} strokeWidth={3} /><circle cx={30} cy={-25 - i * 36} r={4} fill={COBALT} opacity={0.5 + 0.5 * Math.sin(f / 6 + i)} /></g>)}
        </g>
        {/* crimson bracket + question mark */}
        <path d={`M${X7} ${Y + 100} Q ${X7} ${Y + 130}, ${X7 + 30} ${Y + 130} H${X8 - 30} Q ${X8} ${Y + 130}, ${X8} ${Y + 100}`} fill="none" stroke={CORAL} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - gap} />
      </Svg>
      <div style={{ position: "absolute", left: (X7 + X8) / 2 - 60, width: 120, top: Y + 140, textAlign: "center", fontFamily: SERIF, fontWeight: 900, fontSize: 90, color: CORAL, opacity: gap, transform: `scale(${0.6 + 0.4 * gap})` }}>?</div>
      <div style={{ position: "absolute", left: (X7 + X8) / 2 - 140, width: 280, top: Y - 54, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 800, fontSize: 34, color: CORAL, opacity: gap }}>12 hours</div>
      <Callout at={w("buckmaster")} x={X7} y={Y + 260} align="center" text="Buckmaster & Alpöge" sub="related result, using AI tools of their own" tone="ink" size={34} />
      <Callout at={w("twelve") + 0.3} x={X8 + 200} y={Y - 260} align="center" text="OpenAI’s announcement" tone="blue" size={34} />
    </NShell>
  );
};

/* Scene 15 - priority and data dispute: researchers facing an AI server tower */
export const NsScene15: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(15);
  const spr = useSpring();
  const L = spr(f, S(0.4)), R = spr(f, S(w("openai") - 0.4));
  const q = ease(f, S(w("rumors") - 0.3), S(w("rumors") + 0.6));
  return (
    <NShell n={15}>
      <Headline at={0.3} align="center" x={0} y={100} size={70} lines={[[["Who Got There"], ["First?", "coral"]]]} />
      <Svg>
        {/* university researchers (paper cutouts) */}
        <Wiggle seed={15}>
          <g transform={`translate(470 640) scale(${L})`} opacity={clamp01(L * 1.5)}>
            <path d="M-190 0 L0 -110 L190 0" fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
            {[-90, -30, 30, 90].map((x, i) => <path key={i} d={`M${x - 14} 10 V120 M${x + 14} 10 V120`} stroke={C.ink} strokeWidth={6} />)}
            <path d="M-200 130 H200" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
            {[-120, 0, 120].map((x, i) => <Person key={i} x={x} y={300} s={1.25} col={[COBALT, C.ink, SLATE][i]} />)}
          </g>
        </Wiggle>
        {/* AI server tower */}
        <Wiggle seed={16}>
          <g transform={`translate(1450 840) scale(${R})`} opacity={clamp01(R * 1.5)}>
            {Array.from({ length: 8 }, (_, i) => (
              <g key={i}>
                <rect x={-110} y={-40 - i * 50} width={220} height={42} rx={6} fill="#FFFFFF" stroke={C.ink} strokeWidth={4} />
                {[0, 1, 2].map((k) => <circle key={k} cx={60 + k * 16} cy={-19 - i * 50} r={5} fill={k === 2 ? EMERALD : COBALT} opacity={0.4 + 0.6 * Math.abs(Math.sin(f / 7 + i + k))} />)}
                <path d={`M-90 ${-19 - i * 50} H20`} stroke="#9CA3AF" strokeWidth={4} />
              </g>
            ))}
          </g>
        </Wiggle>
        <InkArrow at={w("raced") - 0.2} d="M720 560 C 900 500, 1080 500, 1290 560" head={[1290, 560, 0.3]} col={CORAL} />
        <InkArrow at={w("rumors") - 0.2} d="M1290 660 C 1080 720, 900 720, 720 660" head={[720, 660, 2.85]} col={C.ink} />
      </Svg>
      <div style={{ position: "absolute", left: 900, width: 220, top: 540, textAlign: "center", fontFamily: SERIF, fontWeight: 900, fontSize: 96, color: CORAL, opacity: q }}>?</div>
      <Callout at={w("priority")} x={960} y={790} align="center" text="Research priority" tone="coral" size={34} />
      <Callout at={w("data")} x={960} y={860} align="center" text="Data privacy" tone="blue" size={34} />
      <Callout at={w("credit")} x={960} y={930} align="center" text="Credit in the age of AI labs" tone="ink" size={34} />
      <Callout at={w("questioned")} x={190} y={300} text="Codex data questions & a race to publish" tone="ink" size={30} />
    </NShell>
  );
};

/* Scene 16 - the compute question: a giant scale; $1M prize vs $6-15M of compute gold bars */
export const NsScene16: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(16);
  const spr = useSpring();
  const scale = ease(f, S(0.3), S(1.4));
  const coin = spr(f, S(w("million") - 0.4));
  const bars = ease(f, S(w("running") - 0.2), S(w("hours") + 0.4));
  const tilt = 14 * ease(f, S(w("cost") - 0.4), S(w("fifteen") + 1.4)) - 4 * coin * (1 - bars);
  const PX = 960, PY = 360, ARM = 470;
  const rad = (tilt * Math.PI) / 180;
  const lx = PX - Math.cos(rad) * ARM, ly = PY - Math.sin(rad) * ARM, rx = PX + Math.cos(rad) * ARM, ry = PY + Math.sin(rad) * ARM;
  const pan = (x: number, y: number) => <g><path d={`M${x} ${y} L${x - 120} ${y + 200} M${x} ${y} L${x + 120} ${y + 200}`} stroke={C.ink} strokeWidth={3} /><path d={`M${x - 150} ${y + 200} H${x + 150} Q${x} ${y + 270} ${x - 150} ${y + 200} Z`} fill="#FFFFFF" stroke={C.ink} strokeWidth={4} /></g>;
  const nb = Math.floor(bars * 9);
  return (
    <NShell n={16}>
      <Headline at={0.3} x={150} y={100} size={66} lines={[[["An Ironic"], ["Twist", "gold"]]]} />
      <Svg>
        <g opacity={scale}>
          <path d={`M${PX} ${PY} V900 M${PX - 140} 900 H${PX + 140}`} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
          <path d={`M${lx} ${ly} L${rx} ${ry}`} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
          <circle cx={PX} cy={PY} r={16} fill={C.ink} />
          {pan(lx, ly)}
          {pan(rx, ry)}
        </g>
        <g opacity={clamp01(coin * 1.5)}><Coin x={lx} y={ly + 140 - (1 - coin) * 300} s={0.62} /></g>
        {Array.from({ length: nb }, (_, i) => {
          const row = Math.floor(i / 3), col = i % 3;
          const x = rx - 90 + col * 64 + row * 32 - (row >= 1 ? 32 : 0), y = ry + 170 - row * 34;
          return <path key={i} d={`M${x - 30} ${y} L${x - 20} ${y - 30} H${x + 20} L${x + 30} ${y} Z`} fill="#F59E0B" stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />;
        })}
      </Svg>
      <Count at={w("million") - 0.2} dur={0.8} to={1} prefix="$" suffix="M" x={lx - 40} y={ly + 330} align="center" tone="gold" size={70} label="the prize" />
      <div style={{ position: "absolute", left: rx - 230, width: 460, top: ry + 300, textAlign: "center", opacity: ease(f, S(w("six") - 0.2), S(w("six") + 0.4)) }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 76, color: CORAL, lineHeight: 1 }}>$6M – $15M+</div>
        <div style={{ fontFamily: MONO, fontSize: 18, letterSpacing: 3, color: C.ink, marginTop: 8 }}>EST. AI COMPUTE COST</div>
      </div>
      <Line at={w("running") - 0.2} x={1240} y={130} width={520} size={26} text="10,000 frontier agents × 88 hours" />
    </NShell>
  );
};

/* Scene 17 - prize declined: a $1M cheque stamped PRIZE UNCLAIMED; credit to concurrent human mathematicians */
export const NsScene17: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(17);
  const spr = useSpring();
  const chk = spr(f, S(0.5));
  const tro = spr(f, S(w("trophy") - 0.4));
  return (
    <NShell n={17}>
      <Headline at={0.3} x={150} y={100} size={66} lines={[[["Why OpenAI"]], [["Declined the Prize", "gold"]]]} />
      {/* paper cheque */}
      <div style={{ position: "absolute", left: 150, top: 340, width: 1000, height: 420, opacity: clamp01(chk * 1.5), transform: `translateY(${(1 - chk) * 60}px) rotate(-2deg)`, filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.12))" }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg,#F0FDF4,#ECFDF5)", border: `3px solid ${C.ink}`, borderRadius: 8 }} />
        <div style={{ position: "absolute", left: 40, top: 30, fontFamily: SERIF, fontWeight: 900, fontSize: 30, color: C.ink }}>Millennium Prize · Navier–Stokes</div>
        <div style={{ position: "absolute", right: 40, top: 34, fontFamily: MONO, fontSize: 20, color: C.ink }}>No. 000001</div>
        <div style={{ position: "absolute", left: 40, top: 120, fontFamily: SERIF, fontStyle: "italic", fontSize: 28, color: SLATE }}>Pay to the order of</div>
        <div style={{ position: "absolute", left: 300, right: 300, top: 148, borderBottom: `2px solid ${C.ink}` }} />
        <div style={{ position: "absolute", right: 40, top: 104, fontFamily: DISPLAY, fontWeight: 700, fontSize: 64, color: C.ink, border: `3px solid ${C.ink}`, padding: "0 16px", background: "#FFFFFF" }}>$1,000,000</div>
        <div style={{ position: "absolute", left: 40, top: 230, fontFamily: SERIF, fontStyle: "italic", fontSize: 30, color: C.ink }}>One million dollars ——————————————</div>
        <div style={{ position: "absolute", right: 60, bottom: 40, width: 280, borderTop: `2px solid ${C.ink}`, textAlign: "center", fontFamily: MONO, fontSize: 16, color: SLATE, paddingTop: 6 }}>SIGNATURE</div>
      </div>
      <Stamp at={w("not") + 0.1} x={650} y={560} rot={-12} top="OPENAI ANNOUNCES" big="PRIZE UNCLAIMED" size={84} />
      {/* trophy with crimson cross */}
      <Svg>
        <Wiggle seed={17}>
          <g transform={`translate(1500 560) scale(${tro})`} opacity={clamp01(tro * 1.5)}>
            <path d="M-80 -120 H80 V-40 C80 20,40 50,0 50 C-40 50,-80 20,-80 -40 Z" fill="#FACC15" stroke={C.ink} strokeWidth={4} />
            <path d="M-80 -100 C-140 -100,-140 -20,-70 -10 M80 -100 C140 -100,140 -20,70 -10" fill="none" stroke={C.ink} strokeWidth={6} />
            <path d="M-14 50 V110 M14 50 V110 M-60 110 H60 V140 H-60 Z" fill="#FACC15" stroke={C.ink} strokeWidth={4} />
          </g>
        </Wiggle>
        {(() => { const p = ease(f, S(w("trophy") + 0.1), S(w("race") + 0.3)); return <path d="M1390 430 L1610 690 M1610 430 L1390 690" stroke={CORAL} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />; })()}
      </Svg>
      <div style={{ position: "absolute", left: 150, top: 830, fontFamily: SERIF, fontWeight: 800, fontSize: 40, color: C.ink, opacity: ease(f, S(w("crediting") - 0.3), S(w("crediting") + 0.3)) }}>
        <Highlight p={ease(f, S(w("crediting")), S(w("crediting") + 0.9))} color={YELLOW}>Crediting concurrent human mathematicians</Highlight>
      </div>
      <Callout at={w("buckmaster")} x={160} y={910} text="Buckmaster & Alpöge" sub="concurrent work on forced fluid equations" tone="ink" size={30} />
      <Callout at={w("trophy")} x={1500} y={760} align="center" text="Not a trophy race" tone="coral" size={34} />
    </NShell>
  );
};

/* Scene 18 - the fine print: C & D ticked, A & B glow crimson "still unsolved" */
export const NsScene18: React.FC = () => {
  const f = useCurrentFrame();
  const { w, exact } = useW(18);
  const spr = useSpring();
  const tC = exact("C", 0, 8.2), tA = exact("A", 0, 13.2);
  const pos: [string, number, string][] = [["A", 300, "a"], ["B", 620, "b"], ["C", 1300, "c"], ["D", 1620, "d"]];
  const glow = ease(f, S(w("remain") - 0.2), S(w("unsolved") + 0.4));
  return (
    <NShell n={18}>
      <Kicker at={0.2} align="center" x={0} y={80} text="An essential caveat" tone="coral" />
      <Headline at={0.4} align="center" x={0} y={122} size={80} lines={[[["The Fine"], ["Print", "gold"]]]} />
      <Svg>
        {pos.map(([ch, x], i) => {
          const at = i < 2 ? tA - 0.4 + i * 0.3 : tC - 0.4 + (i - 2) * 0.3;
          const p = spr(f, S(Math.min(at, i < 2 ? 2 : 2.4) + i * 0.15));
          const red = i < 2;
          return (
            <g key={ch} transform={`translate(${x} 520) scale(${p})`} opacity={clamp01(p * 1.5)}>
              {red && <circle r={130 + 10 * Math.sin(f / 8)} fill={`rgba(220,38,38,${0.14 * glow})`} />}
              <circle r={104} fill="#FFFFFF" />
              <circle r={92} fill="none" stroke={red ? (glow > 0.3 ? CORAL : SLATE) : COBALT} strokeWidth={8} />
              <text y={38} textAnchor="middle" fontFamily={DISPLAY} fontSize={120} fontWeight={700} fill={red ? (glow > 0.3 ? CORAL : SLATE) : COBALT}>{ch}</text>
            </g>
          );
        })}
        <Tick x={1300} y={700} p={ease(f, S(tC), S(tC + 0.5))} />
        <Tick x={1620} y={700} p={ease(f, S(tC + 0.4), S(tC + 0.9))} />
        <path d="M960 380 V780" stroke={C.ink} strokeWidth={3} strokeDasharray="8 10" />
      </Svg>
      <Callout at={w("forced")} x={1460} y={790} align="center" text="Forced fluids · addressed" tone="emerald" size={34} />
      <div style={{ position: "absolute", left: 160, width: 600, top: 760, textAlign: "center", opacity: ease(f, S(w("unforced") - 0.2), S(w("unforced") + 0.4)) }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 52, color: CORAL, lineHeight: 1.05 }}>Still Unsolved</div>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 30, color: C.ink, marginTop: 8 }}>
          <Highlight p={glow} color={YELLOW}>The core mystery remains</Highlight>
        </div>
      </div>
    </NShell>
  );
};

export const _a3 = [Kicker, InkRing, pseudo, EMERALD];
