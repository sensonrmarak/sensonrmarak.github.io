import React from "react";
import { Img, staticFile } from "remotion";
import DUR from "./durations.json";
import { cue } from "./cues";
import { AMBER, CORAL, CYAN, Chip, DEEP, E, El, Hd, INK, Mono, Num, Pic, RUST, SANS, Sp, Tag, useS } from "./kit";
import * as P from "./pieces";

/* Fifteen scenes as plain data: what, where (x, y, w, h on the 1920×1080 frame) and when (seconds, locked to the spoken word).
   Safe area x 192–1728, y 108–972. Text column left, picture column right, 60 px gutter; wide pictures sit under a one-line headline. */
export const D = DUR.dur.map((f) => f / 30);
type B = [number, number, number, number];
const chip = (n: number, t: string): El => ({ id: "chip", b: [192, 108, 700, 46], at: 0, in: "fade", n: <Chip n={n} t={t} /> });
const L = (y: number, h: number): B => [192, y, 608, h], TOP: B = [192, 172, 1536, 84], R: B = [860, 180, 868, 780];
const c = (n: number) => (w: string, i = 0, lead = 0.12) => cue(n, w, i, lead);
const a = c(1), b = c(2), d = c(3), e = c(4), f = c(5), g = c(6), h = c(7), i = c(8), j = c(9), k = c(10), l = c(11), m = c(12), o = c(13), p = c(14), q = c(15);
const top = (id: string, t: string, at: number, out?: number, hi?: string, hiAt = 0.8): El => ({ id, b: TOP, at, out, n: <Hd t={t} hi={hi} s={62} hiAt={hiAt} /> });
const X = 0.05, hd = (id: string, y: number, hh: number, t: string, s: number, at: number, out?: number, hi?: string, hiAt = 0.8, col?: string): El => ({ id, b: L(y, hh), at, out, n: <Hd t={t} hi={hi} s={s} hiAt={hiAt} c={col} /> });

