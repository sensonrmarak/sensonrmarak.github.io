import React from "react";
import { Img, staticFile } from "remotion";
import { Counter, Pill } from "../alphafold/AnimatedChart";
import { AquiferCrossSection3D, HIGH, LOW } from "../components/AquiferCrossSection3D";
import { ChandBaoriFractal3D } from "../components/ChandBaoriFractal3D";
import { Stepwell3DCorridor } from "../components/Stepwell3DCorridor";
import { ThermalMicroclimate3D } from "../components/ThermalMicroclimate3D";
import { CARD, CORAL, GOLD, HEAT, INK, MUTED, OCHRE, SANS, SERIF, TEAL, TERRA, UMBER, clamp01, cue, ease, keys, lerp, ramp, rnd, useT } from "./theme";
import { Split, Stage, Stamp, Step, Strip, Tele, Viewport } from "./ui";

type S = React.FC<{ dur: number }>;
/** every on-screen beat is tied to the narrator's word; exported so scripts/sw_beats.mjs can check the pacing */
const c = cue;
export const CUES = {
  1: { rain: c(1, "monsoon"), soar: c(1, "temperatures"), heat: c(1, "forty"), build: c(1, "build"), inst: c(1, "Instead"), known: c(1, "Known"), frac: c(1, "fractal"), seis: c(1, "seismic"), prec: c(1, "precision"), extra: c(1, "extraordinary") },
  2: { rhythm: c(2, "rhythm"), nine: c(2, "nine"), guj: c(2, "Gujarat"), dry: c(2, "bone"), june: c(2, "June"), tor: c(2, "torrential"), dump: c(2, "dump"), table: c(2, "causing"), twenty: c(2, "twenty") },
  3: { ord: 0.3, hund: c(3, "hundreds"), buck: c(3, "buckets"), pond: c(3, "surface"), evap: c(3, "evaporated"), years: c(3, "fifteen"), flip: c(3, "flipped"), up: c(3, "towers"), exc: c(3, "excavated"), seven: c(3, "seven"), aq: c(3, "aquifer") },
  4: { sec: 0.4, cross: c(4, "crisscrossing"), dec: c(4, "decorative"), drop: c(4, "drops"), vill: c(4, "villagers"), edge: c(4, "edge"), doz: c(4, "dozens"), draw: c(4, "draw"), sim: c(4, "simultaneously"), lvl: c(4, "level") },
  5: { cav: c(5, "caving"), thirty: c(5, "thirty"), inw: c(5, "inward"), mon: c(5, "monsoon"), solid: c(5, "heavy"), crack: c(5, "crack"), latt: c(5, "lattice"), pil: c(5, "pillars"), butt: c(5, "buttresses"), out: c(5, "outward"), seis: c(5, "seismic") },
  6: { chand: c(6, "Chand"), built: c(6, "eighth"), plunge: c(6, "thirty"), foot: c(6, "one"), stor: c(6, "thirteen"), walls: c(6, "walls"), steps: c(6, "thousand"), dbl: c(6, "double"), hyp: c(6, "hypnotic"), res: c(6, "reservoir"), math: c(6, "mathematical") },
  7: { patan: c(7, "Patan"), cent: c(7, "eleventh"), queen: c(7, "Queen's"), un: c(7, "UNESCO"), com: c(7, "Commissioned"), husb: c(7, "husband"), seven: c(7, "seven"), terr: c(7, "terrace"), axis: c(7, "east"), five: c(7, "five"), frz: c(7, "friezes"), load: c(7, "load") },
  8: { peak: c(8, "peak"), drop: c(8, "drop"), dense: c(8, "dense"), gw: c(8, "groundwater"), hot: c(8, "hot"), cools: c(8, "cools"), micro: c(8, "microclimate"), five: c(8, "five"), above: c(8, "scorching") },
  9: { mach: c(9, "sophisticated"), cat: c(9, "catchment"), chan: c(9, "channels"), silt: c(9, "silt"), filt: c(9, "filtered"), shaft: c(9, "shaft"), clean: c(9, "clean"), perc: c(9, "percolate"), rech: c(9, "recharge"), vill: c(9, "village") },
  10: { aband: c(10, "abandoned"), col: c(10, "colonial"), uns: c(10, "unsanitary"), seal: c(10, "sealed"), elec: c(10, "electric"), piped: c(10, "piped"), clay: c(10, "clay"), thou: c(10, "thousands"), garb: c(10, "garbage") },
  11: { dep: c(11, "depletion"), rev: c(11, "revival"), arch: c(11, "Architects"), desilt: c(11, "desilting"), jod: c(11, "Jodhpur"), del: c(11, "Delhi"), jai: c(11, "Jaipur"), ahm: c(11, "Ahmedabad"), rec: c(11, "reconnecting"), mil: c(11, "millions"), rep: c(11, "replenish") },
  12: { arch: 0.3, adapt: c(12, "geometry"), city: c(12, "cities"), terr: c(12, "terraced"), flood: c(12, "flood"), burst: c(12, "cloudbursts"), cool: c(12, "microclimates"), thou: c(12, "Thousands"), smart: c(12, "smartest"), conq: c(12, "conquer") },
} as const;
export const FINALE = 3.4; // s before the end when every badge has to be gone

