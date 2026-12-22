import React from "react";
import { Img, staticFile } from "remotion";
import { SANS, SERIF, clamp01, keys, lerp, ramp, useT } from "../stepwell/theme";
import { AquiferCutaway3D, DRY, WET } from "./AquiferCutaway3D";
import { ChandBaori3DMonument } from "./ChandBaori3DMonument";
import { AU, Cinema, Dock, IVORY, Num, Panel, Scale } from "./Hud";
import { Stepwell3DWorld, waterYAt } from "./Stepwell3DWorld";
import { CUES } from "./cues";
import type { Key } from "./kit";

type S = React.FC<{ dur: number }>;
const TEAL = "#5FE3F5", HOT = "#FFA45C", RED = "#FF7B72", GREEN = "#4ADE9C";
export const FINALE = 3.4;

const S1: S = ({ dur }) => { const k = CUES[1]; const path: Key[] = [[0, [15, 21, 36], [0, -2, -18]], [8, [6, 13, 24], [0, -4, -20]], [k.inst, [0, 5.2, 9], [0, -5, -16]], [k.known, [0, 0.9, -4], [0, -7, -24]], [20.6, [0, -1.5, -11.4], [0, -9.5, -29]], [k.prec, [0, -6.7, -21.8], [0, -12.6, -41]], [28.2, [0, -11.8, -32.2], [0, -14, -47]], [dur, [0, -12.6, -36.4], [0, -13.4, -48]]];
  return <Cinema dur={dur} world={<Stepwell3DWorld cameraMode="plunge" waterLevel={0.45} path={path} />}>
    <Dock c="tl"><Panel at={0.4} out={k.inst - 0.3} k="INDIA'S SUBTERRANEAN WATER ENGINEERING" v={<>THE LOST GEOMETRY OF<br />ANCIENT STEPWELLS</>} size={50} /><Panel at={k.inst} out={k.known - 0.2} k="CARVED INTO THE EARTH" v="UPSIDE-DOWN TEMPLES" size={46} /><Panel at={k.known} k="KNOWN AS" v="VAVS & BAOLIS" size={46} /></Dock>
    <Dock c="bl"><Panel at={k.rain} out={k.build} k="MONSOON" v="A few weeks a year" size={34} color={TEAL} /><Panel at={k.soar} out={k.inst - 0.3} k="SUMMER PEAK" v={<Num at={k.soar} dur={k.heat + 0.8 - k.soar} from={28} to={45} suf="°C +" />} size={56} color={HOT} />
      <Panel at={k.frac} k="01" v="Sacred fractal geometry" size={30} /><Panel at={k.seis} k="02" v="Seismic engineering" size={30} /><Panel at={k.prec} k="03" v="Precision hydrology" size={30} /></Dock></Cinema>; };

const S2: S = ({ dur }) => { const { t } = useT(), k = CUES[2], sw = t > k.table ? 0.5 - 0.5 * Math.cos((t - k.table - 0.2) * 1.55) : 0, wy = t < k.table ? keys(t, [[0, -12], [k.nine, -12], [k.june, DRY], [k.tor, DRY], [k.table, WET]]) : lerp(WET, DRY, sw), rain = t < k.table ? ramp(t, k.june + 0.2, 1) : clamp01(1 - sw * 1.6);
  const path: Key[] = [[0, [-24, 13, 36], [0, -7, -6]], [k.nine, [-16, 7, 33], [0, -8, -6]], [k.june, [-4, 5, 30], [0, -8, -5]], [k.table, [13, 9, 34], [0, -7, -5]], [dur, [22, 6, 37], [0, -9.5, -5]]], wet = rain > 0.5;
  return <Cinema dur={dur} world={<AquiferCutaway3D waterY={wy} rain={rain} path={path} />}>
    <Dock c="tl"><Panel at={0.4} out={k.nine - 0.2} k="THE PROBLEM" v="A VIOLENT RHYTHM" size={46} /><Panel at={k.nine} k={wet ? "JUNE – SEPTEMBER" : "9 MONTHS OF THE YEAR"} v={wet ? "MONSOON CLOUDBURST" : "DRY HEAT · 45°C +"} size={44} color={wet ? TEAL : HOT} dot={wet ? "#22D3EE" : "#FF8A3D"} /></Dock>
    <Dock c="bl"><Panel at={k.guj} out={k.june} k="SEMI-ARID WEST" v="Gujarat · Rajasthan" size={34} /><Panel at={k.dry} out={k.june} k="RIVERBEDS" v="Bone-dry" size={34} color={HOT} /><Panel at={k.dump} k="IN A MATTER OF WEEKS" v="A full year's rain" size={36} color={TEAL} /><Panel at={k.twenty} k="WATER TABLE SWING" v={<Num at={k.twenty} dur={1} to={20} pre="±" suf=" METERS" />} size={60} /></Dock>
    <Scale at={1} v={(WET - wy) / (WET - DRY) * 0.86 + 0.07} top="HIGH" bottom="LOW" label="WATER" /></Cinema>; };

