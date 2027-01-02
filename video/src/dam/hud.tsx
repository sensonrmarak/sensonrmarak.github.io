import React from "react";
import { E, El, Hd, INK, Mono, MONO, MUTED, Pn, SANS, Sp, Svg, YEL, useS, Chip, Dash, Num, clamp01, lerp } from "../seasons/kit";
import { C } from "./model";
import { T, level3, level4, level7, uplift } from "./worlds";
import { cue as c, sceneSpeechEnd as end } from "./cues";
import DUR from "./durations.json";

/* Type and gauges. All of it lives in x 192–760; the 3D window starts at x 776, so type can never touch a model.
   Nothing typed ever enters the 3D window. */
export const D = DUR.dur.map((f) => f / 30), X = 200, W = 560;
const chip = (n: number, t: string): El => ({ id: "chip", b: [X, 108, W, 44], at: 0, n: <Chip n={n} t={t} /> });
const H = (id: string, t: string, at: number, out?: number, hi?: string, s = 66): El => ({ id, b: [X, 182, W, Math.ceil(t.split("\n").length * s * 1.14)], at, out, n: <Hd t={hi ? t.replace(hi, hi.replace(/ /g, "\u00A0")) : t} s={s} hi={hi?.replace(/ /g, "\u00A0")} /> });
/** telemetry badge: mono label, big value, coloured edge */
const Plate: React.FC<{ l: string; c: string; children: React.ReactNode }> = ({ l, c: col, children }) => { const { l: u } = useS(), p = E(u, 0.05, 0.7); return <><div style={{ position: "absolute", left: 0, top: 0, width: 10, height: "100%", background: col, transformOrigin: "50% 0", transform: `scaleY(${p})` }} /><div style={{ position: "absolute", left: 32, top: 0, fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: 0.6, color: MUTED, whiteSpace: "nowrap" }}>{l}</div><div style={{ position: "absolute", left: 32, top: 32, right: 0, bottom: 0 }}>{children}</div></>; };
const B = (id: string, y: number, l: string, v: React.ReactNode, at: number, out?: number, col: string = C.comp, s = 60): El => ({ id, b: [X, y, W, 32 + Math.ceil(s * 1.14)], at, out, in: "fade", n: <Plate l={l} c={col}>{typeof v === "string" ? <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: s, lineHeight: 1.1, letterSpacing: -s * 0.025, color: INK, whiteSpace: "nowrap" }}>{v}</div> : v}</Plate> });
const N = (from: number, to: number, at: number, suf: string, d = 1.6, s = 60, dp = 0) => <Num from={from} to={to} at={at} d={d} suf={suf} s={s} dp={dp} />;
/** plain sentence, up to three lines */
const P = (id: string, y: number, t: string, at: number, out?: number, s = 31): El => ({ id, b: [X, y, W, Math.ceil(t.split("\n").length * s * 1.36)], at, out, n: <div style={{ position: "absolute", inset: 0, fontFamily: SANS, fontWeight: 600, fontSize: s, lineHeight: 1.34, color: "#3A4148", whiteSpace: "pre" }}>{t}</div> });
/** colour key for the model on the right */
const K = (id: string, y: number, rows: [string, string][], at: number, out?: number): El => ({ id, b: [X, y, W, rows.length * 48], at, out, n: <>{rows.map(([col, t], i) => <Row key={t} i={i} col={col} t={t} />)}</> });
const Row: React.FC<{ i: number; col: string; t: string }> = ({ i, col, t }) => { const { l } = useS(), p = E(l, 0.1 + i * 0.16, 0.7); return <div style={{ position: "absolute", left: 0, top: i * 48, height: 48, display: "flex", alignItems: "center", gap: 18, opacity: p, transform: `translateX(${(1 - p) * 40}px)`, fontFamily: SANS, fontWeight: 700, fontSize: 28, color: INK, whiteSpace: "nowrap" }}><span style={{ width: 30, height: 30, background: col, borderRadius: 4, boxShadow: "inset 0 0 0 2px rgba(26,29,32,0.14)" }} />{t}</div>; };
/** tank gauge: water level in percent, with a live number */
const Tank: React.FC<{ v: (t: number) => number; h: number; warn?: number }> = ({ v, h, warn }) => { const { t, l } = useS(), q = clamp01(v(t)), p = E(l, 0.05, 0.7), y = (x: number) => h - 8 - x * (h - 16); return <Svg w={W} h={h}>
  <rect x={4} y={4} width={92} height={h - 8} fill="#F1F5F8" stroke={INK} strokeWidth={5} /><rect x={9} y={y(q)} width={82} height={Math.max(0, h - 9 - y(q))} fill="#36A9DD" /><path d={`M9 ${y(q)} q20 ${-7 * Math.sin(t * 4)} 41 0 t41 0`} stroke="#0E6FA8" strokeWidth={5} fill="none" opacity={q > 0.01 ? 1 : 0} />
  {[0.25, 0.5, 0.75, 1].map((m) => <line key={m} x1={100} x2={m % 0.5 ? 112 : 122} y1={y(m) + (m === 1 ? 2 : 0)} y2={y(m) + (m === 1 ? 2 : 0)} stroke="#9AA3AB" strokeWidth={3.5} />)}{warn !== undefined && <line x1={4} x2={134} y1={y(warn)} y2={y(warn)} stroke={C.tens} strokeWidth={6} />}
  <g opacity={p}><text x={150} y={h / 2 - 34} fontFamily={MONO} fontWeight={700} fontSize={23} fill={MUTED}>RESERVOIR LEVEL</text><text x={146} y={h / 2 + 58} fontFamily={SANS} fontWeight={900} fontSize={104} letterSpacing={-3} fill={INK} style={{ fontVariantNumeric: "tabular-nums" }}>{Math.round(q * 100)}%</text></g></Svg>; };