const Corr = Stepwell3DCorridor;
const Emblem: React.FC<{ kind: "fractal" | "quake" | "water" }> = ({ kind }) => { const { t } = useT(); return (
  <svg viewBox="-50 -50 100 100" width="100%" height="100%" fill="none" strokeWidth={4} strokeLinejoin="round">
    {kind === "fractal" && [44, 34, 24, 14, 4].map((r, i) => <rect key={r} x={-r} y={-r} width={2 * r} height={2 * r} stroke={i % 2 ? TERRA : INK} transform={`rotate(${Math.sin(t * 1.5) * i * 3})`} />)}
    {kind === "quake" && <><path d="M-44 30 H44 M-34 30 V-26 M0 30 V-26 M34 30 V-26 M-42 -26 H42 M-42 2 H42" stroke={INK} transform={`translate(${Math.sin(t * 30) * 2} 0)`} /><path d="M-46 44 l12 -7 12 7 12 -7 12 7 12 -7 12 7 12 -7" stroke={HEAT} /></>}
    {kind === "water" && [0, 1, 2].map((i) => <path key={i} d={`M-44 ${-20 + i * 22} ${Array.from({ length: 23 }, (_, j) => `L${-44 + j * 4} ${-20 + i * 22 + Math.sin(j * 0.7 + t * 4 + i) * 7}`).join("")}`} stroke={i % 2 ? "#22B0CC" : TEAL} strokeWidth={6} />)}
  </svg>); };

/* ───────── S1 */
export const Scene1: S = ({ dur }) => { const { t } = useT(), k = CUES[1]; return (
  <Stage size={64} heads={[{ at: 0.1, text: "THE LOST GEOMETRY OF [[ANCIENT STEPWELLS]]" }, { at: k.inst, text: "INDIA'S [[INVERTED TEMPLES]] (VAVS & BAOLIS)" }]}
    full={<Corr width={1920} height={1080} mode="descent" waterLevel={0.35} build far={1.4} shift={330 * (1 - ramp(t, k.inst - 0.4, 2.2))} orbit={[0.8, 0.25]} progress={keys(t, [[0, 0], [k.inst, 0.1], [k.known, 0.33], [dur, 0.93]])} />}>
    <div style={{ position: "absolute", left: 80, top: 210, width: 430, display: "flex", flexDirection: "column", gap: 28 }}>
      <Tele at={k.rain} out={k.inst - 0.3} k="MONSOON" v="A FEW WEEKS" sub="of rain each year" c={TEAL} size={42} />
      <Tele at={k.soar} out={k.inst - 0.3} k="SUMMER PEAK" v={<Counter at={k.soar + 0.3} dur={k.heat + 0.8 - k.soar} from={28} to={45} suffix="°C+" size={72} color={HEAT} />} c={HEAT} />
    </div>
    <div style={{ position: "absolute", left: 80, bottom: 62, width: 1610, display: "flex", gap: 30 }}>
      <Tele at={k.frac} k="SACRED" v="FRACTAL GEOMETRY" c={TERRA} size={30} icon={<Emblem kind="fractal" />} />
      <Tele at={k.seis} k="STRUCTURE" v="SEISMIC ENGINEERING" c={HEAT} size={30} icon={<Emblem kind="quake" />} />
      <Tele at={k.prec} k="WATER" v="PRECISION HYDROLOGY" c={TEAL} size={30} icon={<Emblem kind="water" />} />
    </div>
  </Stage>); };

/* ───────── S2 */
const SeasonDial: React.FC<{ turn: number; wet: number }> = ({ turn, wet }) => { const { t } = useT();
  const pt = (a: number, r: number) => `${Math.sin(a) * r} ${-Math.cos(a) * r}`, arc = (a: number, b: number, r: number) => `M${pt(a, r)} A${r} ${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${pt(b, r)}`, Q = Math.PI * 1.5;
  return <svg viewBox="-190 -190 380 380" width={360} height={360} style={{ flex: "0 0 auto" }}>
    <circle r={184} fill={CARD} stroke={INK} strokeOpacity={0.4} strokeWidth={2} />
    <path d={arc(0.03, Q - 0.03, 145)} stroke={HEAT} strokeOpacity={wet > 0.5 ? 0.35 : 1} strokeWidth={50} fill="none" /><path d={arc(Q + 0.03, Math.PI * 2 - 0.03, 145)} stroke={TEAL} strokeOpacity={wet > 0.5 ? 1 : 0.35} strokeWidth={50} fill="none" />
    {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} x2={0} y1={-176} y2={-114} stroke={CARD} strokeWidth={4} transform={`rotate(${i * 30})`} />)}
    <g transform={`rotate(${turn * 360})`}><path d="M-9 14 L0 -164 L9 14Z" fill={INK} /></g><circle r={74} fill={CARD} stroke={INK} strokeWidth={5} />
    <text textAnchor="middle" y={-2} fontFamily={SANS} fontWeight={900} fontSize={42} fill={wet > 0.5 ? TEAL : HEAT}>{wet > 0.5 ? "WET" : "DRY"}</text><text textAnchor="middle" y={30} fontFamily={SANS} fontWeight={800} fontSize={21} letterSpacing={2} fill={MUTED}>SEASON</text>
    {wet > 0.5 && [0, 1, 2].map((i) => { const u = (t + i / 3) % 1; return <circle key={i} cx={-24 + i * 24} cy={38 + u * 22} r={4} fill={TEAL} opacity={1 - u} />; })}
  </svg>; };
