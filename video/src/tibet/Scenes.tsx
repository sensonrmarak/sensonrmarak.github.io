import React from "react";
import { Img, staticFile } from "remotion";
import DUR from "./durations.json";
import { cue } from "./cues";
import { AMBER, Art, CORAL, CYAN, Chip, DEEP, E, El, Hd, INK, Lead, Mono, Num, Pic, RUST, SANS, Sp, Svg, Tag, useS } from "./kit";
import * as G from "./maps";
import * as P from "./pieces";

/* Fifteen scenes as plain data: what, where (x, y, w, h on the 1920×1080 frame) and when (seconds, locked to the spoken word).
   Safe area x 192–1728, y 108–972. Text column left, picture column right, 60 px gutter; full-width charts sit under a one-line headline. */
export const D = DUR.dur.map((f) => f / 30);
type B = [number, number, number, number];
const chip = (n: number, t: string): El => ({ id: "chip", b: [192, 108, 700, 46], at: 0, in: "fade", n: <Chip n={n} t={t} /> });
const L = (y: number, h: number): B => [192, y, 608, h], TOP: B = [192, 172, 1536, 84], R: B = [860, 180, 868, 780], WIDE: B = [192, 280, 1536, 692];
const c = (n: number) => (w: string, i = 0, lead = 0.12) => cue(n, w, i, lead);
const a = c(1), b = c(2), d = c(3), e = c(4), f = c(5), g = c(6), h = c(7), i = c(8), j = c(9), k = c(10), l = c(11), m = c(12), o = c(13), p = c(14), q = c(15);
const top = (id: string, t: string, at: number, out?: number, hi?: string, hiAt = 0.8): El => ({ id, b: TOP, at, out, n: <Hd t={t} hi={hi} s={62} hiAt={hiAt} /> });

