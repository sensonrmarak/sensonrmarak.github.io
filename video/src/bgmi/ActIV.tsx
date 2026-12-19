import React from "react";
import { useCurrentFrame } from "remotion";
import {
  MONO, SERIF, C, CITY, CORAL, COBALT, Callout, Count, EMERALD, Headline, Headset, IndiaMap, Kicker, Line, Person, Phone, Ripple, S, SAFFRON, SANS, SLATE, Shell, Svg,
  arcD, clamp01, dash, ease, geo, lin, pseudo, qPoint, useSpring, useWords,
} from "./ui";

/* ACT IV - social mobility and the impact on India (scenes 17-26) */

/* Scene 17 - permanent approval: the dial closes in emerald and blooms into cricket, cinema and Hindi voice */
export const Scene17: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useWords(17);
  const close = ease(f, S(w("passed") - 0.3), S(w("cleanly") + 0.6));
  const check = ease(f, S(w("permanent") - 0.3), S(w("permanent") + 0.6));
  const cx = 960, cy = 480, R = 170;
  const petal = (at: number) => useSpring()(f, S(at - 0.2));
  const pC = petal(w("cricket")), pB = petal(w("bollywood")), pH = petal(w("hindi"));
  const sat = (p: number, tx: number, ty: number): [number, number] => [cx + (tx - cx) * (0.4 + 0.6 * p), cy + (ty - cy) * (0.4 + 0.6 * p)];
  const [bx, by] = sat(pC, 500, 480), [sx, sy] = sat(pB, 1440, 300), [hx, hy] = sat(pH, 1440, 640);
  return (
    <Shell n={17} warm={[960, 480]} cool={[960, 900]}>
      <Svg>
        <circle cx={cx} cy={cy} r={R + 40} fill={`rgba(209,250,229,${0.7 * check})`} />
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.grid} strokeWidth={14} />
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={EMERALD} strokeWidth={14} strokeLinecap="round" transform={`rotate(-90 ${cx} ${cy})`} style={dash(2 * Math.PI * R, close)} />
        <path d={`M${cx - 60} ${cy + 4} L${cx - 14} ${cy + 50} L${cx + 70} ${cy - 46}`} fill="none" stroke={EMERALD} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" style={dash(240, check)} />
        {/* connectors */}
        {[[bx, by, pC], [sx, sy, pB], [hx, hy, pH]].map(([x, y, p], i) => <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke={SAFFRON} strokeWidth={2} strokeDasharray="3 8" opacity={clamp01(p as number) * 0.7} />)}
        {/* cricket bat + ball */}
        <g transform={`translate(${bx} ${by}) scale(${pC}) rotate(${-30 + Math.sin(f / 30) * 6})`} opacity={clamp01(pC)}>
          <path d="M-14 -110 H14 V-40 C24 -30,24 70,16 90 C10 100,-10 100,-16 90 C-24 70,-24 -30,-14 -40 Z" fill="#FEF3C7" stroke={C.gold} strokeWidth={5} strokeLinejoin="round" />
          <circle cx={56} cy={60} r={20} fill={CORAL} />
          <path d="M42 50 Q56 60 70 70" stroke="#FFFFFF" strokeWidth={3} fill="none" />
        </g>
        {/* cinema spotlight */}
        <g transform={`translate(${sx} ${sy}) scale(${pB})`} opacity={clamp01(pB)}>
          <rect x={-96} y={-36} width={192} height={130} rx={8} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={14} />
          <rect x={-96} y={-36} width={192} height={130} rx={8} fill={C.ink} />
          <text y={44} textAnchor="middle" fontFamily={MONO} fontSize={20} fontWeight={700} fill="#FFFFFF" letterSpacing={3}>BOLLYWOOD</text>
          <g transform={`rotate(${-18 + 18 * Math.abs(Math.sin(f / 14))} -96 -40)`}>
            <rect x={-96} y={-74} width={192} height={34} fill="#FFFFFF" stroke={C.ink} strokeWidth={5} />
            {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M${-86 + k * 40} -72 l24 0 l-14 30 l-24 0 Z`} fill={C.ink} />)}
          </g>
        </g>
        {/* Hindi voice pack waves */}
        <g transform={`translate(${hx} ${hy}) scale(${pH})`} opacity={clamp01(pH)}>
          {Array.from({ length: 9 }, (_, i) => { const h = 24 + 60 * Math.abs(Math.sin(f / 7 + i * 0.8)) * Math.sin(((i + 1) / 10) * Math.PI); return <line key={i} x1={-80 + i * 20} y1={-h / 2} x2={-80 + i * 20} y2={h / 2} stroke={COBALT} strokeWidth={9} strokeLinecap="round" />; })}
        </g>
      </Svg>
      <Callout at={w("cricket") + 0.2} x={bx} y={by + 130} align="center" text="Cricket crossovers" tone="gold" size={34} />
      <Callout at={w("bollywood") + 0.2} x={sx} y={sy + 140} align="center" text="Bollywood collaborations" tone="ink" size={34} />
      <Callout at={w("hindi") + 0.2} x={hx} y={hy + 70} align="center" text="Hindi voice packs" tone="blue" size={34} />
      <Callout at={w("permanent")} x={cx} y={cy + 230} align="center" text="Permanent approval" sub="90-day review passed" tone="emerald" size={46} />
    </Shell>
  );
};

/* Scene 18 - shattering stereotypes: a winding ribbon from a rooftop gamer to a broadcast mic to a family home */
export const Scene18: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useWords(18);
  const path = "M 140 820 C 420 820, 420 520, 640 520 S 900 760, 1120 720 S 1400 420, 1700 470";
  const draw = ease(f, S(w("watching") - 0.4), S(w("families") + 0.8));
  const st = [w("smaller"), w("streaming"), w("families")];
  const pop = (i: number) => useSpring()(f, S(st[i] - 0.2));
  const p0 = pop(0), p1 = pop(1), p2 = pop(2);
  return (
    <Shell n={18} warm={[600, 600]} cool={[1500, 500]}>
      <Headline at={0.3} x={150} y={110} size={76} lines={[[["Shattering Old"]], [["Stereotypes", "blue"]]]} />
      <Svg>
        <defs><linearGradient id="s18" x1="0" x2="1"><stop offset="0" stopColor={SAFFRON} /><stop offset="0.5" stopColor={COBALT} /><stop offset="1" stopColor={EMERALD} /></linearGradient></defs>
        <path d={path} fill="none" stroke="url(#s18)" strokeWidth={22} strokeLinecap="round" opacity={0.18} style={dash(2200, draw)} />
        <path d={path} fill="none" stroke="url(#s18)" strokeWidth={6} strokeLinecap="round" style={dash(2200, draw)} />
        {/* rooftop gamer */}
        <g transform={`translate(560 470) scale(${p0})`} opacity={clamp01(p0)}>
          <path d="M-120 40 L0 -30 L120 40" fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <Person x={0} y={-30} s={1} col={C.ink} />
          <g transform="translate(26 -64) rotate(-12)"><Phone x={0} y={0} s={0.16} stroke={SAFFRON} /></g>
          <path d="M60 -100 l10 -16 M80 -90 l16 -10" stroke={SAFFRON} strokeWidth={4} strokeLinecap="round" />
        </g>
        {/* broadcast mic */}
        <g transform={`translate(1120 650) scale(${p1})`} opacity={clamp01(p1)}>
          <path d="M-26 -90 C-26 -126,26 -126,26 -90 V-40 C26 -4,-26 -4,-26 -40 Z" fill={COBALT} />
          <path d="M-46 -50 C-46 10,46 10,46 -50 M0 -14 V30 M-30 30 H30" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          {[1, 2].map((k) => <path key={k} d={`M${-60 - k * 22} -110 C${-80 - k * 22} -70,${-80 - k * 22} -30,${-60 - k * 22} 0 M${60 + k * 22} -110 C${80 + k * 22} -70,${80 + k * 22} -30,${60 + k * 22} 0`} fill="none" stroke={COBALT} strokeWidth={4} opacity={0.3 + 0.4 * Math.abs(Math.sin(f / 12 + k))} />)}
        </g>
        {/* family home */}
        <g transform={`translate(1660 400) scale(${p2})`} opacity={clamp01(p2)}>
          <path d="M-140 0 L0 -110 L140 0" fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
          <path d="M-110 -20 V120 M110 -20 V120 M-130 120 H130" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <circle cx={0} cy={0} r={58} fill="rgba(209,250,229,0.8)" />
          <Person x={-46} y={112} s={0.95} col={C.ink} />
          <Person x={46} y={112} s={0.95} col="#334155" />
          <Person x={0} y={112} s={0.62} col={EMERALD} />
        </g>
      </Svg>
      <Callout at={st[0] + 0.3} x={420} y={400} align="right" text="Creators from smaller towns" tone="gold" size={32} />
      {[["Creators", 0], ["Streaming", 1], ["Esports", 2]].map(([t, i]) => <Callout key={t as string} at={w((t as string).toLowerCase())} x={1120 - 190 + (i as number) * 190} y={730} align="center" text={t as string} tone="blue" size={30} />)}
      <Callout at={st[2] + 0.4} x={1660} y={560} align="center" text="New digital careers" tone="emerald" size={32} />
      <Line at={w("livelihoods") - 0.2} x={154} y={300} width={600} size={28} text={<>Earning <b style={{ color: C.ink }}>real livelihoods</b> in digital entertainment</>} />
    </Shell>
  );
};

/* Scene 19 - a stadium sport: 2.5D arena bowl with cobalt/gold lights and a living crowd */
export const Scene19: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useWords(19);
  const build = ease(f, S(0.3), S(2.4));
  const lights = ease(f, S(w("tournaments") - 0.4), S(w("tournaments") + 0.8));
  const cx = 960, cy = 640;
  return (
    <Shell n={19} warm={[960, 700]} cool={[960, 300]}>
      <Kicker at={0.2} align="center" x={0} y={90} text="In the arena" tone="blue" />
      <Headline at={0.4} align="center" x={0} y={130} size={74} lines={[[["Esports Became a"], ["Stadium Sport", "gold"]]]} />
      <Svg>
        {/* light beams */}
        {[-1, 1].map((sd) => [0, 1, 2].map((k) => (
          <path key={`${sd}${k}`} d={`M${cx + sd * (620 - k * 60)} 300 L${cx + sd * (120 + k * 120) + Math.sin(f / 40 + k) * 60} ${cy + 30} L${cx + sd * (220 + k * 120) + Math.sin(f / 40 + k) * 60} ${cy + 30} Z`}
            fill={k % 2 ? "rgba(37,99,235,0.10)" : "rgba(245,158,11,0.12)"} opacity={lights} />
        )))}
        {[-1, 1].map((sd) => [0, 1, 2].map((k) => <circle key={`l${sd}${k}`} cx={cx + sd * (620 - k * 60)} cy={300} r={10} fill={k % 2 ? COBALT : SAFFRON} opacity={lights} />))}
        {/* bowl rings */}
        {[0, 1, 2, 3, 4].map((i) => (
          <ellipse key={i} cx={cx} cy={cy + i * 26} rx={(330 + i * 90) * build} ry={(80 + i * 26) * build} fill="none" stroke={i === 0 ? C.gold : C.ink} strokeWidth={i === 0 ? 5 : 2.5} opacity={i === 0 ? 1 : 0.35} />
        ))}
        {/* crowd dots on tiers */}
        {Array.from({ length: 220 }, (_, i) => {
          const tier = 1 + (i % 4), a = (i / 220) * Math.PI * 2 * 5 + tier;
          const rx = (330 + tier * 90 - 40) * build, ry = (80 + tier * 26 - 12) * build;
          const y = cy + tier * 26 + Math.sin(a) * ry;
          if (Math.sin(a) < -0.15 && tier < 3) return null;
          const jump = Math.max(0, Math.sin(f / 7 + i * 1.3)) * 5 * lights;
          return <circle key={i} cx={cx + Math.cos(a) * rx} cy={y - jump} r={4.5} fill={i % 7 === 0 ? SAFFRON : i % 5 === 0 ? COBALT : "#334155"} opacity={0.75 * build} />;
        })}
        {/* stage glow */}
        <ellipse cx={cx} cy={cy} rx={250 * build} ry={56 * build} fill="rgba(254,243,199,0.9)" />
        <Ripple x={cx} y={cy - 6} col={C.gold} at={w("tournaments")} r={90} />
      </Svg>
      <Callout at={w("tournaments")} x={cx} y={cy - 30} align="center" text="BGIS · BMPS" tone="ink" size={34} />
      <Count at={w("seven") - 0.2} to={728} suffix="K+" x={330} y={430} align="center" tone="blue" size={100} label="Peak live viewers" />
      <Count at={w("packing") - 0.2} dur={0.9} to={12000} suffix="+" x={1590} y={430} align="center" tone="gold" size={100} label="Fans in the arena" />
      <Kicker at={w("records") - 0.3} align="center" x={0} y={930} text="Records in 2026" tone="gold" />
    </Shell>
  );
};

/* Scene 20 - household brands: a 3D carousel of trophies, camera lenses and team crests */
export const Scene20: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useWords(20);
  const items = ["SouL", "trophy", "GodLike", "lens", "Orangutan", "mic"];
  const rot = f / 110;
  const on = ease(f, S(0.3), S(1.6));
  const careers: [string, number][] = [["Pro athletes", w("athletes")], ["Casters", w("casters")], ["Coaches", w("coaches")], ["Creators", w("creators")]];
  const draw = (k: string) => {
    if (k === "trophy") return (<g><path d="M-40 -60 H40 V-20 C40 20,-40 20,-40 -20 Z" fill={SAFFRON} /><path d="M-40 -50 C-70 -50,-70 -10,-36 -8 M40 -50 C70 -50,70 -10,36 -8" fill="none" stroke={C.gold} strokeWidth={6} /><path d="M-8 18 H8 V44 H-8 Z M-34 44 H34 V58 H-34 Z" fill={C.gold} /></g>);
    if (k === "lens") return (<g><circle r={56} fill="#FFFFFF" stroke={C.ink} strokeWidth={8} /><circle r={34} fill={COBALT} opacity={0.85} /><circle r={14} fill="#0F172A" /><circle cx={-12} cy={-14} r={6} fill="#FFFFFF" /></g>);
    if (k === "mic") return <Headset x={0} y={-6} s={1} col={EMERALD} />;
    return (
      <g>
        <path d="M0 -70 L58 -50 V0 C58 44,26 66,0 78 C-26 66,-58 44,-58 0 V-50 Z" fill="#FFFFFF" stroke={k === "SouL" ? COBALT : k === "GodLike" ? CORAL : SAFFRON} strokeWidth={7} strokeLinejoin="round" />
        <text y={14} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={k === "Orangutan" ? 22 : 28} fill={C.ink}>{k}</text>
      </g>
    );
  };
  const placed = items.map((k, i) => {
    const a = rot + (i / items.length) * Math.PI * 2;
    return { k, x: 960 + Math.sin(a) * 520, y: 560 + Math.cos(a) * 60, z: Math.cos(a) };
  }).sort((a, b) => a.z - b.z);
  return (
    <Shell n={20} warm={[960, 560]} cool={[960, 900]}>
      <Headline at={0.3} align="center" x={0} y={110} size={74} lines={[[["From Teams to"], ["Household Brands", "gold"]]]} />
      <Svg>
        <ellipse cx={960} cy={600} rx={540} ry={90} fill="none" stroke={C.grid} strokeWidth={3} opacity={on} />
        {placed.map(({ k, x, y, z }) => (
          <g key={k} transform={`translate(${x} ${y}) scale(${(0.7 + 0.45 * (z + 1) / 2) * on})`} opacity={(0.35 + 0.65 * (z + 1) / 2) * on} style={{ filter: z > 0.3 ? "drop-shadow(0 20px 26px rgba(15,23,42,0.12))" : undefined }}>
            {draw(k)}
          </g>
        ))}
      </Svg>
      <Line at={w("transformed") - 0.2} align="center" x={0} y={300} size={30} text={<>Viewership turned <b style={{ color: C.ink }}>SouL, GodLike and Orangutan</b> into names every gamer knows</>} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 790, display: "flex", justifyContent: "center", gap: 64 }}>
        {careers.map(([t, at]) => { const p = ease(f, S(at - 0.2), S(at + 0.6)); return <div key={t} style={{ fontFamily: SANS, fontSize: 40, fontWeight: 800, color: C.ink, opacity: p, transform: `translateY(${(1 - p) * 26}px)` }}><span style={{ color: EMERALD }}>●</span> {t}</div>; })}
      </div>
      <Kicker at={w("full-time") - 0.2} align="center" x={0} y={880} text="Full-time careers across the country" tone="emerald" />
    </Shell>
  );
};

/* Scene 21 - the money: a golden seed grows into a circuit-tree over India; $500M+ committed */
export const Scene21: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useWords(21);
  const g = geo(180, 140, 21);
  const grow = ease(f, S(w("convinced") - 0.3), S(w("ecosystem") + 0.8));
  const root: [number, number] = g(78.5, 20.5);
  const branches: [number, number][][] = [
    [root, [root[0], root[1] - 120], [root[0] - 120, root[1] - 120], [root[0] - 120, root[1] - 230]],
    [root, [root[0], root[1] - 180], [root[0] + 140, root[1] - 180], [root[0] + 140, root[1] - 290]],
    [root, [root[0], root[1] - 260], [root[0] - 40, root[1] - 300], [root[0] - 40, root[1] - 380]],
    [root, [root[0], root[1] - 60], [root[0] + 200, root[1] - 60], [root[0] + 200, root[1] - 150]],
    [root, [root[0], root[1] - 90], [root[0] - 210, root[1] - 90], [root[0] - 260, root[1] - 40]],
  ];
  const seed = ease(f, S(0.4), S(1.2));
  return (
    <Shell n={21} warm={[520, 520]} cool={[1400, 600]}>
      <Svg>
        <IndiaMap g={g} p={ease(f, S(0.2), S(2))} fillA={0.35} />
        <circle cx={root[0]} cy={root[1]} r={14 * seed + 4 * Math.sin(f / 10)} fill={SAFFRON} />
        {branches.map((b, i) => {
          const d = b.map((p, k) => `${k ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
          const q = clamp01(grow * 1.4 - i * 0.08);
          const end = b[b.length - 1];
          return (
            <g key={i}>
              <path d={d} fill="none" stroke={C.gold} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" style={dash(600, q)} />
              <circle cx={end[0]} cy={end[1]} r={11 * clamp01(q * 3 - 2)} fill="#FFFFFF" stroke={i % 2 ? EMERALD : COBALT} strokeWidth={5} />
            </g>
          );
        })}
        {/* controller constellations */}
        {[[1280, 860], [1440, 930], [1580, 850]].map(([x, y], i) => (
          <g key={i} opacity={ease(f, S(w("gaming") - 0.2 + i * 0.2), S(w("gaming") + 0.6 + i * 0.2)) * 0.8} transform={`translate(${x} ${y + Math.sin(f / 40 + i) * 6})`}>
            <path d="M-46 -14 C-46 -30,46 -30,46 -14 L56 22 C60 36,40 40,30 26 L20 14 H-20 L-30 26 C-40 40,-60 36,-56 22 Z" fill="none" stroke={COBALT} strokeWidth={4} strokeLinejoin="round" />
            <circle cx={-24} cy={-6} r={4} fill={COBALT} /><circle cx={26} cy={-6} r={4} fill={SAFFRON} />
          </g>
        ))}
      </Svg>
      <Kicker at={0.3} x={1000} y={190} text="Financially" tone="gold" />
      <Count at={w("five") - 0.3} to={500} prefix="$" suffix="M+" x={1000} y={240} tone="gold" size={150} label="Krafton's bet on India's tech ecosystem" />
      <Callout at={w("nautilus")} x={1000} y={540} text="Nautilus Mobile" sub="maker of Real Cricket · acquired" tone="blue" size={46} />
      <Callout at={w("startups") - 0.4} x={1000} y={680} text="Indian gaming startups" tone="emerald" size={42} />
    </Shell>
  );
};