export const Scene2: S = ({ dur }) => { const { t } = useT(), k = CUES[2];
  const turn = t < k.june ? keys(t, [[k.nine, 0], [k.june, 0.75]]) : t < k.table ? keys(t, [[k.june, 0.75], [k.table, 0.98]]) : 1 + ((t - k.table) / 3) ; const ph = turn % 1, wet = ph > 0.75 ? 1 : 0;
  const y = t < k.table ? keys(t, [[0, 330], [k.nine, 330], [k.june, LOW], [k.tor, LOW - 10], [k.table - 0.4, HIGH]]) : (LOW + HIGH) / 2 - ((LOW - HIGH) / 2) * Math.cos((t - k.table) * 2.1);
  return <Stage heads={[{ at: 0.1, text: "WHY WERE [[STEPWELLS]] INVENTED?" }, { at: k.nine, text: "9 MONTHS OF [[BONE-DRY HEAT]]" }, { at: k.tor, text: "A YEAR OF RAIN [[IN WEEKS]]" }, { at: k.table, text: "THE WATER TABLE [[NEVER SITS STILL]]" }]}>
    <Split left={<><AquiferCrossSection3D waterSwing waterTopY={y} rain={clamp01(ramp(t, k.june, 0.8) - (t > k.table ? 1 - wet : 0) * ramp(t, k.table, 0.5))} />
      <Strip cells={[{ at: k.guj, k: "REGION", v: "GUJARAT • RAJASTHAN", c: TERRA }, { at: k.dry, k: "RIVERBEDS", v: "BONE-DRY", c: HEAT }]} /></>}
      right={<>
        <div style={{ display: "flex", gap: 30, alignItems: "center", opacity: ramp(t, k.rhythm - 2, 0.5) }}><SeasonDial turn={turn} wet={wet} />
          <div style={{ fontFamily: SANS, fontWeight: 900, color: wet ? TEAL : HEAT, fontSize: 44, lineHeight: 1.1, opacity: ramp(t, k.nine, 0.4) }}>{wet ? <>MONSOON CLOUDBURST</> : <>9 MONTHS DRY HEAT<div style={{ fontSize: 60 }}>45°C+</div></>}</div></div>
        <Tele at={k.dump} k="ONE MONSOON SEASON" v="A FULL YEAR'S RAIN" sub="falls between June and September" c={TEAL} size={44} />
        <Tele at={k.twenty} k="WATER TABLE SWING" v={<Counter at={k.twenty} dur={1} from={0} to={20} prefix="±" suffix=" METERS" size={76} color={INK} />} c={GOLD} />
      </>} /></Stage>; };

/* ───────── S3 */
const Shaft: React.FC = () => { const { t } = useT(), y = 70 + 45 * (1 + Math.sin(t * 1.3)); return <svg viewBox="0 0 330 230" width="100%"><rect y={62} width={330} height={168} fill="#B98A5E" /><rect x={140} y={62} width={50} height={168} fill="#3B2414" /><rect x={140} y={196} width={50} height={34} fill={TEAL} /><path d={`M165 30 V${y}`} stroke={INK} strokeWidth={3} /><path d={`M153 ${y} h24 l-4 24 h-16Z`} fill="#B45309" stroke="#FFF" strokeWidth={2} /><path d="M132 62 V26 H198 V62" stroke={UMBER} strokeWidth={8} fill="none" />
  {[20, 48, 76, 104, 222, 250, 278, 306].map((x, i) => <g key={x} transform={`translate(${x} ${62 + Math.sin(t * 4 + i) * 1.5})`}><path d="M-9 0 L-6 -26 H6 L9 0Z" fill={["#C2410C", "#0E7490", "#B91C1C", "#D97706"][i % 4]} /><circle cy={-33} r={7} fill="#5B3420" /></g>)}</svg>; };
const Pond: React.FC<{ at: number }> = ({ at }) => { const { t } = useT(), q = ramp(t, at, 2.6); return <svg viewBox="0 0 330 230" width="100%"><circle cx={272} cy={44} r={24} fill="#F59E0B" /><circle cx={272} cy={44} r={33 + 2 * Math.sin(t * 5)} fill="none" stroke="#F59E0B" strokeWidth={4} strokeDasharray="5 9" /><rect y={130} width={330} height={100} fill="#D4A373" /><path d="M30 130 Q165 236 300 130Z" fill="#8C6239" /><clipPath id="pnd"><path d="M30 130 Q165 236 300 130Z" /></clipPath><rect clipPath="url(#pnd)" y={136 + q * 38} width={330} height={90} fill={TEAL} />
  {[0, 1, 2, 3, 4].map((i) => { const u = (t * 0.5 + i * 0.21) % 1; return <path key={i} d={`M${95 + i * 32} ${134 - u * 66} q9 -10 0 -20 q-9 -10 0 -20`} fill="none" stroke="#0891B2" strokeWidth={4.5} strokeLinecap="round" opacity={(1 - u) * ramp(t, at - 1, 0.6)} />; })}</svg>; };
const Fail: React.FC<{ at: number; out: number; x: number; title: string; sub: string; children: React.ReactNode }> = ({ at, out, x, title, sub, children }) => { const { t, sp } = useT(), p = sp(at); return <div style={{ position: "relative", display: "flex", gap: 24, alignItems: "center", background: CARD, padding: 20, boxShadow: "0 0 0 5px #FFF, 0 16px 30px rgba(60,40,20,0.22)", opacity: (t < at ? 0 : 1) * (1 - ramp(t, out, 0.3)), transform: `scale(${p})` }}>
  <div style={{ width: 300, flex: "0 0 auto", position: "relative" }}>{children}{t > x && <svg viewBox="0 0 100 70" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}><path d="M22 10 L78 60 M78 10 L22 60" stroke={CORAL} strokeWidth={7} strokeLinecap="round" strokeDasharray={76} strokeDashoffset={76 * (1 - ramp(t, x, 0.4))} /></svg>}</div>
  <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 36, lineHeight: 1.12, color: INK }}>{title}<div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 400, fontSize: 26, marginTop: 8 }}>{sub}</div></div></div>; };