const S3: S = ({ dur }) => { const k = CUES[3]; const path: Key[] = [[0, [-32, 15, 6], [0, -5, -22]], [k.pond, [-18, 14, 24], [0, -5, -18]], [k.years, [6, 13, 25], [0, -6, -18]], [k.up, [15, 10, 4], [0, -9, -26]], [k.seven, [11, 6.5, -25], [-0.5, -12, -42]], [dur, [5, 1.5, -36], [-1, -15.2, -45]]];
  return <Cinema dur={dur} world={<Stepwell3DWorld cameraMode="orbit" waterLevel={0.4} path={path} />}>
    <Dock c="tl"><Panel at={0.4} out={k.years - 0.2} k="WHY NOT AN ORDINARY WELL?" v="IT CANNOT SCALE" size={46} /><Panel at={k.years} out={k.exc - 0.2} k="OVER 1,500 YEARS AGO" v="THE BUILDING, FLIPPED" size={46} /><Panel at={k.exc} k="STEPPED CORRIDOR" v="7 STORIES DEEP" size={50} /></Dock>
    <Dock c="bl"><Panel at={k.hund} out={k.years - 0.2} k="NARROW SHAFT" v="One bucket at a time" size={34} color={RED} dot="#EF4444" /><Panel at={k.pond} out={k.years - 0.2} k="SURFACE POND" v="Lost to the desert sun" size={34} color={RED} dot="#EF4444" /><Panel at={k.up} k="SHADED RESERVOIR" v="Zero surface evaporation" size={34} color={GREEN} dot="#10B981" /><Panel at={k.seven} k="REACHES" v="Straight down to the aquifer" size={34} color={TEAL} dot="#22D3EE" /></Dock></Cinema>; };

const S4: S = ({ dur }) => { const { t } = useT(), k = CUES[4], wy = keys(t, [[0, WET], [k.drop, WET], [k.vill, -7], [k.edge, -10.6], [k.draw, -15.2], [k.sim + 0.4, -15.2], [dur, -9.8]]), lvl = Math.max(1, Math.min(7, Math.floor(-wy / 2.6) + 1));
  const path: Key[] = [[0, [16, 8, 30], [0, -6, -6]], [k.cross, [6, 4, 21], [0, -5, -8]], [k.drop, [-5, 2, 20], [0, -7, -7]], [k.edge, [-8, -3, 17], [2, -10, -6]], [k.sim, [2, -5, 17], [0, -13, -6]], [dur, [8, 4, 29], [0, -10, -6]]];
  return <Cinema dur={dur} world={<AquiferCutaway3D waterY={wy} showStepMarkers path={path} />}>
    <Dock c="tl"><Panel at={0.4} out={k.drop - 0.2} k="CROSS-SECTION" v="WHY SO MANY STAIRS?" size={46} /><Panel at={k.drop} out={k.sim - 0.2} k="DRY MONTHS" v="WATER DROPS, PEOPLE FOLLOW" size={42} /><Panel at={k.sim} k="THE RESULT" v={<>DYNAMIC ACCESS AT<br />EVERY WATER LEVEL</>} size={44} /></Dock>
    <Dock c="bl"><Panel at={k.cross} out={k.vill} k="CRISSCROSSING STAIRS" v="Not just decorative" size={34} /><Panel at={k.vill} k="WATER'S EDGE" v={`Terrace ${lvl} of 7`} size={48} color="#FFC861" dot="#FFB020" /><Panel at={k.doz} k="AT THE SAME TIME" v="Draw · Wash · Gather" size={34} color={TEAL} /></Dock>
    <Scale at={1} v={-wy / 18.2} top="GROUND" bottom="AQUIFER" label={`T${lvl}`} color="#FFC861" /></Cinema>; };