/* Scene 22 - beyond the metros: light pinpoints over small towns; a paper airplane lands beside a phone (BGMI Air) */
export const Scene22: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useWords(22);
  const g = geo(170, 140, 22);
  const tT = w("smaller"), tA = w("air");
  const towns = Array.from({ length: 90 }, (_, i) => {
    let lo = 70 + pseudo(i) * 22, la = 9 + pseudo(i + 50) * 22;
    if (lo > 88 && la < 23) lo -= 10;
    if (la > 30) lo = Math.min(lo, 78);
    return { p: g(lo, la), t: tT - 0.4 + pseudo(i + 20) * 3.5 };
  });
  const plane = ease(f, S(tA - 1.2), S(tA + 0.4));
  const pp = qPoint([1000, 780], [1560, 470], 0.35, plane);
  const ph = useSpring()(f, S(tA - 1.4));
  return (
    <Shell n={22} warm={[540, 560]} cool={[1500, 560]}>
      <Svg>
        <IndiaMap g={g} p={ease(f, S(0.2), S(2))} fillA={0.3} />
        {Object.values(CITY).slice(0, 3).map(([lo, la], i) => { const [x, y] = g(lo, la); return <circle key={i} cx={x} cy={y} r={9} fill={C.ink} opacity={0.4} />; })}
        {towns.map(({ p, t }, i) => { const q = ease(f, S(t), S(t + 0.5)); return q > 0 ? <g key={i}><circle cx={p[0]} cy={p[1]} r={14 * q} fill="rgba(245,158,11,0.18)" /><circle cx={p[0]} cy={p[1]} r={4 * q + 1.2 * Math.sin(f / 9 + i)} fill={SAFFRON} /></g> : null; })}
        {/* phone + paper airplane */}
        <g transform={`translate(1600 520) scale(${ph}) rotate(6)`} opacity={clamp01(ph)}>
          <Phone x={0} y={0} s={0.95} stroke={C.ink}>
            <text y={-10} textAnchor="middle" fontFamily={SANS} fontSize={30} fontWeight={900} fill={C.gold}>BGMI</text>
            <text y={26} textAnchor="middle" fontFamily={SANS} fontSize={24} fontWeight={800} fill={COBALT}>Air</text>
          </Phone>
        </g>
        <path d={arcD([1000, 780], [1560, 470], 0.35)} fill="none" stroke={COBALT} strokeWidth={2} strokeDasharray="3 9" opacity={0.5 * clamp01(plane * 4)} style={dash(900, plane)} />
        <g transform={`translate(${pp[0]} ${pp[1]}) rotate(${-30 + plane * 20})`} opacity={clamp01(plane * 5)}>
          <path d="M-36 -6 L40 -24 L-6 26 L-10 6 Z" fill="#FFFFFF" stroke={COBALT} strokeWidth={3.5} strokeLinejoin="round" />
          <path d="M-10 6 L40 -24" stroke={COBALT} strokeWidth={2.5} />
        </g>
      </Svg>
      <Kicker at={0.3} x={1000} y={150} text="Beyond metro cities" tone="gold" />
      <Headline at={0.5} x={1000} y={195} size={64} lines={[[["Smaller Towns"]], [["Joined In", "gold"]]]} />
      <Count at={w("seventy") - 0.4} to={270} suffix="M+" x={1000} y={400} tone="blue" size={120} label="Downloads" />
      <Callout at={tA} x={1000} y={640} text="Lightweight BGMI Air" sub="budget phones compete smoothly" tone="blue" size={40} />
      <Line at={w("democratized") - 0.2} x={1004} y={880} width={560} size={24} text="Competitive gaming, democratised" />
    </Shell>
  );
};

