import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile } from "remotion";
import { useClock } from "./components";
import { SCENES } from "./data_long";
import { DioramaScene } from "./long/DioramaScene";
import { BotanicalCallout } from "./long/BotanicalCallout";
import { HighlighterText } from "./long/HighlighterText";
import { StatPill } from "./long/StatPill";
import { TimelineProgress } from "./long/TimelineProgress";
import {
  BlueprintDivider, Counter, FailMark, FieldCard, Flash, FlowLines, MagnifierRing, Pin, PressArrow, PulseRings, Rain, SpanRuler, Stamp, Tag, TitleBanner,
} from "./long/Kit";
import { CANVAS, CARD, EMERALD, INK, OCHRE, RUST, SAGE, SANS, SERIF, clamp01, ramp } from "./long/theme";

/* ── The Living Root Bridges of Meghalaya: Bio-Engineering That Outlasts Steel — 9:30 long-form cut ──
   15 paper-diorama plates (p01–p15), each breathing 1.0 → 1.04, with botanical overlays.
   Scene slots (seconds) are fixed by the brief; every <Sequence> matches them exactly. */

export const LONG_SLOTS = [0, 40, 85, 135, 175, 220, 265, 300, 345, 385, 420, 460, 495, 520, 545, 570];
export const longDur = (n: number) => LONG_SLOTS[n] - LONG_SLOTS[n - 1];
const useW = (n: number) => {
  const ws = SCENES[n - 1].words;
  const norm = (s: string) => s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9-]/g, "");
  return (tok: string, k = 0, fb = 1) => {
    const m = ws.filter((x) => norm(x.w).startsWith(norm(tok)));
    return m[k] ? m[k].s : m.length ? m[m.length - 1].s : fb;
  };
};
/** shows children only from time `at` */
const From: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const { t } = useClock();
  return t >= at ? <>{children}</> : null;
};
const X = (fx: number) => fx * 1920;
const Y = (fy: number) => fy * 1080;

/* 1 · The Hook — Modern Engineering's Losing Battle (0:00–0:40) */
export const Long01: React.FC = () => {
  const w = useW(1);
  return (
    <DioramaScene n={1} dur={40} storm={2.6}>
      <Rain x0={X(0.12)} x1={X(0.9)} y0={Y(0.05)} y1={Y(0.8)} opacity={0.4} />
      <Flash times={[1.0, 9.9, 27.0]} />
      <Tag at={w("steel")} x={80} y={56} color={RUST} out={23.5}>Steel rusts</Tag>
      <BotanicalCallout at={w("steel") + 0.2} from={[300, 120]} to={[X(0.215), Y(0.36)]} color={RUST} out={23.5} />
      <Tag at={w("concrete")} x={1840} y={56} color={RUST} align="right" rot={1} out={23.5}>Concrete cracks</Tag>
      <BotanicalCallout at={w("concrete") + 0.2} from={[1660, 120]} to={[X(0.72), Y(0.66)]} color={RUST} curl={-0.18} out={23.5} />
      <Tag at={w("heavy")} x={960} y={966} align="center" color={SAGE} out={23.5}>Monsoon rain washes foundations away</Tag>
      <Stamp at={12} x={960} y={470} lines={["MODERN BRIDGE LIFESPAN", "50–75 YEARS"]} size={84} out={25.4} />
      <Tag at={w("maintenance") - 0.6} x={80} y={150} serif={false} size={24} color={SAGE} out={23.5} rot={0.5}>Fix: regular maintenance + thick paint</Tag>
      <FailMark at={w("obliterates")} x={960} y={420} s={1.4} />
      <Tag at={w("kah-see")} x={960} y={56} align="center" color={EMERALD}>Khasi &amp; Jaintia communities · Meghalaya</Tag>
      <TitleBanner at={26} y={738} title="The Living Root Bridges of Meghalaya" sub={<>Bio-Engineering That <span style={{ color: INK }}><HighlighterText at={w("growing")}>Outlasts Steel</HighlighterText></span></>} />
    </DioramaScene>
  );
};

