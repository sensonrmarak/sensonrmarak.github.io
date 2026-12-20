import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { KineticBeat } from "./KineticBeat";
import { FULL, KineticCard, useCard } from "./KineticCard";
import { Dapple, Glints, Lightning, LiveRegion, Mist, Pollen, RainStreaks, Ripples, SunRays, WaterSheen } from "./LiveFX";
import { HighlighterSweep, Kinetic } from "./HighlighterSweep";
import { AnimatedCallout } from "./AnimatedCallout";
import { InfoCard, InkStamp, Pill, StampBadge } from "./Badges";
import {
  CorrosionMeter, FloodWave, FlowPath, FootPress, LifespanBars, Magnifier, Odometer, RaceBars, Rings, StepList, TapeMeasure, TimelineBar,
  VascularMerge, WaterLevel, WeightArrows, WindArrows,
} from "./AnimatedChart";
import { CARD, EMERALD, INK, OCHRE, RED, RUST, SAGE, SANS, SERIF, WATER, clamp01, ramp, useT } from "./motion";

/* ── 28 kinetic beats. All times are beat-local seconds, cut to the narration word timings. ── */

const P = (n: number) => `meghalaya/long/img/p${String(n).padStart(2, "0")}.jpg`;
const px = (fx: number, fy: number): [number, number] => [fx * 1920, fy * 1080];

const Fade: React.FC<{ from?: number; out?: number; children: React.ReactNode }> = ({ from = 0, out, children }) => {
  const { t } = useT();
  if (t < from) return null;
  const o = ramp(t, from, 0.25) * (out !== undefined ? 1 - ramp(t, out, 0.3) : 1);
  if (o <= 0) return null;
  return <AbsoluteFill style={{ opacity: o, transform: `translateY(${(1 - ramp(t, from, 0.25)) * 20}px)` }}>{children}</AbsoluteFill>;
};

/** cinematic legibility grade over full-bleed hero plates */
const Grade: React.FC<{ strength?: number }> = ({ strength = 1 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", background: `linear-gradient(180deg, rgba(8,18,12,${0.5 * strength}) 0%, rgba(8,18,12,0) 34%, rgba(8,18,12,0) 70%, rgba(8,18,12,${0.35 * strength}) 100%), radial-gradient(ellipse 85% 75% at 50% 50%, transparent 60%, rgba(0,0,0,${0.35 * strength}) 100%)` }} />
);

/** red map pin that drops with a bounce and a shadow, with a label flag */
const PinDrop: React.FC<{ at: number; x: number; y: number; label: React.ReactNode; sub?: string }> = ({ at, x, y, label, sub }) => {
  const { t, sp } = useT();
  if (t < at) return null;
  const p = sp(at, { mass: 0.8, damping: 7, stiffness: 170 });
  const pl = sp(at + 0.35);
  const pulse = ((t - at) % 1.6) / 1.6;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <ellipse cx={x} cy={y + 4} rx={20 * Math.min(1, p)} ry={7 * Math.min(1, p)} fill="rgba(0,0,0,0.35)" />
        <circle cx={x} cy={y} r={14 + 46 * pulse} fill="none" stroke={RED} strokeWidth={4} opacity={(1 - pulse) * clamp01(p)} />
        <g transform={`translate(${x} ${y - (1 - p) * 420}) scale(${0.6 + 0.4 * Math.min(1.2, p)})`}>
          <path d="M0 0 C-10 -22 -30 -34 -30 -58 A30 30 0 1 1 30 -58 C30 -34 10 -22 0 0 Z" fill={RED} stroke="#FFFFFF" strokeWidth={5} />
          <circle cx={0} cy={-58} r={11} fill="#FFFFFF" />
        </g>
      </svg>
      {pl > 0 && (
        <div style={{ position: "absolute", left: x + 46, top: y - 128, transform: `scale(${0.5 + 0.5 * pl}) rotate(${-2 + (1 - Math.min(1, pl)) * -10}deg)`, transformOrigin: "0 100%", opacity: clamp01(pl * 2), background: CARD, padding: "14px 26px 16px", borderLeft: `10px solid ${RED}`, boxShadow: "0 0 0 5px #FFFFFF, 0 14px 28px rgba(0,0,0,0.3)", whiteSpace: "nowrap" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: INK, letterSpacing: 1 }}>{label}</div>
          {sub && <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 28, color: EMERALD, marginTop: 2 }}>{sub}</div>}
        </div>
      )}
    </div>
  );
};

const WIDEC = { x: 960, y: 540, w: 1440, rot: -2, z: 1, fx: 0.5, fy: 0.5 };
const SPL = { x: 600, y: 540, w: 1010, rot: -1.5, z: 1 };

/* B1 · 0–20 · hero clip_1: the steel bridge fails */
export const B1: React.FC = () => {
  const c = useCard([{ ...FULL, at: 0 }, { at: 0, z: 1.12, fy: 0.55, dur: 12 }, { at: 12.3, z: 1.42, fx: 0.5, fy: 0.78, soft: true }, { at: 16.8, z: 1.15, fy: 0.55, soft: true }], "none", { bleed: true, shake: 6 });
  return (
    <KineticBeat card={c} hero>
      <KineticCard card={c} src={P(1)} bleed clip="clip_1_steel_failure.mp4" fx={<>
        <LiveRegion src={P(1)} id="b1r" rect={[0.02, 0.7, 0.98, 0.94]} speed={70} scale={16} />
        <LiveRegion src={P(1)} id="b1c" rect={[0.05, 0.02, 0.95, 0.34]} kind="rustle" scale={10} />
        <RainStreaks n={120} opacity={0.42} />
        <Lightning times={[1.0, 7.4, 13.2]} />
      </>} />
      <Grade />
      <InkStamp at={0.7} x={960} y={470} lines={["EVERY BRIDGE BEGINS", "DYING DAY ONE"]} size={86} out={4.8} />
      <Kinetic at={5.3} x={110} y={130} lines={["STEEL {{RUSTS.}}"]} accent={RUST} size={84} out={12.6} />
      <Kinetic at={7.5} x={110} y={265} lines={["CONCRETE {{CRACKS.}}"]} accent={RUST} size={84} out={12.6} />
      <Kinetic at={9.7} x={110} y={400} lines={["MONSOON RAINS WASH", "{{FOUNDATIONS}} AWAY"]} accent={RUST} size={66} out={12.6} />
      <Kinetic at={15.0} x={960} y={120} align="center" lines={["ELSEWHERE, ENGINEERS FIGHT DECAY WITH…"]} size={46} rot={0} out={19.6} />
      <Kinetic at={17.4} x={960} y={800} align="center" lines={["[[MAINTENANCE]] + [[PAINT]]"]} size={96} rot={-2} out={19.7} />
    </KineticBeat>
  );
};