export const Scene3: S = ({ dur }) => { const { t } = useT(), k = CUES[3]; return (
  <Stage heads={[{ at: 0.1, text: "WHY NOT JUST [[DIG A WELL?]]" }, { at: k.years, text: "1,500+ YEARS AGO: [[FLIP THE BUILDING]]" }, { at: k.exc, text: "[[7 STORIES]] STRAIGHT DOWN" }]}>
    <Split lw={1010} left={<Viewport width={1010} height={760}><Corr width={1010} height={760} mode="descent" waterLevel={0.45} orbit={[0.9, 0.3]} progress={keys(t, [[0, 0], [k.years, 0.15], [k.flip, 0.27], [dur, 0.93]])} /></Viewport>}
      right={<div style={{ position: "relative", height: 640 }}>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", gap: 40, justifyContent: "center" }}>
          <Fail at={0.6} out={k.years - 0.3} x={k.buck} title="NARROW SHAFT" sub="one bucket at a time"><Shaft /></Fail><Fail at={k.pond} out={k.years - 0.3} x={k.evap} title="OPEN POND" sub="evaporates in the sun"><Pond at={k.pond} /></Fail></div>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", gap: 34, justifyContent: "center" }}>
          <Tele at={k.flip + 0.3} k="CIRCULATION" v="MULTI-USER ACCESS" sub="a staircase, not a rope" c={TERRA} size={42} /><Tele at={k.up} k="SHADED WATER" v="ZERO SURFACE EVAPORATION" sub="hidden far below the sun" c={HEAT} size={36} /><Tele at={k.seven} k="DEPTH" v="7 STORIES DEEP" sub="straight down to the aquifer" c={TEAL} size={50} /></div>
      </div>} /></Stage>); };

/* ───────── S4 */
export const Scene4: S = () => { const { t } = useT(), k = CUES[4], y = keys(t, [[0, HIGH - 20], [k.drop, HIGH - 20], [k.vill, 285], [k.edge, 345], [k.doz + 1, LOW + 20], [k.sim + 0.6, LOW + 20], [k.sim + 3.4, 300]]), lvl = Math.min(7, Math.max(1, Math.floor((y - 122) / 50) + 1)); return (
  <Stage heads={[{ at: 0.1, text: "INSIDE THE [[CROSS-SECTION]]" }, { at: k.drop, text: "WATER DROPS? [[WALK FURTHER DOWN]]" }, { at: k.sim, text: "DYNAMIC ACCESS AT [[EVERY WATER LEVEL]]" }]}>
    <Split left={<><AquiferCrossSection3D waterSwing showVillagers showTiers waterTopY={y} /><Strip cells={[{ at: 0.8, k: "WATER NOW AT STORY", v: `${lvl} OF 7`, c: "#A16207" }, { at: k.edge, k: "WALK TO WATER", v: "ALWAYS OPEN", c: TEAL }]} /></>}
      right={<>
        <Tele at={k.cross} k="THOUSANDS OF CRISSCROSSING STAIRS" v={<span style={{ position: "relative" }}>DECORATION<span style={{ position: "absolute", left: 0, top: "52%", height: 7, width: `${ramp(t, k.dec, 0.4) * 100}%`, background: CORAL }} /></span>} sub="they are the access system" c={TERRA} size={54} />
        <Tele at={k.vill} k="DRY MONTHS" v="WATER FALLS → PEOPLE FOLLOW" c={HEAT} size={36} />
        <div style={{ display: "flex", gap: 18, marginTop: 8 }}>{(["DRAW", "WASH", "GATHER"] as const).map((w, i) => <Pill key={w} at={k.draw + i * 0.55} text={w} size={34} color={[TEAL, "#0891B2", TERRA][i]} />)}</div>
        <Tele at={k.doz} k="CAPACITY" v="DOZENS AT ONCE" sub="at whatever level the aquifer sits" c={TEAL} size={48} />
      </>} /></Stage>); };

/* ───────── S5 */
const Lattice: React.FC<{ solid?: boolean; at: number }> = ({ solid, at }) => { const { t } = useT(), p = ramp(t, at, 0.8), pulse = 3 * Math.sin(t * 5); return <svg viewBox="0 0 100 100" width="100%" height="100%">
  {solid ? <><rect x={30} y={6} width={40} height={88} fill="#9CA3AF" stroke={INK} strokeWidth={3} /><path d="M50 6 L42 28 L56 44 L44 62 L55 78 L48 94" fill="none" stroke={CORAL} strokeWidth={6} strokeDasharray={110} strokeDashoffset={110 * (1 - p)} /></> : <path d="M12 94 V6 M50 94 V6 M88 94 V6 M6 14 H94 M6 40 H94 M6 66 H94 M6 92 H94" stroke="#0F766E" strokeWidth={8} strokeDasharray={100} strokeDashoffset={100 * (1 - p)} />}
  {solid && <path d={`M${2 + pulse} 50 h16 l-7 -8 m7 8 l-7 8 M${98 - pulse} 50 h-16 l7 -8 m-7 8 l7 8`} stroke={CORAL} strokeWidth={5} fill="none" />}</svg>; };
