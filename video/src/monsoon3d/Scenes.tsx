import React from "react";
import { Img, staticFile } from "remotion";
import DUR from "./durations.json";
import { cue } from "./cues";
import { AMBER, Art, CORAL, CYAN, Chip, DEEP, E, El, Hd, INK, Mono, Num, Pic, RUST, SANS, Sp, Svg, Tag, useS } from "./kit";
import * as G from "./maps";
import * as P from "./pieces";

/* Fifteen scenes as plain data: what, where (x, y, w, h on the 1920×1080 frame) and when (seconds, locked to the spoken word).
   Safe area x 192–1728, y 108–972. Text column left, picture column right, 60 px gutter; wide pictures sit under a one-line headline. */
export const D = DUR.dur.map((f) => f / 30);
type B = [number, number, number, number];
const chip = (n: number, t: string): El => ({ id: "chip", b: [192, 108, 700, 46], at: 0, in: "fade", n: <Chip n={n} t={t} /> });
const L = (y: number, h: number): B => [192, y, 608, h], TOP: B = [192, 172, 1536, 84], R: B = [860, 180, 868, 780], WIDE: B = [192, 280, 1536, 692];
const c = (n: number) => (w: string, i = 0, lead = 0.12) => cue(n, w, i, lead);
const a = c(1), b = c(2), d = c(3), e = c(4), f = c(5), g = c(6), h = c(7), i = c(8), j = c(9), k = c(10), l = c(11), m = c(12), o = c(13), p = c(14), q = c(15);
const top = (id: string, t: string, at: number, out?: number, hi?: string, hiAt = 0.8): El => ({ id, b: TOP, at, out, n: <Hd t={t} hi={hi} s={62} hiAt={hiAt} /> });
const X = 0.05;