/* B2 · 20–40 · angled card p10 + title drop */
export const B2: React.FC = () => {
  const c = useCard([{ x: 960, y: 560, w: 1300, rot: -4, z: 1.06, fx: 0.5, fy: 0.5, at: 0 }, { at: 3.5, z: 1.28, fx: 0.5, fy: 0.62, soft: true }, { at: 9.6, x: 560, y: 560, w: 960, rot: -2.5, z: 1 }], "drop", { seed: 2 });
  return (
    <KineticBeat card={c} seed={2}>
      <KineticCard card={c} src={P(10)} fx={<>
        <LiveRegion src={P(10)} id="b2r" rect={[0, 0.72, 1, 0.94]} speed={60} />
        <Mist y={0.45} opacity={0.35} />
      </>} />
      <Kinetic at={2.2} x={150} y={70} lines={["ONE CORNER OF", "NORTHEAST {{INDIA}}"]} size={64} out={9.3} />
      <InkStamp at={7.0} x={1420} y={800} lines={["OBLITERATES IT"]} size={64} rot={-8} out={9.3} />
      <Kinetic at={10.0} x={1120} y={250} lines={["THE LIVING", "[[ROOT BRIDGES]]", "OF MEGHALAYA"]} size={88} serif rot={-1} stagger={0.1} />
      <AnimatedCallout at={11.5} anchor={c.at(0.5, 0.45)} label={[1130, 700]} text="Khasi & Jaintia communities" sub="CENTURIES-OLD ENGINEERING" />
      <Kinetic at={17.5} x={1130} y={820} lines={["GROWN, {{NOT BUILT.}}"]} size={52} />
    </KineticBeat>
  );
};

/* B3 · 40–62 · map drop + red pin */
export const B3: React.FC = () => {
  const c = useCard([{ x: 960, y: 545, w: 1420, rot: 2, z: 1, fx: 0.5, fy: 0.5, at: 0 }, { at: 8.8, z: 1.28, fx: 0.55, fy: 0.62, soft: true }, { at: 15, z: 1.14, fx: 0.52, fy: 0.62, soft: true }], "drop", { seed: 3 });
  const pin = c.at(0.54, 0.64);
  return (
    <KineticBeat card={c} seed={3}>
      <KineticCard card={c} src={P(2)}>
        <WindArrows at={17.8} paths={[[[700, 1080], [850, 900], [1000, 760]], [[1100, 1100], [1110, 900], [1060, 770]], [[1500, 1080], [1340, 900], [1140, 780]]]} />
      </KineticCard>
      <Kinetic at={4.8} x={130} y={60} lines={["WHY WAIT [[30 YEARS]]", "TO GROW A BRIDGE?"]} size={66} out={8.6} />
      <Kinetic at={8.8} x={130} y={60} lines={["FIRST, THE {{GEOGRAPHY}}"]} size={66} out={13.8} />
      <PinDrop at={14.1} x={pin[0]} y={pin[1]} label="MEGHALAYA" sub="• Abode of Clouds •" />
      <Kinetic at={17.8} x={960} y={930} align="center" lines={["[[BAY OF BENGAL]] MONSOON WINDS"]} size={46} rot={0} />
    </KineticBeat>
  );
};

/* B4 · 62–85 · macro punch-in + SVG rain, odometer + race bars */
export const B4: React.FC = () => {
  const c = useCard([{ x: 960, y: 540, w: 1440, rot: -1.5, z: 1.4, fx: 0.54, fy: 0.64, at: 0 }, { at: 7.0, ...SPL, z: 1.18, fx: 0.54, fy: 0.64 }], "none", { seed: 4 });
  return (
    <KineticBeat card={c} seed={4}>
      <KineticCard card={c} src={P(2)}>
        <RainStreaks n={130} color="#5AA8D8" opacity={0.75} slant={18} len={52} />
        <Ripples points={[px(0.54, 0.66), px(0.5, 0.64), px(0.57, 0.62), px(0.52, 0.7), px(0.6, 0.68)]} color="#BFE6FF" period={1.2} r={60} />
      </KineticCard>
      <Fade out={6.8}>
        <AnimatedCallout at={1.0} anchor={c.at(0.5, 0.64)} label={[250, 820]} text="Mawsynram" sub="WETTEST PLACE ON EARTH" color={WATER} />
        <AnimatedCallout at={1.6} anchor={c.at(0.57, 0.62)} label={[1640, 250]} align="right" text="Sohra (Cherrapunji)" color={WATER} />
      </Fade>
      <Kinetic at={2.8} x={130} y={60} lines={["CLOUDS SLAM THE", "SOUTHERN {{ESCARPMENT}}"]} size={60} out={6.8} />
      <Kinetic at={7.4} x={1160} y={150} lines={["ANNUAL RAINFALL"]} size={34} strip={false} color={EMERALD} rot={0} />
      <Fade from={7.3}><div style={{ position: "absolute", left: 1150, top: 215 }}><Odometer at={7.4} value={11871} size={118} suffix="MM / YR" dur={2.6} /></div></Fade>
      <RaceBars at={13.5} x={1060} y={470} w={820} max={11871} rows={[{ label: "London", value: 600, color: SAGE }, { label: "Seattle", value: 950, color: SAGE }, { label: "Meghalaya", value: 11871, color: WATER }]} />
      <Kinetic at={15.8} x={1190} y={760} lines={["[[10× LONDON]] OR SEATTLE"]} size={46} />
    </KineticBeat>
  );
};