export const Scene5: S = () => { const { t } = useT(), k = CUES[5]; return (
  <Stage heads={[{ at: 0.1, text: "WHAT STOPS IT FROM [[CAVING IN?]]" }, { at: k.solid, text: "A SOLID WALL [[WOULD CRACK]]" }, { at: k.latt, text: "SO THEY BUILT A [[3D STONE LATTICE]]" }]}>
    <Split left={<><AquiferCrossSection3D showSeismicForces waterSwing={false} waterTopY={keys(t, [[0, 440], [k.mon, 440], [k.solid, 385]])} rain={ramp(t, k.mon, 0.6) * (1 - ramp(t, k.latt, 0.6))} at={{ soil: k.inw - 0.6, lattice: k.latt, out: k.out, quake: k.seis }} />
      <Strip cells={[{ at: k.inw, k: "SOIL PUSHES", v: "INWARD →←", c: CORAL }, { at: k.out, k: "STONE PUSHES", v: "OUTWARD ←→", c: "#0F766E" }]} /></>}
      right={<>
        <Tele at={k.thirty} k="THE LOAD" v="30m DEEP SOIL PRESSURE" sub={t > k.mon ? "and monsoon rain makes the ground heavier" : "loose earth leaning in from every side"} c={CORAL} size={44} icon={<Counter at={k.thirty} from={0} to={30} suffix="m" size={40} color={CORAL} />} />
        <Tele at={k.solid} k="HEAVY SOLID WALL" v="CRACKS UNDER PRESSURE" c={MUTED} size={38} icon={<Lattice solid at={k.crack} />} />
        <Tele at={k.pil} k="PILLARS + CROSS-BEAMS + TERRACES" v="3D STONE LATTICE" sub="works like internal buttresses" c="#0F766E" size={50} icon={<Lattice at={k.pil} />} />
        <Tele at={k.seis} k="DURING AN EARTHQUAKE" v="SEISMIC SHOCK ABSORBER" c="#A16207" size={41} icon={<Emblem kind="quake" />} />
      </>} /></Stage>); };

/* ───────── S6 */
export const Scene6: S = () => { const { t } = useT(), k = CUES[6]; const side: React.CSSProperties = { position: "absolute", top: 200, width: 330, display: "flex", flexDirection: "column", gap: 34 }; return (
  <Stage heads={[{ at: 0.1, text: "[[CHAND BAORI]] • ABHANERI, RAJASTHAN" }, { at: k.hyp, text: "A RESERVOIR THAT IS [[PURE GEOMETRY]]" }]} full={<ChandBaoriFractal3D width={1920} height={1080} buildFrames={13} />}>
    <div style={{ ...side, left: 80 }}>
      <Tele at={k.built} k="BUILT" v="8th–9th CENTURY" c={UMBER} size={34} />
      <Tele at={k.plunge} k="DEPTH" v={<><Counter at={k.plunge} from={0} to={30} size={43} color={TEAL} suffix=" METERS" /></>} sub="(100 ft) deep" c={TEAL} size={62} style={{ padding: "18px 18px" }} />
      <Tele at={k.stor} k="LEVELS" v={<Counter at={k.stor} dur={1.1} from={0} to={13} size={43} color={TERRA} suffix=" STORIES" />} c={TERRA} style={{ padding: "18px 18px" }} />
    </div>
    <div style={{ ...side, right: 80 }}>
      <Tele at={k.walls} k="STAIRCASES ON" v="3 WALLS" c={UMBER} size={50} />
      <Tele at={k.steps} k="SYMMETRICAL STEPS" v={<Counter at={k.steps} dur={1.6} from={0} to={3500} size={88} color="#A16207" />} c={GOLD} />
      <Tele at={k.dbl} k="PATTERN" v="DOUBLE FLIGHTS" c={TERRA} size={30} icon={undefined} />
      <Tele at={k.math} k="RESULT" v="MATHEMATICS IN STONE" c={TEAL} size={34} />
    </div>
  </Stage>); };

/* ───────── S7 */
export const Scene7: S = ({ dur }) => { const { t } = useT(), k = CUES[7]; const ax = ramp(t, k.axis, 1); return (
  <Stage heads={[{ at: 0.1, text: "[[RANI KI VAV]] — THE QUEEN'S STEPWELL" }, { at: k.seven, text: "A [[7-STORY]] SUBTERRANEAN TEMPLE" }, { at: k.five, text: "SCULPTURE THAT [[CARRIES THE LOAD]]" }]}>
    <Split flip lw={1010} left={<Viewport width={1010} height={700}><Corr width={1010} height={700} mode="descent" waterLevel={0.5} orbit={[-0.8, -0.2]} progress={keys(t, [[0, 0.02], [k.com, 0.2], [k.seven, 0.36], [dur, 0.93]])} />
      {ax > 0 && <svg viewBox="0 0 1010 700" style={{ position: "absolute", inset: 0, opacity: 1 - ramp(t, k.five + 0.6, 0.4) }}><path d={`M505 690 V${690 - 560 * ax}`} stroke={GOLD} strokeWidth={6} strokeDasharray="18 12" /><g fontFamily={SANS} fontWeight={900} fontSize={34} textAnchor="middle"><circle cx={505} cy={650} r={30} fill={GOLD} /><text x={505} y={662} fill={INK}>E</text><g opacity={ramp(t, k.axis + 0.8, 0.3)}><circle cx={505} cy={110} r={30} fill={GOLD} /><text x={505} y={122} fill={INK}>W</text></g></g></svg>}</Viewport>}
      right={<div style={{ display: "flex", flexDirection: "column", gap: 30, alignItems: "center" }}>
        <Stamp at={k.cent} solid rot={-3} size={50} lines={["11th CENTURY", "PATAN, GUJARAT", ...(t > k.un ? ["UNESCO WORLD HERITAGE"] : [])]} />
        <Tele at={k.com} k="COMMISSIONED BY" v="QUEEN UDAYAMATI" sub={t > k.husb ? "in memory of her husband" : "11th-century queen"} c={TERRA} size={42} />
        <Tele at={k.terr} k={t > k.axis ? "TERRACES • COLONNADES • PAVILIONS" : "EVERY TERRACE AND PAVILION"} v={t > k.axis ? "ON ONE EAST–WEST AXIS" : "PRECISELY ALIGNED"} c={UMBER} size={38} />
        <Tele at={k.five} k="CARVED LOAD-BEARING" v={<Counter at={k.five} dur={2} from={0} to={500} suffix="+" size={92} color="#A16207" />} sub="major sculptures and friezes" c={GOLD} />
      </div>} /></Stage>); };