/* 2 · The Wettest Place on Earth (0:40–1:25) */
export const Long02: React.FC = () => {
  const w = useW(2);
  const cnt = w("eleven") - 0.3;
  return (
    <DioramaScene n={2} dur={45} s0={1.0} s1={1.06} origin={[0.54, 0.68]}>
      <Rain x0={X(0.45)} x1={X(0.64)} y0={Y(0.66)} y1={Y(0.8)} n={30} opacity={0.55} />
      <Tag at={1.0} x={960} y={60} align="center" size={34}>Meghalaya · Northeast India</Tag>
      <FieldCard at={w("abode") - 0.3} x={70} y={150} w={520} from="left" kicker="Meaning of the name" title={<i>“the abode of clouds”</i>} titleSize={44} out={w("es-carp") - 0.5} />
      <FlowLines at={w("bengal")} paths={[[760, 1040, 880, 930, 990, 800], [1060, 1050, 1060, 950, 1070, 815], [1380, 1040, 1270, 930, 1160, 805]]} color={EMERALD} />
      <Tag at={w("bengal") + 0.4} x={300} y={980} color={EMERALD} out={cnt - 0.6}>Bay of Bengal monsoon winds →</Tag>
      <MagnifierRing at={w("slam")} x={1030} y={720} r={120} handle={false} color={OCHRE} out={w("dump") + 6} />
      <Tag at={w("es-carp")} x={1360} y={470} color={EMERALD} out={w("dump") + 6}>Steep southern escarpment</Tag>
      <BotanicalCallout at={w("es-carp") + 0.3} from={[1420, 525]} to={[1130, 690]} curl={0.25} out={w("dump") + 6} />
      <Pin at={w("es-carp") + 1.4} x={960} y={690} label="Mawsynram" side="left" />
      <Pin at={w("es-carp") + 2.2} x={1100} y={675} label="Sohra" sub="(Cherrapunji)" />
      <FieldCard at={cnt} x={80} y={760} w={660} from="left" kicker="Annual rainfall" titleSize={30}
        title={<span style={{ display: "flex", alignItems: "baseline", gap: 12 }}><Counter at={cnt + 0.2} to={11871} dur={3.2} size={92} color={EMERALD} /><span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 38, color: INK }}>mm / year</span></span>}
        body={<From at={w("ten") - 0.2}><span style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 28, color: INK }}><HighlighterText at={w("ten")}>10x the annual rainfall of London or Seattle</HighlighterText></span></From>} />
      <RainBars at={w("ten") + 2.4} />
    </DioramaScene>
  );
};
/** tiny comparison bars London / Seattle / Meghalaya, popping in after the 10x line */
const RainBars: React.FC<{ at: number }> = ({ at }) => {
  const { t } = useClock();
  if (t < at) return null;
  const rows: [string, number, string][] = [["London", 600, SAGE], ["Seattle", 950, SAGE], ["Meghalaya", 11871, EMERALD]];
  return (
    <div style={{ position: "absolute", left: 790, top: 820, width: 520, background: "rgba(249,247,241,0.92)", padding: "14px 20px", boxShadow: "0 8px 20px rgba(0,0,0,0.22)", opacity: ramp(t, at, 0.5) }}>
      {rows.map(([name, v, c], i) => {
        const p = ramp(t, at + 0.2 + i * 0.35, 1.0);
        return (
          <div key={name} style={{ display: "flex", alignItems: "center", gap: 10, height: 40 }}>
            <span style={{ width: 130, fontFamily: SANS, fontWeight: 600, fontSize: 20, color: INK }}>{name}</span>
            <div style={{ height: 18, width: Math.max(4, (v / 11871) * 280 * p), background: c, borderRadius: 9 }} />
            <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 18, color: INK, opacity: p }}>{v.toLocaleString("en-US")} mm</span>
          </div>
        );
      })}
    </div>
  );
};

/* 3 · Why Steel and Concrete Fail Here (1:25–2:15) */
export const Long03: React.FC = () => {
  const w = useW(3);
  return (
    <DioramaScene n={3} dur={50}>
      <BlueprintDivider at={1.2} x={960} />
      <Tag at={w("vertical")} x={960} y={44} align="center" size={30}>Vertical gorges · calm streams → torrents in minutes</Tag>
      <FlowLines at={w("vertical") + 3} paths={[[110, 820, 450, 780, 860, 830], [130, 900, 480, 870, 860, 920]]} color={CARD} width={5} speed={160} />
      <Tag at={w("nightmare") - 0.2} x={1880} y={150} align="right" color={RUST} serif={false} size={24} out={w("flash") - 0.4}>A civil engineer’s nightmare</Tag>
      <FieldCard at={w("flash")} x={70} y={808} w={600} from="left" accent={RUST} kicker="Failure mode 01" titleSize={36} title={<>Concrete: Flash-Flood Undercutting</>} />
      <BotanicalCallout at={w("flash") + 0.5} from={[470, 812]} to={[X(0.21), Y(0.66)]} color={RUST} curl={0.2} />
      <FieldCard at={w("humidity")} x={1040} y={808} w={600} from="right" accent={RUST} kicker="Failure mode 02" titleSize={36} title={<>Steel: Extreme Humidity Corrosion</>} />
      <BotanicalCallout at={w("humidity") + 0.5} from={[1500, 812]} to={[X(0.88), Y(0.34)]} color={RUST} curl={-0.2} />
      <Tag at={w("wooden")} x={1040} y={150} color={RUST} serif={false} size={24} rot={0.6}>Wooden planks: rot within one monsoon</Tag>
      <BotanicalCallout at={w("wooden") + 0.4} from={[1250, 205]} to={[X(0.62), Y(0.5)]} color={RUST} curl={0.15} />
      <Stamp at={33} x={960} y={470} lines={["RIGID STRUCTURES FAIL"]} size={92} rot={-6} />
      <FailMark at={w("tear")} x={X(0.22)} y={Y(0.42)} />
      <FailMark at={w("tear") + 0.5} x={X(0.82)} y={Y(0.28)} />
      <PulseRings at={w("tear") + 3} x={960} y={470} r={360} rx={1.8} color={RUST} period={2.4} />
    </DioramaScene>
  );
};