/* B5 · 85–110 · p03 slides left + flood-wave diagram */
export const B5: React.FC = () => {
  const c = useCard([{ ...WIDEC, y: 530, at: 0 }, { at: 4, z: 1.22, fx: 0.25, fy: 0.6, soft: true }, { at: 9, ...SPL, z: 1.1, fx: 0.3, fy: 0.6 }], "drop", { seed: 5 });
  return (
    <KineticBeat card={c} seed={5}>
      <KineticCard card={c} src={P(3)} fx={<RainStreaks n={70} opacity={0.35} />} />
      <Kinetic at={4.1} x={130} y={60} lines={["CALM STREAMS →", "{{BOULDER-CRUSHING}} TORRENTS"]} accent={RUST} size={58} out={8.8} />
      <Kinetic at={9.4} x={1150} y={120} lines={["IN [[MINUTES]]"]} size={52} out={16.4} />
      <FloodWave at={10} x={1130} y={230} w={730} h={520} />
      <InkStamp at={16.9} x={600} y={880} lines={["A NIGHTMARE"]} size={62} rot={-6} />
      <Kinetic at={19.9} x={1150} y={800} lines={["[[Flash-Flood Undercutting]]"]} size={44} serif />
    </KineticBeat>
  );
};

/* B6 · 110–135 · pan to rusted cables + corrosion meter + RIGID STRUCTURES FAIL */
export const B6: React.FC = () => {
  const c = useCard([{ x: 960, y: 540, w: 1500, rot: 1.5, z: 1.65, fx: 0.86, fy: 0.3, at: 0 }, { at: 7.6, z: 1, fx: 0.5, fy: 0.5, soft: true }, { at: 16, ...SPL }], "none", { seed: 6 });
  return (
    <KineticBeat card={c} seed={6}>
      <KineticCard card={c} src={P(3)} fx={<RainStreaks n={60} opacity={0.3} />} />
      <Fade out={7.4}><CorrosionMeter at={0.3} x={1560} y={740} r={150} dur={4.5} label="CORROSION" /></Fade>
      <Kinetic at={0.2} x={120} y={70} lines={["HUMIDITY → {{RUST}}"]} accent={RUST} size={66} out={7.4} />
      <Kinetic at={2.8} x={120} y={190} lines={["WOODEN PLANKS → {{MUSH}}"]} accent={RUST} size={66} out={7.4} />
      <Kinetic at={5.6} x={120} y={310} lines={["…IN A [[SINGLE SEASON]]"]} size={50} out={7.4} />
      <InkStamp at={10.1} x={960} y={520} lines={["RIGID STRUCTURES", "FAIL"]} size={96} rot={-6} out={15.6} />
      <Kinetic at={14.7} x={960} y={880} align="center" lines={["NATURE WILL {{TEAR IT DOWN}}"]} accent={RUST} size={54} rot={0} out={15.8} />
      <Kinetic at={16.3} x={1170} y={380} lines={["SO WHAT", "CAN [[SURVIVE]]?"]} size={92} serif stagger={0.12} />
    </KineticBeat>
  );
};

/* B7 · 135–155 · hero clip_4: the rubber fig */
export const B7: React.FC = () => {
  const c = useCard([{ ...FULL, at: 0 }, { at: 0, z: 1.2, fx: 0.5, fy: 0.42, dur: 20 }], "none", { bleed: true, shake: 3 });
  return (
    <KineticBeat card={c} hero>
      <KineticCard card={c} src={P(4)} bleed clip="clip_4_ficus_sway.mp4" fx={<>
        <LiveRegion src={P(4)} id="b7c" rect={[0, 0.02, 1, 0.52]} kind="rustle" scale={9} />
        <LiveRegion src={P(4)} id="b7r" rect={[0.3, 0.44, 0.72, 0.9]} kind="rustle" scale={6} freq={[0.02, 0.004]} />
        <SunRays />
        <Dapple />
        <Pollen />
      </>} />
      <Grade />
      <Kinetic at={4.1} x={110} y={90} lines={["THE ONLY MATERIAL STRONG", "ENOUGH TO {{SURVIVE}}…"]} size={56} out={11} />
      <Kinetic at={9.5} x={110} y={270} lines={["…WAS ALREADY [[GROWING]]"]} size={56} out={11} />
      <InfoCard at={11.5} x={1080} y={560} w={730} from="right" kicker="Field guide · species" title={<i>Ficus elastica</i>} sub={<HighlighterSweep at={14.2}>Indian Rubber Fig</HighlighterSweep>} body="Native to the riverbanks of the Khasi Hills" />
    </KineticBeat>
  );
};

/* B8 · 155–175 · macro on the branches, emerald arrows down the aerial roots */
const ROOT_X = [0.352, 0.4, 0.563, 0.61, 0.66];
export const B8: React.FC = () => {
  const c = useCard([{ ...FULL, z: 1.6, fx: 0.5, fy: 0.28, at: 0 }, { at: 9.7, z: 1.45, fy: 0.72, soft: true }, { at: 15, z: 1.0, fy: 0.5, soft: true }], "none", { bleed: true, shake: 2 });
  return (
    <KineticBeat card={c} hero>
      <KineticCard card={c} src={P(4)} bleed clip="clip_4_ficus_sway.mp4" fx={<>
        <LiveRegion src={P(4)} id="b8c" rect={[0, 0.02, 1, 0.52]} kind="rustle" scale={9} />
        <Pollen seed={8} />
      </>}>
        {ROOT_X.map((x, i) => <FlowPath key={i} at={6.1 + i * 0.25} pts={[[x * 1920, 480], [x * 1920 + (i % 2 ? 10 : -10), 700], [x * 1920, 920]]} dur={2.2} width={9} />)}
      </KineticCard>
      <Grade />
      <Kinetic at={0.4} x={110} y={90} lines={["ORDINARY ROOTS", "STAY {{HIDDEN UNDERGROUND}}"]} size={56} out={5.8} />
      <AnimatedCallout at={6.1} anchor={c.at(0.4, 0.62)} label={[180, 260]} text="Secondary Aerial Roots" sub="GROWN DOWN FROM THE BRANCHES" out={14.8} />
      <Kinetic at={12.5} x={1260} y={760} lines={["SEARCHING FOR", "[[WATER & NUTRIENTS]]"]} size={54} />
    </KineticBeat>
  );
};