/* ───────── S8 */
const Thermo: React.FC<{ v: number }> = ({ v }) => { const { t } = useT(), y = lerp(420, 60, (v - 30) / 18), col = v > 42 ? HEAT : v > 40 ? "#D97706" : "#0891B2"; return <svg viewBox="0 0 230 540" width={214} height={502} style={{ flex: "0 0 auto" }}>
  <rect x={60} y={20} width={64} height={430} rx={32} fill={CARD} stroke={INK} strokeWidth={6} /><circle cx={92} cy={470} r={58} fill={CARD} stroke={INK} strokeWidth={6} /><circle cx={92} cy={470} r={44} fill={col} /><rect x={76} y={y} width={32} height={470 - y} rx={14} fill={col} /><rect x={66} y={400} width={52} height={40} fill={col} opacity={0} />
  {[30, 33, 36, 39, 42, 45, 48].map((d) => { const yy = lerp(420, 60, (d - 30) / 18); return <g key={d}><line x1={128} x2={146} y1={yy} y2={yy} stroke={INK} strokeWidth={4} /><text x={154} y={yy + 9} fontFamily={SANS} fontWeight={800} fontSize={26} fill={d === 45 ? HEAT : d === 39 ? TEAL : MUTED}>{d}°</text></g>; })}<path d={`M52 ${y} l-22 -12 v24Z`} fill={INK} transform={`translate(${2 * Math.sin(t * 5)} 0)`} /></svg>; };
export const Scene8: S = () => { const { t } = useT(), k = CUES[8], v = keys(t, [[k.peak, 45], [k.drop, 45], [k.drop + 1.2, 43.6], [k.hot, 43.6], [k.cools, 41.8], [k.five + 1, 39]]) ; return (
  <Stage heads={[{ at: 0.1, text: "STEP INSIDE AT [[PEAK SUMMER]]" }, { at: k.dense, text: "STONE + SHADE + [[GROUNDWATER]]" }, { at: k.micro, text: "NATURAL [[AIR CONDITIONING]]" }]}>
    <Split lw={880} left={<><ThermalMicroclimate3D at={{ stone: k.dense, water: k.gw, air: k.hot, gallery: k.micro }} /><Strip cells={[{ at: k.hot, k: "1", v: "HOT AIR SINKS", c: HEAT }, { at: k.cools, k: "2", v: "IT COOLS OFF", c: "#0891B2" }, { at: k.micro, k: "3", v: "IT STAYS COOL", c: TEAL }]} /></>}
      right={<div style={{ display: "flex", gap: 30, alignItems: "center" }}><Thermo v={v} />
        <div style={{ flex: "1 1 0", minWidth: 0, display: "flex", flexDirection: "column", gap: 26 }}>
          <div style={{ background: INK, borderRadius: 14, padding: "18px 26px", boxShadow: "0 14px 28px rgba(0,0,0,0.3)", opacity: ramp(t, 0.8, 0.4) }}><div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 20, letterSpacing: 3, color: OCHRE }}>AIR TEMPERATURE</div><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 96, lineHeight: 1.05, fontVariantNumeric: "tabular-nums", color: v > 42 ? "#FB923C" : "#67E8F9" }}>{v.toFixed(1)}°C</div></div>
          <Tele at={k.dense} k="DENSE STONE" v="HEATS UP SLOWLY" c={UMBER} size={36} />
          <Tele at={k.gw} k="AT THE BOTTOM" v="COOL GROUNDWATER" c={TEAL} size={34} />
          <Tele at={k.five} k="45°C SURFACE → 39°C GALLERY" v="-5°C to -6°C" sub="natural cooling" c="#0891B2" size={56} style={{ padding: "18px 20px" }} />
        </div></div>} /></Stage>); };

/* ───────── S9 */
export const Scene9: S = ({ dur }) => { const { t } = useT(), k = CUES[9]; return (
  <Stage heads={[{ at: 0.1, text: "MORE THAN A WELL: [[A WATERSHED MACHINE]]" }, { at: k.clean, text: "CLEAN WATER [[BACK INTO THE EARTH]]" }]}>
    <Split left={<><AquiferCrossSection3D showCatchmentRecharge waterSwing={false} rain={ramp(t, 1.2, 0.6) * (1 - ramp(t, k.perc, 1))} waterTopY={keys(t, [[0, 400], [k.shaft, 400], [dur, 290]])} at={{ channel: k.cat, basin: k.silt, well: k.shaft, perc: k.perc, village: k.rech }} />
      <Strip cells={[{ at: k.filt, k: "RUNOFF IN", v: "MUDDY", c: UMBER }, { at: k.shaft, k: "AFTER SETTLING", v: "FILTERED", c: "#0284C7" }, { at: k.vill, k: "VILLAGE WELLS", v: "RECHARGED", c: TEAL }]} /></>}
      right={<><Step at={k.cat} n={1} title="STONE CATCHMENT CHANNELS" sub="guide monsoon runoff off the slopes" c="#0284C7" /><Step at={k.silt} n={2} title="SILT-SETTLING BASINS" sub="mud sinks, clearer water flows on" c={UMBER} /><Step at={k.perc} n={3} title="VILLAGE AQUIFER RECHARGE" sub="water seeps out and refills wells" c={TEAL} last /></>} /></Stage>); };

/* ───────── S10 */
const Node: React.FC<{ at: number; yr: string; title: string; sub: string; col: string; last?: boolean; next?: number }> = ({ at, yr, title, sub, col, last, next = 0 }) => { const { t, sp } = useT(), p = sp(at); return <div style={{ display: "flex", gap: 24 }}>
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: "0 0 40px" }}><div style={{ width: 40, height: 40, borderRadius: "50%", background: col, border: `5px solid ${INK}`, boxSizing: "border-box", transform: `scale(${p})` }} />{!last && <div style={{ width: 7, flex: "1 1 auto", minHeight: 40, background: INK, transformOrigin: "50% 0", transform: `scaleY(${ramp(t, at + 0.4, Math.max(0.6, next - at - 0.4))})` }} />}</div>
  <div style={{ paddingBottom: last ? 0 : 34, flex: 1, minWidth: 0 }}><Tele at={at} k={yr} v={title} sub={sub} c={col} size={42} /></div></div>; };