export const SCENES: El[][] = [
  [chip(1, "THE EMPTY MAP"),
    { id: "map", b: R, at: 0, in: "pop", n: <G.Traffic w={868} h={780} jets={a("thousands") - 0.3} hole={a("massive")} /> },
    { id: "h1", b: L(330, 200), at: 0.2, out: a("You"), n: <Hd t={"Open any\nflight tracker"} hi="flight tracker" s={84} /> },
    { id: "h2", b: L(330, 200), at: a("You") + 0.05, out: a("India") - 0.05, n: <Hd t={"Thousands of\njets over Asia"} hi="Thousands" s={84} /> },
    { id: "h3", b: L(330, 200), at: a("India"), out: a("Right"), n: <Hd t={"India, China,\nSoutheast Asia"} s={80} /> },
    { id: "h4", b: L(330, 200), at: a("Right") + 0.05, out: a("roughly") - 0.05, n: <Hd t={"And then,\nan empty space"} hi="empty space" s={80} hiAt={a("eerie") - a("Right")} /> },
    { id: "h5", b: L(200, 180), at: a("roughly"), out: a("That", 2), n: <Hd t={"As big as\nWestern Europe"} hi="Western Europe" s={76} /> },
    { id: "sz", b: L(440, 400), at: a("roughly") + 0.2, out: a("That", 2), n: <G.Sizes a={a("roughly") + 0.2} b={a("Western")} /> },
    { id: "h6", b: L(330, 220), at: a("That", 2) + 0.05, n: <Hd t={"The Tibetan\nPlateau"} hi="Plateau" s={98} hiAt={0.7} /> }],

  [chip(2, "WHY GO AROUND?"),
    { id: "h1", b: L(330, 220), at: 0.2, out: b("Airlines") - 0.05, n: <Hd t={"Why fly\naround it?"} hi="around" s={98} /> },
    { id: "pl", b: [860, 400, 868, 266], at: 0.05, out: b("Airlines") - 0.05, in: "l", n: <Art n="plane3" sway={3} /> },
    { id: "h2", b: L(300, 320), at: b("Airlines"), out: b("routinely") - 0.05, n: <Hd t={"Airlines spend\nbillions to save\nevery drop"} hi="every drop" s={80} hiAt={2.6} /> },
    { id: "dr", b: [960, 220, 668, 700], at: b("billions") - 0.3, out: b("routinely") - 0.05, in: "pop", n: <P.Drop at={b("save") - 0.2} /> },
    { id: "gl", b: [930, 180, 768, 768], at: b("routinely"), out: b("Yet") - 0.05, in: "pop", n: <G.Globe at={b("routinely")} sea={b("vast")} /> },
    { id: "h3", b: L(330, 220), at: b("routinely") + 0.1, out: b("vast") - 0.05, n: <Hd t={"They cross the\nfrozen Arctic"} hi="frozen Arctic" s={82} hiAt={1.6} /> },
    { id: "h4", b: L(330, 220), at: b("vast"), out: b("Yet") - 0.05, n: <Hd t={"They cross\nopen oceans"} hi="open oceans" s={88} /> },
    { id: "dt", b: WIDE, at: b("Yet"), out: b("But") - 0.05, in: "pop", n: <G.Detours w={1536} h={692} a={b("Europe")} b={b("Delhi")} d={b("detour")} /> },
    top("t1", "The direct line crosses Tibet", b("Yet") + 0.1, b("detour") - 0.05, "direct line", 1.4),
    top("t2", "The real route bends around it", b("detour"), b("Airspace") - 0.05, "around it"),
    top("t3", "Airspace rules are one reason", b("Airspace"), b("But") - 0.05),
    top("t4", "But there are three deeper ones", b("But"), b("Known") - 0.05, "three"),
    { id: "r1", b: [192, 300, 472, 580], at: b("physics"), out: b("Known") - 0.05, in: "pop", n: <P.Reason title="Physics" sub="thin air, high ground" c={CYAN}><P.Mass /></P.Reason> },
    { id: "r2", b: [724, 300, 472, 580], at: b("human"), out: b("Known") - 0.05, in: "pop", n: <P.Reason title="The human body" sub="it needs oxygen" c={CORAL}><Pic n="brain" /></P.Reason> },
    { id: "r3", b: [1256, 300, 472, 580], at: b("strict"), out: b("Known") - 0.05, in: "pop", n: <P.Reason title="The clock" sub="about 15 minutes" c={AMBER}><P.Dial15 at={b("strict") + 0.2} s={340} run={2} /></P.Reason> },
    { id: "bk", b: [860, 260, 868, 549], at: b("Known"), in: "pop", n: <Art n="block" sway={0.5} /> },
    { id: "h5", b: L(330, 220), at: b("Known") + 0.1, out: b("two") - 0.05, n: <Hd t={"The Roof of\nthe World"} hi="Roof" s={96} /> },
    { id: "n1", b: L(200, 120), at: b("two"), n: <Num to={2.5} dp={1} at={b("two")} suf="M km²" s={104} /> },
    { id: "s1", b: L(324, 46), at: b("square"), n: <Mono t="of raised land" s={32} /> },
    { id: "n2", b: L(450, 120), at: b("average"), n: <Num to={4500} at={b("average")} d={1.8} suf=" m" s={104} c={DEEP} /> },
    { id: "s2", b: L(574, 46), at: b("nearly"), n: <Mono t="average height, near 15,000 ft" s={32} /> },
    { id: "n3", b: L(700, 120), at: b("ringed"), n: <Num to={8000} at={b("towering") - 0.6} d={1.6} suf=" m+" s={104} c={RUST} /> },
    { id: "s3", b: L(824, 46), at: b("towering"), n: <Mono t="Himalayan peaks around it" s={32} /> }],

  [chip(3, "THE SIMPLE QUESTION"),
    { id: "ch", b: WIDE, at: 0, in: "fade", n: <P.Heights jet={d("cruise")} ev={d("Mount")} pl={d("Mount") - 2.6} q={0} /> },
    top("t1", "Jets already fly higher than Everest", 0.3, d("why") - 0.05, "higher", 4.6),
    top("t2", "So why not just cross over?", d("why"), undefined, "cross over?", 0.6)],

  [chip(4, "THE WORST CASE"),
    { id: "h1", b: L(250, 330), at: 0.2, out: e("When") - 0.05, n: <Hd t={"A rare case:\nthe cabin loses\nits air"} hi="loses its air" s={82} hiAt={4.2} /> },
    { id: "cb", b: [900, 300, 828, 488], at: 0, out: e("pilots") - 0.05, in: "pop", n: <Pic n="cabin" /> },
    { id: "ru", b: [860, 250, 868, 540], at: e("sudden"), out: e("yellow") + 0.6, in: "fade", on: ["cb"], n: <P.Rush at={e("sudden")} w={868} h={540} /> },
    { id: "ga", b: L(690, 150), at: e("sudden") - 0.2, out: e("pilots") - 0.05, n: <P.Gauge at={e("depressurization")} /> },
    { id: "h2", b: L(250, 330), at: e("When"), out: e("pilots") - 0.05, n: <Hd t={"Yellow masks\ndrop from\nthe ceiling"} hi="Yellow masks" s={84} hiAt={1.6} /> },
    { id: "ld", b: [860, 180, 868, 420], at: e("yellow") + 0.65, out: e("pilots") - 0.05, in: "fade", on: ["cb", "tg"], n: <Svg w={868} h={420}><Lead id="mk" d="M610 76V200L560 290L432 318" to={[432, 318]} at={e("yellow") + 0.7} c={INK} /></Svg> },
    { id: "tg", b: [1290, 180, 360, 80], at: e("yellow") + 0.6, out: e("pilots") - 0.05, n: <Tag t="Oxygen mask" c={AMBER} s={36} /> },
    { id: "h3", b: L(330, 220), at: e("pilots"), n: <Hd t={"The pilots\ndive at once"} hi="dive" s={92} hiAt={1.6} /> },
    { id: "dv", b: [860, 230, 868, 640], at: e("pilots"), in: "l", n: <P.Diver at={e("pilots") + 0.3} w={868} h={640} /> }],

  [chip(5, "SECONDS TO THINK"),
    { id: "wt", b: [1060, 190, 668, 760], at: 0.05, in: "pop", n: <P.Watch a={f("thirty", 1)} b={f("After") + 0.2} /> },
    { id: "h1", b: L(300, 200), at: 0.15, out: f("At") - 0.05, n: <Hd t={"They have to\nmove fast"} hi="fast" s={92} hiAt={0.5} /> },
    { id: "h2", b: [192, 190, 808, 200], at: f("At"), out: f("has") - 0.05, n: <Hd t={"At 35,000 feet\nthe air is too thin"} hi="too thin" s={80} hiAt={3} /> },
    { id: "br", b: [192, 470, 470, 498], at: f("air"), in: "pop", n: <Pic n="brain" /> },
    { id: "n1", b: [192, 180, 808, 170], at: f("has") + 0.05, out: f("After") - 0.05, n: <Hd t="30 to 60 seconds" hi="30 to 60" s={100} hiAt={0.8} /> },
    { id: "s1", b: [192, 350, 808, 60], at: f("useful"), out: f("After") - 0.05, n: <Hd t="of useful consciousness" s={52} /> },
    { id: "n2", b: [192, 180, 808, 170], at: f("After"), n: <Hd t="15 to 30 seconds" s={100} hi="15 to 30" hiAt={3.6} /> },
    { id: "s2", b: [192, 350, 808, 60], at: f("After") + 0.4, n: <Hd t="if the loss is sudden" s={52} /> }],

  [chip(6, "THE ESCAPE DIVE"),
    { id: "ai", b: [1060, 180, 668, 780], at: 0, out: g("Over") - 0.05, in: "r", n: <P.Air at={g("ten")} /> },
    { id: "h1", b: L(330, 200), at: 0.2, out: g("where") - 0.05, n: <Hd t={"The goal:\n10,000 feet"} hi="10,000 feet" s={92} hiAt={1} /> },
    { id: "h2", b: L(330, 320), at: g("where"), out: g("Over") - 0.05, n: <Hd t={"Down there,\neveryone can\nbreathe"} hi="breathe" s={88} hiAt={3} /> },
    top("t1", "Over an ocean: about four minutes", g("Over"), g("Over", 1) - 0.05, "four minutes", 6.4),
    top("t2", "Over Tibet: the ground is in the way", g("Over", 1), undefined, "ground", 3),
    { id: "oc", b: [192, 290, 738, 680], at: g("Over") + 0.1, n: <P.Descent at={g("dive")} end={g("four") + 0.6} /> },
    { id: "ti", b: [990, 290, 738, 680], at: g("Over", 1) + 0.1, in: "r", n: <P.Descent tibet at={g("descending")} end={g("impossible")} /> }],

  [chip(7, "THE OXYGEN CLOCK"),
    { id: "ox", b: [860, 240, 868, 581], at: 0, out: h("But") - 0.05, in: "pop", n: <Art n="oxygen" sway={0.4} /> },
    { id: "h1", b: L(330, 220), at: 0.2, out: h("On") - 0.05, n: <Hd t={"The masks have\nno big tank"} hi="no big tank" s={82} hiAt={2.6} /> },
    { id: "h2", b: L(250, 320), at: h("On"), out: h("But") - 0.05, n: <Hd t={"Each is fed by\na small oxygen\ngenerator"} hi="small" s={80} hiAt={1.6} /> },
    { id: "n1", b: L(620, 130), at: h("twelve"), out: h("But") - 0.05, n: <Hd t="12 to 22 min" hi="12 to 22" s={104} hiAt={0.5} /> },
    { id: "s1", b: L(760, 46), at: h("just"), out: h("But") - 0.05, n: <Mono t="enough for one dive" s={34} /> },
    top("t1", "An hour to cross, minutes of air", h("But"), h("depressurized") - 0.35, "minutes"),
    { id: "br", b: [192, 340, 1536, 520], at: h("But") + 0.1, out: h("depressurized") - 0.35, n: <P.O2 a={h("But") + 0.3} b={h("can")} /> },
    top("t2", "The oxygen could run out first", h("depressurized") - 0.3, undefined, "run out", 3.2),
    { id: "tr", b: [192, 300, 1536, 660], at: h("depressurized") - 0.3, n: <P.Trapped at={h("trapped")} end={h("long", 1) + 0.3} /> }],

  [chip(8, "ONE ENGINE OUT"),
    { id: "h1", b: L(330, 220), at: 0.2, out: i("Airliners") - 0.05, n: <Hd t={"What if an\nengine fails?"} hi="engine fails?" s={88} hiAt={2.6} /> },
    { id: "p8", b: [860, 400, 868, 283], at: 0, out: i("Instead") - 0.05, in: "l", n: <Art n="plane8" sway={2} /> },
    { id: "h2", b: L(330, 220), at: i("Airliners"), out: i("but") - 0.05, n: <Hd t={"One engine is\nenough to fly"} hi="enough" s={84} hiAt={1.4} /> },
    { id: "h3", b: L(330, 220), at: i("but"), out: i("Instead") - 0.05, n: <Hd t={"But not at\n35,000 feet"} hi="35,000 feet" s={90} hiAt={1.8} /> },
    top("t1", "So the jet slowly sinks: a drift-down", i("Instead"), i("Among") - 0.05, "drift-down", 2.5),
    { id: "df", b: WIDE, at: i("Instead"), in: "fade", n: <P.Drift at={i("enters")} band={i("between")} heavy={i("lower", 1)} ridge={i("Himalayan")} warn={i("leave")} /> },
    top("t2", "Himalayan ridges reach that height", i("Among"), undefined, "reach", 1.6)],

  [chip(9, "INVISIBLE WAVES"),
    { id: "wa", b: [860, 330, 868, 482], at: 0, out: j("they") - 0.05, in: "pop", n: <Art n="waves" sway={0.4} /> },
    { id: "h1", b: L(330, 220), at: 0.2, out: j("When", 1) - 0.05, n: <Hd t={"Nothing broken,\nstill hostile"} hi="hostile" s={82} hiAt={3.6} /> },
    { id: "h2", b: L(330, 320), at: j("When", 1), out: j("they") - 0.05, n: <Hd t={"The jet stream\nhits a wall of\nmountains"} hi="hits a wall" s={82} hiAt={1.8} /> },
    { id: "wv", b: [860, 200, 868, 720], at: j("they"), in: "fade", n: <P.Waves curl={j("creating")} /> },
    { id: "h3", b: L(330, 320), at: j("they"), out: j("creating") - 0.05, n: <Hd t={"It bends up\nlike water over\na boulder"} hi="boulder" s={82} hiAt={1.7} /> },
    { id: "h4", b: L(330, 220), at: j("creating"), n: <Hd t={"Clear-air\nturbulence"} hi="turbulence" s={98} hiAt={2.8} /> },
    { id: "s4", b: L(590, 50), at: j("strike"), n: <Mono t="No clouds. No warning." s={38} /> }],

  [chip(10, "THE COLD"),
    { id: "th", b: [1000, 170, 728, 800], at: 0, in: "fade", n: <P.Thermo air={k("plunge") - 0.3} fuel={k("standard") + 1} wing={k("warmer") - 0.3} /> },
    { id: "wg", b: [192, 520, 748, 420], at: 0.1, in: "l", n: <Art n="wing" sway={0.4} /> },
    { id: "ht", b: [192, 500, 748, 440], at: k("speed"), out: k("But") + 0.4, in: "fade", on: ["wg"], n: <P.Heat at={k("speed")} w={748} h={440} /> },
    { id: "h1", b: [192, 220, 748, 200], at: 0.2, out: k("while") - 0.05, n: <Hd t={"Then there\nis the cold"} hi="cold" s={92} hiAt={0.9} /> },
    { id: "h2", b: [192, 220, 748, 200], at: k("while"), out: k("Fuel", 1) - 0.05, n: <Hd t={"Jet fuel can\nstart to freeze"} hi="freeze" s={90} hiAt={2} /> },
    { id: "h3", b: [192, 220, 748, 200], at: k("Fuel", 1), out: k("But") - 0.05, n: <Hd t={"Speed keeps\nthe wings warmer"} hi="warmer" s={86} hiAt={1.3} /> },
    { id: "h4", b: [192, 220, 748, 200], at: k("But"), n: <Hd t={"Still one more\nlimit to watch"} hi="one more limit" s={88} hiAt={2} /> }],

  [chip(11, "NOWHERE TO LAND"),
    top("t1", "If something goes wrong up here", 0.2, l("forces") - 0.05, "wrong"),
    { id: "c1", b: [192, 330, 472, 440], at: l("medical"), out: l("forces") - 0.05, in: "pop", n: <P.Sign k="med" c={CORAL} label="Medical" /> },
    { id: "c2", b: [724, 330, 472, 440], at: l("fire"), out: l("forces") - 0.05, in: "pop", n: <P.Sign k="fire" c={CORAL} label="Fire" /> },
    { id: "c3", b: [1256, 330, 472, 440], at: l("mechanical"), out: l("forces") - 0.05, in: "pop", n: <P.Sign k="gear" c={CORAL} label="Mechanical" /> },
    top("t2", "Europe has airports everywhere", l("forces"), l("Tibet") - 0.05, "everywhere"),
    { id: "eu", b: [192, 290, 738, 680], at: l("forces"), out: l("Large") - 0.05, in: "l", n: <G.EuropeMap w={738} h={680} at={l("forces") + 0.2} /> },
    top("t3", "Tibet has only a handful", l("Tibet"), l("Large") - 0.05, "a handful"),
    { id: "tm", b: [990, 290, 738, 680], at: l("Tibet"), out: l("Large") - 0.05, in: "r", n: <G.TibetMap w={738} h={680} at={l("Tibet") + 0.4} /> },
    top("t4", "A large jet needs a lot", l("Large"), l("Tibet", 1) - 0.05, "a lot"),
    { id: "n1", b: [192, 330, 472, 440], at: l("long"), out: l("Tibet", 1) - 0.05, in: "pop", n: <P.Sign k="run" c={INK} label="Long runway" sub="and a strong one" /> },
    { id: "n2", b: [724, 330, 472, 440], at: l("firefighting"), out: l("Tibet", 1) - 0.05, in: "pop", n: <P.Sign k="crew" c={CORAL} label="Fire crews" /> },
    { id: "n3", b: [1256, 330, 472, 440], at: l("maintenance") - 0.15, out: l("Tibet", 1) - 0.05, in: "pop", n: <P.Sign k="tool" c={DEEP} label="Maintenance" /> },
    top("t5", "New airports are opening", l("Tibet", 1), l("but") - 0.05, "New"),
    { id: "t2m", b: WIDE, at: l("Tibet", 1), in: "pop", n: <G.TibetMap w={1536} h={692} at={l("gained")} names cam={[89, 32.5, 24]} to={[89.5, 31.5, 34]} /> },
    top("t6", "But few suit a big long-haul jet", l("but"), undefined, "few")],

  [chip(12, "THIN-AIR RUNWAYS"),
    { id: "mp", b: R, at: 0, out: m("air") - 0.05, in: "pop", n: <G.Daocheng w={868} h={780} at={m("Daocheng")} /> },
    { id: "h1", b: L(330, 220), at: 0.2, out: m("sits") - 0.05, n: <Hd t={"The highest\nof them all"} hi="highest" s={92} hiAt={0.9} /> },
    { id: "n1", b: L(330, 180), at: m("sits"), out: m("air") - 0.05, n: <Num to={4411} at={m("forty-four")} d={1.4} suf=" m" s={150} c={RUST} /> },
    { id: "s1", b: L(520, 120), at: m("highest"), out: m("air") - 0.05, n: <Hd t={"The world's highest\ncivilian airport"} s={50} /> },
    top("t1", "Thin air gives less lift", m("air"), m("means") - 0.3, "less lift"),
    { id: "rc", b: [192, 330, 1536, 560], at: m("air") + 0.1, out: m("means") - 0.3, n: <P.Race at={m("jet")} fast={m("twenty-five")} /> },
    top("t2", "Faster landings, longer stops", m("means") - 0.25, undefined, "longer stops", 2.6),
    { id: "rw", b: [192, 330, 1536, 560], at: m("means") - 0.25, n: <P.Runway stop={m("stopping")} len={m("runway")} /> }],

  [chip(13, "THE RULE BOOK"),
    { id: "mp", b: R, at: 0, in: "pop", n: <G.Rules w={868} h={780} at={o("ETOPS")} esc={o("Separate")} branch={o("escape")} /> },
    { id: "h1", b: L(330, 220), at: 0.2, out: o("ETOPS") - 0.05, n: <Hd t={"Remote land\nhas strict rules"} hi="strict rules" s={82} hiAt={2.3} /> },
    { id: "h2", b: L(260, 120), at: o("ETOPS"), out: o("Separate") - 0.05, n: <Hd t="ETOPS" hi="ETOPS" s={130} /> },
    { id: "s2", b: L(420, 200), at: o("how"), out: o("Separate") - 0.05, n: <Hd t={"How far a twin jet\nmay be from a\nsuitable airport"} s={54} /> },
    { id: "s3", b: L(650, 96), at: o("suitable"), out: o("Separate") - 0.05, n: <Mono t={"Circles: about 60 minutes\non one engine"} s={32} /> },
    { id: "h3", b: L(260, 200), at: o("Separate"), out: o("airlines") - 0.05, n: <Hd t={"Oxygen and\nhigh ground"} hi="high ground" s={90} hiAt={1.6} /> },
    { id: "h4", b: L(260, 320), at: o("airlines"), n: <Hd t={"A way out from\nevery point on\nthe route"} hi="A way out" s={82} hiAt={1.2} /> }],

  [chip(14, "POSSIBLE, NOT EASY"),
    { id: "mp", b: R, at: 0, out: p("But") - 0.05, in: "pop", n: <G.Few w={868} h={780} at={0.3} /> },
    { id: "h1", b: L(330, 220), at: 0.15, out: p("But") - 0.05, n: <Hd t={"A few airlines\ndo cross"} hi="do cross" s={86} hiAt={1.1} /> },
    top("t1", "Mountains block radar and radio", p("But"), p("so") - 0.05, "block"),
    { id: "rd", b: WIDE, at: p("But"), out: p("They") - 0.05, in: "fade", n: <P.Radar block={p("block")} sat={p("rely")} /> },
    top("t2", "So they talk through satellites", p("so"), p("They") - 0.05, "satellites", 1.2),
    top("t3", "And they carry more", p("They"), p("For", 1) - 0.05, "more"),
    { id: "c1", b: [192, 330, 472, 440], at: p("extra"), out: p("For", 1) - 0.05, in: "pop", n: <P.Sign k="o2" c={DEEP} label="Extra oxygen" /> },
    { id: "c2", b: [724, 330, 472, 440], at: p("train"), out: p("For", 1) - 0.05, in: "pop", n: <P.Sign k="gear" c={AMBER} label="Special training" /> },
    { id: "c3", b: [1256, 330, 472, 440], at: p("escape"), out: p("For", 1) - 0.05, in: "pop", n: <P.Sign k="path" c={CORAL} label="Escape routes" /> },
    { id: "h9", b: L(330, 220), at: p("For", 1), n: <Hd t={"Too costly, too\ncomplicated"} hi="Too costly," s={82} hiAt={1.9} /> },
    { id: "mz", b: [860, 440, 868, 266], at: p("For", 1), in: "r", n: <Art n="plane3" flip sway={2} /> }],

  [chip(15, "THE LONG WAY ROUND"),
    top("t1", "So most airlines go around", 0.2, q("south") - 0.05, "around", 5),
    { id: "mp", b: WIDE, at: 0, out: q("But") - 0.05, in: "pop", n: <G.Around w={1536} h={692} red={q("draw")} s={q("south") - 0.4} n={q("north.") - 0.4} /> },
    top("t2", "South over India and Myanmar", q("south"), q("or") - 0.05, "South"),
    top("t3", "Or north through Central Asia", q("or"), q("It") - 0.05, "north"),
    top("t4", "Extra miles, a little more fuel", q("It"), q("But") - 0.05, "Extra miles,"),
    { id: "h5", b: [192, 280, 850, 340], at: q("But"), out: q("outrunning") - 0.05, n: <Hd t={"The shortest line\non a map is\nnever worth"} hi="shortest line" s={92} hiAt={1.2} /> },
    { id: "h6", b: [192, 280, 850, 340], at: q("outrunning"), n: <Hd t={"racing a\n15-minute\noxygen clock"} hi="15-minute" s={104} hiAt={0.8} /> },
    { id: "ck", b: [1108, 230, 620, 620], at: q("aviation"), in: "pop", n: <P.Dial15 at={q("outrunning") - 0.4} s={620} run={2.6} /> }],
];

/** closing card: logo, then the only Like & Subscribe in the film */
export const END = 3.6;
export const Finale: React.FC = () => { const { t } = useS(), s = Sp(t, 0.05), o = E(t, 0.7, 0.6); return <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 44, fontFamily: SANS }}><Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 430, height: 430, transform: `scale(${s})` }} /><div style={{ display: "flex", gap: 30, opacity: o, transform: `translateY(${(1 - o) * 30}px)` }}>{[["Like", INK], ["Subscribe", RUST]].map(([w, col]) => <div key={w} style={{ background: col, color: "#FFF", fontWeight: 900, fontSize: 54, padding: "18px 52px" }}>{w}</div>)}</div></div>; };