/* B9 · 175–198 · p05 tilted card + Step 1 badge */
export const B9: React.FC = () => {
  const c = useCard([{ x: 960, y: 545, w: 1400, rot: 3, z: 1, fx: 0.5, fy: 0.5, at: 0 }, { at: 12, z: 1.35, fx: 0.42, fy: 0.55, rot: 1, soft: true }, { at: 19.5, z: 1.12, fx: 0.45, soft: true }], "tilt", { seed: 9 });
  return (
    <KineticBeat card={c} seed={9}>
      <KineticCard card={c} src={P(5)} fx={<Pollen n={18} seed={9} opacity={0.5} />} />
      <Kinetic at={6.3} x={130} y={60} lines={["[[HIJACK]] THE", "GROWTH SYSTEM"]} size={70} out={11.6} />
      <Kinetic at={12.3} x={130} y={60} lines={["NO TREES CHOPPED"]} size={60} out={18.3} />
      <InkStamp at={14.3} x={1500} y={230} lines={["NO TIMBER CUT"]} color={EMERALD} size={60} rot={8} out={18.3} />
      <InfoCard at={18.7} x={1090} y={600} w={740} from="right" kicker="Step 1" title="Hollowed Betel Nut Palm" titleSize={50} sub={<>locally <HighlighterSweep at={21.1}>“Kwai”</HighlighterSweep></>} />
    </KineticBeat>
  );
};

/* B10 · 198–220 · zoom into the tube, glowing root path across the stream */
export const B10: React.FC = () => {
  const c = useCard([{ x: 960, y: 540, w: 1440, rot: -1, z: 1.5, fx: 0.45, fy: 0.56, at: 0 }, { at: 11, z: 1, fx: 0.5, fy: 0.5, soft: true }, { at: 15, ...SPL }], "none", { seed: 10 });
  return (
    <KineticBeat card={c} seed={10}>
      <KineticCard card={c} src={P(5)}>
        <FlowPath at={3.1} pts={[px(0.2, 0.5), px(0.45, 0.55), px(0.69, 0.59)]} dur={3} width={12} />
        <FlowPath at={6.5} pts={[px(0.69, 0.59), px(0.725, 0.72), px(0.8, 0.66), px(0.87, 0.6)]} dur={4} width={12} />
      </KineticCard>
      <Kinetic at={3.1} x={130} y={60} lines={["LAID ACROSS LIKE", "NATURAL {{PIPES}}"]} size={62} out={10.8} />
      <Kinetic at={12.4} x={960} y={880} align="center" lines={["[[INCH BY INCH]] → THE OPPOSITE BANK"]} size={52} rot={0} out={14.8} />
      <StepList x={1150} y={230} w={710} title="HOW A ROOT BRIDGE IS GUIDED" titleAt={15.2} items={[{ at: 15.5, text: "Lay a hollow palm trunk" }, { at: 16.0, text: "Thread young aerial roots" }, { at: 16.5, text: "Guide them across the river" }, { at: 17.0, text: "Anchor in the far bank" }]} />
    </KineticBeat>
  );
};

/* B11 · 220–242 · hero clip_6 + inosculation definition card */
export const B11: React.FC = () => {
  const c = useCard([{ ...FULL, at: 0 }, { at: 0, z: 1.2, fx: 0.52, fy: 0.5, dur: 22 }], "none", { bleed: true, shake: 2 });
  return (
    <KineticBeat card={c} hero>
      <KineticCard card={c} src={P(6)} bleed clip="clip_6_roots_growing.mp4" fx={<>
        <LiveRegion src={P(6)} id="b11c" rect={[0, 0, 1, 0.35]} kind="rustle" scale={8} />
        <Glints rect={[0.3, 0.3, 0.8, 0.8]} />
        <Dapple />
      </>} />
      <Grade />
      <Kinetic at={0.6} x={110} y={90} lines={["ONCE THE ROOTS REACH", "THE OTHER SIDE…"]} size={54} out={5.8} />
      <Kinetic at={6.1} x={110} y={90} lines={["ANCHORED DEEP", "INTO THE {{SOIL}}"]} size={66} out={10.8} />
      <InfoCard at={11.3} x={110} y={470} w={860} kicker="Definition" title="INOSCULATION" titleSize={74} sub={<>Nature’s <HighlighterSweep at={13.9}>Self-Grafting</HighlighterSweep></>} body={<><i>(noun)</i> · in-oss-kyoo-LAY-shun</>} />
    </KineticBeat>
  );
};

/* B12 · 242–265 · magnifiers on fusing roots + vascular merge */
export const B12: React.FC = () => {
  const c = useCard([{ ...WIDEC, rot: 2, at: 0 }, { at: 3.3, ...SPL }, { at: 12, z: 1.9, fx: 0.44, fy: 0.58, soft: true }, { at: 17.5, z: 1, soft: true }], "drop", { seed: 12 });
  return (
    <KineticBeat card={c} seed={12}>
      <KineticCard card={c} src={P(6)} fx={<Glints rect={[0.3, 0.3, 0.8, 0.8]} n={10} />}>
        <Magnifier at={0.5} x={845} y={626} r={120} out={11.5} />
        <Magnifier at={0.8} x={1190} y={464} r={120} out={11.5} />
        <Rings at={12} x={845} y={626} r={190} out={18} />
      </KineticCard>
      <Kinetic at={1.7} x={130} y={60} lines={["OUTER {{BARK}} WEARS AWAY"]} size={58} out={3.2} />
      <VascularMerge at={3.3} x={1140} y={250} w={730} h={400} />
      <Kinetic at={5.6} x={1150} y={720} lines={["ONE CONTINUOUS", "[[LIVING ORGANISM]]"]} size={54} />
    </KineticBeat>
  );
};