export const SCENES: El[][] = [
  [chip(1, "THE WALL OF SHADOW"),
    { id: "te", b: [900, 170, 788, 788], at: 0, out: a("moving") - X, in: "pop", n: <Pic n="term" /> },
    hd("h1", 330, 220, "A silent wall\nof shadow", 92, 0.2, a("moving") - X, "shadow", 1.8),
    { id: "sw", b: R, at: a("moving"), out: a("And") - X, in: "pop", n: <P.Sweep at={a("moving")} night={99} /> },
    { id: "n1", b: L(300, 160), at: a("thousand"), out: a("turning") - X, n: <Num to={1000} at={a("thousand")} suf="+ mph" s={132} c={DEEP} /> },
    { id: "s1", b: L(470, 50), at: a("equator"), out: a("turning") - X, n: <Mono t="at the equator" s={38} /> },
    hd("h2", 330, 220, "Afternoon turns\ninto night", 80, a("turning"), a("And") - X, "night", 2),
    { id: "fo", b: [860, 220, 868, 720], at: a("And"), out: a("We") - X, in: "pop", n: <P.Forest at={a("And")} win={a("frozen")} back={a("back")} /> },
    { id: "n2", b: L(280, 160), at: a("three"), out: a("We") - X, n: <Num to={365} at={a("three")} s={150} c={DEEP} /> },
    { id: "s2", b: L(450, 60), at: a("days"), out: a("We") - X, n: <Mono t="days later" s={42} /> },
    hd("h3", 560, 220, "Summer, winter,\nand back", 78, a("transforms"), a("We") - X, "and back", 3.6),
    hd("h4", 200, 110, "We take for granted", 60, a("We"), a("yet") - X, "granted", 2.4),
    { id: "r1", b: L(360, 130), at: a("days", 1), out: a("yet") - X, in: "l", n: <P.Row k="day" t="Days" /> },
    { id: "r2", b: L(530, 130), at: a("nights"), out: a("yet") - X, in: "l", n: <P.Row k="night" t="Nights" /> },
    { id: "r3", b: L(700, 130), at: a("seasons"), out: a("yet") - X, in: "l", n: <P.Row k="leaf" t="Seasons" /> },
    { id: "po", b: [860, 200, 868, 740], at: a("We"), in: "pop", n: <P.Poise move={a("actively")} /> },
    hd("h5", 330, 220, "A delicate\nbalancing act", 88, a("yet"), a("actively") - X, "balancing act", 2),
    hd("h6", 330, 220, "And it is\nchanging now", 88, a("actively"), undefined, "changing", 0.6)],

  [chip(2, "THE SPINNING PLANET"),
    { id: "sp", b: R, at: 0, out: b("faster") - X, in: "pop", n: <P.Spin top={b("spinning")} side={b("once")} eq={b("equator")} /> },
    hd("h1", 330, 220, "Start with\nday and night", 88, 0.15, b("Earth") - X, "day and night", 1.2),
    hd("h2", 330, 220, "A giant,\nspinning ball", 88, b("Earth"), b("counter") - X, "spinning", 1),
    hd("h3", 330, 220, "Counter-\nclockwise", 100, b("counter"), b("once") - X, "Counter- clockwise", 0.4),
    hd("h4", 260, 110, "One full turn", 86, b("once"), b("equator") - X),
    { id: "n1", b: L(410, 130), at: b("23"), out: b("equator") - X, n: <Num to={23} from={0} at={b("23")} suf=" h" s={118} c={DEEP} /> },
    { id: "n2", b: L(550, 130), at: b("56"), out: b("equator") - X, n: <Num to={56} at={b("56")} suf=" min" s={118} c={DEEP} /> },
    { id: "n3", b: L(690, 130), at: b("4."), out: b("equator") - X, n: <Num to={4} at={b("4.")} suf=" sec" s={118} c={DEEP} /> },
    hd("h5", 270, 220, "The ground races\neastward", 72, b("equator"), b("faster") - X, "eastward", 2.4),
    { id: "n4", b: L(520, 160), at: b("sixteen"), out: b("faster") - X, n: <Num to={1670} at={b("sixteen")} d={1.6} s={156} c={RUST} /> },
    { id: "s4", b: L(700, 60), at: b("kilometers"), out: b("faster") - X, n: <Mono t="km/h at the equator" s={40} /> },
    { id: "ra", b: [860, 360, 868, 472], at: b("faster"), in: "pop", n: <P.Race at={b("faster") + 0.1} /> },
    hd("h6", 330, 220, "Faster than\nsound", 98, b("faster"), undefined, "sound", 1)],

  [chip(3, "THE EDGE OF NIGHT"),
    { id: "ha", b: R, at: 0, out: d("like") - X, in: "pop", n: <P.Half line={d("boundary")} /> },
    hd("h1", 330, 220, "The Sun lights\nonly one half", 84, 0.2, d("moving") - X, "one half", 2.6),
    hd("h2", 330, 220, "The terminator\nline", 84, d("moving"), d("if") - X, "terminator", 3.2),
    hd("h3", 330, 220, "What if Earth\nhad no air?", 86, d("if"), d("like") - X, "no air?", 0.8),
    { id: "mo", b: R, at: d("like"), out: d("Instead") - X, in: "pop", n: <P.NoAir /> },
    hd("h4", 330, 220, "On the Moon,\nno twilight", 86, d("like"), d("Instead") - X, "no twilight", 1.4),
    { id: "ai", b: [365, 300, 1190, 650], at: d("Instead"), in: "pop", n: <P.Air glow={d("soft")} /> },
    top("t1", "Our air bends the light", d("Instead"), d("scatters") - X, "bends", 1.5),
    top("t2", "It scatters light past the edge", d("scatters"), d("creating") - X, "scatters", 0.5),
    top("t3", "So we get dawn and twilight", d("creating"), undefined, "dawn twilight", 1.4)],

  [chip(4, "THE DISTANCE MYTH"),
    { id: "my", b: [860, 220, 868, 700], at: 0, out: e("reality") - X, in: "pop", n: <P.Myth no={e("myth")} /> },
    hd("h1", 330, 220, "Astronomy's most\ncommon myth", 74, 0.2, e("Many") - X, "myth", 3.4),
    hd("h2", 280, 320, "“Summer comes\nwhen we are\ncloser”", 80, e("Many"), e("reality") - X, "closer”", 4),
    top("t1", "In fact, we are closest in January", e("reality"), e("right") - X, "January", 3.2),
    top("t2", "That is the middle of northern winter", e("right"), e("Distance") - X, "winter", 1.6),
    { id: "sn", b: [192, 290, 1536, 640], at: e("reality"), out: e("Distance") - X, in: "pop", n: <P.Span jan={e("closest")} jul={e("right")} /> },
    { id: "h3", b: [192, 470, 1536, 130], at: e("Distance"), out: e("Tilt") - X, n: <Hd t="Distance doesn't make seasons" s={88} hi="Distance" hiAt={0.3} a="center" /> },
    { id: "h4", b: [192, 390, 1536, 280], at: e("Tilt"), in: "pop", n: <Hd t="Tilt does" s={230} hi="Tilt" hiAt={0.15} a="center" c={INK} /> }],

  [chip(5, "THE BIG KNOCK"),
    { id: "im", b: R, at: 0, out: f("Today") - X, in: "pop", n: <P.Impact hit={f("slammed")} lean={f("knock")} /> },
    hd("h1", 330, 220, "The leading\ntheory", 96, 0.2, f("massive") - X, "theory", 0.9),
    hd("h2", 330, 220, "A Mars-sized\nworld hit us", 86, f("massive"), f("helping") - X, "Mars-sized", 0.8),
    hd("h3", 330, 220, "It helped tip\nour axis", 88, f("helping"), f("Today") - X, "tip", 0.8),
    { id: "ti", b: [860, 172, 868, 792], at: f("Today"), out: f("As") - X, in: "pop", n: <P.Tilt arc={f("leans")} /> },
    hd("h4", 260, 110, "Today it leans", 82, f("Today"), f("As") - X),
    { id: "n1", b: L(410, 210), at: f("twenty"), out: f("As") - X, n: <Num to={23.5} dp={1} at={f("twenty")} suf="°" s={190} c={RUST} /> },
    top("t1", "Around the Sun, the lean stays the same", f("As"), f("locked") - X, "same", 3.4),
    top("t2", "Always tilted the same way in space", f("locked"), undefined, "same way", 0.6),
    { id: "or", b: [192, 270, 1536, 690], at: f("As"), in: "pop", n: <P.Orbit w={1536} h={690} a={500} e={28} r={82} sunR={92} th={[180, 270, 0, 90]} at={[f("As") + 0.2, f("Sun", 0), f("that", 1), f("tilt")]} labels={["June", "September", "December", "March"]} /> }],

  [chip(6, "JUNE"),
    { id: "le", b: R, at: 0, out: g("sunlight") - X, in: "pop", n: <P.Lean mark={g("Northern")} /> },
    hd("h1", 330, 220, "The north leans\ntoward the Sun", 78, 0.15, g("sunlight") - X, "toward", 1.9),
    { id: "be", b: [860, 220, 868, 740], at: g("sunlight"), in: "pop", n: <P.Beam w={868} jun={g("strikes")} /> },
    hd("h2", 330, 220, "Steep light,\nstrong heat", 88, g("sunlight"), undefined, "Steep", 1.7)],

  [chip(7, "THE MIDNIGHT SUN"),
    { id: "ar", b: R, at: 0, in: "pop", n: <P.Lean arctic /> },
    hd("h1", 230, 220, "The Arctic Circle\nstays in the light", 70, 0.15, undefined, "Arctic Circle", 0.7),
    { id: "da", b: L(560, 300), at: h("stays"), n: <P.Day24 at={h("above")} d={h("hours") - h("above") + 0.2} /> }],

  [chip(8, "DECEMBER"),
    { id: "le", b: R, at: 0, out: i("spreading") - X, in: "pop", n: <P.Lean dec mark={i("Northern")} /> },
    hd("h1", 330, 220, "Now the north\nleans away", 86, i("December"), i("spreading") - X, "away", 2),
    { id: "h0", b: L(330, 220), at: 0.1, out: i("December") - X, n: <Hd t={"Six months\nlater"} s={96} /> },
    top("t1", "The same sunlight, spread thin", i("spreading"), i("delivering") - X, "spread thin", 2.4),
    { id: "be", b: [260, 262, 1400, 710], at: i("spreading"), out: i("delivering") - X, in: "pop", n: <div style={{ position: "absolute", left: 0, top: -26, width: 1400, height: 740 }}><P.Beam two w={1400} jun={i("exact")} dec={i("thin")} /></div> },
    { id: "r1", b: L(280, 130), at: i("weak"), out: i("while") - X, in: "l", n: <P.Row k="weak" t="Weak rays" /> },
    { id: "r2", b: L(460, 130), at: i("short"), out: i("while") - X, in: "l", n: <P.Row k="short" t="Short days" /> },
    { id: "r3", b: L(640, 130), at: i("winter"), out: i("while") - X, in: "l", n: <P.Row k="cold" t="Winter cold" /> },
    { id: "l2", b: R, at: i("delivering"), in: "pop", n: <P.Lean dec south={i("Southern")} /> },
    hd("h2", 330, 220, "The south\ngets summer", 90, i("while"), undefined, "summer", 1.4)],

  [chip(9, "THREE CLIMATE BELTS"),
    { id: "zo", b: [960, 210, 720, 720], at: 0, in: "pop", n: <P.Zones hot={j("scorching")} mid={j("four")} cold={j("extreme")} /> },
    hd("h1", 330, 220, "One tilt,\nthree belts", 98, 0.2, j("scorching") - X, "three belts", 2.4),
    { id: "l1", b: L(290, 128), at: j("scorching"), in: "l", n: <P.Leg t="Torrid Zone" s="hot, near the equator" c="#E5602E" /> },
    { id: "l2", b: L(480, 128), at: j("four"), in: "l", n: <P.Leg t="Temperate Zones" s="four seasons" c="#4E9A4F" /> },
    { id: "l3", b: L(670, 128), at: j("extreme"), in: "l", n: <P.Leg t="Frigid Zones" s="the icy poles" c="#6FBBDD" /> }],

  [chip(10, "THE MOON'S BRAKE"),
    { id: "fi", b: [860, 220, 868, 700], at: 0, out: k("First") - X, in: "pop", n: <P.Fixed b={k("seasons")} /> },
    hd("h1", 330, 220, "Our days are\nnot fixed", 92, 0.2, k("nor") - X, "not fixed", 2.8),
    hd("h2", 330, 220, "Nor are\nour seasons", 92, k("nor"), k("First") - X, "seasons", 1.4),
    top("t1", "Meet our nearest neighbor", k("First"), k("gravity") - X, "nearest", 0.8),
    top("t2", "Its gravity pulls on our oceans", k("gravity"), k("creating") - X, "gravity", 0.4),
    top("t3", "Two huge bulges of water rise", k("creating"), k("rub") - X, "Two huge bulges", 0.6),
    top("t4", "They rub on the seafloor as we spin", k("rub"), k("This", 1) - X, "rub", 0.4),
    top("t5", "It works like a giant brake pad", k("This", 1), k("It") - X, "brake pad", 2.6),
    { id: "td", b: [192, 280, 1536, 680], at: k("First"), out: k("It") - X, in: "pop", n: <P.Tides pull={k("gravity")} rub={k("rub")} brake={k("acts")} /> },
    { id: "ms", b: [192, 330, 1536, 300], at: k("one"), n: <Num to={1.8} dp={1} at={k("one")} pre="+" suf=" ms" s={270} c={RUST} a="center" /> },
    { id: "h3", b: [192, 210, 1536, 110], at: k("It"), n: <Hd t="Each century, our days get longer" s={74} hi="longer" hiAt={1.8} a="center" /> },
    { id: "s3", b: [192, 680, 1536, 60], at: k("longer"), n: <Mono t="that is 1.8 thousandths of a second" s={42} a="center" /> }],

  [chip(11, "A DINOSAUR'S DAY"),
    top("t1", "70 million years ago", 0.15, l("full") - X, "70 million", 0.5),
    top("t2", "A day was half an hour shorter", l("full"), l("and", 1) - X, "half an hour", 1.8),
    top("t3", "So a year had 372 days", l("and", 1), undefined, "372 days", 1.2),
    { id: "di", b: [192, 552, 662, 404], at: 0.1, in: "l", n: <Pic n="dinos" /> },
    { id: "ci", b: [1000, 586, 728, 369], at: l("lasted"), in: "r", n: <Pic n="city" /> },
    { id: "d1", b: [505, 280, 260, 260], at: l("full"), in: "pop", n: <P.Dial h={23.5} at={l("full") + 0.2} c={AMBER} /> },
    { id: "d2", b: [1080, 280, 260, 260], at: l("lasted"), in: "pop", n: <P.Dial h={24} at={l("lasted") + 0.2} c={CYAN} /> }],

  [chip(12, "THE SLOW WOBBLE"),
    { id: "wo", b: R, at: 0, in: "pop", n: <P.Wobble go={m("wobble")} stars={m("Moon")} /> },
    hd("h1", 330, 220, "The Sun and Moon\npull on our axis", 70, 0.15, m("wobble") - X, "pull", 1.2),
    hd("h2", 230, 220, "It wobbles like\na spinning top", 76, m("wobble"), m("over") - X, "wobbles", 0.3),
    { id: "to", b: L(560, 300), at: m("spinning"), out: m("over") - X, in: "pop", n: <P.Top /> },
    { id: "n1", b: L(280, 170), at: m("over"), n: <Num to={26000} at={m("over")} d={1.8} s={160} c={DEEP} /> },
    { id: "s1", b: L(460, 60), at: m("cycle") - 0.6, n: <Mono t="years for one wobble" s={42} /> },
    { id: "g1", b: L(600, 90), at: m("axial"), n: <Tag t="Axial precession" c={CYAN} s={48} /> }],

  [chip(13, "THE ICE AGE CLOCK"),
    { id: "tu", b: R, at: 0, out: o("nudge") - X, in: "pop", n: <P.Tug /> },
    hd("h1", 330, 220, "Giant planets\nstretch our orbit", 74, 0.2, o("nudge") - X, "stretch", 3.4),
    { id: "nu", b: R, at: o("nudge"), out: o("Together") - X, in: "pop", n: <P.Nudge /> },
    hd("h2", 330, 220, "And they nudge\nour tilt", 84, o("nudge"), o("Together") - X, "tilt", 1),
    { id: "s2", b: L(570, 50), at: o("between"), out: o("Together") - X, n: <Mono t="swing drawn extra large" s={34} /> },
    top("t1", "Three slow cycles, running together", o("Together"), o("Milan") - X, "Three", 0.8),
    top("t2", "The Milankovitch cycles", o("Milan"), o("redistribute") - X, "Milankovitch", 0.4),
    top("t3", "They shift sunlight around the globe", o("redistribute"), o("help") - X, "sunlight", 1.4),
    { id: "wa", b: [192, 310, 1536, 620], at: o("Together"), out: o("help") - X, in: "pop", n: <P.Waves sum={o("called")} /> },
    { id: "ic", b: [960, 230, 700, 700], at: o("help"), in: "pop", n: <Pic n="iceage" /> },
    hd("h3", 330, 220, "They help pace\nthe ice ages", 84, o("help"), undefined, "ice ages", 1.8)],

  [chip(14, "OUR OWN FINGERPRINT"),
    { id: "me", b: R, at: 0, in: "pop", n: <P.Melt flow={p("shifts")} wide={p("becomes")} /> },
    hd("h1", 330, 220, "Humans leave\na mark too", 88, 0.2, p("As") - X, "Humans", 0.8),
    hd("h2", 330, 220, "Polar ice\nis melting", 96, p("As"), p("shifts") - X, "melting", 1.2),
    hd("h3", 330, 220, "Water moves to\nthe equator", 84, p("shifts"), p("becomes") - X, "equator", 1.4),
    hd("h4", 330, 220, "Earth gets a\nlittle wider", 90, p("becomes"), p("slowing") - X, "wider", 0.9),
    hd("h5", 250, 220, "So the spin\nslows down", 90, p("slowing"), p("adding") - X, "slows", 0.6),
    { id: "sk", b: L(540, 365), at: p("figure"), out: p("adding") - X, in: "pop", n: <P.Skater /> },
    hd("h6", 330, 220, "A sliver is added\nto every day", 72, p("adding"), undefined, "sliver", 0.6),
    { id: "s6", b: L(590, 110), at: p("fractions"), n: <Mono t={"fractions of\na millisecond"} s={40} /> }],

  [chip(15, "THE COSMIC CLOCKWORK"),
    { id: "sy", b: [192, 270, 1536, 700], at: 0, in: "pop", n: <P.System w={1536} h={700} back={q("to")} /> },
    top("t1", "From a single 24-hour spin", 0.15, q("one") - X, "24-hour", 0.8),
    top("t2", "To 100,000-year wobbles", q("one"), q("every") - X, "100,000-year", 0.8),
    top("t3", "Every sunrise and every season", q("every"), q("result") - X, "sunrise season", 0.5),
    top("t4", "Delicate geometry, always in motion", q("result"), undefined, "always in motion", 2)],
];
/** closing card: logo, then the only Like & Subscribe in the film */
export const END = 3.6;
export const Finale: React.FC = () => { const { t } = useS(), s = Sp(t, 0.05), o = E(t, 0.7, 0.6); return <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 44, fontFamily: SANS }}><Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 430, height: 430, transform: `scale(${s})` }} /><div style={{ display: "flex", gap: 30, opacity: o, transform: `translateY(${(1 - o) * 30}px)` }}>{[["Like", INK], ["Subscribe", RUST]].map(([w, col]) => <div key={w} style={{ background: col, color: "#FFF", fontWeight: 900, fontSize: 54, padding: "18px 52px" }}>{w}</div>)}</div></div>; };