/** stress bar: squeezed to stretched, pointer at v (-1..1) */
const Stress: React.FC<{ v: (t: number) => number; limit?: boolean }> = ({ v, limit }) => { const { t, l } = useS(), p = E(l, 0.05, 0.8), x = 270 + clamp01((v(t) + 1) / 2) * 540 - 270; return <Svg w={W} h={128}><defs><linearGradient id="stb"><stop offset="0" stopColor="#0067B8" /><stop offset="0.3" stopColor="#4CC7ED" /><stop offset="0.5" stopColor="#CDD1D3" /><stop offset="0.72" stopColor="#FFB848" /><stop offset="1" stopColor={C.tens} /></linearGradient></defs>
  <rect x={6} y={40} width={540 * p} height={34} fill="url(#stb)" />{limit && <line x1={452} x2={452} y1={30} y2={84} stroke={INK} strokeWidth={6} />}<path d={`M${x + 6} 36 l-15 -26 h30 z`} fill={INK} opacity={p} /><text x={6} y={110} fontFamily={MONO} fontWeight={700} fontSize={23} fill={MUTED}>SQUEEZED</text><text x={546} y={110} textAnchor="end" fontFamily={MONO} fontWeight={700} fontSize={23} fill={MUTED}>STRETCHED</text></Svg>; };