/* B13 · 265–282 · footsteps press the root deck */
const FEET: [number, number][] = [[600, 215], [870, 205], [1140, 195]];
export const B13: React.FC = () => {
  const c = useCard([{ ...WIDEC, at: 0 }, { at: 9.4, ...SPL }], "scale", { seed: 13 });
  return (
    <KineticBeat card={c} seed={13}>
      <KineticCard card={c} src={P(7)}>
        <FootPress at={4.5} pts={FEET} />
      </KineticCard>
      <Kinetic at={2.1} x={960} y={880} align="center" lines={["HOW DOES IT RESPOND TO [[WEIGHT]]?"]} size={54} rot={0} out={9.1} />
      <InfoCard at={9.4} x={1150} y={170} w={710} from="right" kicker="Plant biology" title="Thigmomorphogenesis" titleSize={50} sub="thig-mo-mor-fo-JEN-uh-sis" />
      <Kinetic at={12.4} x={1160} y={560} lines={["STRESS + PRESSURE ↓"]} size={46} />
      <Kinetic at={15.7} x={1160} y={670} lines={["[[THICKER · DENSER · STRONGER]]"]} size={40} />
    </KineticBeat>
  );
};

/* B14 · 282–300 · pulsing growth rings + yellow bar */
export const B14: React.FC = () => {
  const c = useCard([{ x: 960, y: 540, w: 1440, rot: 1, z: 1.6, fx: 0.45, fy: 0.58, at: 0 }, { at: 7.1, z: 1, fx: 0.5, fy: 0.5, soft: true }], "none", { seed: 14 });
  return (
    <KineticBeat card={c} seed={14}>
      <KineticCard card={c} src={P(7)}>
        <Rings at={0} x={864} y={626} r={210} />
        <FootPress at={7.1} pts={FEET} period={1.1} />
      </KineticCard>
      <Kinetic at={0.4} x={960} y={70} align="center" lines={["[[THIGMOMORPHOGENESIS:]] STRONGER UNDER WEIGHT"]} size={48} rot={0} out={6.8} />
      <Kinetic at={9.2} x={960} y={880} align="center" lines={["FOOTSTEPS SEND {{MECHANICAL SIGNALS}}"]} size={50} rot={0} out={11.9} />
      <Kinetic at={12.2} x={960} y={880} align="center" lines={["REINFORCING [[LOAD-BEARING FIBERS]]"]} size={50} rot={0} />
    </KineticBeat>
  );
};

/* B15–B16 · 300–345 · four-stage panel pans with a timeline bar */
const STAGES = (o: number) => [{ at: 0.6 - o, label: "Plant the fig", year: "Year 0" }, { at: 11 - o, label: "Thread the roots", year: "Years 1–5" }, { at: 22 - o, label: "Roots thicken", year: "15–30 yrs" }, { at: 30 - o, label: "Built for generations", year: "500+ yrs" }];
export const B15: React.FC = () => {
  const c = useCard([{ x: 960, y: 490, w: 1500, rot: -1, z: 1.9, fx: 0.18, fy: 0.5, at: 0 }, { at: 11, fx: 0.39, soft: true }], "drop", { seed: 15 });
  return (
    <KineticBeat card={c} seed={15}>
      <KineticCard card={c} src={P(8)} />
      <TimelineBar x0={330} x1={1560} y={975} stops={STAGES(0)} start={0} />
      <Kinetic at={6.0} x={110} y={60} lines={["[[FOREST TIME]],", "NOT HUMAN TIME"]} size={64} out={11.2} />
      <Kinetic at={11.6} x={110} y={60} lines={["{{15–30 YEARS}} BEFORE", "IT CAN CARRY A PERSON"]} size={60} />
    </KineticBeat>
  );
};
export const B16: React.FC = () => {
  const c = useCard([{ x: 960, y: 490, w: 1500, rot: -1, z: 1.9, fx: 0.61, fy: 0.5, at: 0 }, { at: 8, fx: 0.83, soft: true }, { at: 15, z: 1, fx: 0.5, soft: true }], "none", { seed: 15 });
  return (
    <KineticBeat card={c} seed={15}>
      <KineticCard card={c} src={P(8)} />
      <TimelineBar x0={330} x1={1560} y={975} stops={STAGES(22)} start={-22} />
      <Kinetic at={2.6} x={110} y={60} lines={["THE PLANTER", "[[RARELY WALKS IT]]"]} size={64} out={8.5} />
      <Kinetic at={8.8} x={110} y={60} lines={["A DELIBERATE,", "{{PATIENT}} ACT"]} size={64} out={14.6} />
      <StampBadge at={13} x={1520} y={330} ring="BUILT FOR THE NEXT GENERATION • " center={["FOR", "GRAND-", "CHILDREN"]} d={360} />
    </KineticBeat>
  );
};