/* 4 · Meet the Ficus Elastica (2:15–2:55) */
const ROOTS = [0.352, 0.4, 0.563, 0.61, 0.66];
export const Long04: React.FC = () => {
  const w = useW(4);
  const aer = w("aerial");
  return (
    <DioramaScene n={4} dur={40} origin={[0.5, 0.6]}>
      <FieldCard at={1.4} x={1460} y={84} w={410} from="right" kicker="Field guide · No. 04" italic title="Ficus elastica" titleSize={52}
        sub={<HighlighterText at={w("rubber")}>Indian Rubber Fig</HighlighterText>} body={<>Family Moraceae · aerial-rooting fig of the Khasi Hills</>} />
      <Tag at={w("realized") + 3.5} x={960} y={985} align="center" color={EMERALD} out={aer - 0.5}>Already growing on the riverbanks</Tag>
      <Tag at={w("unlike")} x={70} y={250} color={SAGE} serif={false} size={24} out={aer + 6}>Ordinary trees: roots hidden underground</Tag>
      {ROOTS.map((fx, i) => (
        <BotanicalCallout key={fx} at={aer + i * 0.45} from={[X(fx), Y(0.46)]} to={[X(fx) + (i % 2 ? 8 : -8), Y(0.85)]} curl={0.05} dur={1.8} leaves={3} width={5} />
      ))}
      <Tag at={aer + 0.3} x={70} y={520} size={34}>Secondary <i>aerial</i> roots</Tag>
      <BotanicalCallout at={aer + 0.7} from={[440, 600]} to={[X(0.352) - 6, Y(0.6)]} curl={0.2} leaves={1} />
      <PressArrow at={w("water")} x={X(0.4)} y={Y(0.78)} len={60} />
      <PressArrow at={w("water") + 0.3} x={X(0.61)} y={Y(0.78)} len={60} phase={0.4} />
      <Tag at={w("water") + 0.2} x={960} y={985} align="center" color={EMERALD}>Reaching down for water &amp; nutrients</Tag>
    </DioramaScene>
  );
};

/* 5 · The Betel Nut Scaffolding (2:55–3:40) */
export const Long05: React.FC = () => {
  const w = useW(5);
  const card = w("betel");
  return (
    <DioramaScene n={5} dur={45} origin={[0.45, 0.55]}>
      <Tag at={w("hijack")} x={1860} y={90} align="right" color={EMERALD} out={card - 0.5}>Hijacking a natural growth system</Tag>
      <Tag at={w("timber")} x={1860} y={180} align="right" color={SAGE} serif={false} size={24} out={card - 0.5}>No trees felled for timber planks</Tag>
      <FieldCard at={card} x={1080} y={80} w={720} from="right" kicker="Living conduit"
        title={<>Hollowed Betel Nut Palm (<i>Kwai</i>)</>} titleSize={42} sub="Zero-Waste Living Conduit" />
      <BotanicalCallout at={card + 0.8} from={[1300, 215]} to={[X(0.55), Y(0.5)]} curl={0.2} />
      <FlowLines at={w("pipes") - 0.4} paths={[[X(0.2), Y(0.475), X(0.45), Y(0.52), X(0.69), Y(0.565)], [X(0.2), Y(0.5), X(0.45), Y(0.545), X(0.69), Y(0.59)], [X(0.2), Y(0.525), X(0.45), Y(0.57), X(0.69), Y(0.615)]]} color={EMERALD} width={5} />
      <Tag at={w("threaded")} x={700} y={958} color={EMERALD}>Young aerial roots threaded through</Tag>
      <BotanicalCallout at={w("threaded") + 0.4} from={[1260, 965]} to={[X(0.725), Y(0.72)]} curl={-0.2} />
      <Tag at={w("inch")} x={1400} y={470} color={OCHRE} rot={-2}><i>inch by inch</i> →</Tag>
      <FlowLines at={w("opposite")} paths={[[X(0.74), Y(0.72), X(0.8), Y(0.62), X(0.87), Y(0.6)]]} color={OCHRE} width={6} />
      <Tag at={w("opposite") + 0.4} x={1500} y={560} color={OCHRE} serif={false} size={24}>to the opposite bank</Tag>
    </DioramaScene>
  );
};

