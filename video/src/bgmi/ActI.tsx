import React from "react";
import { useCurrentFrame } from "remotion";
import {
  C, CITY, CORAL, COBALT, Callout, Count, EMERALD, Headline, Headset, IndiaMap, Kicker, Line, Person, Phone, Ripple, S, SAFFRON, SANS, SLATE, Shell, Svg,
  DISPLAY, MONO, SERIF, TONE, arcD, clamp01, dash, ease, geo, jitter, lin, pseudo, qPoint, torn, useSpring, useWords,
} from "./ui";

/* ACT I - the phenomenon, the virtual adda and the 2020 ban (scenes 2-7) */

/* Scene 2 - the 2018-2020 craze (Vox): a hand-drawn ink line chart climbs across a torn sheet of graph paper to 175M+,
   circled ink annotations mark College Hostels / Livestreams / Mobile Esports, and paper-cutout phones fan out with squad lobbies */
const inkCircle = (cx: number, cy: number, rx: number, ry: number, seed: number) => {
  const a = (k: number) => pseudo(seed + k) * 0.12;
  return `M${cx - rx * 0.6} ${cy - ry * (0.95 + a(1))} C ${cx + rx * (0.4 + a(2))} ${cy - ry * 1.25}, ${cx + rx * (1.15 + a(3))} ${cy - ry * 0.2}, ${cx + rx * 0.9} ${cy + ry * 0.55}
    S ${cx - rx * 0.3} ${cy + ry * (1.2 + a(4))}, ${cx - rx * 0.95} ${cy + ry * 0.3} S ${cx - rx * 0.75} ${cy - ry * 1.05}, ${cx + rx * 0.15} ${cy - ry * 1.12}`;
};
export const Scene02: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useWords(2);
  const spr = useSpring();
  const sheet = spr(f, S(0.2));
  const [jx, jy, jr] = jitter(f, 21, 1.0, 5);
  const draw = ease(f, S(1.0), S(w("million") + 0.4));
  const O = { x: 880, y: 800 }, W = 800, H = 480;
  const pt = (t: number): [number, number] => [O.x + W * t + (pseudo(Math.round(t * 40)) - 0.5) * 4, O.y - H * Math.pow(t, 2.2) + (pseudo(Math.round(t * 40) + 9) - 0.5) * 5];
  let d = "";
  for (let i = 0; i <= 40; i++) { const [x, y] = pt(i / 40); d += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`; }
  const tip = pt(draw);
  const notes: { t: number; at: number; text: string; lx: number; ly: number; tone: "gold" | "blue" | "coral" }[] = [
    { t: 0.45, at: w("hostels"), text: "College Hostels", lx: -330, ly: -120, tone: "gold" },
    { t: 0.72, at: w("launching"), text: "Livestreams", lx: -300, ly: -130, tone: "blue" },
    { t: 0.93, at: w("superstars") - 0.3, text: "Mobile Esports", lx: -110, ly: 170, tone: "coral" },
  ];
  const phones = spr(f, S(w("daily") - 0.2));
  return (
    <Shell n={2}>
      <Kicker at={0.3} x={150} y={170} text="2018 – 2020" tone="gold" />
      <Headline at={0.5} x={150} y={220} size={92} lines={[[["A Daily"]], [["Ritual", "gold"]]]} />
      <Line at={w("ritual") + 0.3} x={154} y={470} width={540} size={32} text={<>Not a pastime. A habit shared by <i>a whole generation</i>.</>} />
      {/* torn graph-paper sheet */}
      <div style={{ position: "absolute", left: 790 + jx, top: 190 + jy + (1 - sheet) * 60, width: 960, height: 700, opacity: Math.min(1, sheet * 1.5), transform: `rotate(${-1.4 + jr * 0.4}deg)`,
        filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.12))" }}>
        <div style={{ width: "100%", height: "100%", background: "#FFFFFF", clipPath: torn(23, 30, 1.4),
          backgroundImage: "linear-gradient(rgba(37,99,235,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(37,99,235,0.16) 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
      </div>
      <Svg>
        {/* hand-drawn axes */}
        <path d={`M${O.x - 10} ${O.y + 4} C ${O.x + 300} ${O.y + 1}, ${O.x + 600} ${O.y + 6}, ${O.x + W + 30} ${O.y + 2}`} fill="none" stroke={C.ink} strokeWidth={3} strokeLinecap="round" style={dash(900, ease(f, S(0.6), S(1.4)))} />
        <path d={`M${O.x} ${O.y + 10} C ${O.x - 3} ${O.y - 200}, ${O.x + 2} ${O.y - 400}, ${O.x - 2} ${O.y - H - 40}`} fill="none" stroke={C.ink} strokeWidth={3} strokeLinecap="round" style={dash(600, ease(f, S(0.6), S(1.4)))} />
        {[["2018", 0], ["2019", 0.5], ["2020", 1]].map(([y, t], i) => (
          <text key={y as string} x={O.x + W * (t as number)} y={O.y + 46} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontWeight={700} fontSize={28} fill={C.ink} opacity={lin(f, S(1 + i * 0.3), S(1.5 + i * 0.3))}>{y}</text>
        ))}
        <path d={d} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        <circle cx={tip[0]} cy={tip[1]} r={9} fill={COBALT} opacity={draw > 0.02 ? 1 : 0} />
        {/* circled ink annotations */}
        {notes.map((n, i) => {
          const [x, y] = pt(n.t);
          const c = ease(f, S(n.at - 0.2), S(n.at + 0.5));
          const ar = ease(f, S(n.at + 0.2), S(n.at + 0.8));
          const ex = x + n.lx + (n.lx < -150 ? 250 : 60), ey = y + n.ly + (n.ly < 0 ? 34 : -40);
          return (
            <g key={i}>
              <path d={inkCircle(x, y, 34, 26, i * 7)} fill="none" stroke={TONE[n.tone].col} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - c} />
              <path d={`M${ex} ${ey} Q ${(ex + x) / 2 + 30} ${(ey + y) / 2 - 20} ${x + (n.ly < 0 ? -26 : 6)} ${y + (n.ly < 0 ? -22 : 28)}`} fill="none" stroke={C.ink} strokeWidth={3} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ar} />
            </g>
          );
        })}
        {/* paper-cutout phones with squad lobbies */}
        {[-1, 0, 1].map((k) => (
          <g key={k} transform={`translate(${430 + k * 150} ${800 + Math.abs(k) * 22 + (1 - phones) * 200}) rotate(${k * 12 + jr * 2})`} opacity={clamp01(phones * 1.5)}>
            <rect x={-70} y={-140} width={140} height={280} rx={24} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={14} />
            <Phone x={0} y={0} s={1} stroke={C.ink}>
              {[0, 1, 2, 3].map((q) => <Person key={q} x={-36 + (q % 2) * 72} y={-30 + Math.floor(q / 2) * 90} s={0.62} col={[SAFFRON, COBALT, C.ink, EMERALD][(q + k + 1) % 4]} />)}
              <text y={110} textAnchor="middle" fontFamily={MONO} fontSize={14} fontWeight={700} fill={C.ink}>SQUAD</text>
            </Phone>
          </g>
        ))}
      </Svg>
      {notes.map((n, i) => { const [x, y] = pt(n.t); return <Callout key={i} at={n.at} x={x + n.lx} y={y + n.ly} text={n.text} tone={n.tone} size={38} />; })}
      <Count at={w("one") - 0.2} dur={1.6} to={175} suffix="M+" x={1010} y={236} tone="blue" size={112} label="Indian players" />
    </Shell>
  );
};

/* Scene 3 - the virtual adda: India map, city beacons weaving into a golden squad campfire */
export const Scene03: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useWords(3);
  const g = geo(130, 130, 24);
  const mapP = ease(f, S(0.3), S(2.6));
  const cities: [keyof typeof CITY, number, string][] = [["delhi", w("delhi"), "Delhi hostel"], ["mumbai", w("mumbai"), "Mumbai train"], ["shillong", w("shillong"), "Shillong cafe"], ["bengaluru", w("shillong") + 0.5, "Bengaluru"]];
  const fire: [number, number] = [1420, 790];
  const weave = ease(f, S(w("four") - 0.2), S(w("four") + 1.4));
  const flame = 1 + 0.08 * Math.sin(f / 5) + 0.05 * Math.sin(f / 3.1);
  const em = ease(f, S(w("four")), S(w("four") + 1));
  return (
    <Shell n={3} warm={[1330, 640]} cool={[480, 520]}>
      <Kicker at={0.2} x={1000} y={150} text="Beyond downloads & prize pools" />
      <Headline at={w("virtual") - 0.5} x={1000} y={200} size={92} lines={[[["A Virtual"]], [["Adda", "gold"]]]} />
      <Svg>
        <IndiaMap g={g} p={mapP} />
        {cities.map(([c, t, label]) => {
          const [x, y] = g(CITY[c][0], CITY[c][1]);
          const q = ease(f, S(t), S(t + 0.6));
          const tr = qPoint([x, y], fire, 0.12, weave);
          return (
            <g key={c}>
              <Ripple x={x} y={y} col={C.gold} at={t} r={46} />
              {/* paper push-pin + serif tag */}
              <g opacity={q} transform={`translate(${x} ${y - (1 - q) * 30})`}>
                <path d="M0 0 L-3 -22" stroke={C.ink} strokeWidth={3} strokeLinecap="round" />
                <circle cx={-3} cy={-28} r={11} fill={c === "shillong" ? COBALT : SAFFRON} stroke="#FFFFFF" strokeWidth={3} />
                <circle cx={-6} cy={-31} r={3.5} fill="#FFFFFF" opacity={0.8} />
                <text x={14} y={-34} fontFamily={SERIF} fontStyle="italic" fontSize={26} fontWeight={800} fill={C.ink} stroke="#FFFFFF" strokeWidth={7} paintOrder="stroke">{label}</text>
              </g>
              <path d={arcD([x, y], fire, 0.12)} fill="none" stroke={SAFFRON} strokeWidth={3} strokeDasharray="2 10" strokeLinecap="round" opacity={0.85 * clamp01(weave * 3)} style={{ strokeDashoffset: -f * 0.8 }} />
              {weave > 0 && weave < 1 && <circle cx={tr[0]} cy={tr[1]} r={7} fill={SAFFRON} />}
            </g>
          );
        })}
        {/* squad campfire emblem */}
        <g opacity={em} transform={`translate(${fire[0]} ${fire[1]}) scale(${0.8 + 0.2 * em})`}>
          <circle r={150} fill="none" stroke={C.gold} strokeWidth={2} strokeDasharray="6 10" style={{ transform: `rotate(${f * 0.2}deg)` }} />
          {[0, 1, 2, 3].map((i) => { const a = -Math.PI / 2 + (i * Math.PI) / 2 + Math.PI / 4; return <Person key={i} x={Math.cos(a) * 105} y={Math.sin(a) * 105 + 30} s={0.9} col={i % 2 ? C.ink : "#334155"} />; })}
          <g transform={`scale(${flame})`}>
            <path d="M0 -70 C26 -36,40 -14,30 12 C22 34,-22 34,-30 12 C-40 -14,-18 -30,0 -70 Z" fill={SAFFRON} />
            <path d="M0 -30 C14 -12,18 2,12 16 C6 26,-6 26,-12 16 C-18 2,-10 -10,0 -30 Z" fill="#FEF3C7" />
          </g>
          <path d="M-46 40 L46 24 M-46 24 L46 40" stroke="#92400E" strokeWidth={9} strokeLinecap="round" />
        </g>
      </Svg>
      <Callout at={w("voice")} x={1000} y={890} text="4-player squad · voice chat" tone="gold" size={34} />
      <Line at={w("neighborhood") - 0.4} x={1004} y={430} width={760} size={30} text={<>A phone screen became an <b style={{ color: C.ink }}>instant neighbourhood hangout</b>.</>} />
    </Shell>
  );
};

/* Scene 4 - lockdown lifeline: isolated arched windows, amber beams via headsets into an emerald heartbeat */
export const Scene04: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useWords(4);
  const tLock = w("lockdowns"), tLife = w("lifeline"), tTeam = w("teaming");
  const win = (i: number) => ({ x: 220 + (i % 3) * 190, y: 440 + Math.floor(i / 3) * 230 });
  const hub: [number, number] = [1240, 560];
  const beams = ease(f, S(tTeam - 0.3), S(tTeam + 1.4));
  const ecgP = ease(f, S(tLife - 0.2), S(tLife + 1.6));
  const beat = (x: number) => {
    // heartbeat polyline: flat until beams connect, then periodic spikes travelling right
    const amp = ease(f, S(tTeam), S(tTeam + 1));
    const ph = ((x - 160) / 260 - f / 40) % 1;
    const q = ((ph % 1) + 1) % 1;
    const spike = q < 0.06 ? -q / 0.06 : q < 0.1 ? -1 + ((q - 0.06) / 0.04) * 1.6 : q < 0.14 ? 0.6 - ((q - 0.1) / 0.04) * 0.6 : 0;
    return 870 + spike * 70 * amp;
  };
  let ecg = "";
  for (let x = 160; x <= 1640; x += 6) ecg += `${x === 160 ? "M" : "L"}${x} ${beat(x).toFixed(1)}`;
  return (
    <Shell n={4} warm={[480, 560]} cool={[1300, 520]}>
      <Kicker at={0.2} x={160} y={120} text="2020 · Lockdown" tone="emerald" />
      <Headline at={0.5} x={160} y={170} size={80} lines={[[["A Psychological"]], [["Lifeline", "emerald"]]]} />
      <Svg>
        {/* arched windows (each a lone room) */}
        {Array.from({ length: 6 }, (_, i) => {
          const { x, y } = win(i);
          const on = ease(f, S(tLock + i * 0.25), S(tLock + i * 0.25 + 0.7));
          const glow = 0.25 + 0.75 * beams;
          return (
            <g key={i} opacity={on}>
              <path d={`M${x - 55} ${y + 80} V${y - 20} A55 55 0 0 1 ${x + 55} ${y - 20} V${y + 80}`} fill={`rgba(254,243,199,${0.5 * glow + 0.2})`} stroke={C.ink} strokeWidth={4} />
              <path d={`M${x} ${y - 74} V${y + 80} M${x - 55} ${y + 10} H${x + 55}`} stroke={C.ink} strokeWidth={2.5} opacity={0.6} />
              <path d={`M${x - 72} ${y + 84} H${x + 72}`} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
              <Person x={x - 18} y={y + 78} s={0.5} col="#334155" />
              {/* beam to the hub */}
              <path d={arcD([x + 20, y + 20], hub, 0.18)} fill="none" stroke={SAFFRON} strokeWidth={3.5} strokeLinecap="round" opacity={0.8} style={dash(1300, beams - i * 0.04)} />
            </g>
          );
        })}
        <g opacity={beams}>
          <circle cx={hub[0]} cy={hub[1]} r={120 + 6 * Math.sin(f / 12)} fill="rgba(209,250,229,0.6)" />
          <Headset x={hub[0]} y={hub[1] + 6} s={1.5} col={EMERALD} p={beams} />
        </g>
        <path d={ecg} fill="none" stroke={EMERALD} strokeWidth={5} strokeLinejoin="round" style={dash(2400, ecgP)} />
      </Svg>
      <Line at={w("colleges") - 0.2} x={1440} y={380} width={420} size={28} text="Colleges and offices shut down." />
      <Callout at={w("eh-ran")} x={1440} y={470} text="Teaming up in Erangel" tone="gold" size={38} />
      {[["Laugh", w("laugh")], ["Vent", w("vent")], ["Stay close", w("stay")]].map(([t, at], i) => (
        <Callout key={t as string} at={at as number} x={1440} y={580 + i * 78} text={t as string} tone="emerald" size={44} />
      ))}
    </Shell>
  );
};

/* Scene 5 - September 2, 2020: calendar leaves flutter and freeze; a crimson wash shatters the network sphere */
export const Scene05: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useWords(5);
  const tBan = w("banned");
  const days = ["AUG 26", "AUG 28", "AUG 30", "SEP 1", "SEP 2"];
  const flip = lin(f, S(0.2), S(w("second") + 0.2)) * (days.length - 1);
  const idx = Math.min(days.length - 1, Math.floor(flip));
  const frac = idx === days.length - 1 ? 0 : flip - idx;
  const shatter = ease(f, S(tBan - 0.1), S(tBan + 2.2));
  const wash = ease(f, S(tBan - 0.3), S(tBan + 1));
  const N = 26;
  const ry = f / 90;
  const nodes = Array.from({ length: N }, (_, i) => {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / N), th = Math.PI * (1 + Math.sqrt(5)) * i + ry;
    const x = Math.sin(phi) * Math.cos(th), y = Math.cos(phi), z = Math.sin(phi) * Math.sin(th);
    const fly = shatter * (160 + pseudo(i) * 260);
    return { x: 1360 + x * 220 + x * fly, y: 470 + y * 220 + y * fly + shatter * shatter * 120, z };
  });
  const page = (date: string, rot: number, op: number, key: string) => (
    <g key={key} transform={`translate(520 520)`} opacity={op}>
      <g style={{ transform: `perspective(900px) rotateX(${rot}deg)`, transformOrigin: "0px -190px" }}>
        <path d="M-170 -190 H170 V150 Q170 190 130 190 H-170 Z" fill="#FFFFFF" stroke={C.ink} strokeWidth={4} style={{ filter: "drop-shadow(0 20px 30px rgba(15,23,42,0.10))" }} />
        <path d="M170 150 Q150 160 130 190 Q140 168 170 150 Z" fill="#E2E8F0" stroke={C.ink} strokeWidth={2} />
        <path d="M-170 -120 H170" stroke={CORAL} strokeWidth={6} />
        <text x={0} y={-140} textAnchor="middle" fontFamily={MONO} fontSize={28} fontWeight={700} fill={CORAL} letterSpacing={6}>2020</text>
        <text x={0} y={60} textAnchor="middle" fontFamily={SANS} fontSize={104} fontWeight={900} fill={C.ink} letterSpacing={-3}>{date}</text>
      </g>
    </g>
  );
  return (
    <Shell n={5} warm={[520, 520]} cool={[1360, 470]}>
      <Kicker at={0.2} x={350} y={170} text="The day everything stopped" tone="coral" />
      <Svg>
        {[-50, -10, 30].map((x, i) => <circle key={i} cx={520 + x * 2.4} cy={322} r={11} fill="none" stroke={C.ink} strokeWidth={4} />)}
        {page(days[Math.min(days.length - 1, idx + 1)], 0, 1, "under")}
        {page(days[idx], -frac * 110, 1 - frac * 0.8, "top")}
        {/* red ink stamp slams onto the page */}
        {(() => { const st = useSpring()(f, S(tBan - 0.15)); return (
          <g opacity={clamp01(st * 2)} transform={`translate(540 560) rotate(-12) scale(${1.8 - 0.8 * st})`} filter="url(#s5ink)">
            <defs><filter id="s5ink"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={1} seed={3} /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 1.45" /><feComposite in="SourceGraphic" operator="in" /></filter></defs>
            <rect x={-230} y={-78} width={460} height={156} rx={14} fill="none" stroke={CORAL} strokeWidth={9} />
            <rect x={-214} y={-62} width={428} height={124} rx={8} fill="none" stroke={CORAL} strokeWidth={3} />
            <text y={12} textAnchor="middle" fontFamily={DISPLAY} fontSize={86} fontWeight={700} fill={CORAL} letterSpacing={6}>BANNED</text>
            <text y={50} textAnchor="middle" fontFamily={MONO} fontSize={22} fontWeight={700} fill={CORAL} letterSpacing={4}>SECTION 69A · IT ACT</text>
          </g>); })()}
        {/* network sphere */}
        <circle cx={1360} cy={470} r={240 + wash * 40} fill={`rgba(254,226,226,${0.8 * wash})`} />
        {nodes.map((a, i) => nodes.slice(i + 1, i + 4).map((b, j) => (
          <line key={`${i}-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={C.slate} strokeWidth={1.4} opacity={(0.45 + 0.3 * a.z) * (1 - shatter)} />
        )))}
        {nodes.map((a, i) => <circle key={i} cx={a.x} cy={a.y} r={6 + 3 * a.z} fill={shatter > 0.05 ? CORAL : COBALT} opacity={(0.6 + 0.4 * a.z) * (1 - shatter * 0.85)} />)}
      </Svg>
      <Count at={tBan} dur={1.4} to={118} x={1360} y={400} align="center" tone="coral" size={140} label="Apps Blocked" />
      <Callout at={w("sixty")} x={1360} y={800} align="center" text="Section 69A · IT Act" tone="ink" size={40} />
      <Line at={w("national") - 0.2} x={1080} y={180} width={600} size={28} text={<>Citing <b style={{ color: C.ink }}>national security</b> and <b style={{ color: C.ink }}>user-data privacy</b></>} />
    </Shell>
  );
};