/* B17–B18 · 345–385 · lifespan race + capacity stamp */
export const B17: React.FC = () => {
  const c = useCard([{ ...WIDEC, rot: 2, at: 0 }, { at: 6, z: 1.3, fx: 0.74, fy: 0.5, soft: true }, { at: 12, ...SPL, z: 1 }], "left", { seed: 17 });
  return (
    <KineticBeat card={c} seed={17}>
      <KineticCard card={c} src={P(9)} />
      <Kinetic at={3.5} x={130} y={60} lines={["A MATURE {{JINGKIENG JRI}}"]} size={60} out={11.7} />
      <AnimatedCallout at={6.6} anchor={c.at(0.74, 0.5)} label={[1180, 860]} text="Living root bridge" sub="PAYOFF UNMATCHED BY MODERN CONSTRUCTION" out={11.7} />
      <Kinetic at={13.5} x={1160} y={110} lines={["LIFESPAN IN A MONSOON ZONE"]} size={34} strip={false} color={EMERALD} rot={0} />
      <Fade from={13.3}><LifespanBars x={1180} y={850} h={580} concreteAt={13.5} rootsAt={26.6} /></Fade>
    </KineticBeat>
  );
};
export const B18: React.FC = () => {
  const c = useCard([{ ...SPL, fx: 0.5, fy: 0.5, at: 0 }, { at: 9.4, x: 960, y: 540, w: 1440, rot: -1, z: 1.25, fx: 0.74, fy: 0.5 }], "none", { seed: 17 });
  return (
    <KineticBeat card={c} seed={17}>
      <KineticCard card={c} src={P(9)}>
        <WeightArrows at={9.8} pts={[[1290, 450], [1420, 440], [1550, 460]]} len={90} />
      </KineticCard>
      <Fade out={9.2}>
        <Kinetic at={-20} x={1160} y={110} lines={["LIFESPAN IN A MONSOON ZONE"]} size={34} strip={false} color={EMERALD} rot={0} />
        <LifespanBars x={1180} y={850} h={580} concreteAt={-6.5} rootsAt={6.6} />
      </Fade>
      <StampBadge at={10.0} x={1540} y={290} ring="CAPACITY • CAPACITY • CAPACITY • " center={["50+", "PEOPLE", "AT ONCE"]} d={380} />
      <Kinetic at={13} x={130} y={860} lines={["NO REINFORCED CONCRETE. [[JUST ROOTS.]]"]} size={48} />
    </KineticBeat>
  );
};

/* B19 · 385–402 · hero clip_10: double-decker in mist, flood level rises */
export const B19: React.FC = () => {
  const c = useCard([{ ...FULL, z: 1.25, fx: 0.5, fy: 0.75, at: 0 }, { at: 0, fy: 0.35, dur: 16 }], "none", { bleed: true, shake: 2 });
  return (
    <KineticBeat card={c} hero>
      <KineticCard card={c} src={P(10)} bleed clip="clip_10_double_decker_mist.mp4" fx={<>
        <LiveRegion src={P(10)} id="b19r" rect={[0, 0.7, 1, 0.94]} speed={75} scale={16} />
        <WaterSheen rect={[0.05, 0.74, 0.95, 0.9]} />
        <Mist y={0.48} opacity={0.5} />
        <Mist y={0.2} opacity={0.35} seed={7} />
      </>}>
        <Magnifier at={9.7} x={922} y={605} r={130} out={15.4} />
        <WaterLevel at={13} from={1060} to={486} dur={3.5} label="HISTORIC FLOODLINE" labelX={360} />
      </KineticCard>
      <Grade />
      <Kinetic at={2.6} x={110} y={90} lines={["{{CYCLONE}}? DEBRIS?"]} accent={RUST} size={70} out={9.3} />
      <Kinetic at={9.7} x={110} y={90} lines={["IT [[HEALS ITSELF]]"]} size={70} out={15.4} />
      <Kinetic at={15.7} x={110} y={90} lines={["VILLAGE OF {{NONGRIAT}}"]} size={62} />
    </KineticBeat>
  );
};

/* B20 · 402–420 · tier callouts + location stamp */
export const B20: React.FC = () => {
  const c = useCard([{ x: 960, y: 540, w: 1440, rot: -1.5, z: 1.05, fx: 0.5, fy: 0.45, at: 0 }, { at: 11.9, x: 600, w: 1020, rot: -2 }], "none", { seed: 20 });
  return (
    <KineticBeat card={c} seed={20}>
      <KineticCard card={c} src={P(10)} fx={<LiveRegion src={P(10)} id="b20r" rect={[0, 0.7, 1, 0.94]} speed={70} />}>
        <WaterLevel at={0} from={486} to={486} dur={0.1} label="HISTORIC FLOODLINE" labelX={360} />
      </KineticCard>
      <Fade out={11.6}>
        <AnimatedCallout at={2.2} anchor={c.at(0.48, 0.56)} label={[1700, 760]} align="right" text="Lower Tier" sub="THE ORIGINAL BRIDGE" color={SAGE} />
        <AnimatedCallout at={6.6} anchor={c.at(0.5, 0.33)} label={[250, 170]} text="Upper Tier" sub="WOVEN ABOVE THE HISTORIC FLOODLINE" />
      </Fade>
      <StampBadge at={11.9} x={1470} y={540} ring="UMSHIANG DOUBLE-DECKER • ROOT BRIDGE • " center={["NONGRIAT", "MEGHALAYA"]} d={440} />
    </KineticBeat>
  );
};

/* B21 · 420–440 · the longest span: scale-in + tape measure */
export const B21: React.FC = () => {
  const c = useCard([{ x: 960, y: 545, w: 1500, rot: -1, z: 1, fx: 0.5, fy: 0.5, at: 0 }, { at: 14.3, z: 1.12, fx: 0.5, fy: 0.45, soft: true }], "scale", { seed: 21 });
  return (
    <KineticBeat card={c} seed={21}>
      <KineticCard card={c} src={P(11)} fx={<><LiveRegion src={P(11)} id="b21r" rect={[0.45, 0.65, 0.8, 0.92]} speed={55} /><Mist y={0.3} opacity={0.3} /></>} />
      <Kinetic at={3.8} x={120} y={50} lines={["ACROSS THE VALLEYS OF {{MEGHALAYA}}"]} size={48} out={13.9} />
      <Pill at={7.2} x={1460} y={210} big="100+" small="LIVING BRIDGES" out={13.9} />
      <Pill at={10.0} x={1460} y={340} big="70+" small="VILLAGES CONNECTED" out={13.9} />
      <Kinetic at={14.3} x={120} y={50} lines={["NEAR {{PYNURSLA}}"]} size={60} />
      <TapeMeasure at={17.9} a={c.at(0.31, 0.43)} b={c.at(0.71, 0.43)} label="50+ METERS (160+ FT)" />
    </KineticBeat>
  );
};