const S5: S = ({ dur }) => { const { t } = useT(), k = CUES[5]; const path: Key[] = [[0, [22, 8, 35], [0, -8, -5]], [k.inw, [10, 1, 33], [0, -9, -4]], [k.solid, [0, -4, 31], [0, -9.5, -3]], [k.latt, [-7, -5, 27], [-1, -10, -3]], [k.butt, [-11, -3, 31], [-1.5, -11, -3]], [dur, [0, 0, 37], [-1, -11, -3]]];
  return <Cinema dur={dur} world={<AquiferCutaway3D showSeismicVectors waterY={keys(t, [[0, -16], [k.mon, -16], [k.solid, -12.5], [dur, -14.5]])} rain={ramp(t, k.mon, 0.8) * (1 - ramp(t, k.latt - 0.5, 1))} at={{ soil: k.inw - 0.5, lattice: k.latt - 0.3, out: k.out, quake: k.seis }} path={path} />}>
    <Dock c="tl"><Panel at={0.4} out={k.latt - 0.2} k="STRUCTURAL ENGINEERING" v="WHAT STOPS IT CAVING IN?" size={44} /><Panel at={k.latt} k="PILLARS · CROSS-BEAMS · TERRACES" v="3D STONE LATTICE" size={50} /></Dock>
    <Dock c="bl"><Panel at={k.thirty} k="INWARD LOAD" v="30 m soil pressure" size={42} color={RED} dot="#EF4444" sub={t > k.mon && t < k.latt ? "heavier once monsoon rain saturates it" : undefined} /><Panel at={k.solid} out={k.latt} k="A HEAVY SOLID WALL" v="Could crack under pressure" size={32} /><Panel at={k.butt} k="OUTWARD RESISTANCE" v="Internal stone buttresses" size={36} color={GREEN} dot="#10B981" /><Panel at={k.seis} k="IN AN EARTHQUAKE" v="Seismic shock absorber" size={38} color="#FFC861" /></Dock></Cinema>; };

const S6: S = ({ dur }) => { const k = CUES[6]; const path: Key[] = [[0, [7, -11, 5], [-5, -14, -20]], [k.built, [-1, -13, 6], [2, -15, -20]], [k.plunge + 1.4, [-3, -21, 5.5], [0, -27, -8]], [k.stor + 1, [-5, -12, 9], [3, -14, -16]], [k.steps, [2, 1, 14], [0, -14, -12]], [k.hyp + 0.6, [1, 30, 5], [0, -16, -1.5]], [k.res, [10, 33, 21], [0, -14, -3]], [dur, [17, 25, 35], [-1, -11, -5]]];
  return <Cinema dur={dur} world={<ChandBaori3DMonument path={path} />}>
    <Dock c="tl"><Panel at={0.4} k="ABHANERI, RAJASTHAN" v="CHAND BAORI" size={56} sub="8th – 9th century" /></Dock>
    <Dock c="tr"><Panel right at={k.plunge} k="DEPTH" v={<Num at={k.plunge} to={30} suf=" METERS" />} sub="about 100 feet" size={46} color={TEAL} /><Panel right at={k.stor} k="LEVELS" v={<Num at={k.stor} dur={0.9} to={13} suf=" STORIES" />} size={46} /></Dock>
    <Dock c="bl"><Panel at={k.walls} out={k.hyp - 0.2} k="STAIRS ON" v="3 walls" size={36} /><Panel at={k.steps} k="SYMMETRICAL DOUBLE-FLIGHT" v={<Num at={k.steps} dur={1.8} to={3500} suf=" STEPS" />} size={56} color="#FFD36B" /></Dock></Cinema>; };