/* 6 · Inosculation — Nature's Welding (3:40–4:25) */
export const Long06: React.FC = () => {
  const w = useW(6);
  const j1: [number, number] = [X(0.44), Y(0.58)], j2: [number, number] = [X(0.62), Y(0.43)];
  return (
    <DioramaScene n={6} dur={45} origin={[0.52, 0.52]}>
      <BotanicalCallout at={w("anchored")} from={[X(0.3), Y(0.78)]} to={[X(0.28), Y(0.94)]} curl={0.1} />
      <BotanicalCallout at={w("anchored") + 0.3} from={[X(0.72), Y(0.78)]} to={[X(0.74), Y(0.94)]} curl={-0.1} />
      <Tag at={w("anchored") + 0.6} x={960} y={968} align="center" out={w("in-oss") + 6}>Anchored deep into the soil</Tag>
      <FieldCard at={w("in-oss")} x={60} y={56} w={660} from="left" kicker="Definition"
        title={<>INOSCULATION <span style={{ fontWeight: 500, fontSize: 30, fontStyle: "italic", color: SAGE }}>(noun)</span></>} titleSize={46}
        body={<span style={{ fontFamily: SERIF, fontSize: 28, fontWeight: 500 }}>Natural self-grafting where separate roots fuse into <HighlighterText at={w("single")}>one continuous living organism.</HighlighterText></span>} />
      <MagnifierRing at={w("welded")} x={j1[0]} y={j1[1]} r={95} />
      <Tag at={w("welded") + 0.3} x={X(0.44) - 380} y={Y(0.58) + 120} color={INK} serif={false} size={24}>like metal welded together</Tag>
      <MagnifierRing at={w("pressed")} x={j2[0]} y={j2[1]} r={85} />
      <Tag at={w("bark")} x={1330} y={260} color={SAGE}>Outer bark wears away</Tag>
      <BotanicalCallout at={w("bark") + 0.3} from={[1400, 320]} to={[j2[0] + 60, j2[1] - 60]} curl={0.2} leaves={1} />
      <BotanicalCallout at={w("vascular")} from={j1} to={j2} color={OCHRE} curl={0.25} width={6} leaves={3} />
      <Tag at={w("vascular") + 0.4} x={1050} y={600} color={OCHRE}>Vascular systems fuse</Tag>
      <MagnifierRing at={34} x={X(0.25)} y={Y(0.62)} r={80} handle={false} color={OCHRE} />
      <Tag at={34.6} x={960} y={968} align="center" color={EMERALD} size={34}>Nature’s welding — a single living organism</Tag>
      <PulseRings at={38.5} x={j1[0]} y={j1[1]} r={150} />
      <PulseRings at={39.2} x={j2[0]} y={j2[1]} r={140} />
    </DioramaScene>
  );
};

/* 7 · Thigmomorphogenesis — Stronger Under Pressure (4:25–5:00) */
const FEET: [number, number][] = [[X(0.32), Y(0.07)], [X(0.452), Y(0.09)], [X(0.58), Y(0.05)]];
export const Long07: React.FC = () => {
  const w = useW(7);
  const { t } = useClock();
  const core: [number, number] = [X(0.45), Y(0.58)];
  return (
    <DioramaScene n={7} dur={35} origin={[0.45, 0.45]}>
      {FEET.map(([x], i) => <PressArrow key={i} at={w("astonishing") + i * 0.25} x={x - 25} y={36 + i * 8} len={64} phase={i * 0.33} />)}
      <From at={w("thig") - 0.2}>
        <div style={{ position: "absolute", left: 990, top: 840, width: 700, opacity: ramp(t, w("thig") - 0.2, 0.4) }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 50, color: INK, letterSpacing: 1 }}>
            <HighlighterText at={w("thig")} dur={0.9}>THIGMOMORPHOGENESIS</HighlighterText>
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 20, letterSpacing: 2, color: SAGE, marginTop: 2 }}>thig-moh-mor-foh-JEN-uh-sis</div>
          <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 29, color: EMERALD, marginTop: 6, opacity: ramp(t, w("stress"), 0.6) }}>Mechanical stress triggers denser cell walls</div>
        </div>
      </From>
      <PulseRings at={w("stress")} x={core[0]} y={core[1]} r={230} rx={1.45} />
      <Tag at={w("thicker")} x={70} y={190} color={EMERALD} size={30}>thicker · denser · stronger</Tag>
      <BotanicalCallout at={w("thicker") + 0.3} from={[300, 250]} to={[X(0.37), Y(0.52)]} curl={0.2} />
      {FEET.map(([x, y], i) => <BotanicalCallout key={i} at={w("footsteps") + i * 0.3} from={[x, y + 90]} to={[core[0] + (i - 1) * 90, core[1] - 40]} color={OCHRE} curl={0.08} leaves={0} width={5} />)}
      <Tag at={w("footsteps") + 0.4} x={70} y={290} color={OCHRE} serif={false} size={24}>Footsteps = mechanical signals</Tag>
      <Tag at={w("reinforce")} x={1860} y={180} align="right" color={EMERALD}>Reinforcing load-bearing fibers</Tag>
      <BotanicalCallout at={w("reinforce") + 0.3} from={[1600, 240]} to={[X(0.72), Y(0.42)]} curl={-0.2} />
    </DioramaScene>
  );
};