/* Scene 23 - mainstream: laurel wreath and torch linked by an arc to a globe (multi-sport recognition, Esports World Cup) */
export const Scene23: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useWords(23);
  const tR = w("recognition"), tP = w("path"), tW = w("world");
  const lau = ease(f, S(tR - 0.6), S(tR + 1));
  const arc = ease(f, S(tP - 0.3), S(tW + 0.4));
  const glb = ease(f, S(tP), S(tP + 1));
  const L: [number, number] = [560, 520], G: [number, number] = [1380, 520];
  const flame = 1 + 0.1 * Math.sin(f / 4);
  return (
    <Shell n={23} warm={[560, 520]} cool={[1380, 520]}>
      <Headline at={0.3} align="center" x={0} y={110} size={74} lines={[[["Into the"], ["Mainstream", "emerald"]]]} />
      <Svg>
        {/* laurel */}
        <g transform={`translate(${L[0]} ${L[1]})`}>
          {[-1, 1].map((sd) => Array.from({ length: 9 }, (_, i) => {
            const a = Math.PI / 2 + sd * (0.35 + i * 0.27);
            const q = clamp01(lau * 9 - i);
            return <path key={`${sd}${i}`} d="M0 -22 C14 -10,14 10,0 22 C-14 10,-14 -10,0 -22 Z" fill={EMERALD} opacity={q} transform={`translate(${Math.cos(a) * 170} ${Math.sin(a) * 170}) rotate(${(a * 180) / Math.PI + sd * 40}) scale(${0.6 + 0.4 * q})`} />;
          }))}
          {/* torch */}
          <g opacity={lau}>
            <path d="M-26 -20 H26 L12 120 H-12 Z" fill={C.ink} />
            <path d="M-34 -30 H34 V-14 H-34 Z" fill={C.gold} />
            <g transform={`translate(0 -34) scale(${flame})`}>
              <path d="M0 -110 C30 -70,44 -40,30 -8 C20 10,-20 10,-30 -8 C-44 -40,-20 -60,0 -110 Z" fill={SAFFRON} />
              <path d="M0 -60 C14 -40,16 -24,10 -10 C4 0,-4 0,-10 -10 C-16 -24,-8 -36,0 -60 Z" fill="#FEF3C7" />
            </g>
          </g>
        </g>
        {/* arc */}
        <path d={arcD([L[0] + 60, L[1] - 200], [G[0] - 60, G[1] - 200], 0.25)} fill="none" stroke={C.gold} strokeWidth={5} strokeLinecap="round" style={dash(1200, arc)} />
        {(() => { const p = qPoint([L[0] + 60, L[1] - 200], [G[0] - 60, G[1] - 200], 0.25, arc); return arc > 0 && arc < 1 ? <circle cx={p[0]} cy={p[1]} r={10} fill={SAFFRON} /> : null; })()}
        {/* globe */}
        <g transform={`translate(${G[0]} ${G[1]}) scale(${0.7 + 0.3 * glb})`} opacity={glb}>
          <circle r={190} fill="rgba(219,234,254,0.6)" stroke={COBALT} strokeWidth={5} />
          {[0, 1, 2, 3].map((i) => { const rx = Math.abs(Math.cos(((f / 3 + i * 45) * Math.PI) / 180)) * 190; return <ellipse key={i} rx={rx} ry={190} fill="none" stroke={COBALT} strokeOpacity={0.3} strokeWidth={2} />; })}
          {[-0.5, 0, 0.5].map((k) => <ellipse key={k} cy={k * 190} rx={190 * Math.sqrt(1 - k * k)} ry={22} fill="none" stroke={COBALT} strokeOpacity={0.3} strokeWidth={2} />)}
          <path d="M-40 -60 L0 -80 L40 -60 V-20 C40 10,20 24,0 32 C-20 24,-40 10,-40 -20 Z" fill={SAFFRON} stroke={C.gold} strokeWidth={4} />
        </g>
      </Svg>
      <Callout at={tR} x={L[0]} y={790} align="center" text="Official recognition" sub="esports as a multi-sport discipline" tone="emerald" size={40} />
      <Callout at={tW - 0.2} x={G[0]} y={790} align="center" text="Esports World Cup" sub="a direct path for Indian squads" tone="blue" size={40} />
    </Shell>
  );
};

