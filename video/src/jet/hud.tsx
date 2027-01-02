import React from "react";
import { E, El, Hd, INK, Mono, MONO, MUTED, Pn, SANS, Sp, Svg, YEL, useS, Chip, Dash, Num, clamp01, lerp } from "../seasons/kit";
import { C } from "./model";
import { T, probe, tempAt } from "./worlds";
import { cue as c, sceneSpeechEnd as end } from "./cues";
import DUR from "./durations.json";

/* Type and gauges. All of it lives in x 192–760; the 3D window starts at x 776, so type can never touch a model.
   Nothing typed ever enters the 3D window. */
export const D = DUR.dur.map((f) => f / 30), X = 200, W = 560;
const chip = (n: number, t: string): El => ({ id: "chip", b: [X, 108, W, 44], at: 0, n: <Chip n={n} t={t} /> });
const H = (id: string, t: string, at: number, out?: number, hi?: string, s = 66): El => ({ id, b: [X, 182, W, Math.ceil(t.split("\n").length * s * 1.14)], at, out, n: <Hd t={hi ? t.replace(hi, hi.replace(/ /g, "\u00A0")) : t} s={s} hi={hi?.replace(/ /g, "\u00A0")} /> });
/** telemetry badge: mono label, big value, coloured edge */
const Plate: React.FC<{ l: string; c: string; children: React.ReactNode }> = ({ l, c: col, children }) => { const { l: u } = useS(), p = E(u, 0.05, 0.7); return <><div style={{ position: "absolute", left: 0, top: 0, width: 10, height: "100%", background: col, transformOrigin: "50% 0", transform: `scaleY(${p})` }} /><div style={{ position: "absolute", left: 32, top: 0, fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: 0.6, color: MUTED, whiteSpace: "nowrap" }}>{l}</div><div style={{ position: "absolute", left: 32, top: 32, right: 0, bottom: 0 }}>{children}</div></>; };
const B = (id: string, y: number, l: string, v: React.ReactNode, at: number, out?: number, col: string = C.cool, s = 60): El => ({ id, b: [X, y, W, 32 + Math.ceil(s * 1.14)], at, out, in: "fade", n: <Plate l={l} c={col}>{typeof v === "string" ? <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: s, lineHeight: 1.1, letterSpacing: -s * 0.025, color: INK, whiteSpace: "nowrap" }}>{v}</div> : v}</Plate> });
const N = (from: number, to: number, at: number, suf: string, d = 1.6, s = 60, dp = 0) => <Num from={from} to={to} at={at} d={d} suf={suf} s={s} dp={dp} />;
/** plain sentence, up to three lines */
const P = (id: string, y: number, t: string, at: number, out?: number, s = 31): El => ({ id, b: [X, y, W, Math.ceil(t.split("\n").length * s * 1.36)], at, out, n: <div style={{ position: "absolute", inset: 0, fontFamily: SANS, fontWeight: 600, fontSize: s, lineHeight: 1.34, color: "#3A4148", whiteSpace: "pre" }}>{t}</div> });
/** colour key for the model on the right */
const K = (id: string, y: number, rows: [string, string][], at: number, out?: number): El => ({ id, b: [X, y, W, rows.length * 48], at, out, n: <>{rows.map(([col, t], i) => <Row key={t} i={i} col={col} t={t} />)}</> });
const Row: React.FC<{ i: number; col: string; t: string }> = ({ i, col, t }) => { const { l } = useS(), p = E(l, 0.1 + i * 0.16, 0.7); return <div style={{ position: "absolute", left: 0, top: i * 48, height: 48, display: "flex", alignItems: "center", gap: 18, opacity: p, transform: `translateX(${(1 - p) * 40}px)`, fontFamily: SANS, fontWeight: 700, fontSize: 28, color: INK, whiteSpace: "nowrap" }}><span style={{ width: 30, height: 30, background: col, borderRadius: 4, boxShadow: "inset 0 0 0 2px rgba(26,29,32,0.14)" }} />{t}</div>; };
/** thermometer on the left edge: scale 400–1,800 °C, pointer value v(t), marks with labels */
const Temp: React.FC<{ v: (t: number) => number; h: number; marks: [number, string, string, number][] }> = ({ v, h, marks }) => { const { t } = useS(), y = (q: number) => h - 46 - ((q - 400) / 1400) * (h - 66), q = v(t); return <Svg w={W} h={h}>
  <rect x={12} y={12} width={28} height={h - 46} rx={14} fill="#E4EBF0" /><rect x={18} y={y(q)} width={16} height={h - 40 - y(q)} fill={C.hot} /><circle cx={26} cy={h - 28} r={24} fill={C.hot} />
  {Array.from({ length: 8 }, (_, i) => <line key={i} x1={48} x2={i % 2 ? 58 : 68} y1={y(400 + i * 200)} y2={y(400 + i * 200)} stroke="#9AA3AB" strokeWidth={2.5} />)}
  {marks.map(([m, l, col, at]) => { const k = Sp(t, at); return k <= 0 ? null : <g key={l} opacity={Math.min(1, k)}><line x1={12} x2={104} y1={y(m)} y2={y(m)} stroke={col} strokeWidth={6} /><text x={120} y={y(m) + 2} fontFamily={SANS} fontWeight={900} fontSize={44} letterSpacing={-1} fill={INK}>{m.toLocaleString("en-US")}°C</text><text x={120} y={y(m) + 32} fontFamily={MONO} fontWeight={700} fontSize={21} fill={MUTED}>{l}</text></g>; })}</Svg>; };
const { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12 } = T;
const Live: React.FC<{ f: (t: number) => string; s?: number }> = ({ f, s = 92 }) => { const { t } = useS(); return <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: s, lineHeight: 1.1, letterSpacing: -s * 0.03, color: INK, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{f(t)}</div>; };
/** the four steps: each row lights while it is spoken, all four light together at `all` */
const STEP: [string, string, string, number, number][] = [["INTAKE", "Suck", C.cool, S2.suck, S2.fan], ["COMPRESSION", "Squeeze", C.yel, S2.sq, S2.comp], ["COMBUSTION", "Bang", C.hot, S2.bang, S2.burn], ["EXHAUST", "Blow", C.mint, S2.blow, S2.rush]];
const Steps: React.FC<{ live?: boolean }> = ({ live }) => { const { t } = useS(); return <>{STEP.map(([a, b, col, at, on], i) => { const p = live ? 1 : E(t, at, 0.5), nx = STEP[i + 1]?.[4] ?? S2.car, k = live ? E(t, S2.once - 0.3 + i * 0.12, 0.4) : E(t, on - 0.2, 0.4) * (1 - E(t, nx - 0.3, 0.4)); return <div key={a} style={{ position: "absolute", left: 0, top: i * 124, width: W, height: 108, opacity: p }}><div style={{ position: "absolute", left: 0, top: 0, width: 10 + 480 * k, height: 108, background: col, opacity: 0.16 }} /><div style={{ position: "absolute", left: 0, top: 0, width: 10, height: 108, background: col }} /><div style={{ position: "absolute", left: 34, top: 8, fontFamily: MONO, fontWeight: 700, fontSize: 24, color: "#3A4148", whiteSpace: "nowrap" }}>{i + 1} {a}</div><div style={{ position: "absolute", left: 34, top: 40, fontFamily: SANS, fontWeight: 900, fontSize: 54, lineHeight: 1.1, letterSpacing: -1.4, color: INK, whiteSpace: "nowrap" }}>{b}</div></div>; })}</>; };
/** share of the air: one bar split in two */
const Split: React.FC = () => { const { l } = useS(), p = Pn(l, 0.1, 1.2), w = 540; return <><div style={{ position: "absolute", left: 0, top: 0, width: w * p, height: 60, background: C.cool }} /><div style={{ position: "absolute", left: w * 0.875, top: 0, width: w * 0.125 * clamp01(p * 8 - 7), height: 60, background: C.hot }} /></>; };
const R3 = (rows: readonly (readonly [string, string, string, number, string])[], y0: number, out?: number): El[] => rows.map(([id, a, b, at, col], i): El => ({ id, b: [X, y0 + i * 130, W, 108], at, out, in: "fade", n: <><div style={{ position: "absolute", left: 0, top: 0, width: 10, height: 108, background: col, boxShadow: "inset 0 0 0 1px rgba(26,29,32,.18)" }} /><div style={{ position: "absolute", left: 34, top: 2, fontFamily: SANS, fontWeight: 900, fontSize: 48, lineHeight: 1.1, letterSpacing: -1, color: INK, whiteSpace: "nowrap" }}>{a}</div><div style={{ position: "absolute", left: 34, top: 62, fontFamily: SANS, fontWeight: 600, fontSize: 31, color: "#3A4148", whiteSpace: "nowrap" }}>{b}</div></> }));
export const SCENES: El[][] = [
  /* 1 */ [chip(1, "THE PARADOX"),
    H("in", "Inside a\njet engine", 0.15, S1.roar - 0.35, "jet engine", 80),
    H("hot", "Hotter than\nmelting point", S1.roar - 0.2, S1.liq - 0.9, "Hotter"), B("core", 372, "CORE TEMP", N(600, 1700, S1.roar, "°C", 1.8, 108), S1.roar, S1.liq - 0.9, C.hot, 108), P("core-p", 552, "The gas is hotter than the\nmetal blades inside it can take.", S1.melt - 0.3, S1.liq - 0.9),
    H("liq", "The blades\nshould melt", S1.liq - 0.75, S1.yet - 0.1, "should melt", 72), P("liq-p", 384, "They spin right in the path\nof the burning gas.", S1.liq + 0.5, S1.yet - 0.1),
    H("yet", "Yet it keeps\nrunning", S1.yet, S1.here - 0.1, "keeps", 72), B("hrs", 384, "RUNNING TIME, HOURS", "Tens of thousands", c(1, "tens"), S1.here - 0.1, C.mint, 56), P("insp", 512, "With regular inspections\nalong the way.", S1.insp - 0.3, S1.here - 0.1),
    H("title", "How a jet\nengine runs\nat 1,700°C\nwithout\nmelting", S1.here, undefined, "1,700°C", 86), P("title-p", 700, "The 3D engineering that keeps\nsolid metal alive in a furnace", S1.here + 1.2)],
  /* 2 */ [chip(2, "HOW A TURBOFAN WORKS"),
    H("four", "Four steps,\nnon-stop", 0.15, S2.car - 0.1, "Four steps,", 72), { id: "steps", b: [X, 384, W, 484], at: S2.suck - 0.1, out: S2.car - 0.1, in: "fade", n: <Steps /> },
    H("car", "In a car,\nthey take turns", S2.car, S2.jet - 0.1, "take turns", 64), P("car-p", 372, "One cylinder does all four,\none after another.", S2.turns, S2.jet - 0.1),
    H("once", "All four,\nat once", S2.jet, undefined, "at once", 80), { id: "steps2", b: [X, 408, W, 484], at: S2.jet + 0.3, in: "fade", n: <Steps live /> }],
  /* 3 */ [chip(3, "WHERE THE AIR GOES"),
    H("fan", "One huge\nspinning fan", 0.15, S3.pct - 0.3, "fan", 72), B("mat", 384, "FAN BLADES", "Titanium or carbon fiber", S3.ti, S3.pct - 0.3, C.ti, 42), B("ton", 512, "AIR PULLED IN, LARGEST ENGINES", "Over 1 ton a second", S3.ton - 0.5, S3.pct - 0.3, C.cool, 54),
    H("most", "Most of the air\ngoes around", S3.pct - 0.15, S3.lot - 0.25, "around", 62), { id: "split", b: [X, 372, W, 60], at: S3.pct + 0.4, out: S3.lot - 0.25, in: "fade", n: <Split /> }, B("byp", 460, "BYPASS AIR", "85–90%", S3.pct + 0.5, S3.lot - 0.25, C.cool, 88), B("cor", 620, "CORE AIR", "10–15%", S3.by + 0.4, S3.lot - 0.25, C.hot, 60), P("thr", 752, "Bypass air gives most\nof the thrust.", S3.thrust - 0.6, S3.lot - 0.25),
    H("gen", "A big, gentle\npush wins", S3.lot, S3.but - 0.1, "gentle", 68), K("gen-k", 372, [[C.cool, "A lot of air, pushed gently"], [C.hot, "A little air, pushed violently"]], S3.lot + 0.6, S3.but - 0.1), B("fuel", 510, "GENTLE PUSH", "Less fuel", S3.less - 0.4, S3.but - 0.1, C.mint, 72),
    H("who", "What turns\nthe fan?", S3.but, undefined, "turns", 76), K("who-k", 388, [[C.mint, "Fan, shaft and its own turbine"]], S3.but + 1.4), B("who-b", 470, "THE JOB FALLS TO", "The core", S3.falls, undefined, C.hot, 76)],
  /* 4 */ [chip(4, "THE COMPRESSOR"),
    H("rows", "Row after row\nof blades", 0.15, S4.dens - 0.9, "Row after row", 66), K("rows-k", 360, [[C.yel, "Spinning rows push the air"]], S4.push - 0.3, S4.dens - 0.9), K("fix-k", 412, [["#8996A2", "Fixed rows straighten it"]], S4.fixed - 0.2, S4.dens - 0.9),
    H("nar", "Denser air,\nsmaller space", S4.dens - 0.75, S4.many - 0.1, "Denser", 66), B("short", 372, "LAST BLADES CAN BE", "Shorter than a finger", S4.fing - 1.2, S4.many - 0.1, C.yel, 50),
    H("sq", "Squeezed\n40 times", S4.many, undefined, "40 times", 80), B("pr", 396, "PRESSURE RATIO", <Live f={(t) => `${Math.round(lerp(1, 40, Pn(t, S4.many + 0.5, S4.forty - S4.many + 0.2)))}:1`} s={108} />, S4.many + 0.3, undefined, C.cool, 108), B("six", 590, "AIR TEMPERATURE, BEFORE ANY FUEL", N(20, 600, S4.heats, "°C", Math.max(1, S4.six - S4.heats + 0.5), 92), S4.heats - 0.1, undefined, C.hot, 92)],
  /* 5 */ [chip(5, "THE COMBUSTOR"),
    H("ring", "A ring-shaped\nfurnace", 0.15, S5.noz - 0.5, "ring-shaped", 68), P("ring-p", 372, "The annular combustor wraps\naround the engine's shaft.", S5.ring + 0.3, S5.noz - 0.5),
    H("mist", "Fuel mist,\none flame", S5.noz - 0.35, S5.heart - 0.1, "one flame", 72), K("mist-k", 384, [["#C7A24B", "Fuel nozzles"], ["#E39A12", "Kerosene mist"], [C.hot, "Continuous flame"]], S5.noz, S5.heart - 0.1),
    H("heart", "The heart of\nthe flame", S5.heart, S5.walls - 0.6, "heart", 70), B("two", 384, "CAN PASS", N(1200, 2000, S5.two - 0.5, "°C", 1.2, 104), S5.two - 0.5, S5.walls - 0.6, C.hot, 104),
    H("wall", "Even the walls\nneed cooling", S5.walls - 0.45, S5.more - 0.1, "cooling", 64), K("wall-k", 372, [[C.cool, "A film of cooler air"]], S5.film - 0.2, S5.more - 0.1),
    H("mix", "Cooler air\nis mixed in", S5.more, undefined, "mixed in", 72), B("tet", 384, "GAS ENTERING THE TURBINE", N(1200, 1700, S5.leaves + 0.1, "°C", 2.4, 104), S5.leaves, undefined, C.hot, 104)],
  /* 6 */ [chip(6, "THE TURBINE"),
    H("hpt", "The turbine\ntakes the heat", 0.15, S6.energy - 0.1, "turbine", 66), B("rpm", 372, "SPIN SPEED, IN MANY ENGINES", "Over 10,000 rpm", S6.rpm, S6.energy - 0.1, C.hot, 62),
    H("drv", "Two turbines,\ntwo jobs", S6.energy, S6.each - 0.1, "two jobs", 68), ...R3([["j1", "High-pressure turbine", "drives the compressor", S6.drive - 0.3, C.yel], ["j2", "Second turbine", "drives the fan", S6.sep, C.mint]], 372, S6.each - 0.1),
    H("each", "Each blade,\na powerhouse", S6.each, S6.par - 0.6, "powerhouse", 68), B("hp", 372, "POWER FROM ONE BLADE", "Hundreds of hp", S6.hp - 0.8, S6.par - 0.6, C.mint, 62), B("tn", 506, "PULL FROM SPINNING", "Many tons", S6.pulls, S6.par - 0.6, C.hot, 72),
    H("par", "The melting\nparadox", S6.par - 0.45, undefined, "paradox", 76), { id: "temp", b: [X, 392, W, 440], at: S6.nick - 0.2, in: "fade", n: <Temp h={440} v={(t) => lerp(400, 1350, Pn(t, S6.nick, S6.thirt - S6.nick + 0.5)) + 350 * Pn(t, S6.cool - 1.2, 1.2)} marks={[[1350, "ALLOY STARTS TO MELT", C.yel, S6.thirt], [1700, "GAS TEMPERATURE", C.hot, S6.cool - 0.3]]} /> }, B("over", 850, "ABOVE MELTING POINT", "+350°C", S6.cool + 0.2, undefined, C.hot, 74)],
  /* 7 */ [chip(7, "DEFENSE 1: THE METAL"),
    H("three", "Three layers\nof defense", 0.15, S7.metal - 0.5, "Three", 72), H("first", "First,\nthe metal itself", S7.metal - 0.35, S7.ord - 0.45, "metal", 66),
    H("grain", "Metal is made\nof grains", S7.ord - 0.3, S7.weak - 0.1, "grains", 68), K("grain-k", 372, [["#A3978B", "Grains, each its own crystal"], [C.hot, "Grain boundaries"]], S7.grains, S7.weak - 0.1),
    H("creep", "Hot metal\nslowly stretches", S7.weak, S7.grow - 0.45, "stretches", 64), B("crp", 372, "ENGINEERS CALL IT", "Creep", S7.creep - 0.3, S7.grow - 0.45, C.hot, 92),
    H("one", "Grow one\nsingle crystal", S7.grow - 0.3, S7.molt - 0.1, "single crystal", 68), B("sx", 372, "SINGLE-CRYSTAL SUPERALLOY", "No boundaries", S7.no - 0.2, S7.molt - 0.1, C.mint, 66), K("sx-k", 510, [["#A3978B", "Left: many grains"], [C.mint, "Right: one crystal"]], S7.single, S7.molt - 0.1),
    H("molt", "Lowered out\nof a furnace", S7.molt, S7.spi - 0.9, "Lowered", 70), K("molt-k", 372, [["#FF8A1E", "Molten alloy"], ["#B3ACA6", "Solid metal"]], S7.molt + 0.6),
    H("spi", "Only one\ngets through", S7.spi - 0.75, S7.fill - 0.5, "one", 70), P("spi-p", 496, "The narrow spiral blocks\nevery other crystal.", S7.spi, S7.fill - 0.5), H("fill", "It fills\nthe blade", S7.fill - 0.35, undefined, "fills", 76)],
  /* 8 */ [chip(8, "DEFENSE 2: THE COATING"),
    H("coat", "A ceramic\ncoat", 0.15, S8.frac - 0.6, "ceramic", 80), B("ysz", 400, "YTTRIA-STABILIZED ZIRCONIA", "Thermal barrier", S8.yt - 0.5, S8.frac - 0.6, C.tbc, 64),
    H("thin", "Thinner than\na millimeter", S8.frac - 0.45, S8.not - 0.4, "Thinner", 68), K("lay", 372, [[C.tbc, "Ceramic"], ["#C9A24B", "Bond layer"], ["#AFA8A2", "Metal blade"]], S8.frac + 0.5, S8.not - 0.4), P("lay-p", 536, "Layers pulled apart,\nnot to scale.", S8.frac + 1.1, S8.not - 0.4),
    H("ins", "It insulates,\nit does not\nreflect", S8.not - 0.25, S8.under - 0.4, "insulates,", 70), K("ins-k", 446, [[C.hot, "Heat crawls in slowly"]], S8.crawl - 0.2, S8.under - 0.4),
    H("cool", "Cooler metal\nunderneath", S8.under - 0.25, S8.mic - 0.1, "Cooler", 70), B("hun", 384, "METAL STAYS COOLER BY", "100°C or more", S8.hund - 0.5, S8.mic - 0.1, C.cool, 66), B("mel", 526, "CERAMIC MELTS AT ABOUT", N(1700, 2700, S8.melt + 0.1, "°C", 1.6, 84), S8.melt, S8.mic - 0.1, C.hot, 84),
    H("col", "A forest of\ntiny columns", S8.mic, undefined, "tiny columns", 68), K("col-k", 372, [[C.tbc, "Ceramic columns"], ["#AFA8A2", "Metal that swells and shrinks"]], S8.col), P("col-p", 490, "The gaps let the coating\nflex with the metal.", S8.flex - 0.6)],
  /* 9 */ [chip(9, "DEFENSE 3: INSIDE AIR"),
    H("hol", "The blade\nis hollow", 0.15, S9.fed - 0.4, "hollow", 80),
    H("fed", "Air straight from\nthe compressor", S9.fed - 0.25, S9.hot - 0.4, "compressor", 60), K("fed-k", 360, [[C.cool, "Cooling air"], [C.hot, "Fire, which it goes around"]], S9.comp, S9.hot - 0.4),
    H("rel", "Already hot,\nyet far cooler", S9.hot - 0.25, S9.root - 0.15, "far cooler", 66), B("six", 372, "COOLING AIR", "600°C", S9.six - 0.3, S9.root - 0.15, C.cool, 92), B("thou", 540, "COOLER THAN THE GAS BY", "About 1,000°C", S9.th - 0.5, S9.root - 0.15, C.mint, 68),
    H("snk", "It snakes\nthrough", S9.root, S9.ribs - 0.6, "snakes", 80), K("snk-k", 396, [[C.cool, "Serpentine channels"], ["#FFA24A", "Air warms as it goes"]], S9.sna - 0.1, S9.ribs - 0.6),
    H("rib", "Small ribs\nstir the air", S9.ribs - 0.45, S9.free - 1.1, "ribs", 72), P("rib-p", 384, "Stirred air picks up\neven more heat.", S9.ribs + 1, S9.free - 1.1),
    H("free", "Cooling is\nnot free", S9.free - 0.95, undefined, "not free", 78), B("fif", 392, "SHARE OF CORE AIR USED", "Around 1/5", S9.fifth - 0.8, undefined, C.cool, 84)],
  /* 10 */ [chip(10, "FILM COOLING"),
    H("out", "Out through\ntiny holes", 0.15, S10.ang - 0.1, "tiny holes", 72), B("cnt", 384, "HOLES IN ONE BLADE", "Hundreds", S10.hund, S10.ang - 0.1, C.cool, 76), B("wid", 526, "MOST ARE LESS THAN", "1 mm wide", S10.less - 0.2, S10.ang - 0.1, C.yel, 76), P("las", 672, "Drilled by laser or\nelectric spark.", S10.laser - 0.3, S10.ang - 0.1),
    H("ang", "The holes\nare angled", S10.ang, S10.bends - 0.3, "angled", 76), K("ang-k", 388, [["#8A97A3", "Straight out: lost in the fire"]], S10.str - 0.2, S10.bends - 0.3),
    H("hug", "Air hugs\nthe surface", S10.bends - 0.15, S10.thin - 0.8, "hugs", 76), B("fc", 388, "THIS IS CALLED", "Film cooling", S10.film - 0.6, S10.thin - 0.8, C.cool, 76),
    H("row", "Each row\nrenews it", S10.thin - 0.65, undefined, "renews", 76), K("row-k", 388, [[C.hot, "Hot gas tears the film away"]], S10.tear - 0.2), K("row-k2", 440, [[C.cool, "The next row replaces it"]], S10.so), B("sev", 540, "GAS OUTSIDE", "1,700°C", S10.worst, undefined, C.hot, 84)],
  /* 11 */ [chip(11, "ALL THREE TOGETHER"),
    H("fol", "Follow the\nheat inward", 0.15, S11.glows - 0.1, "inward", 72), B("live", 372, "TEMPERATURE AT THE MARKER", <Live f={(t) => `${(Math.round(tempAt(probe(t)) / 10) * 10).toLocaleString("en-US")}°C`} s={100} />, S11.follow - 0.2, S11.glows - 0.1, C.ink, 100), ...R3([["g", "1,700°C", "Hot gas", S11.sev - 0.3, C.hot], ["c", "1,100°C", "Ceramic surface, under the film", S11.ele - 0.3, C.tbc], ["m", "950°C", "Metal, under the coating", S11.nin - 0.3, "#AFA8A2"]], 540, S11.glows - 0.1),
    H("glo", "It glows,\nbut stays solid", S11.glows, undefined, "stays solid", 66), B("mar", 372, "BELOW ITS MELTING POINT BY", "Hundreds of °C", S11.below - 1.2, undefined, C.mint, 66)],
  /* 12 */ [chip(12, "SOLID METAL IN A FIRE"),
    H("mar", "Hotter gas,\nmore work", 0.15, S12.take - 0.1, "more work", 74), P("mar-p", 388, "More from every\ndrop of fuel.", S12.work, S12.take - 0.1),
    H("tak", "Without\ncooling", S12.take, S12.tog - 0.1, "Without", 84), P("tak-p", 410, "Blades would soften and fail\nlong before they melted.", S12.soft - 0.3, S12.tog - 0.1),
    H("tog", "Three\ndefenses", S12.tog, S12.allow - 0.1, "Three", 80), ...R3([["d1", "Single crystal", "no grain boundaries", S12.sing - 0.2, "#AFA8A2"], ["d2", "Ceramic armor", "slows the heat", S12.cer - 0.1, C.tbc], ["d3", "Blankets of air", "carry heat away", c(12, "blankets") - 0.9, C.cool]], 400, S12.allow - 0.1),
    H("all", "Hotter inside,\nless fuel burned", S12.allow, S12.next - 0.1, "less fuel", 62), B("pas", 372, "CARRIED SAFELY EVERY DAY", "Millions", S12.pass - 0.8, S12.next - 0.1, C.mint, 92),
    H("end", "Solid metal\nin a fire hot\nenough to\nmelt it", S12.next, undefined, "Solid metal", 84)],
];
void [Mono, Dash, YEL, end, Num];