const Live: React.FC<{ f: (t: number) => string; s?: number }> = ({ f, s = 92 }) => { const { t } = useS(); return <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: s, lineHeight: 1.1, letterSpacing: -s * 0.03, color: INK, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{f(t)}</div>; };
const R3 = (rows: readonly (readonly [string, string, string, number, string])[], y0: number, out?: number, g = 130): El[] => rows.map(([id, a, b, at, col], i): El => ({ id, b: [X, y0 + i * g, W, 108], at, out, in: "fade", n: <><div style={{ position: "absolute", left: 0, top: 0, width: 10, height: 108, background: col }} /><div style={{ position: "absolute", left: 34, top: 2, fontFamily: SANS, fontWeight: 900, fontSize: 48, lineHeight: 1.1, letterSpacing: -1, color: INK, whiteSpace: "nowrap" }}>{a}</div><div style={{ position: "absolute", left: 34, top: 62, fontFamily: SANS, fontWeight: 600, fontSize: 31, color: "#3A4148", whiteSpace: "nowrap" }}>{b}</div></> }));
/** status badge: name on the left, verdict in a coloured block */
const Badge: React.FC<{ a: string; v: string; col: string; fg?: string }> = ({ a, v, col, fg = "#FFF" }) => { const { l } = useS(), p = E(l, 0.25, 0.7); return <><div style={{ position: "absolute", left: 0, top: 0, fontFamily: MONO, fontWeight: 700, fontSize: 25, color: INK, letterSpacing: 1, whiteSpace: "nowrap" }}>{a}</div><div style={{ position: "absolute", left: 0, top: 40, height: 68, padding: "0 22px", display: "flex", alignItems: "center", background: col, color: fg, fontFamily: SANS, fontWeight: 900, fontSize: 40, letterSpacing: -0.6, whiteSpace: "nowrap", clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` }}>{v}</div></>; };
const BG = (id: string, y: number, a: string, v: string, col: string, at: number, out?: number, fg?: string): El => ({ id, b: [X, y, W, 108], at, out, in: "fade", n: <Badge a={a} v={v} col={col} fg={fg} /> });
/** uplift bar: shrinks as the curtain and the drains do their work */
const Uplift: React.FC = () => { const { t } = useS(); return <><div style={{ position: "absolute", left: 0, top: 0, fontFamily: MONO, fontWeight: 700, fontSize: 23, color: MUTED, whiteSpace: "nowrap" }}>UPLIFT (ILLUSTRATION)</div><div style={{ position: "absolute", left: 0, top: 42, width: 540, height: 46, background: "#ECF0F3" }} /><div style={{ position: "absolute", left: 0, top: 42, width: 540 * uplift(t), height: 46, background: C.tens }} /></>; };
const C0 = T.S8.mal - 1.7, X1 = T.S12.curve - 0.35;
const { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12 } = T;
export const SCENES: El[][] = [
  /* 1 */ [chip(1, "THE QUESTION"),
    H("lake", "Holding back\na lake", 0.15, S1.build - 0.35, "lake", 76), B("ton", 392, "WATER BEHIND A GIANT DAM", "30 billion tons", S1.thirty - 0.2, S1.build - 0.35, C.water, 64),
    H("flat", "Thin and flat:\nit bends", S1.build - 0.2, S1.snap - 0.5, "bends", 72), K("flat-k", 384, [[C.tens, "Concrete being stretched"]], S1.bends, S1.snap - 0.5),
    H("snap", "Then\nit snaps", S1.snap - 0.35, S1.yet - 0.1, "snaps", 88),
    H("arch", "Curved:\nit stands", S1.yet, S1.run - 0.1, "stands", 84), K("arch-k", 412, [[C.comp, "Concrete being squeezed"]], S1.stand - 0.4, S1.run - 0.1),
    H("title", "3D Dam\nStress-Test:\nFlat vs.\nCurved Arch", S1.run, undefined, "Stress-Test:", 88), P("title-p", 620, "Three designs. Same water.\nWhich shape survives?", S1.run + 1.2), P("note", 860, "Illustrative lab models.\nMovement is drawn larger than life.", S1.run + 2.6, undefined, 27)],
  /* 2 */ [chip(2, "WATER PRESSURE"),
    H("inv", "The invisible\nenemy", 0.15, S2.pile - 0.1, "invisible", 76), B("hyd", 392, "ITS NAME", "Hydrostatic pressure", S2.hyd, S2.pile - 0.1, C.water, 50),
    H("all", "Water pushes\nevery way", S2.pile, S2.ten - 0.1, "every way", 74), K("all-k", 388, [[C.weight, "Bricks: mostly down"]], S2.down - 0.5, S2.ten - 0.1), K("all-k2", 440, [["#0E6FA8", "Water: in every direction"]], S2.every - 0.1, S2.ten - 0.1), P("hard", 520, "Deeper water pushes harder.", S2.hard, S2.ten - 0.1, 33),
    H("tri", "Pressure makes\na triangle", S2.ten, S2.slide - 0.5, "triangle", 64), B("atm", 372, "EVERY 10 METERS DOWN", "+1 atmosphere", S2.ten + 0.6, S2.slide - 0.5, "#0E6FA8", 66), K("tri-k", 520, [["#9AD8F2", "Top: almost nothing"]], S2.surf - 0.6, S2.slide - 0.5), K("tri-k2", 572, [["#0E6FA8", "Base: the most"]], S2.base - 0.6, S2.slide - 0.5),
    H("sl", "It tries to\nmove the dam", S2.slide - 0.35, S2.here - 0.1, "move", 70), ...R3([["s1", "Slide it", "downstream", S2.slide, "#0E6FA8"], ["s2", "Tip it", "over its base", S2.tip - 0.2, C.tens]], 384, S2.here - 0.1),
    H("dep", "Depth matters,\nlength does not", S2.here, undefined, "Depth", 62), BG("d1", 378, "WATER DEPTH", "Sets the push", "#0E6FA8", S2.deep - 0.4), BG("d2", 520, "LENGTH OF THE LAKE", "Changes nothing", "#E4E9ED", S2.far, undefined, INK)],
  /* 3 */ [chip(3, "STRESS TEST 1: FLAT WALL"),
    H("one", "A thin,\nflat wall", 0.15, S3.held - 0.45, "flat", 88),
    H("held", "Held at\nthe edges", S3.held - 0.3, S3.evy - 0.1, "edges", 80), K("held-k", 404, [[C.mint, "Gripped by the clamps"]], S3.held + 0.4, S3.evy - 0.1), H("bend", "So the middle\nmust bend", S3.evy, S3.watch - 0.3, "bend", 70),
    H("rise", "The tank\nfills", S3.watch - 0.15, S3.dbl - 0.1, "fills", 88), { id: "tank", b: [X, 420, W, 330], at: S3.watch + 0.1, out: undefined, in: "fade", n: <Tank v={level3} h={330} /> },
    H("dbl", "Twice as deep,\nfour times\nthe push", S3.dbl, S3.sixty - 0.55, "four times", 62), H("bow", "The middle\nis bowing", S3.sixty - 0.4, undefined, "bowing", 76), { id: "st", b: [X, 796, W, 128], at: S3.warn - 1, in: "fade", n: <Stress v={(t) => 0.3 + 0.25 * Pn(t, S3.warn - 0.4, 1)} /> }],
  /* 4 */ [chip(4, "STRESS TEST 1: FLAT WALL"),
    H("look", "What bending\ndoes", 0.15, S4.conc - 0.1, "bending", 72), ...R3([["r1", "Compression", "water side: squeezed", S4.sq, "#0067B8"], ["r2", "Tension", "dry side: pulled apart", S4.pull, C.tens]], 388, S4.conc - 0.1),
    H("weak", "Strong one way,\nweak the other", S4.conc, S4.so - 0.1, "weak", 62), B("ten", 376, "WHEN STRETCHED, CONCRETE IS", "10× weaker", S4.tt - 0.3, S4.so - 0.1, C.tens, 86), P("ten-p", 528, "A typical figure for\nplain concrete.", S4.tt + 0.5, S4.so - 0.1),
    H("near", "Nearing\nthe top", S4.so, S4.crack - 0.5, "top", 84), H("crk", "A crack\nopens", S4.crack - 0.35, S4.brk - 0.1, "crack", 88), { id: "tank", b: [X, 420, W, 300], at: S4.so + 0.2, in: "fade", out: S4.brk - 0.1, n: <Tank v={level4} h={300} /> }, { id: "st", b: [X, 728, W, 128], at: S4.so + 0.6, in: "fade", out: S4.brk - 0.1, n: <Stress limit v={(t) => 0.42 + 0.5 * Pn(t, S4.so + 0.4, S4.pass - S4.so)} /> }, { ...BG("lim", 864, "DRY SIDE OF THE WALL", "Tensile limit exceeded", C.tens, S4.pass + 0.2, S4.brk - 0.1) },
    H("brk", "The flat\nwall breaks", S4.brk, undefined, "breaks", 82)],
  /* 5 */ [chip(5, "STRESS TEST 2: GRAVITY DAM"),
    H("two", "Two sites,\ntwo answers", 0.15, S5.wide - 0.4, "two answers", 68), K("two-k", 372, [["#77818B", "Above: narrow, with clamps"], ["#9FD3E8", "Below: wide, like a valley"]], S5.val - 0.3, S5.wide - 0.4),
    H("wid", "Walls too\nfar away", S5.wide - 0.25, S5.so - 0.1, "far", 80), H("gra", "The\ngravity dam", S5.so, S5.cross - 0.1, "gravity", 84), B("sw", 412, "HOW IT WINS", "Sheer weight", S5.wt - 0.5, S5.cross - 0.1, C.weight, 72),
    H("tri", "Nearly a\nright triangle", S5.cross, S5.cub - 0.1, "triangle", 70), K("tri-k", 384, [[C.yel, "The dam's outline"]], S5.tri, S5.cub - 0.1), ...R3([["t1", "Narrow top", "little water pressure", S5.nar, "#9AD8F2"], ["t2", "Wide base", "where water pushes hardest", S5.base - 1, "#0E6FA8"]], 470, S5.cub - 0.1),
    H("cub", "One cubic\nmeter", S5.cub, S5.that - 0.1, "cubic", 82), B("24", 408, "WEIGHS ABOUT", "2.4 tons", S5.four - 1, S5.that - 0.1, C.weight, 104),
    H("grp", "Weight\ngrips rock", S5.that, undefined, "grips", 78), K("grp-k", 400, [[C.weight, "Weight presses down"]], S5.press - 0.4), K("grp-k2", 452, [[C.mint, "Friction holds the base"]], S5.fric - 0.2)],
  /* 6 */ [chip(6, "STRESS TEST 2: GRAVITY DAM"),
    H("two", "Two forces\nmeet", 0.15, S6.add - 0.1, "forces", 84), K("two-k", 412, [["#0E6FA8", "Water: sideways"]], S6.water, S6.lands - 0.5), K("two-k2", 464, [[C.weight, "Weight: straight down"]], S6.wt, S6.lands - 0.5), H("add", "Add them\ntogether", S6.add, S6.lands - 0.5, "together", 82), K("res", 516, [["#F2B800", "The sum: the resultant"]], S6.res - 0.3, S6.lands - 0.5),
    H("land", "Where does\nit land?", S6.lands - 0.35, S6.drift - 0.1, "land?", 80), K("land-k", 404, [[C.mint, "Middle third of the base"]], S6.mid - 0.2, S6.drift - 0.1), BG("ok", 490, "WHOLE BASE", "100% compression", C.mint, S6.comp - 0.5, S6.drift - 0.1),
    H("dr", "Too far\ndownstream", S6.drift, S6.so - 0.1, "downstream", 76), BG("heel", 404, "UPSTREAM EDGE, THE HEEL", "Can crack open", C.tens, S6.heel, S6.so - 0.1),
    H("sh", "Shaped to\nstay safe", S6.so, S6.price - 0.1, "safe", 82), K("sh-k", 408, [[C.mint, "The safe zone"], ["#F2B800", "Force lands inside it"]], S6.keep, S6.price - 0.1),
    H("pr", "The price:\nconcrete", S6.price, undefined, "concrete", 82), B("mil", 412, "IN THE LARGEST DAMS", "Millions of tons", S6.mill - 0.2, undefined, C.weight, 62)],
  /* 7 */ [chip(7, "STRESS TEST 3: CURVED ARCH"),
    H("lig", "A far lighter\nanswer", 0.15, S7.des - 0.1, "lighter", 74), H("arc", "The curved\narch dam", S7.des, S7.rom - 0.1, "curved", 80), K("arc-k", 404, [["#36A9DD", "Curves toward the water"]], S7.tow - 0.4, S7.rom - 0.1),
    H("rom", "A bridge\non its side", S7.rom, S7.ind - 0.1, "bridge", 80), K("rom-k", 404, [["#C9B79C", "A Roman stone arch"]], S7.rom + 0.5, S7.ind - 0.1), K("rom-k2", 456, [["#0E6FA8", "Water instead of traffic"]], S7.turn - 0.1, S7.ind - 0.1),
    H("idu", "Idukki Dam,\nIndia", S7.ind, S7.hoo - 0.1, "Idukki", 78), B("169", 396, "HEIGHT, ABOUT", "169 m", S7.stands + 0.3, S7.hoo - 0.1, C.ink, 92), K("dbl-k", 552, [[C.yel, "Curved side to side"]], S7.side - 0.3, S7.hoo - 0.1), K("dbl-k2", 604, [[C.mint, "Curved top to bottom"]], S7.top - 0.4, S7.hoo - 0.1), BG("dbl", 690, "ENGINEERS CALL THIS", "Double curvature", C.yel, S7.dbl - 0.6, S7.hoo - 0.1, INK),
    H("hoo", "Hoover Dam\nis a mix", S7.hoo, S7.now - 0.1, "mix", 78), ...R3([["h1", "Arch", "curved like Idukki", S7.hoo + 1.9, C.comp], ["h2", "Gravity", "thick and heavy", S7.mas - 0.2, C.weight]], 400, S7.now - 0.1),
    H("ful", "Fill it to\nthe top", S7.now, undefined, "top", 82), { id: "tank", b: [X, 420, W, 330], at: S7.now + 0.2, in: "fade", n: <Tank v={level7} h={330} /> }, { id: "st", b: [X, 796, W, 128], at: S7.fill, in: "fade", n: <Stress v={(t) => -0.72 * Pn(t, S7.fill, 2.4)} /> }],
  /* 8 */ [chip(8, "WHERE THE FORCE GOES"),
    H("fol", "Follow\nthe force", 0.15, S8.ins - 0.1, "force", 86), K("fol-k", 412, [["#0E6FA8", "Water presses in"]], S8.press - 0.2, S8.ins - 0.1), K("fol-k2", 464, [[C.mint, "Clamps brace both ends"]], S8.both, S8.ins - 0.1),
    H("sid", "It goes\nsideways", S8.ins, S8.some - 0.1, "sideways", 84), K("sid-k", 408, [[C.mint, "Most of the load"]], S8.ins + 1, S8.only - 0.1), BG("abt", 560, "ABUTMENT COMPRESSION TRANSFER", "Into the abutments", C.mint, S8.abut - 0.6, S8.only - 0.1),
    H("dwn", "And some\ngoes down", S8.some, S8.only - 0.1, "down", 82), K("dwn-k", 460, [["#E0A100", "Into the foundation"]], S8.down - 0.2, S8.only - 0.1),
    H("rok", "Only as strong\nas its rock", S8.only, C0 - 0.1, "rock", 66),
    H("mal", "Malpasset,\nFrance, 1959", C0, S8.that - 0.1, "1959", 72), K("mal-k", 384, [[C.tens, "Left support gave way"]], S8.rk, S8.that - 0.1), P("mal-p", 452, "Left, looking downstream.\nThe clamp stands in for rock.", S8.rk + 0.5, S8.that - 0.1, 29),
    H("tes", "Test the\nrock first", S8.that, undefined, "first", 82), K("tes-k", 408, [[C.yel, "Test points in both supports"]], S8.test - 0.3)],
  /* 9 */ [chip(9, "INSIDE THE CONCRETE"),
    H("not", "Not one\nsolid pour", 0.15, S9.built - 0.4, "Not", 80), H("blk", "Built as\ntall blocks", S9.built - 0.25, S9.cools - 1, "blocks", 82), K("blk-k", 408, [[C.yel, "Joints between blocks"]], S9.joints - 0.2, S9.cools - 1),
    H("coo", "Cooling\nopens gaps", S9.cools - 0.85, S9.pump - 1.1, "gaps", 80), P("coo-p", 404, "Gaps are drawn wider\nthan they really are.", S9.open - 0.6, S9.pump - 1.1),
    H("gro", "Grout fills\nthe joints", S9.pump - 0.95, S9.lake - 0.5, "Grout", 80), K("gro-k", 404, [[C.grout, "Runny cement mix"]], S9.pump + 0.4, S9.lake - 0.5),
    H("tig", "Water squeezes\nit tighter", S9.lake - 0.35, S9.same - 0.1, "tighter", 66), K("tig-k", 372, [["#0E6FA8", "Push from the lake"]], S9.press - 0.1, S9.same - 0.1), K("tig-k2", 424, [[C.mint, "Push back from the clamps"]], S9.sq, S9.same - 0.1),
    H("sam", "Same push,\nnew shape", S9.same, undefined, "shape", 80), BG("pc", 412, "JOINTS IN COMPRESSION", "Squeezed tighter", "#0067B8", S9.what - 0.5)],
  /* 10 */ [chip(10, "UNDER THE DAM"),
    H("hid", "An enemy\nunderground", 0.15, S10.uplift - 0.6, "underground", 72), K("hid-k", 384, [["#3CC4F7", "Seepage under the base"]], S10.seeps, S10.uplift - 0.6), K("hid-k2", 436, [[C.tens, "Pushing upward"]], S10.up, S10.uplift - 0.6),
    H("upl", "It is called\nuplift", S10.uplift - 0.45, S10.drill - 1.9, "uplift", 80), B("can", 404, "IT CANCELS PART OF", "The dam's weight", S10.canc - 0.2, S10.drill - 1.9, C.tens, 58),
    H("stp", "Step 1:\ngrout curtain", S10.drill - 1.75, S10.behind - 0.5, "grout curtain", 72), K("stp-k", 384, [["#3A3F45", "Deep holes in a line"]], S10.drill + 0.4, S10.behind - 0.5), K("stp-k2", 436, [[C.grout, "Filled with grout"]], S10.fill, S10.behind - 0.5),
    H("st2", "Step 2:\ndrains", S10.behind - 0.35, S10.never - 0.1, "drains", 84), K("st2-k", 412, [["#128FCB", "Drains catch what is left"]], S10.dr - 0.3, S10.never - 0.1), BG("gal", 490, "TUNNELS INSIDE THE DAM", "Drainage galleries", "#26303A", S10.tun - 0.3, S10.never - 0.1),
    { id: "upg", b: [X, 680, W, 104], at: S10.uplift + 1.2, in: "fade", n: <Uplift /> }, H("nev", "Never gone,\nbut safe", S10.never, undefined, "safe", 80), P("nev-p", 404, "Uplift is reduced,\nnot removed.", S10.never + 0.7)],
  /* 11 */ [chip(11, "SIDE BY SIDE"),
    H("all", "Three dams,\none lake level", 0.15, S11.same - 0.1, "Three", 68), BG("b1", 384, "FLAT", "Tensile failure", C.tens, S11.fails - 0.1), BG("b2", 526, "GRAVITY", "Mass equilibrium", C.weight, S11.heavy - 0.3), BG("b3", 668, "ARCH", "Geometric compression", "#0067B8", S11.hands - 0.1),
    P("n1", 822, "Needs wide, sound rock below.", S11.suits, S11.arch - 0.1, 31), P("n2", 822, "Far less concrete, but needs\na narrow gorge and strong rock.", S11.less - 0.3, S11.same - 0.1, 31),
    H("sam", "Same water,\nsame material", S11.same, undefined, "Same", 70)],
  /* 12 */ [chip(12, "SOMEWHERE TO GO"),
    H("tri", "From a\ntriangle", 0.15, X1 - 0.1, "triangle", 88), H("cur", "To a\ncurve", X1, S12.every - 0.1, "curve", 92), P("cur-p", 420, "Pressure becomes strength.", S12.turns, S12.every - 0.1, 34),
    H("puz", "A 3D puzzle\nin concrete\nand stone", S12.every, S12.never - 0.5, "puzzle", 74), H("nev", "The water\nnever stops", S12.never - 0.35, S12.arch - 0.4, "never", 80), P("nev-p", 400, "Every second of every day.", S12.push, S12.arch - 0.4, 34),
    H("thk", "Not by being\nthicker", S12.arch - 0.25, S12.gives - 0.2, "Not", 76), H("end", "It gives\nthe force\nsomewhere\nto go", S12.gives - 0.05, undefined, "somewhere", 92)],
];
void [Mono, Dash, YEL, end, Num, N, Live, c, Sp, lerp];