/* 8 · The 30-Year Timeline (5:00–5:45) */
export const Long08: React.FC = () => {
  const w = useW(8);
  const C = [0.18, 0.39, 0.61, 0.83].map(X);
  return (
    <DioramaScene n={8} dur={45}>
      <TimelineProgress y={930} labelY={70} start={2.0} stops={[
        { x: C[0], at: 4.0, year: "YEAR 1", label: "Guiding" },
        { x: C[1], at: 12.0, year: "YEAR 10", label: "Soil Anchoring" },
        { x: C[2], at: 20.0, year: "YEAR 20", label: "Self-Grafting" },
        { x: C[3], at: 28.0, year: "YEAR 30", label: "Load-Bearing" },
      ]} />
      <Tag at={w("forest")} x={960} y={982} align="center" serif={false} size={24} color={SAGE} out={w("fifteen") - 0.4}>Forest time, not human time</Tag>
      <StatPill at={w("fifteen")} x={960} y={968} big="15–30 YRS" small="until it carries a person" out={w("children") - 0.6} />
      <Tag at={w("rarely")} x={960} y={540} align="center" color={OCHRE} out={w("deliberate") + 3}>The planter rarely walks the finished bridge</Tag>
      <Tag at={w("children")} x={960} y={982} align="center" size={36} color={EMERALD}><i>Intergenerational Bio-Engineering</i></Tag>
      <PulseRings at={w("children") + 3} x={C[3]} y={Y(0.55)} r={180} color={OCHRE} />
    </DioramaScene>
  );
};

/* 9 · Concrete (50 Years) vs. Roots (500+ Years) (5:45–6:25) */
export const Long09: React.FC = () => {
  const w = useW(9);
  const cc = w("fifty"), rc = w("five");
  return (
    <DioramaScene n={9} dur={40}>
      <FieldCard at={w("reinforced") - 0.5} x={110} y={70} w={620} from="left" accent={RUST} kicker="Reinforced concrete · monsoon zone" titleSize={40}
        title={<span style={{ display: "inline-block", minHeight: 92 }}><From at={cc - 0.3}><Counter at={cc - 0.3} to={75} dur={2.0} size={76} color={RUST} done="50–75 YEARS" /></From></span>} />
      <FailMark at={w("demolition")} x={X(0.2)} y={Y(0.62)} s={1.2} />
      <Tag at={w("demolition") + 0.3} x={110} y={330} color={RUST} serif={false} size={24}>then demolition or major overhaul</Tag>
      <FieldCard at={w("jing")} x={1110} y={70} w={640} from="right" kicker="Living root bridge" italic titleSize={44}
        title={<>Jingkieng Jri</>}
        body={<span style={{ display: "inline-block", minHeight: 92 }}><From at={rc - 0.3}><Counter at={rc - 0.3} to={500} dur={2.4} size={76} color={EMERALD} done="500+ YEARS" /></From></span>} />
      <StatPill at={w("weight")} x={960} y={950} big="50+ People" small="load capacity · simultaneously" />
      <PulseRings at={w("weight") + 1.2} x={X(0.74)} y={Y(0.55)} r={200} />
      <MagnifierRing at={w("weight") + 4.5} x={X(0.74)} y={Y(0.5)} r={120} handle={false} color={OCHRE} />
    </DioramaScene>
  );
};