const S7: S = ({ dur }) => { const { t } = useT(), k = CUES[7]; const path: Key[] = [[0, [5, 6, 17], [0, -2, -12]], [k.queen, [0, 1.6, 2], [0, -5, -16]], [k.com, [-1.2, -1.3, -10], [-3, -6, -24]], [k.husb, [-2.4, -3.4, -14.8], [-8, -5.2, -22]], [k.seven, [-0.8, -5.6, -18.8], [0, -10, -36]], [k.terr, [1, -6.8, -22], [4.5, -9.6, -34]], [k.axis, [0, -10, -27.6], [0, -11.8, -47]], [k.five + 1, [0, -11.5, -34], [0, -9.2, -48]], [dur, [2.2, -10.6, -38.6], [-1.5, -7.4, -48]]];
  return <Cinema dur={dur} world={<Stepwell3DWorld cameraMode="plunge" waterLevel={0.55} path={path} sun={[-12, 40, 26]} />}>
    <Dock c="tl"><Panel at={0.4} k="THE QUEEN'S STEPWELL" v="RANI KI VAV" size={56} sub={t > k.cent ? "11th century · Patan, Gujarat" : undefined} /><Panel at={k.un} out={k.seven} k="INSCRIBED SITE" v="UNESCO World Heritage" size={34} color="#FFD36B" /></Dock>
    <Dock c="bl"><Panel at={k.com} out={k.terr - 0.2} k="COMMISSIONED BY" v="Queen Udayamati" size={38} sub={t > k.husb ? "in memory of her husband" : undefined} /><Panel at={k.seven} out={k.five} k="ENGINEERED AS" v="A 7-story temple" size={36} /><Panel at={k.axis} out={k.five} k="ALIGNMENT" v="East — West axis" size={36} color={TEAL} /><Panel at={k.five} k="LOAD-BEARING WALLS CARRY" v={<Num at={k.five} dur={1.8} to={500} suf="+ SCULPTURES" />} size={48} color="#FFD36B" /></Dock></Cinema>; };

const S8: S = ({ dur }) => { const { t } = useT(), k = CUES[8], v = keys(t, [[k.peak, 45], [k.drop, 45], [k.hot, 44], [k.cools, 42], [k.five + 1, 39]]); const path: Key[] = [[0, [10, 8, -26], [0, -8, -41]], [k.drop, [6.5, 5, -34.5], [-0.5, -10, -43]], [k.gw, [3.5, -4, -34.8], [-1.5, -13, -44]], [k.hot + 0.5, [-3.2, -7, -35], [1, -10.5, -46]], [k.micro, [-3.2, -12.2, -35.2], [1.4, -11.6, -47]], [dur, [2.6, -12.9, -36], [-1.2, -11.2, -47]]];
  return <Cinema dur={dur} world={<Stepwell3DWorld cameraMode="orbit" waterLevel={0.4} showThermalParticles path={path} />}>
    <Dock c="tl"><Panel at={0.4} out={k.micro - 0.2} k="PEAK SUMMER" v="STEP INSIDE" size={48} /><Panel at={k.micro} k="THERMAL MICROCLIMATE" v={<>NATURAL<br />AIR CONDITIONING</>} size={44} /></Dock>
    <Dock c="tr"><Panel right at={k.peak} k="AIR TEMPERATURE" v={`${v.toFixed(1)}°C`} size={78} color={v > 42.5 ? HOT : v > 40.5 ? "#FFD98A" : TEAL} /></Dock>
    <Dock c="bl"><Panel at={k.dense} out={k.hot} k="DENSE STONE" v="Absorbs heat slowly" size={34} /><Panel at={k.gw} out={k.five} k="SHADED SHAFT" v="Cool groundwater below" size={34} color={TEAL} /><Panel at={k.hot} out={k.five} k="45°C SURFACE AIR" v="Sinks and cools" size={36} color={HOT} dot="#FF8A3D" /><Panel at={k.five} k="45°C SURFACE → 39°C GALLERY" v="−5 to −6°C" size={60} color={TEAL} /></Dock></Cinema>; };