/* Scene 6 - the emotional hit: a voice wave snaps, the right half drains into grey dandelion seeds */
export const Scene06: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useWords(6);
  const tSnap = w("overnight");
  const snap = ease(f, S(tSnap), S(tSnap + 0.5));
  const drain = ease(f, S(tSnap + 0.2), S(tSnap + 5));
  const wave = (x0: number, x1: number, side: number) => {
    let d = "";
    for (let x = x0; x <= x1; x += 5) {
      const env = Math.sin(((x - 160) / 1600) * Math.PI);
      const a = 70 * env * (0.6 + 0.4 * Math.sin(x / 37 + f / 9)) * (side > 0 ? 1 - drain : 1 - 0.55 * snap);
      const y = 480 + Math.sin(x / 18 - f / 6) * a + (side > 0 ? snap * 40 * ((x - 960) / 800) : 0);
      d += `${x === x0 ? "M" : "L"}${x + side * snap * 26} ${y.toFixed(1)}`;
    }
    return d;
  };
  const drawIn = ease(f, S(0.3), S(1.8));
  return (
    <Shell n={6} warm={[560, 480]} cool={[1400, 520]}>
      <Headline at={0.3} align="center" x={0} y={150} size={84} lines={[[["Why the Ban Hit"], ["So Hard", "coral"]]]} />
      <Svg>
        <defs><linearGradient id="s6g" x1="0" x2="1"><stop offset="0" stopColor={SAFFRON} /><stop offset="1" stopColor={COBALT} /></linearGradient></defs>
        <path d={wave(160, 958, -1)} fill="none" stroke="url(#s6g)" strokeWidth={5} strokeLinecap="round" style={dash(2600, drawIn)} />
        <path d={wave(962, 1760, 1)} fill="none" stroke={snap > 0.1 ? "#94A3B8" : COBALT} strokeWidth={5} strokeLinecap="round" opacity={1 - drain * 0.9} style={dash(2600, drawIn)} />
        {/* dandelion seeds drifting off the drained half */}
        {Array.from({ length: 40 }, (_, i) => {
          const st = tSnap + 0.2 + pseudo(i) * 3;
          const q = clamp01((f - S(st)) / S(5));
          if (q <= 0) return null;
          const x0 = 980 + pseudo(i + 9) * 760, y0 = 480 + (pseudo(i + 3) - 0.5) * 120;
          const x = x0 + q * (120 + pseudo(i + 5) * 220) + Math.sin(q * 6 + i) * 16, y = y0 - q * (200 + pseudo(i + 7) * 200);
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${q * 120 + i * 20})`} opacity={(1 - q) * 0.75}>
              {[0, 60, 120, 180, 240, 300].map((a) => <line key={a} x1={0} y1={0} x2={Math.cos((a * Math.PI) / 180) * 9} y2={Math.sin((a * Math.PI) / 180) * 9} stroke="#94A3B8" strokeWidth={1.4} />)}
              <circle r={2} fill="#64748B" />
            </g>
          );
        })}
        {/* snap mark */}
        <g opacity={snap * (1 - drain * 0.6)} transform="translate(960 480)">
          <path d="M-10 -60 L8 -14 L-8 10 L10 60" fill="none" stroke={CORAL} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {/* the old routine, crossed out in marker */}
        {[["Daily Routine", 1120, w("pastime")], ["Squad Chat", 1440, w("friend")]].map(([t, x, at]) => {
          const q = ease(f, S((at as number) - 0.6), S(at as number));
          const k = ease(f, S((at as number) + 0.1), S((at as number) + 0.6));
          return (
            <g key={t as string} opacity={q}>
              <text x={x as number} y={680} fontFamily={SERIF} fontStyle="italic" fontWeight={800} fontSize={40} fill={k > 0.5 ? "#9CA3AF" : C.ink}>{t}</text>
              <path d={`M${(x as number) - 8} 668 C ${(x as number) + 80} 660, ${(x as number) + 160} 674, ${(x as number) + 250} 662`} stroke={CORAL} strokeWidth={7} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
            </g>
          );
        })}
        {/* silent headset + broken clock */}
        <g opacity={ease(f, S(w("nightly") - 0.8), S(w("nightly")))}>
          <Headset x={1480} y={790} s={0.9} col="#94A3B8" />
          <path d="M1420 740 L1540 840" stroke={CORAL} strokeWidth={5} strokeLinecap="round" />
          <circle cx={1640} cy={790} r={54} fill="none" stroke="#94A3B8" strokeWidth={5} strokeDasharray="250 30" />
          <path d={`M1640 790 L${1640 + 36 * Math.sin(-f / 8)} ${790 - 36 * Math.cos(-f / 8)} M1640 790 L${1640 + 26 * Math.sin(-f / 40)} ${790 - 26 * Math.cos(-f / 40)}`} stroke="#64748B" strokeWidth={5} strokeLinecap="round" />
        </g>
      </Svg>
      <Line at={w("losing") - 0.2} x={160} y={640} width={1000} size={30} text={<>Losing PUBG overnight wasn't just losing <b style={{ color: C.ink }}>a pastime</b>.</>} />
      <Callout at={w("severed")} x={160} y={730} text="Social circle severed" tone="coral" size={42} />
      <Callout at={w("withdrawal")} x={160} y={810} text="Sudden withdrawal" tone="ink" size={42} />
      <Callout at={w("adrenaline")} x={600} y={810} text="from adrenaline & teamwork" tone="gold" size={34} />
    </Shell>
  );
};

/* Scene 7 - workarounds: globe with dotted arcs India -> Korea, VPN tunnels; crimson shield gates rise */
export const Scene07: React.FC = () => {
  const f = useCurrentFrame();
  const { w, exact } = useWords(7);
  const cx = 1160, cy = 540, R = 330;
  const spin = f / 4;
  const on = ease(f, S(0.2), S(1.6));
  const tKR = w("korean"), tVPN = exact("V", 0, 7), tFau = w("fau"), tBlock = w("blocks");
  const IN: [number, number] = [cx - 80, cy + 40], KR: [number, number] = [cx + 160, cy - 110], SRV: [number, number] = [cx - 260, cy - 180];
  const shield = useSpring()(f, S(tBlock - 0.25));
  const cut = ease(f, S(tBlock), S(tBlock + 0.6));
  const arc = (a: [number, number], b: [number, number], at: number, col: string, bow: number) => (
    <path d={arcD(a, b, bow)} fill="none" stroke={col} strokeWidth={4} strokeDasharray="3 11" strokeLinecap="round" opacity={(1 - cut * 0.75)} style={{ ...dash(900, ease(f, S(at), S(at + 1.2))), strokeDasharray: "3 11", strokeDashoffset: -f * 1.2 }} />
  );
  return (
    <Shell n={7} warm={[400, 380]} cool={[1160, 540]}>
      <Headline at={0.3} x={150} y={170} size={78} lines={[[["Scrambling for"]], [["Workarounds", "gold"]]]} />
      <Svg>
        <g opacity={on}>
          <defs><pattern id="s7h" width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx={6} cy={6} r={2} fill={COBALT} opacity={0.22} /></pattern>
            <radialGradient id="s7g" cx="0.38" cy="0.35" r="0.75"><stop offset="0" stopColor="#FFFBEB" /><stop offset="1" stopColor="#FDE7C3" /></radialGradient></defs>
          <circle cx={cx} cy={cy} r={R + 9} fill="#FFFFFF" />
          <circle cx={cx} cy={cy} r={R} fill="url(#s7g)" />
          <circle cx={cx} cy={cy} r={R} fill="url(#s7h)" />
          <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.ink} strokeWidth={3.5} />
          {Array.from({ length: 6 }, (_, i) => { const ph = ((spin + i * 30) % 180) / 180; const rx = Math.abs(Math.cos(ph * Math.PI)) * R; return <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={R} fill="none" stroke={C.ink} strokeOpacity={0.22} strokeWidth={1.5} />; })}
          {[-0.6, -0.3, 0, 0.3, 0.6].map((k) => <ellipse key={k} cx={cx} cy={cy + k * R} rx={R * Math.sqrt(1 - k * k)} ry={R * 0.12 * Math.sqrt(1 - k * k)} fill="none" stroke={C.ink} strokeOpacity={0.22} strokeWidth={1.5} />)}
        </g>
        {arc(IN, KR, tKR - 0.2, SAFFRON, 0.4)}
        {arc(IN, SRV, tVPN - 0.2, COBALT, 0.35)}
        <Ripple x={IN[0]} y={IN[1]} col={C.gold} at={0.8} r={40} />
        <g opacity={lin(f, S(tKR), S(tKR + 0.5))}><circle cx={KR[0]} cy={KR[1]} r={9} fill={SAFFRON} /><text x={KR[0] + 18} y={KR[1] - 12} fontFamily={SERIF} fontStyle="italic" fontSize={30} fontWeight={800} fill={C.gold}>PUBG KR</text></g>
        <g opacity={lin(f, S(tVPN), S(tVPN + 0.5))}><circle cx={SRV[0]} cy={SRV[1]} r={9} fill={COBALT} /><text x={SRV[0] - 18} y={SRV[1] - 18} textAnchor="end" fontFamily={SERIF} fontStyle="italic" fontSize={30} fontWeight={800} fill={COBALT}>VPN workarounds</text></g>
        <text x={IN[0] + 18} y={IN[1] + 40} fontFamily={SERIF} fontStyle="italic" fontSize={26} fontWeight={800} fill={C.ink} opacity={on}>India</text>
        {/* crimson shield gates */}
        {[-1, 1].map((sd) => (
          <g key={sd} transform={`translate(${IN[0] + sd * 70 + 40} ${IN[1] - 40 + (1 - shield) * 260})`} opacity={clamp01(shield * 1.4)}>
            <path d="M0 -70 L54 -50 V0 C54 40,24 62,0 74 C-24 62,-54 40,-54 0 V-50 Z" fill="rgba(254,226,226,0.95)" stroke={CORAL} strokeWidth={5} strokeLinejoin="round" />
            <path d="M-20 0 L20 0" stroke={CORAL} strokeWidth={7} strokeLinecap="round" />
          </g>
        ))}
      </Svg>
      <Callout at={tKR} x={150} y={420} text="The Korean version" tone="gold" size={38} />
      <Callout at={tVPN} x={150} y={500} text="VPN tunnels" tone="blue" size={38} />
      <Callout at={tFau} x={150} y={580} text="Homegrown FAU-G" tone="ink" size={38} />
      <Callout at={tBlock} x={150} y={700} text="Indian IP blocks" sub="the doors to global servers close" tone="coral" size={46} />
    </Shell>
  );
};