/* 10 · Self-Healing & The Double-Decker Wonder (6:25–7:00) */
export const Long10: React.FC = () => {
  const w = useW(10);
  const flood = w("historic", 0, 17.5);
  return (
    <DioramaScene n={10} dur={35} s0={1.02} s1={1.06} origin={[0.5, 0.15]} originEnd={[0.5, 0.85]}>
      <Tag at={w("cyclone")} x={90} y={80} color={SAGE} serif={false} size={24} out={w("nong") - 0.5}>Cyclones · snapped branches · falling debris</Tag>
      <MagnifierRing at={w("heals")} x={X(0.33)} y={Y(0.36)} r={70} out={w("nong") + 2} />
      <Tag at={w("heals") + 0.3} x={90} y={170} color={EMERALD} out={w("nong") + 2}>Self-healing: new root tissue grows over the wound</Tag>
      <BotanicalCallout at={w("heals") + 0.6} from={[420, 225]} to={[X(0.33) - 40, Y(0.36) - 50]} curl={0.2} out={w("nong") + 2} />
      <Tag at={w("nong")} x={110} y={925} color={EMERALD} size={30}>Umshiang Double-Decker Bridge — Nongriat, Meghalaya</Tag>
      <FloodLine at={flood} y={Y(0.45)} />
      <FieldCard at={flood + 1.2} x={1390} y={600} w={400} from="right" kicker="Lower tier" title="Lower Tier (Original)" titleSize={32} />
      <BotanicalCallout at={flood + 1.6} from={[1400, 650]} to={[X(0.48), Y(0.56)]} curl={0.15} color={INK} />
      <FieldCard at={w("second")} x={1390} y={210} w={400} from="right" kicker="Upper tier" title="Upper Tier (Woven Above Historic Floodline)" titleSize={30} />
      <BotanicalCallout at={w("second") + 0.4} from={[1400, 270]} to={[X(0.5), Y(0.33)]} curl={-0.15} color={CARD} width={5} />
      <Tag at={w("double")} x={960} y={96} align="center" size={34} color={OCHRE}>The world-famous Double-Decker Root Bridge</Tag>
    </DioramaScene>
  );
};
const FloodLine: React.FC<{ at: number; y: number }> = ({ at, y }) => {
  const { t } = useClock();
  const p = ramp(t, at, 1.4);
  if (p <= 0) return null;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <line x1={120} y1={y} x2={120 + 1320 * p} y2={y} stroke={OCHRE} strokeWidth={5} strokeDasharray="20 12" />
      </svg>
      <div style={{ position: "absolute", left: 130, top: y - 50, opacity: clamp01(p * 2), fontFamily: SANS, fontWeight: 800, fontSize: 22, letterSpacing: 3, color: INK, background: OCHRE, padding: "4px 12px" }}>HISTORIC FLOODLINE</div>
    </>
  );
};

/* 11 · The 50-Meter Rangthylliang Mega-Span (7:00–7:40) */
export const Long11: React.FC = () => {
  const w = useW(11);
  return (
    <DioramaScene n={11} dur={40} origin={[0.5, 0.45]}>
      <StatPill at={w("hundred")} x={460} y={56} big="100+" small="living bridges" out={w("rang") + 1} />
      <StatPill at={w("seventy")} x={1460} y={56} big="70+" small="remote villages" out={w("rang") + 1} />
      <FieldCard at={w("pih", 0, 14.3)} x={560} y={830} w={800} from="down" kicker="Pynursla, Meghalaya" title="Rangthylliang Bridge" titleSize={44} rot={0}
        sub={<HighlighterText at={w("longest")}>Longest Known Living Root Bridge</HighlighterText>} />
      <SpanRuler at={w("fifty")} x0={X(0.31)} x1={X(0.71)} y={Y(0.29)} label="◄ 50+ METERS (160+ FT) ►" />
      <Tag at={w("high", 0, 21)} x={1360} y={600} color={EMERALD} size={28}>High above a roaring canyon</Tag>
      <BotanicalCallout at={w("high", 0, 21) + 0.3} from={[1390, 655]} to={[X(0.6), Y(0.75)]} curl={0.2} />
      <PulseRings at={w("longest") + 4} x={X(0.31)} y={Y(0.43)} r={120} />
      <PulseRings at={w("longest") + 4.6} x={X(0.71)} y={Y(0.43)} r={120} />
      <Tag at={w("longest") + 5} x={960} y={Y(0.29) + 40} align="center" serif={false} size={22} color={SAGE}>anchored bank to bank by living roots</Tag>
    </DioramaScene>
  );
};