export const Scene10: S = ({ dur }) => { const { t } = useT(), k = CUES[10]; return (
  <Stage heads={[{ at: 0.1, text: "THEN CAME A [[CENTURY OF NEGLECT]]" }, { at: k.elec, text: "WHY WALK WHEN YOU CAN [[PUMP?]]" }, { at: k.thou, text: "THOUSANDS LEFT TO [[SILT & GARBAGE]]" }]}>
    <Split lw={1010} left={<Viewport width={1010} height={720}><div style={{ position: "absolute", inset: 0, filter: `saturate(${lerp(1, 0.62, ramp(t, k.aband, 3))}) brightness(${lerp(1, 0.9, ramp(t, k.aband, 3))})` }}><Corr width={1010} height={720} mode="silt" waterLevel={0.2} progress={ease(clamp01(t / dur))} /></div>
      {Array.from({ length: 34 }, (_, i) => { const u = (t * (0.05 + rnd(i, 1) * 0.06) + rnd(i, 2)) % 1; return <div key={i} style={{ position: "absolute", left: rnd(i, 3) * 1010 + Math.sin(t + i) * 20, top: u * 720, width: 5 + rnd(i, 4) * 6, height: 5 + rnd(i, 4) * 6, borderRadius: "50%", background: "#E2B47D", opacity: 0.55 * Math.sin(u * Math.PI) }} />; })}
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", opacity: 1 - ramp(t, k.elec, 0.4) }}><Stamp at={k.seal} lines={["SEALED OFF"]} size={92} rot={-9} /></div></Viewport>}
      right={<div><Node at={k.col} next={k.elec} yr="19th CENTURY" title="COLONIAL CLOSURES" sub={t > k.uns ? "judged unsanitary, a parasite risk" : "British administrators step in"} col="#9A3412" /><Node at={k.elec} next={k.thou} yr="20th CENTURY" title="ELECTRIC BOREWELLS" sub={t > k.clay ? "a hundred steps with a clay pot? obsolete" : t > k.piped ? "and piped municipal water" : "water at the flick of a switch"} col="#A16207" /><Node at={k.thou} yr="THE RESULT" title="1,000s ABANDONED" sub={t > k.garb ? "silt, garbage, collapsing masonry" : "choked and forgotten"} col={CORAL} last /></div>} /></Stage>); };

/* ───────── S11 */
export const Scene11: S = ({ dur }) => { const { t } = useT(), k = CUES[11]; return (
  <Stage heads={[{ at: 0.1, text: "CITIES ARE [[RUNNING DRY]]" }, { at: k.rev, text: "A REMARKABLE [[REVIVAL]]" }, { at: k.rec, text: "RECONNECTED TO [[THE RAIN]]" }]}>
    <Split flip lw={1010} left={<Viewport width={1010} height={700}><Corr width={1010} height={700} mode="ascent" waterLevel={0.75} orbit={[-0.9, -0.3]} progress={keys(t, [[0, 0], [k.jod, 0.45], [k.mil, 0.8], [dur, 1]])} /></Viewport>}
      right={<>
        <Tele at={k.dep} k="URBAN GROUNDWATER" v="SEVERE DEPLETION" c={CORAL} size={42} icon={<svg viewBox="0 0 100 100" width="100%"><rect x={8} y={8} width={84} height={84} fill="#D4A373" /><rect x={8} y={lerp(24, 74, ramp(t, k.dep, 2)) - 46 * ramp(t, k.rep, 1.5)} width={84} height={92 - (lerp(24, 74, ramp(t, k.dep, 2)) - 46 * ramp(t, k.rep, 1.5))} fill={TEAL} /></svg>} />
        <Tele at={k.arch} k="ARCHITECTS • HYDROLOGISTS • COMMUNITIES" v={t > k.desilt ? "DESILT & RESTORE" : "JOIN FORCES"} c={TERRA} size={46} style={{ paddingRight: 10 }} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>{([["JODHPUR", k.jod, "#1D4ED8"], ["DELHI", k.del, "#9A3412"], ["JAIPUR", k.jai, "#BE185D"], ["AHMEDABAD", k.ahm, "#0F766E"]] as const).map(([n, a, col]) => <div key={n} style={{ display: "flex", justifyContent: "center" }}><Pill at={a} text={n} color={col} size={36} /></div>)}</div>
        <Tele at={k.mil} k="MONSOON RAINWATER HARVESTED" v="MILLIONS OF LITERS" sub={t > k.rep ? "refilling falling water tables" : "captured once again"} c={TEAL} size={46} icon={<Emblem kind="water" />} />
      </>} /></Stage>); };

/* ───────── S12 */
const Plaza: React.FC<{ wet: number; heat: number }> = ({ wet, heat }) => { const { t } = useT(); const pf: string[] = ["M0 90 H120"]; for (let i = 0; i < 5; i++) pf.push(`V${90 + (i + 1) * 30} H${120 + (i + 1) * 34}`); for (let i = 4; i >= 0; i--) pf.push(`H${600 - 120 - (i + 1) * 34} V${90 + i * 30}`); pf.push("H600 V300 H0Z"); const y = lerp(246, 128, wet); return <svg viewBox="0 0 600 300" width="100%" style={{ display: "block" }}>
  <rect width={600} height={300} fill={heat > 0.5 ? "#FEF3C7" : wet > 0.2 ? "#DCE7EC" : "#EAF3F2"} />{[20, 70, 470, 530].map((x, i) => <rect key={x} x={x} y={90 - [66, 46, 58, 76][i]} width={44} height={[66, 46, 58, 76][i]} fill={["#94A3B8", "#CBD5E1", "#94A3B8", "#CBD5E1"][i]} />)}
  <rect x={100} y={y} width={400} height={300 - y} fill="#1593B3" /><path d={pf.join(" ")} fill={TERRA} stroke={UMBER} strokeWidth={4} strokeLinejoin="round" />
  {wet > 0.02 && heat < 0.5 && Array.from({ length: 46 }, (_, i) => { const u = (t * 1.8 + rnd(i, 1)) % 1; return <line key={i} x1={rnd(i, 2) * 600} x2={rnd(i, 2) * 600 - 5} y1={u * 110} y2={u * 110 + 16} stroke="#0284C7" strokeWidth={3} />; })}
  {heat > 0 && <g opacity={heat}><circle cx={300} cy={40} r={22} fill="#F59E0B" />{[0, 1, 2, 3].map((i) => { const u = (t * 0.6 + i / 4) % 1; return <path key={i} d={`M${230 + i * 46} ${230 - u * 90} q10 -9 0 -18 q-10 -9 0 -18`} stroke="#0891B2" strokeWidth={6} fill="none" strokeLinecap="round" opacity={Math.sin(u * Math.PI)} />; })}</g>}
  {[0, 1, 2, 3, 4, 5].map((i) => { const s = i % 2, st = Math.min(4, i), yy = 90 + st * 30, x = s ? 480 - st * 34 + 17 : 120 + st * 34 - 17; return yy < y - 4 || wet < 0.1 ? <g key={i} transform={`translate(${x} ${yy})`}><path d="M-7 0 L-5 -20 H5 L7 0Z" fill={["#C2410C", TEAL, "#7C3AED"][i % 3]} /><circle cy={-26} r={6} fill="#5B3420" /></g> : null; })}</svg>; };
export const Scene12: S = ({ dur }) => { const { t } = useT(), k = CUES[12], fade = dur - FINALE, keep = 1 - ramp(t, fade - 0.4, 0.6);
  const wet = keys(t, [[k.flood, 0], [k.burst + 1, 1], [k.cool, 0.95], [k.cool + 1.4, 0.25]]), heat = ramp(t, k.cool, 0.6);
  return <Stage hideLogo={fade} out={fade - 0.4} heads={[{ at: 0.1, text: "ANCIENT GEOMETRY, [[MODERN CITIES]]" }, { at: k.thou, text: "WHAT THE [[INVERTED TEMPLES]] PROVE" }]} full={<div style={{ opacity: keep }}>
      <Split lw={1010} left={<Viewport width={1010} height={720}><Corr width={1010} height={720} mode="ascent" waterLevel={0.65} orbit={[0.9, 0.2]} progress={keys(t, [[0, 0.02], [k.thou, 0.5], [fade, 1]])} /></Viewport>}
        right={<>
          <div style={{ boxShadow: "0 0 0 6px #FFF, 0 16px 30px rgba(60,40,20,0.25)", opacity: ramp(t, k.adapt, 0.5), transform: `translateY(${(1 - ramp(t, k.adapt, 0.5)) * 40}px)` }}><Plaza wet={wet} heat={heat} /></div>
          <Tele at={k.terr} k="EVERY DAY" v="TERRACED PUBLIC PLAZA" c={TERRA} size={37} /><Tele at={k.flood} k="IN A CLOUDBURST" v="FLOOD-RETENTION BASIN" c={TEAL} size={37} /><Tele at={k.cool} k="IN A HEATWAVE" v="COOL MICROCLIMATE" c="#0891B2" size={37} />
        </>} /></div>}>
    </Stage>;
};
const Finale: React.FC<{ dur: number }> = ({ dur }) => { const { t } = useT(), at = dur - FINALE, end = at + 1.1; if (t < at) return null; return <div style={{ position: "absolute", inset: 0, zIndex: 40 }}>
  <div style={{ position: "absolute", left: 200, right: 200, top: 290, textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontSize: 84, lineHeight: 1.2, color: INK, opacity: ramp(t, at, 0.5), transform: `translateY(${(1 - ramp(t, at, 0.5)) * 30}px)` }}>Don't Conquer Nature —<br /><span style={{ backgroundImage: `linear-gradient(transparent 60%, ${GOLD} 60%, ${GOLD} 92%, transparent 92%)`, backgroundRepeat: "no-repeat", backgroundSize: `${ramp(t, at + 0.4, 0.8) * 100}% 100%` }}>Carve a Space That Works With It.</span></div>
  <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", alignItems: "center", gap: 30, opacity: ramp(t, end, 0.4) }}><div style={{ width: 150, height: 150, borderRadius: "50%", background: "#FFF", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 14px 30px rgba(24,34,47,0.3)" }}><Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 138, height: 138 }} /></div>
    <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: INK }}>LIKE <span style={{ color: "#A16207", fontSize: 42 }}>&amp;</span> <span style={{ background: "#DC2626", color: "#FFF", padding: "0 18px", borderRadius: 10 }}>SUBSCRIBE</span><div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 400, fontSize: 28, color: MUTED, marginTop: 4 }}>for more stories that move the world</div></div></div>
  <div style={{ position: "absolute", inset: 0, background: "#000", opacity: ramp(t, dur - 0.45, 0.42) }} /></div>; };
export const Scene12Full: S = ({ dur }) => <><Scene12 dur={dur} /><Finale dur={dur} /></>;
export const SCENES = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene7, Scene8, Scene9, Scene10, Scene11, Scene12Full];