/* Scene 24 - Bengaluru: an isometric studio grows from a small outpost, wireframes and code waves streaming out */
export const Scene24: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useWords(24);
  const tO = w("outpost"), tS = w("studio"), tF = w("franchise");
  const grow = ease(f, S(tO), S(tS + 0.8));
  const floors = 1 + Math.round(grow * 5);
  const iso = (x: number, y: number, z: number): [number, number] => [560 + (x - y) * 0.87, 760 + (x + y) * 0.5 - z];
  const block = (x: number, y: number, z: number, wd: number, dp: number, h: number, col: string, key: string) => {
    const P = (a: number, b: number, c: number) => iso(a, b, c).join(" ");
    return (
      <g key={key}>
        <path d={`M${P(x, y + dp, z)} L${P(x + wd, y + dp, z)} L${P(x + wd, y + dp, z + h)} L${P(x, y + dp, z + h)} Z`} fill="#FFFFFF" stroke={C.ink} strokeWidth={2.5} />
        <path d={`M${P(x + wd, y, z)} L${P(x + wd, y + dp, z)} L${P(x + wd, y + dp, z + h)} L${P(x + wd, y, z + h)} Z`} fill={col} stroke={C.ink} strokeWidth={2.5} />
        <path d={`M${P(x, y, z + h)} L${P(x + wd, y, z + h)} L${P(x + wd, y + dp, z + h)} L${P(x, y + dp, z + h)} Z`} fill="#F8FAFC" stroke={C.ink} strokeWidth={2.5} />
      </g>
    );
  };
  const code = ease(f, S(tS - 0.2), S(tS + 1.4));
  return (
    <Shell n={24} warm={[600, 600]} cool={[1400, 500]}>
      <Kicker at={0.3} x={1060} y={170} text="Bengaluru, India" tone="blue" />
      <Headline at={0.5} x={1060} y={215} size={62} lines={[[["From Consumer Market"]], [["to Global Creator", "blue"]]]} />
      <Svg>
        <ellipse cx={560} cy={800} rx={420} ry={110} fill="rgba(219,234,254,0.5)" />
        {Array.from({ length: floors }, (_, i) => block(-90, -90, i * 62, 180, 180, 56, i % 2 ? "#DBEAFE" : "#FEF3C7", `b${i}`))}
        {grow > 0.4 && ease(f, S(tS - 0.6), S(tS + 0.4)) > 0.03 && block(130, -60, 0, 110, 120, 120 * ease(f, S(tS - 0.6), S(tS + 0.4)), "#D1FAE5", "w1")}
        {grow > 0.4 && ease(f, S(tS - 0.4), S(tS + 0.6)) > 0.03 && block(-260, -40, 0, 110, 110, 90 * ease(f, S(tS - 0.4), S(tS + 0.6)), "#D1FAE5", "w2")}
        {/* wireframe + code waves streaming out to the right */}
        {Array.from({ length: 6 }, (_, i) => {
          let d = "";
          for (let x = 0; x <= 760; x += 8) d += `${x ? "L" : "M"}${700 + x} ${(420 + i * 44 + Math.sin(x / 50 - f / 10 + i) * 14 * (x / 760)).toFixed(1)}`;
          return <path key={i} d={d} fill="none" stroke={i % 2 ? COBALT : SAFFRON} strokeWidth={3} strokeDasharray={i % 3 ? "18 10" : "4 8"} opacity={0.55} style={{ ...dash(1600, code), strokeDasharray: i % 3 ? "18 10" : "4 8", strokeDashoffset: -f * 2 }} />;
        }).map((p, i) => <g key={i} opacity={code}>{p}</g>)}
        <g transform="translate(1560 560)" opacity={ease(f, S(tF - 0.4), S(tF + 0.5))}>
          {[0, 1, 2].map((i) => <polygon key={i} points="0,-90 78,-45 78,45 0,90 -78,45 -78,-45" fill="none" stroke={COBALT} strokeWidth={3} opacity={0.4 + i * 0.2} transform={`rotate(${f * (0.3 + i * 0.2)}) scale(${1 - i * 0.25})`} />)}
          <circle r={18} fill={SAFFRON} />
        </g>
      </Svg>
      <Callout at={tO} x={1060} y={430} text="Small publishing outpost" tone="ink" size={34} />
      <Callout at={tS} x={1060} y={500} text="→ Full-scale studio" tone="blue" size={44} />
      <Callout at={tF} x={1560} y={700} align="center" text="Next global franchise" tone="gold" size={36} />
    </Shell>
  );
};