/* 12 · Continuous Community Stewardship (7:40–8:15) */
export const Long12: React.FC = () => {
  const w = useW(12);
  return (
    <DioramaScene n={12} dur={35} origin={[0.55, 0.55]}>
      <StatPill at={1.2} x={490} y={40} big="100+" small="Living Bridges" />
      <StatPill at={2.4} x={960} y={40} big="70+" small="Connected Villages" />
      <StatPill at={3.6} x={1430} y={40} big="100%" small="Zero-Carbon" />
      <Tag at={w("partnerships")} x={90} y={170} size={34} color={EMERALD} out={w("tuck") + 9}><i>Living partnerships</i></Tag>
      <Tag at={w("tuck")} x={90} y={260} color={EMERALD} serif={false} size={24}>Tucking stray tendrils into the handrails</Tag>
      <BotanicalCallout at={w("tuck") + 0.3} from={[560, 315]} to={[X(0.45), Y(0.42)]} curl={0.2} />
      <Tag at={w("leaves")} x={90} y={340} color={SAGE} serif={false} size={24}>Clearing fallen leaves so the roots don’t rot</Tag>
      <BotanicalCallout at={w("leaves") + 0.3} from={[300, 395]} to={[X(0.3), Y(0.74)]} curl={-0.2} color={SAGE} />
      <MagnifierRing at={w("wedge")} x={X(0.6)} y={Y(0.66)} r={110} handle={false} color={OCHRE} />
      <Tag at={w("wedge") + 0.4} x={1180} y={870} color={OCHRE}>Flat stones → non-slip deck</Tag>
      <PulseRings at={w("walking") + 1.5} x={X(0.6)} y={Y(0.66)} r={170} color={OCHRE} />
      <Tag at={w("walking") + 2.5} x={960} y={970} align="center" serif size={30} color={EMERALD}>A bridge that is never “finished”</Tag>
    </DioramaScene>
  );
};

/* 13 · The 2026 UNESCO World Heritage Milestone (8:15–8:40) */
export const Long13: React.FC = () => {
  const w = useW(13);
  const { spr } = useClock();
  const at = w("2026") - 0.3;
  const p = spr(at);
  return (
    <DioramaScene n={13} dur={25}>
      {p > 0 && (
        <div style={{ position: "absolute", left: 210, right: 210, top: 380, transform: `translateY(${(1 - p) * 60}px) rotate(${-1 + (1 - p) * 2}deg)`, opacity: clamp01(p * 1.6), background: CARD, border: "4px solid #F9F7F1", outline: `1.5px solid ${INK}`, outlineOffset: -9, boxShadow: "0 16px 36px rgba(0,0,0,0.32)", padding: "26px 40px 30px", textAlign: "center" }}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 20, letterSpacing: 6, color: EMERALD }}>ARCHIVE · HERITAGE DOSSIER</div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, color: INK, marginTop: 10 }}><HighlighterText at={at + 0.6} dur={0.9}>2026 UNESCO World Heritage Nomination</HighlighterText></div>
          <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 50, color: EMERALD, marginTop: 6 }}>— <i>Jingkieng Jri</i> Cultural Landscape</div>
        </div>
      )}
      <Stamp at={w("you-")} x={1560} y={300} lines={["SUBMITTED", "INDIA · 2026"]} size={60} color={EMERALD} rot={9} />
      <Tag at={w("indigenous")} x={260} y={720} color={EMERALD} size={32}>An indigenous knowledge system</Tag>
      <StatPill at={w("zero")} x={1360} y={730} big="Zero-Carbon" small="engineering" serifBig />
      <PulseRings at={21.5} x={960} y={500} r={420} rx={2.2} color={OCHRE} period={2.6} />
    </DioramaScene>
  );
};

/* 14 · Modern Architects Copying Meghalaya (8:40–9:05) */
export const Long14: React.FC = () => {
  const w = useW(14);
  return (
    <DioramaScene n={14} dur={25}>
      <FieldCard at={w("today")} x={150} y={810} w={600} from="left" kicker="Meghalaya · Khasi Hills" title="Indigenous Khasi Bio-Engineering" titleSize={36} />
      <FieldCard at={w("bow-bo")} x={1010} y={810} w={640} from="right" kicker="Germany · Baubotanik" title="Modern Baubotanik Living Architecture" titleSize={36} />
      <FlowLines at={w("bow-bo") + 0.5} paths={[[560, 800, 900, 520, 1240, 800]]} color={EMERALD} width={7} speed={70} />
      <Tag at={w("climate")} x={960} y={50} align="center" size={36} color={EMERALD}><i>Inspiring Climate-Resilient Cities</i></Tag>
      <Tag at={w("self")} x={90} y={170} color={SAGE} serif={false} size={24}>Self-repairing flood barriers</Tag>
      <BotanicalCallout at={w("self") + 0.3} from={[300, 225]} to={[X(0.25), Y(0.55)]} curl={0.2} color={SAGE} />
      <Tag at={w("walkways")} x={1860} y={170} align="right" color={EMERALD} serif={false} size={24}>Living urban walkways</Tag>
      <BotanicalCallout at={w("walkways") + 0.3} from={[1640, 225]} to={[X(0.7), Y(0.42)]} curl={-0.2} />
    </DioramaScene>
  );
};