const S9: S = ({ dur }) => { const { t } = useT(), k = CUES[9]; const path: Key[] = [[0, [26, 14, 35], [0, -6, -6]], [k.cat, [22, 7, 19], [11, -1, -5]], [k.silt + 1.6, [16.5, 5, 13], [12.5, -0.2, -3]], [k.shaft + 0.6, [8, 3, 23], [1, -6, -5]], [k.perc, [-2, -3, 32], [0, -8, -3]], [dur, [-13, 4, 38], [0, -8, -4]]];
  return <Cinema dur={dur} world={<AquiferCutaway3D showWatershedRecharge waterY={keys(t, [[0, -14], [k.shaft, -14], [dur, -7.5]])} rain={ramp(t, 0.8, 1) * (1 - ramp(t, k.clean, 1.4))} at={{ channel: k.cat - 0.4, basin: k.silt - 0.3, shaft: k.shaft - 0.4, perc: k.perc - 0.2, village: k.rech - 0.6 }} path={path} />}>
    <Dock c="tl"><Panel at={0.4} out={k.perc - 0.2} k="MORE THAN A WELL" v="A WATERSHED MACHINE" size={46} /><Panel at={k.perc} k="SILT FILTRATION +" v="AQUIFER RECHARGE" size={50} color={TEAL} /></Dock>
    <Dock c="bl"><Panel at={k.cat} out={k.perc - 0.2} k="1 · CATCHMENT" v="Stone channels" size={34} /><Panel at={k.silt} out={k.perc - 0.2} k="2 · FILTRATION" v="Silt-settling basins" size={34} color="#E8B98A" /><Panel at={k.perc} k="3 · RECHARGE" v="Clean water into the ground" size={34} color={TEAL} /><Panel at={k.vill} k="ACROSS THE VILLAGE" v="Wells refill" size={34} color={TEAL} /></Dock></Cinema>; };

const S10: S = ({ dur }) => { const { t } = useT(), k = CUES[10]; const path: Key[] = [[0, [1.5, 2.2, 1], [0, -7, -18]], [k.col, [0.3, -0.6, -7.4], [0, -8, -22]], [k.seal, [-0.5, -3.6, -14.6], [0.5, -11, -30]], [k.elec + 1, [0.4, -6.4, -20.6], [0, -13, -36]], [k.thou, [0, -9.7, -26.4], [0, -14.4, -43]], [dur, [0, -11.8, -32], [0, -14.6, -47]]];
  return <Cinema dur={dur} dark={0.0 + 0.1 * ramp(t, k.seal, 2)} world={<div style={{ position: "absolute", inset: 0, filter: "saturate(0.55) contrast(1.04)" }}><Stepwell3DWorld cameraMode="silt" waterLevel={0.15} path={path} /></div>}>
    <Dock c="tl"><Panel at={0.4} k="19th – 20th CENTURY" v={t < k.elec ? "A CENTURY OF NEGLECT" : "COLONIAL CLOSURES & BOREWELLS"} size={42} /></Dock>
    <Dock c="bl"><Panel at={k.col} out={k.thou} k="COLONIAL ERA" v={t > k.uns ? "Declared unsanitary" : "British administrators"} size={36} sub={t > k.seal ? "many sealed off" : undefined} /><Panel at={k.elec} out={k.thou} k="THEN CAME" v="Electric borewells" size={36} sub={t > k.piped ? "and piped municipal water" : undefined} /><Panel at={k.thou} k="LEFT BEHIND" v="THOUSANDS ABANDONED" size={46} color="#E8B98A" sub={t > k.garb ? "silt, garbage, collapsing masonry" : undefined} /></Dock></Cinema>; };

const S11: S = ({ dur }) => { const { t } = useT(), k = CUES[11], lv = keys(t, [[0, 0.3], [k.desilt, 0.3], [dur, 0.8]]); const path: Key[] = [[0, [0, -13.0, -34.8], [0, -13.4, -47]], [k.rev, [1.2, -11, -35.2], [-0.4, -12, -47]], [k.desilt, [-2, -7.2, -35.4], [0.6, -12, -46]], [k.rec, [2.4, 1.4, -35], [-0.4, -11, -43]], [k.mil, [8, 7, -24], [0, -9, -38]], [dur, [16, 14, -6], [0, -6, -30]]];
  const city = (n: string, a: number) => t > a && <span style={{ opacity: ramp(t, a, 0.4) }}><span style={{ color: AU }}>◆</span> {n}<br /></span>;
  return <Cinema dur={dur} world={<Stepwell3DWorld cameraMode="ascend" waterLevel={lv} path={path} />}>
    <Dock c="tl"><Panel at={0.4} out={k.rev - 0.2} k="TODAY" v="CITIES ARE RUNNING DRY" size={44} sub={t > k.dep ? "severe groundwater depletion" : undefined} /><Panel at={k.rev} k="ACROSS INDIA" v="THE REVIVAL" size={52} color={TEAL} /></Dock>
    <Dock c="tr"><Panel right at={k.jod} k="RESTORED" size={36} v={<>{city("Jodhpur", k.jod)}{city("Delhi", k.del)}{city("Jaipur", k.jai)}{city("Ahmedabad", k.ahm)}</>} /></Dock>
    <Dock c="bl"><Panel at={k.arch} out={k.rec} k="ARCHITECTS · HYDROLOGISTS · COMMUNITIES" v={t > k.desilt ? "Desilt and restore" : "Working together"} size={36} /><Panel at={k.rec} k="ANCIENT CATCHMENT CHANNELS" v="Reconnected" size={36} /><Panel at={k.mil} k="MONSOON RAIN CAPTURED" v="MILLIONS OF LITERS" size={48} color={TEAL} sub={t > k.rep ? "refilling urban water tables" : undefined} /></Dock></Cinema>; };