export const SCENES: El[][] = [
  [chip(1, "THE FOUR-MONTH ENGINE"),
    { id: "map", b: [860, 230, 868, 678], at: 0, out: a("Yet") - X, in: "pop", n: <><Pic n="sub" /><Svg w={868} h={678}>{([[[20, 560], [130, 470], [250, 420]], [[60, 660], [220, 600], [330, 560]], [[560, 660], [610, 520], [640, 400]]] as G.XY[][]).map((w, n) => <G.Wind key={n} id={`a${n}`} pts={w} at={a("sweeps") + n * 0.2} dur={1.6} w={26} />)}</Svg></> },
    { id: "h1", b: L(330, 220), at: 0.2, out: a("In.") - X, n: <Hd t={"Every June,\nit sweeps in"} hi="Every June," s={92} hiAt={0.8} /> },
    { id: "h2", b: L(230, 90), at: a("In."), out: a("feeding") - X, n: <Hd t="In just 4 months" hi="4 months" s={68} /> },
    { id: "yr", b: L(370, 300), at: a("four"), out: a("feeding") - X, n: <P.Year at={a("four")} /> },
    { id: "n1", b: L(690, 150), at: a("more"), out: a("feeding") - X, n: <Num to={70} at={a("more")} pre="Over " suf="%" s={118} c={DEEP} /> },
    { id: "s1", b: L(850, 46), at: a("annual"), out: a("feeding") - X, n: <Mono t="of India's yearly rainfall" s={34} /> },
    { id: "r1", b: L(290, 130), at: a("feeding"), out: a("Yet") - X, in: "l", n: <P.Row k="people" t="Feeds a billion" /> },
    { id: "r2", b: L(480, 130), at: a("filling"), out: a("Yet") - X, in: "l", n: <P.Row k="dam" t="Fills reservoirs" /> },
    { id: "r3", b: L(670, 130), at: a("driving"), out: a("Yet") - X, in: "l", n: <P.Row k="rupee" t="Drives an economy" /> },
    { id: "h3", b: L(330, 220), at: a("Yet"), out: a("It") - X, n: <Hd t={"Not just a\ngiant rainstorm"} hi="Not just" s={82} hiAt={1} /> },
    { id: "rn", b: [960, 220, 668, 680], at: a("Yet"), out: a("It") - X, in: "pop", n: <Svg w={668} h={680}><g transform="translate(334 190) scale(1.9)"><path d="M-150 40C-210 40 -210 -40 -140 -40C-130 -110 -20 -120 0 -70C50 -110 130 -70 120 -20C180 -20 180 40 130 40Z" fill="#7FB4D3" stroke={INK} strokeWidth={5} /></g><G.Rain x={90} y={290} w={480} h={350} at={0} n={70} s={1.6} /></Svg> },
    { id: "rv", b: R, at: a("It"), out: a("collision") - X, in: "pop", n: <G.Reverse at={a("It") + 0.3} flip={a("reversal")} /> },
    { id: "h4", b: L(330, 220), at: a("It") + 0.05, out: a("collision") - X, n: <Hd t={"The winds turn\nright around"} hi="right around" s={82} hiAt={1.2} /> },
    { id: "nb", b: [860, 270, 868, 603], at: a("collision"), in: "pop", n: <G.North w={868} flow={a("ocean")} /> },
    { id: "h5", b: L(330, 220), at: a("collision"), n: <Hd t={"Ocean air meets\ntall mountains"} hi="tall mountains" s={78} hiAt={1.7} /> }],

  [chip(2, "LAND AGAINST WATER"),
    top("t1", "It starts with land and water", 0.2, b("Rock") - X, "land and water", 2),
    { id: "ht", b: [360, 290, 1201, 650], at: 0, in: "pop", n: <P.HeatBlock a={b("Rock")} b={b("deep")} /> },
    top("t2", "Rock and soil heat up much faster", b("Rock"), undefined, "much faster", 1.2)],

  [chip(3, "THE HOT NORTH"),
    { id: "di", b: [860, 260, 868, 506], at: 0, out: d("Newer") - X, in: "pop", n: <P.Dio sun={d("Tibetan")} /> },
    { id: "h1", b: L(330, 220), at: 0.2, out: d("two") - X, n: <Hd t={"By May, the sun\nbakes the land"} hi="bakes" s={78} hiAt={1} /> },
    { id: "n1", b: L(270, 120), at: d("two"), out: d("Scientists") - X, n: <Num to={2.5} dp={1} at={d("two")} suf="M km²" s={104} /> },
    { id: "s1", b: L(396, 46), at: d("square"), out: d("Scientists") - X, n: <Mono t="the Tibetan Plateau" s={34} /> },
    { id: "n2", b: L(560, 120), at: d("forty"), out: d("Scientists") - X, n: <Num to={4500} at={d("forty")} suf=" m" s={104} c={RUST} /> },
    { id: "s2", b: L(686, 46), at: d("elevation"), out: d("Scientists") - X, n: <Mono t="above the sea" s={34} /> },
    { id: "h2", b: L(330, 220), at: d("Scientists"), out: d("Newer") - X, n: <Hd t={"A giant\nsolar stove?"} hi="solar stove?" s={96} hiAt={2.4} /> },
    { id: "nb", b: [462, 272, 996, 692], at: d("Newer"), out: d("As", 1) - X, in: "pop", n: <G.North w={996} cold={d("cold")} warm={d("keeps") - 0.6} /> },
    top("t1", "The Himalayan wall may matter more", d("Newer"), d("because") - X, "Himalayan wall", 1.8),
    top("t2", "It keeps the cold, dry air out", d("because"), d("As", 1) - X, "cold, dry", 1.2),
    { id: "lo", b: [860, 260, 868, 506], at: d("As", 1), in: "pop", n: <P.Dio low={d("massive")} pull={d("pulling")} /> },
    { id: "h3", b: L(330, 220), at: d("As", 1), out: d("creates") - X, n: <Hd t={"The hot\nair rises"} hi="rises" s={100} hiAt={1} /> },
    { id: "h4", b: L(330, 220), at: d("creates"), out: d("pulling") - X, n: <Hd t={"Air pressure\ndrops"} hi="drops" s={96} hiAt={2} /> },
    { id: "h5", b: L(300, 320), at: d("pulling"), n: <Hd t={"Moist air is\npulled in from\nthe ocean"} hi="pulled in" s={82} hiAt={1.2} /> }],

  [chip(4, "THE BELT AND THE BEND"),
    { id: "gl", b: [910, 190, 768, 768], at: 0, in: "pop", n: <G.ItczGlobe belt={e("low")} shift={e("shifts")} trade={e("trade")} bend={e("rotation")} /> },
    { id: "h1", b: L(330, 220), at: 0.2, out: e("known") - X, n: <Hd t={"A low-pressure\nbelt"} hi="belt" s={82} hiAt={2} /> },
    { id: "h2", b: L(300, 320), at: e("known"), out: e("shifts") - X, n: <Hd t={"Intertropical\nConvergence\nZone"} s={86} hi="Convergence" hiAt={0.9} /> },
    { id: "h3", b: L(330, 220), at: e("shifts"), out: e("As", 1) - X, n: <Hd t={"It moves north\nover India"} hi="north" s={82} hiAt={0.8} /> },
    { id: "h4", b: L(330, 220), at: e("As", 1), out: e("rush") - X, n: <Hd t={"Trade winds\ncross the equator"} hi="equator" s={72} hiAt={2.4} /> },
    { id: "h5", b: L(330, 220), at: e("rush"), out: e("Earth", 1) - X, n: <Hd t={"They rush to\nthe low pressure"} s={74} /> },
    { id: "h6", b: L(270, 220), at: e("Earth", 1), out: e("transforming") - X, n: <Hd t={"Earth's spin\nbends them right"} hi="right" s={74} hiAt={1.8} /> },
    { id: "tg", b: L(560, 90), at: e("Coriolis"), out: e("transforming") - X, n: <Tag t="The Coriolis effect" c={CYAN} s={42} /> },
    { id: "h7", b: L(330, 220), at: e("transforming"), n: <Hd t={"The southwest\nmonsoon winds"} hi="southwest" s={82} hiAt={1.6} /> }],

  [chip(5, "THE SPLIT"),
    { id: "sp", b: WIDE, at: 0, in: "pop", n: <G.Split at={0.3} hit={f("southern")} split={f("splits")} /> },
    top("t1", "Around June 1, it reaches Kerala", 0.2, f("splits") - X, "June 1,", 0.8),
    top("t2", "Then it splits in two", f("splits"), undefined, "in two", 0.7)],

  [chip(6, "THE WESTERN GHATS"),
    { id: "gh", b: [306, 300, 1308, 619], at: 0, in: "pop", n: <P.Ghats rain={g("unleashing")} wall={g("steep")} dry={g("Deccan")} /> },
    top("t1", "The Arabian Sea branch hits a wall", 0.2, g("Forced") - X, "hits a wall", 2.4),
    top("t2", "Forced upward, the air cools", g("Forced"), g("unleashing") - X, "cools", 2.6),
    top("t3", "Heavy rain falls on the coast", g("unleashing"), g("while") - X, "Heavy rain"),
    top("t4", "Tens of miles inland, it stays dry", g("while"), undefined, "dry", 3.6)],

  [chip(7, "THE MEGHALAYA TRAP"),
    { id: "mg", b: [860, 250, 868, 603], at: 0, in: "pop", n: <G.Megha flow={h("surges")} hills={[h("Garo"), h("Khasi"), h("Jaintia")]} up={h("force")} maws={h("Mawsynram")} cher={h("Cherrapunji")} /> },
    { id: "h1", b: L(330, 220), at: 0.2, out: h("one") - X, n: <Hd t={"The Bay of\nBengal branch"} hi="Bengal" s={84} hiAt={1} /> },
    { id: "h2", b: L(330, 220), at: h("one"), out: h("Here") - X, n: <Hd t={"One of nature's\nextreme traps"} hi="extreme traps" s={78} hiAt={1.2} /> },
    { id: "h3", b: L(330, 220), at: h("Here"), out: h("force") - X, n: <Hd t={"Three hill ranges\ncatch the air"} hi="Three" s={72} hiAt={1} /> },
    { id: "h4", b: L(330, 220), at: h("force"), out: h("Mawsynram") - 0.6, n: <Hd t={"It can only\ngo up"} hi="up" s={98} hiAt={0.8} /> },
    { id: "ga", b: L(200, 420), at: h("Mawsynram") - 0.5, n: <P.Gauges at={h("Mawsynram") - 0.2} /> },
    { id: "n1", b: L(670, 120), at: h("averaging"), n: <Num to={11000} at={h("averaging")} d={1.8} pre="" suf="+ mm" s={104} c={DEEP} /> },
    { id: "s1", b: L(796, 46), at: h("rain"), n: <Mono t="of rain in an average year" s={34} /> }],

  [chip(8, "THE HIMALAYAN WALL"),
    { id: "nb", b: [462, 272, 996, 692], at: 0, in: "pop", n: <G.North w={996} flow={0.4} turn={i("bend")} names={i("across")} /> },
    top("t1", "The Himalayas block the way north", 0.2, i("remaining") - X, "block", 0.8),
    top("t2", "So the winds bend westward", i("remaining"), i("marching") - X, "westward", 1.8),
    top("t3", "They march across the plain", i("marching"), undefined, "plain", 1.6)],

  [chip(9, "THE AVERAGE CALENDAR"),
    { id: "on", b: R, at: 0, out: j("depending") - X, in: "pop", n: <G.Onset a={0.4} b={j("July")} shaky={j("dates")} /> },
    { id: "h1", b: L(330, 220), at: 0.15, out: j("But") - X, n: <Hd t={"All of India\nby July 8"} hi="July 8" s={96} hiAt={2.2} /> },
    { id: "h2", b: L(270, 220), at: j("But"), out: j("depending") - X, n: <Hd t={"But it is not\nclockwork"} hi="not clockwork" s={90} hiAt={0.8} /> },
    { id: "sf", b: L(600, 230), at: j("dates"), out: j("depending") - X, n: <P.Shift at={j("dates") + 0.2} /> },
    { id: "pc", b: [910, 190, 768, 768], at: j("depending"), in: "pop", n: <G.Pacific at={j("ocean")} /> },
    { id: "h3", b: L(330, 220), at: j("depending"), n: <Hd t={"The far-off\nPacific matters"} hi="Pacific" s={78} hiAt={1.4} /> }],

  [chip(10, "EL NIÑO AND LA NIÑA"),
    { id: "sc", b: [281, 290, 1358, 640], at: 0, in: "pop", n: <P.Scale el={k("El")} la={k("La")} pop={0.1} /> },
    top("t1", "El Niño: the Pacific turns warm", 0.15, k("disrupts") - X, "El Niño:", 0.6),
    top("t2", "It upsets winds around the world", k("disrupts"), k("often") - X, "winds"),
    top("t3", "India's monsoon often weakens", k("often"), k("During", 1) - X, "weakens"),
    { id: "g1", b: [230, 850, 400, 100], at: k("drought"), on: ["sc"], out: k("During", 1) - X, in: "pop", n: <Tag t="Drought risk" c={CORAL} s={42} /> },
    top("t4", "La Niña: the Pacific turns cool", k("During", 1), k("supercharge") - X, "La Niña:", 0.6),
    top("t5", "The pressure gap grows", k("supercharge"), k("frequently") - X, "grows"),
    top("t6", "Often more rain than normal", k("frequently"), undefined, "more rain"),
    { id: "g2", b: [1300, 850, 400, 100], at: k("flooding"), on: ["sc"], in: "pop", n: <Tag t="Flood risk" c={CYAN} s={42} /> }],

  [chip(11, "THE WINTER RETURN"),
    { id: "rt", b: R, at: 0, in: "pop", n: <G.Retreat dry={l("sweep")} wet={l("picking")} rain={l("winter")} /> },
    { id: "h1", b: L(230, 220), at: 0.2, out: l("Dry") - X, n: <Hd t={"By October,\nthe land cools"} hi="cools" s={84} hiAt={1.2} /> },
    { id: "tw", b: L(520, 300), at: l("cools"), out: l("Dry") - X, n: <P.Two at={l("cools")} fall /> },
    { id: "h2", b: L(330, 220), at: l("Dry"), out: l("picking") - X, n: <Hd t={"Dry winds\nblow back"} hi="back" s={98} hiAt={1} /> },
    { id: "h3", b: L(300, 320), at: l("picking"), out: l("deliver") - X, n: <Hd t={"They pick up\nwater over\nthe bay"} hi="water" s={90} hiAt={0.9} /> },
    { id: "h4", b: L(330, 220), at: l("deliver"), n: <Hd t={"Winter rain for\nthe southeast"} hi="Winter rain" s={82} hiAt={0.8} /> }],

  [chip(12, "THE FARM ENGINE"),
    { id: "co", b: [960, 220, 668, 700], at: 0, out: m("Nearly") - X, in: "pop", n: <P.Coin at={m("real") - 0.4} /> },
    { id: "h1", b: L(330, 220), at: 0.2, out: m("former") - X, n: <Hd t={"Four months\nthat matter"} hi="Four months" s={90} hiAt={0.6} /> },
    { id: "h2", b: L(280, 320), at: m("former"), out: m("Nearly") - X, n: <Hd t={"“India's real\nfinance\nminister”"} hi="finance minister”" s={92} hiAt={3.6} /> },
    { id: "s2", b: L(640, 100), at: m("Pranab"), out: m("Nearly") - X, n: <Mono t={"Pranab Mukherjee,\nformer finance minister"} s={34} /> },
    { id: "pt", b: [960, 220, 668, 700], at: m("Nearly"), out: m("grow") - X, in: "pop", n: <P.Plots at={m("Nearly")} /> },
    { id: "h3", b: L(300, 320), at: m("Nearly"), out: m("grow") - X, n: <Hd t={"Nearly half the\ncropland waits\nfor rain"} hi="Nearly half" s={78} hiAt={0.8} /> },
    { id: "cr", b: [192, 310, 1536, 542], at: m("grow"), in: "pop", n: <Pic n="crops" /> },
    top("t1", "The monsoon grows the Kharif crops", m("grow"), undefined, "Kharif", 0.9),
    { id: "c1", b: [391, 872, 260, 84], at: m("rice"), in: "pop", n: <Tag t="Rice" c={AMBER} s={42} /> },
    { id: "c4", b: [1471, 872, 220, 84], at: m("pulses"), in: "pop", n: <Tag t="Pulses" c="#5B8C3A" s={42} /> },
    { id: "c2", b: [887, 872, 230, 84], at: m("cotton"), in: "pop", n: <Tag t="Cotton" c={INK} s={42} /> },
    { id: "c3", b: [1249, 872, 210, 84], at: m("maize"), in: "pop", n: <Tag t="Maize" c={CYAN} s={42} /> }],

  [chip(13, "THE DOMINO EFFECT"),
    { id: "d1", b: [440, 300, 281, 530], at: 0, in: "pop", n: <P.Card n="card1" tip={o("weak")} i={0} /> },
    { id: "d2", b: [820, 300, 281, 530], at: 0.35, in: "pop", n: <P.Card n="card2" tip={o("weak")} i={1} /> },
    { id: "d3", b: [1200, 300, 281, 530], at: 0.7, in: "pop", n: <P.Card n="card3" tip={o("weak")} i={2} /> },
    top("t1", "A good season lifts everything", 0.2, o("while") - X, "good season", 0.8),
    { id: "a1", b: [775, 872, 370, 84], at: o("rural"), out: o("while") - X, n: <P.Arrow up t="Rural incomes" /> },
    { id: "a2", b: [395, 872, 370, 84], at: o("refills"), out: o("while") - X, n: <P.Arrow up t="Full dams" /> },
    { id: "a3", b: [1155, 872, 370, 84], at: o("inflation"), out: o("while") - X, n: <P.Arrow t="Food inflation" /> },
    top("t2", "A weak one knocks it all over", o("while"), undefined, "weak", 0.6)],

  [chip(14, "THE NEW EXTREMES"),
    { id: "ai", b: [960, 220, 668, 700], at: 0, out: p("India's") - X, in: "pop", n: <P.Air at={0.2} more={p("seven")} /> },
    { id: "h1", b: L(330, 220), at: 0.2, out: p("warmer") - X, n: <Hd t={"The balance\nis changing"} hi="changing" s={92} hiAt={1.2} /> },
    { id: "h2", b: L(250, 220), at: p("warmer"), out: p("India's") - X, n: <Hd t={"Warm air holds\nmore water"} hi="more water" s={82} hiAt={1} /> },
    { id: "n1", b: L(540, 160), at: p("seven"), out: p("India's") - X, n: <Num to={7} at={p("seven")} pre="+" suf="%" s={140} c={RUST} /> },
    { id: "s1", b: L(710, 46), at: p("every"), out: p("India's") - X, n: <Mono t="for every 1 °C of warming" s={34} /> },
    { id: "st", b: [192, 290, 680, 466], at: p("India's"), in: "l", n: <Pic n="steady" /> },
    { id: "y1", b: [192, 812, 680, 130], at: p("India's") + 0.5, n: <P.Days at={p("India's") + 0.5} /> },
    top("t1", "India's monsoon is shifting", p("India's"), p("frequent") - X, "shifting", 1.2),
    { id: "bu", b: [1048, 290, 680, 475], at: p("frequent"), in: "r", n: <Pic n="burst" /> },
    { id: "y2", b: [1048, 812, 680, 130], at: p("dry"), n: <P.Days at={p("dry")} burst /> },
    top("t2", "More dry spells, stronger bursts", p("frequent"), undefined, "stronger bursts", 2)],

  [chip(15, "SEEING IT COMING"),
    { id: "fc", b: [860, 340, 868, 632], at: 0, out: q("helping") - X, in: "pop", n: <div style={{ position: "absolute", left: 0, top: -160, width: 868, height: 780 }}><G.Forecast radar={q("Doppler")} grid={q("high")} /></div> },
    { id: "sa", b: [860, 180, 868, 300], at: 0.1, out: q("helping") - X, in: "fade", on: ["fc"], n: <P.Sat scan={q("satellite")} /> },
    { id: "h1", b: L(330, 220), at: 0.2, out: q("Doppler") - X, n: <Hd t={"Satellites watch\nfrom above"} hi="Satellites" s={76} hiAt={1.8} /> },
    { id: "h2", b: L(330, 220), at: q("Doppler"), out: q("high") - X, n: <Hd t={"Radars scan\nthe rain"} hi="Radars" s={96} hiAt={0.4} /> },
    { id: "h3", b: L(330, 220), at: q("high"), out: q("track") - X, n: <Hd t={"Supercomputers\nrun the forecast"} hi="Supercomputers" s={74} hiAt={1} /> },
    { id: "h4", b: L(330, 220), at: q("track"), out: q("helping") - X, n: <Hd t={"They track\nevery shift"} hi="every shift" s={96} hiAt={0.7} /> },
    { id: "fa", b: [860, 270, 868, 595], at: q("helping"), in: "pop", n: <Pic n="steady" /> },
    { id: "h5", b: L(300, 320), at: q("helping"), n: <Hd t={"Farmers can\nprepare before\nthe rain comes"} hi="prepare" s={80} hiAt={1.2} /> }],
];
/** closing card: logo, then the only Like & Subscribe in the film */
export const END = 3.6;
export const Finale: React.FC = () => { const { t } = useS(), s = Sp(t, 0.05), o = E(t, 0.7, 0.6); return <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 44, fontFamily: SANS }}><Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 430, height: 430, transform: `scale(${s})` }} /><div style={{ display: "flex", gap: 30, opacity: o, transform: `translateY(${(1 - o) * 30}px)` }}>{[["Like", INK], ["Subscribe", RUST]].map(([w, col]) => <div key={w} style={{ background: col, color: "#FFF", fontWeight: 900, fontSize: 54, padding: "18px 52px" }}>{w}</div>)}</div></div>; };