/* Scene 25 - panoramic glide over three monuments: 2018 spark -> 2020-23 reinvention -> 2026 gaming backbone */
export const Scene25: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useWords(25);
  const pan = ease(f, S(0.8), S(15.5));
  const camX = -pan * 300;
  const mons = [
    { x: 520, year: "2018", title: "Cultural Spark", col: SAFFRON, at: 0.8 },
    { x: 1060, year: "2020 – 2023", title: "Reinvention", col: COBALT, at: w("reshaped") - 0.6 },
    { x: 1600, year: "2026", title: "Gaming Backbone", col: EMERALD, at: w("built") - 1 },
  ];
  const ribbon = `M -200 820 C 300 760, 500 860, 900 800 S 1500 760, 1900 820 S 2600 780, 3600 800`;
  const labels: [string, number, "gold" | "blue" | "emerald"][] = [["How youth socialize", w("socializing"), "gold"], ["Digital-wellness guardrails", w("wellness"), "blue"], ["A booming industry, from scratch", w("industry"), "emerald"]];
  return (
    <Shell n={25} warm={[700, 600]} cool={[1400, 500]}>
      <Headline at={0.3} x={150} y={110} size={70} lines={[[["Far More Than a"], ["Rebrand", "gold"]]]} />
      <Svg>
        <g transform={`translate(${camX * 0.55} 0)`}>
          <path d={ribbon} fill="none" stroke={C.grid} strokeWidth={30} strokeLinecap="round" />
          <path d={ribbon} fill="none" stroke={SAFFRON} strokeWidth={5} strokeLinecap="round" style={dash(4200, ease(f, S(0.4), S(16)))} />
          {mons.map((m, i) => {
            const p = useSpring()(f, S(m.at));
            return (
              <g key={i} transform={`translate(${m.x} 790) scale(${p})`} opacity={clamp01(p)}>
                <ellipse cy={10} rx={170} ry={26} fill={i === 0 ? "rgba(254,243,199,0.9)" : i === 1 ? "rgba(219,234,254,0.9)" : "rgba(209,250,229,0.9)"} />
                {i === 0 && <g transform={`scale(${1 + 0.06 * Math.sin(f / 5)})`}><path d="M0 -260 C60 -180,90 -120,64 -50 C46 0,-46 0,-64 -50 C-90 -120,-40 -170,0 -260 Z" fill={SAFFRON} /><path d="M0 -150 C26 -110,34 -80,22 -50 C14 -30,-14 -30,-22 -50 C-34 -80,-16 -100,0 -150 Z" fill="#FEF3C7" /></g>}
                {i === 1 && <g><path d="M-90 0 C-90 -150,90 -150,90 -60" fill="none" stroke={COBALT} strokeWidth={16} strokeLinecap="round" /><path d="M60 -96 L96 -56 L120 -100" fill="none" stroke={COBALT} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" /><circle cy={-60} r={26} fill={SAFFRON} /></g>}
                {i === 2 && <g>{Array.from({ length: 6 }, (_, k) => <path key={k} d={`M-34 ${-k * 44 - 10} H34 L26 ${-k * 44 - 46} H-26 Z`} fill={k % 2 ? "#D1FAE5" : EMERALD} stroke={C.ink} strokeWidth={2} />)}</g>}
              </g>
            );
          })}
        </g>
      </Svg>
      {mons.map((m, i) => {
        const x = m.x + camX * 0.55;
        return <Callout key={i} at={m.at + 0.3} x={x} y={860} align="center" text={m.title} sub={m.year} tone={i === 0 ? "gold" : i === 1 ? "blue" : "emerald"} size={36} />;
      })}
      {labels.map(([t, at, tone], i) => <Callout key={t} at={at} x={1060} y={150 + i * 80} text={t} tone={tone} size={36} />)}
    </Shell>
  );
};