const S12: S = ({ dur }) => { const { t } = useT(), k = CUES[12], fin = dur - FINALE; const path: Key[] = [[0, [0, -11.2, -35], [0, -12.2, -47]], [k.flood, [0.6, -5.2, -35.4], [0, -10.6, -47]], [k.cool, [0, 4.5, -32], [0, -8, -45]], [k.smart, [0, 9, -4], [0, -2.5, -32]], [fin, [0, 14, 24], [0, 4, -30]], [dur, [0, 17, 37], [0, 9.5, -30]]];
  return <Cinema dur={dur} hudOut={fin - 0.4} hideLogo={fin} dark={0.42 * ramp(t, fin - 0.2, 0.8)} world={<Stepwell3DWorld cameraMode="ascend" waterLevel={0.7} path={path} sunset />}>
    <Dock c="tl"><Panel at={0.4} out={k.thou - 0.2} k="MODERN SUSTAINABLE ARCHITECTURE" v="THE GEOMETRY RETURNS" size={44} /><Panel at={k.thou} k="INDIA'S INVERTED TEMPLES" v="A LESSON IN STONE" size={46} /></Dock>
    <Dock c="bl"><Panel at={k.terr} out={k.smart} k="EVERY DAY" v="Terraced public plazas" size={34} /><Panel at={k.flood} out={k.smart} k="EXTREME CLOUDBURST" v="Flood-retention basins" size={34} color={TEAL} /><Panel at={k.cool} out={k.smart} k="HEATWAVE" v="Cool microclimates" size={34} color={HOT} /><Panel at={k.smart} k="HARSH CLIMATE" v="The smartest way to survive" size={36} /></Dock>
  </Cinema>; };
const Finale: React.FC<{ dur: number }> = ({ dur }) => { const { t } = useT(), a = dur - FINALE, e = a + 1.1; if (t < a) return null; return <div style={{ position: "absolute", inset: 0 }}>
  <div style={{ position: "absolute", left: 160, right: 160, top: 330, textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontSize: 86, lineHeight: 1.24, color: "#FFFFFF", textShadow: "0 4px 30px rgba(0,0,0,0.65)", opacity: ramp(t, a, 0.5), transform: `translateY(${(1 - ramp(t, a, 0.6)) * 24}px)` }}>Don’t Conquer Nature —<br /><span style={{ color: "#F0C94F" }}>Carve a Space That Works With It.</span><div style={{ height: 2, background: AU, margin: "30px auto 0", width: 760 * ramp(t, a + 0.4, 0.8) }} /></div>
  <div style={{ position: "absolute", left: 0, right: 0, top: 690, display: "flex", justifyContent: "center", alignItems: "center", gap: 28, opacity: ramp(t, e, 0.4) }}><div style={{ width: 132, height: 132, borderRadius: "50%", background: "#FFF", display: "flex", alignItems: "center", justifyContent: "center", border: `2px solid ${AU}` }}><Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 120, height: 120 }} /></div><div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 48, color: IVORY, textShadow: "0 2px 16px rgba(0,0,0,0.7)" }}>LIKE &amp; <span style={{ background: "#DC2626", padding: "2px 18px", borderRadius: 8 }}>SUBSCRIBE</span></div></div>
  <div style={{ position: "absolute", inset: 0, background: "#000", opacity: ramp(t, dur - 0.5, 0.46) }} /></div>; };
const S12Full: S = ({ dur }) => <><S12 dur={dur} /><Finale dur={dur} /></>;
export const SCENES = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12Full];
export { waterYAt };