/* 15 · Outro — Designing With Nature (9:05–9:30) */
export const Long15: React.FC = () => {
  const { t, spr } = useClock();
  const w = useW(15);
  const D = 25, uiOut = 7.0, quoteAt = 13.0, subAt = Math.max(w("forever") + 0.9, D - 3.4);
  const ls = spr(subAt);
  return (
    <DioramaScene n={15} dur={D} s0={1.12} s1={1.0} origin={[0.5, 0.62]} hideLogo={uiOut}
      hud={
        <>
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 60% at 50% 45%, rgba(243,239,228,0.86), rgba(243,239,228,0.6))`, opacity: ramp(t, quoteAt - 0.8, 1.4) }} />
          <div style={{ position: "absolute", left: 180, right: 180, top: 250, textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontSize: 76, lineHeight: 1.22, color: INK, opacity: ramp(t, quoteAt, 1.2), transform: `translateY(${(1 - ramp(t, quoteAt, 1.2)) * 16}px)` }}>
            “Work with nature, and what we build<br />can <HighlighterText at={quoteAt + 1.2} dur={0.9}>last forever.</HighlighterText>”
          </div>
          {ls > 0 && (
            <div style={{ position: "absolute", left: 0, right: 0, top: 620, display: "flex", justifyContent: "center", alignItems: "center", gap: 34, opacity: clamp01(ls * 1.4), transform: `scale(${0.85 + 0.15 * ls})` }}>
              <div style={{ width: 170, height: 170, borderRadius: "50%", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 20px rgba(0,0,0,0.3)" }}>
                <Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 158, height: 158 }} />
              </div>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <svg width={58} height={58} viewBox="0 0 44 44"><path d="M6 20 H13 V38 H6 Z M13 20 L20 6 C24 5,27 8,25 13 L23 18 H35 C38 18,40 21,39 24 L36 35 C35 37,33 38,31 38 H13" fill={OCHRE} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" /></svg>
                  <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 62, color: INK, letterSpacing: 1 }}>LIKE <span style={{ color: SAGE, fontSize: 46 }}>&amp;</span> <span style={{ background: "#DC2626", color: "#FFF", padding: "0 18px", borderRadius: 10 }}>SUBSCRIBE</span></span>
                </div>
                <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 30, color: EMERALD, marginTop: 6 }}>for more stories that move the world</div>
              </div>
            </div>
          )}
          <AbsoluteFill style={{ background: "#000", opacity: ramp(t, D - 1.0, 1.0) }} />
        </>
      }>
      <Tag at={0.6} x={90} y={70} size={32} out={uiOut}>Meghalaya · <i>“the abode of clouds”</i></Tag>
      <Tag at={w("modern") + 2.2} x={90} y={160} color={SAGE} serif={false} size={24} out={uiOut}>Sustainable materials for a changing climate</Tag>
      <BotanicalCallout at={2.5} from={[X(0.42), Y(0.4)]} to={[X(0.5), Y(0.6)]} curl={0.2} out={uiOut} />
      <Tag at={3.2} x={X(0.42) - 20} y={Y(0.4) - 70} align="center" color={EMERALD} size={26} out={uiOut}>A living root bridge</Tag>
    </DioramaScene>
  );
};

export const LONG_SCENES = [Long01, Long02, Long03, Long04, Long05, Long06, Long07, Long08, Long09, Long10, Long11, Long12, Long13, Long14, Long15];
export const longTotalFrames = (fps: number) => LONG_SLOTS[LONG_SLOTS.length - 1] * fps; // 570 s → 17,100 frames at 30 fps

/* paper dip between scenes: each scene eases in from the cream canvas over 0.25 s and out over the final 0.2 s */
const PaperDip: React.FC<{ children: React.ReactNode; first: boolean; last: boolean; dur: number }> = ({ children, first, last, dur }) => {
  const { t } = useClock();
  const o = (first ? 1 : ramp(t, 0, 0.25)) * (last ? 1 : 1 - ramp(t, dur - 0.2, 0.2));
  return (
    <AbsoluteFill style={{ background: CANVAS }}>
      <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
export const MeghalayaLongFull: React.FC = () => {
  const fps = 30;
  return (
    <AbsoluteFill style={{ background: CANVAS }}>
      {LONG_SCENES.map((Sc, i) => {
        const startSec = LONG_SLOTS[i], endSec = LONG_SLOTS[i + 1];
        return (
          <Sequence key={i} from={startSec * fps} durationInFrames={(endSec - startSec) * fps} name={`Scene ${i + 1}`}>
            <PaperDip first={i === 0} last={i === LONG_SCENES.length - 1} dur={endSec - startSec}><Sc /></PaperDip>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