/* B22 · 440–460 · LONGEST LIVING ROOT BRIDGE stamp, then field atlas */
export const B22: React.FC = () => {
  const c = useCard([{ x: 960, y: 545, w: 1500, rot: -1, z: 1.4, fx: 0.5, fy: 0.5, at: 0 }, { at: 8, ...SPL, z: 1 }], "none", { seed: 22 });
  return (
    <KineticBeat card={c} seed={22}>
      <KineticCard card={c} src={P(11)} fx={<><LiveRegion src={P(11)} id="b22r" rect={[0.45, 0.65, 0.8, 0.92]} speed={55} /><Mist y={0.3} opacity={0.3} /></>} />
      <Kinetic at={1.0} x={120} y={60} lines={["HIGH ABOVE A", "[[ROARING CANYON]]"]} size={64} out={7.7} />
      <StampBadge at={4.1} x={1480} y={700} ring="LONGEST LIVING ROOT BRIDGE ON EARTH • " center={["RANGTHILLIANG", "PYNURSLA"]} d={460} out={7.8} />
      <StepList x={1150} y={220} w={720} title="FIELD ATLAS · MEGHALAYA" titleAt={8.3} items={[{ at: 8.7, text: "100+ living root bridges" }, { at: 9.2, text: "70+ villages connected" }, { at: 9.7, text: "50+ m longest span" }, { at: 10.2, text: "500+ year lifespan" }]} />
    </KineticBeat>
  );
};

/* B23 · 460–478 · stewards: p12 tilts in + bouncing badges */
export const B23: React.FC = () => {
  const c = useCard([{ ...WIDEC, rot: 2.5, at: 0 }, { at: 12.3, z: 1.45, fx: 0.45, fy: 0.42, soft: true }], "tilt", { seed: 23 });
  return (
    <KineticBeat card={c} seed={23}>
      <KineticCard card={c} src={P(12)} fx={<Pollen n={16} seed={23} opacity={0.5} />} />
      <Pill at={0.8} x={1480} y={190} big="100+" small="BRIDGES" out={5.2} />
      <Pill at={1.6} x={1480} y={320} big="70+" small="VILLAGES" out={5.2} />
      <Kinetic at={5.6} x={130} y={60} lines={["NEVER TRULY", "[[“FINISHED”]]"]} size={70} out={8.8} />
      <Kinetic at={9.0} x={130} y={60} lines={["LIVING {{PARTNERSHIPS}}"]} size={70} out={12.1} />
      <AnimatedCallout at={12.6} anchor={c.at(0.45, 0.42)} label={[1280, 830]} text="Generations of local stewards" />
      <AnimatedCallout at={15.2} anchor={c.at(0.36, 0.7)} label={[200, 160]} text="Tucking stray tendrils" sub="INTO THE HANDRAILS" color={SAGE} />
    </KineticBeat>
  );
};

/* B24 · 478–495 · maintenance pointers */
export const B24: React.FC = () => {
  const c = useCard([{ x: 960, y: 540, w: 1440, rot: -1, z: 1.45, fx: 0.58, fy: 0.62, at: 0 }, { at: 10, z: 1, fx: 0.5, fy: 0.5, soft: true }], "none", { seed: 24 });
  return (
    <KineticBeat card={c} seed={24}>
      <KineticCard card={c} src={P(12)} />
      <Fade out={9.8}>
        <AnimatedCallout at={0.3} num={1} anchor={c.at(0.4, 0.42)} label={[1330, 190]} text="Handrail Weaving" />
        <AnimatedCallout at={1.3} num={2} anchor={c.at(0.32, 0.74)} label={[1330, 310]} text="Debris Clearing" sub="SO THE ROOTS DON’T ROT" />
        <AnimatedCallout at={3.8} num={3} anchor={c.at(0.6, 0.66)} label={[1330, 440]} text="Stone Decking" />
      </Fade>
      <Kinetic at={8.3} x={960} y={880} align="center" lines={["A FLAT, [[NON-SLIP]] WALKING DECK"]} size={56} rot={0} />
    </KineticBeat>
  );
};

/* B25 · 495–520 · UNESCO dossier */
export const B25: React.FC = () => {
  const c = useCard([{ ...WIDEC, at: 0 }, { at: 10, z: 1.3, fx: 0.5, fy: 0.45, soft: true }, { at: 20, ...SPL }], "drop", { seed: 25 });
  return (
    <KineticBeat card={c} seed={25}>
      <KineticCard card={c} src={P(13)} />
      <Kinetic at={2.5} x={960} y={50} align="center" lines={["[[2026 · UNESCO WORLD HERITAGE NOMINATION]]"]} size={48} rot={0} out={19.7} />
      <Kinetic at={5.7} x={960} y={900} align="center" lines={["The Jingkieng Jri Cultural Landscape"]} size={44} serif italic rot={0} out={15.2} />
      <StampBadge at={8.8} x={1580} y={760} ring="WORLD HERITAGE • NOMINATED • " center={["UNESCO", "2026"]} d={340} out={19.7} />
      <Kinetic at={15.5} x={130} y={170} lines={["AN [[INDIGENOUS]]", "KNOWLEDGE SYSTEM"]} size={62} out={19.7} />
      <Kinetic at={18.5} x={130} y={380} lines={["{{ZERO-CARBON}} ENGINEERING"]} size={56} out={19.7} />
      <Kinetic at={20.2} x={1160} y={330} lines={["NOT JUST", "BRIDGES —", "A [[SYSTEM]]"]} size={84} serif stagger={0.12} />
    </KineticBeat>
  );
};