/* Scene 26 - finale: everything dissolves into golden particles beneath the closing line; drifts up and fades to white */
export const Scene26: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useWords(26);
  const tT = w("thanks");
  const rise = ease(f, S(11), S(12.6), 0, -170);
  const cm = ease(f, S(w("comment") - 0.6), S(w("comment") + 0.4));
  return (
    <Shell n={26} warm={[960, 460]} cool={[960, 820]}>
      <Svg>
        {Array.from({ length: 140 }, (_, i) => {
          const q = ((f / 600 + pseudo(i)) % 1);
          const x = 960 + (pseudo(i + 3) - 0.5) * 1700 + Math.sin(f / 50 + i) * 20;
          const y = 1080 - q * 1150;
          return <circle key={i} cx={x} cy={y} r={2 + 4 * pseudo(i + 9)} fill={i % 5 ? SAFFRON : COBALT} opacity={0.5 * Math.sin(q * Math.PI)} />;
        })}
      </Svg>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${rise}px)` }}>
        <Headline at={0.4} align="center" x={0} y={250} size={92} stagger={0.16} lines={[[["BGMI", "gold"], ["Didn't Just Survive"]]]} />
        <Headline at={w("reshaped") - 0.2} align="center" x={0} y={370} size={92} stagger={0.14} lines={[[["It Reshaped a"], ["Generation", "blue"]]]} />
        <Line at={w("entire") - 0.2} align="center" x={0} y={520} size={32} text="Two bans. One generation of Indian gamers." />
        <div style={{ position: "absolute", left: 0, right: 0, top: 660, textAlign: "center", opacity: ease(f, S(tT - 0.2), S(tT + 0.6)) }}>
          <span style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 50, fontWeight: 800, color: C.ink }}>Thanks for watching</span>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 750, display: "flex", justifyContent: "center", alignItems: "center", gap: 20, opacity: cm, transform: `translateY(${(1 - cm) * 20}px)` }}>
          <svg width={64} height={60} viewBox="0 0 64 60"><path d="M8 6 H56 C60 6,62 8,62 12 V38 C62 42,60 44,56 44 H26 L12 56 V44 H8 C4 44,2 42,2 38 V12 C2 8,4 6,8 6 Z" fill="rgba(254,243,199,0.9)" stroke={C.gold} strokeWidth={4} strokeLinejoin="round" /><circle cx={20} cy={25} r={3.5} fill={C.gold} /><circle cx={32} cy={25} r={3.5} fill={C.gold} /><circle cx={44} cy={25} r={3.5} fill={C.gold} /></svg>
          <span style={{ fontFamily: SERIF, fontSize: 36, fontWeight: 500, color: C.slate }}>Which season of <b style={{ color: C.gold }}>PUBG</b> or <b style={{ color: C.gold }}>BGMI</b> did you start in? Tell me in the comments.</span>
        </div>
      </div>
    </Shell>
  );
};

export const _u4 = [lin, Ripple, CORAL, SLATE, Person];