/* B26 · 520–545 · Khasi → Baubotanik */
export const B26: React.FC = () => {
  const c = useCard([{ x: 960, y: 560, w: 1400, rot: 1.5, z: 1, fx: 0.5, fy: 0.5, at: 0 }, { at: 14, z: 1.35, fx: 0.68, fy: 0.45, soft: true }, { at: 19, z: 1, soft: true }], "right", { seed: 26 });
  return (
    <KineticBeat card={c} seed={26}>
      <KineticCard card={c} src={P(14)} fx={<Pollen n={14} seed={26} opacity={0.45} />} />
      <Kinetic at={2.2} x={960} y={40} align="center" lines={["ENGINEERS & {{BIO-ARCHITECTS}} WORLDWIDE"]} size={46} rot={0} out={9.0} />
      <Fade from={6.9} out={13.8}>
        <FlowPath at={7.6} pts={[[470, 820], [960, 620], [1450, 820]]} dur={1.6} width={10} color={OCHRE} />
        <Kinetic at={6.9} x={140} y={850} lines={["Khasi {{Jingkieng Jri}}"]} size={40} serif />
        <Kinetic at={8.6} x={1780} y={830} align="right" lines={["Modern European", "{{Baubotanik}} Architecture"]} size={36} serif />
      </Fade>
      <Kinetic at={9.3} x={960} y={40} align="center" lines={["INSPIRING [[CLIMATE-RESILIENT]] CITIES"]} size={46} rot={0} out={17.2} />
      <InkStamp at={12.6} x={1500} y={330} lines={["STUDIED", "WORLDWIDE"]} color={EMERALD} size={58} rot={7} out={16.8} />
      <AnimatedCallout at={17.5} anchor={c.at(0.25, 0.55)} label={[180, 150]} text="Self-repairing flood barriers" color={SAGE} />
      <AnimatedCallout at={19.8} anchor={c.at(0.7, 0.42)} label={[1760, 150]} align="right" text="Living urban walkways" />
    </KineticBeat>
  );
};

/* B27–B28 · 545–570 · hero clip_15 drone rise, quote, end card */
const droneKeys = (o: number) => [{ ...FULL, z: 1.4, fx: 0.5, fy: 0.62, at: -o }, { at: -o, z: 1.0, fy: 0.5, dur: 25 }];
const DroneFx = <>
  <LiveRegion src={P(15)} id="b27r" rect={[0.25, 0.6, 0.75, 0.95]} speed={45} />
  <Mist y={0.38} opacity={0.45} />
  <Mist y={0.15} opacity={0.3} seed={9} />
  <SunRays x={0.6} />
  <Pollen n={22} seed={27} opacity={0.6} />
</>;
export const B27: React.FC = () => {
  const c = useCard(droneKeys(0), "none", { bleed: true, shake: 1.5 });
  return (
    <KineticBeat card={c} hero>
      <KineticCard card={c} src={P(15)} bleed clip="clip_15_outro_drone.mp4" fx={DroneFx} />
      <Grade strength={0.8} />
      <Kinetic at={0.7} x={110} y={90} lines={["AS MODERN CITIES SCRAMBLE", "FOR {{SUSTAINABLE}} MATERIALS…"]} size={52} out={6.5} />
      <AnimatedCallout at={2.5} anchor={c.at(0.5, 0.62)} label={[1640, 330]} align="right" text="A living root bridge" out={6.5} />
      <Kinetic at={10.2} x={960} y={880} align="center" lines={["NOT INVENTED IN A LAB — [[GROWN.]]"]} size={50} rot={0} out={12.6} />
    </KineticBeat>
  );
};

const QUOTE = ["“Work", "with", "nature,", "and", "what", "we", "build", "can"];
export const B28: React.FC = () => {
  const c = useCard(droneKeys(13), "none", { bleed: true, shake: 1.5 });
  const { t, sp } = useT();
  const endAt = 9.0, ls = sp(endAt);
  return (
    <KineticBeat card={c} hero hideLogo={endAt - 0.3}>
      <KineticCard card={c} src={P(15)} bleed clip="clip_15_outro_drone.mp4" fx={DroneFx} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 65% at 50% 45%, rgba(243,239,228,0.9), rgba(243,239,228,0.66))", opacity: ramp(t, 0, 1.2) }} />
      <div style={{ position: "absolute", left: 160, right: 160, top: 230, textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontSize: 78, lineHeight: 1.22, color: "#22302A", transform: `translateY(${-ramp(t, endAt - 0.4, 0.8) * 60}px)` }}>
        {QUOTE.map((wd, i) => {
          const p = sp(0.5 + i * 0.32);
          return <span key={i} style={{ display: "inline-block", marginRight: 22, opacity: clamp01(p * 2), transform: `translateY(${(1 - Math.min(1, p)) * 30}px) rotate(${(1 - Math.min(1, p)) * -6}deg)` }}>{wd}{i === 6 ? <br /> : null}</span>;
        })}
        <span style={{ display: "inline-block", opacity: clamp01(sp(7.6) * 2) }}><HighlighterSweep at={8.0} dur={0.8}>last forever.”</HighlighterSweep></span>
      </div>
      {ls > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 600, display: "flex", justifyContent: "center", alignItems: "center", gap: 34, opacity: clamp01(ls * 1.4), transform: `scale(${0.6 + 0.4 * ls})` }}>
          <div style={{ width: 180, height: 180, borderRadius: "50%", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 6px #FFFFFF, 0 16px 32px rgba(0,0,0,0.25)" }}>
            <Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 166, height: 166 }} />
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
      <AbsoluteFill style={{ background: "#000", opacity: ramp(t, 11.0, 1.0) }} />
    </KineticBeat>
  );
};

export const BEATS = [B1, B2, B3, B4, B5, B6, B7, B8, B9, B10, B11, B12, B13, B14, B15, B16, B17, B18, B19, B20, B21, B22, B23, B24, B25, B26, B27, B28];
export const BEAT_STARTS = [0, 20, 40, 62, 85, 110, 135, 155, 175, 198, 220, 242, 265, 282, 300, 322, 345, 365, 385, 402, 420, 440, 460, 478, 495, 520, 545, 558, 570];
