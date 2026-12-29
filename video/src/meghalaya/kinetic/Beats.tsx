import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { KineticBeat } from "./KineticBeat";
import { FULL, KineticCard, useCard } from "./KineticCard";
import { Dapple, Glints, Lightning, LiveRegion, Mist, Pollen, RainStreaks, Ripples, SunRays, WaterSheen } from "./LiveFX";
import { HighlighterSweep, Kinetic } from "./HighlighterSweep";
import { AnimatedCallout } from "./AnimatedCallout";
import { InfoCard, InkStamp, Pill, StampBadge } from "./Badges";
import {
  FloodWave, FlowPath, FootPress, LifespanBars, Magnifier, Odometer, RaceBars, Rings, StepList, TapeMeasure, TimelineBar,
  VascularMerge, WaterLevel, WeightArrows, WindArrows,
} from "./AnimatedChart";
import { CARD, EMERALD, INK, OCHRE, RED, RUST, SAGE, SANS, SERIF, SOFT, WATER, clamp01, lerp, paperFloat, ramp, useT } from "./motion";

/*
 * 28 kinetic beats. All times are beat-local seconds on the original 9:30 slot timeline (BEAT_STARTS);
 * timing.ts maps them onto the packed, audio-first timeline so each beat still lands on its words.
 *
 * Layout zones (no graphic sits on top of another, and no text sits on a picture card):
 *   TOP BAND      y 30–230   headlines (max two lines, one at a time)
 *   CARD (wide)   x 200–1380, y 268–932   the picture card, set left
 *   RIGHT COLUMN  x 1430–1880, y 268–860  stamps, pills, callout labels, field cards
 *   SPLIT         card x 70–1050 / panel x 1110–1880, y 260–880  diagrams and charts
 *   LOGO          bottom-right corner, kept clear
 * Full-bleed hero beats carry their text on paper strips over the image.
 */

const P = (n: number) => `meghalaya/long/img/p${String(n).padStart(2, "0")}.jpg`;
const px = (fx: number, fy: number): [number, number] => [fx * 1920, fy * 1080];

const HX = 110, HY = 40, HS = 54; // headline position / size
const RC = 1430; // right column left edge
const RCX = 1655; // right column centre
const PX = 1110; // split panel left edge

const W = { x: 790, y: 600, w: 1180, rot: -1.5, z: 1, fx: 0.5, fy: 0.5 }; // wide card, set left
const SPL = { x: 560, y: 600, w: 980, rot: -1.5, z: 1 }; // split-screen card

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

/** red map pin that drops with a bounce; its label flag sits out in the right column on a leader line */
const PinDrop: React.FC<{ at: number; x: number; y: number; lx: number; ly: number; label: React.ReactNode; sub?: string }> = ({ at, x, y, lx, ly, label, sub }) => {
  const { t, sp } = useT();
  if (t < at) return null;
  const p = sp(at, { mass: 0.8, damping: 7, stiffness: 170 });
  const pl = sp(at + 0.35);
  const line = ramp(t, at + 0.25, 0.4);
  const pulse = ((t - at) % 1.6) / 1.6;
  const d = `M${x} ${y - 58} Q${(x + lx) / 2} ${Math.min(y, ly) - 80} ${lx} ${ly}`;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={d} pathLength={1} fill="none" stroke="#FFFFFF" strokeWidth={9} strokeDasharray="1 1" strokeDashoffset={1 - line} />
        <path d={d} pathLength={1} fill="none" stroke={RED} strokeWidth={4.5} strokeDasharray="1 1" strokeDashoffset={1 - line} />
        <ellipse cx={x} cy={y + 4} rx={20 * Math.min(1, p)} ry={7 * Math.min(1, p)} fill="rgba(0,0,0,0.35)" />
        <circle cx={x} cy={y} r={14 + 46 * pulse} fill="none" stroke={RED} strokeWidth={4} opacity={(1 - pulse) * clamp01(p)} />
        <g transform={`translate(${x} ${y - (1 - p) * 420}) scale(${0.6 + 0.4 * Math.min(1.2, p)})`}>
          <path d="M0 0 C-10 -22 -30 -34 -30 -58 A30 30 0 1 1 30 -58 C30 -34 10 -22 0 0 Z" fill={RED} stroke="#FFFFFF" strokeWidth={5} />
          <circle cx={0} cy={-58} r={11} fill="#FFFFFF" />
        </g>
      </svg>
      {pl > 0 && (
        <div style={{ position: "absolute", left: lx, top: ly, transform: `translateY(-50%) scale(${0.5 + 0.5 * pl}) rotate(${-2 + (1 - Math.min(1, pl)) * -10}deg)`, transformOrigin: "0 50%", opacity: clamp01(pl * 2), background: CARD, padding: "14px 26px 16px", borderLeft: `10px solid ${RED}`, boxShadow: "0 0 0 5px #FFFFFF, 0 14px 28px rgba(0,0,0,0.3)", whiteSpace: "nowrap" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: INK, letterSpacing: 1 }}>{label}</div>
          {sub && <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 28, color: EMERALD, marginTop: 2 }}>{sub}</div>}
        </div>
      )}
    </div>
  );
};

/** paper region tag pinned onto a map plate (plate coordinates) */
const RegionTag: React.FC<{ at: number; x: number; y: number; text: string }> = ({ at, x, y, text }) => {
  const { t, sp } = useT();
  if (t < at) return null;
  const p = sp(at);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${p}) rotate(-2deg)`, opacity: clamp01(p * 2), background: CARD, color: INK, fontFamily: SANS, fontWeight: 900, fontSize: 46, letterSpacing: 3, padding: "10px 26px", borderLeft: `10px solid ${EMERALD}`, boxShadow: "0 0 0 5px #FFFFFF, 0 12px 24px rgba(0,0,0,0.3)", whiteSpace: "nowrap" }}>{text}</div>
  );
};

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
  const c = useCard([{ ...W, rot: -3, z: 1.06, at: 0 }, { at: 3.5, z: 1.28, fx: 0.5, fy: 0.62, soft: true }, { at: 9.6, ...SPL, rot: -2.5 }], "drop", { seed: 2 });
  return (
    <KineticBeat card={c} seed={2}>
      <KineticCard card={c} src={P(10)} fx={<>
        <LiveRegion src={P(10)} id="b2r" rect={[0, 0.72, 1, 0.94]} speed={60} />
        <Mist y={0.45} opacity={0.35} />
      </>} />
      <Kinetic at={2.2} x={HX} y={HY} lines={["ONE CORNER OF", "NORTHEAST {{INDIA}}"]} size={HS} out={9.3} />
      <InkStamp at={7.0} x={RCX} y={560} lines={["OBLITERATES", "IT"]} size={56} rot={-8} out={9.3} />
      <Kinetic at={10.0} x={PX} y={290} lines={["THE LIVING", "[[ROOT BRIDGES]]", "OF MEGHALAYA"]} size={80} serif rot={-1} stagger={0.1} />
      <AnimatedCallout at={13.1} anchor={c.at(0.5, 0.45)} label={[PX + 10, 680]} text="Khasi · Jaintia · Garo" sub="MEGHALAYA’S THREE INDIGENOUS PEOPLES" size={30} out={15.7} />
      <AnimatedCallout at={15.9} anchor={c.at(0.5, 0.72)} label={[PX + 10, 680]} text="Khasi & Jaintia Hills" sub="HOME OF THE LIVING ROOT BRIDGES" size={30} />
      <Kinetic at={17.5} x={HX} y={HY} lines={["GROWN, {{NOT BUILT.}}"]} size={HS} />
    </KineticBeat>
  );
};

/* B3 · 40–62 · map drop + red pin */
export const B3: React.FC = () => {
  const c = useCard([{ ...W, rot: 2, at: 0 }, { at: 8.8, z: 1.28, fx: 0.55, fy: 0.62, soft: true }, { at: 15, z: 1.14, fx: 0.52, fy: 0.62, soft: true }], "drop", { seed: 3 });
  const pin = c.at(0.54, 0.64);
  return (
    <KineticBeat card={c} seed={3}>
      <KineticCard card={c} src={P(2)}>
        <RegionTag at={18.4} x={470} y={560} text="GARO HILLS" />
        <RegionTag at={18.8} x={1010} y={300} text="KHASI HILLS" />
        <RegionTag at={19.2} x={1500} y={600} text="JAINTIA HILLS" />
        <WindArrows at={17.8} paths={[[[700, 1080], [850, 900], [1000, 760]], [[1100, 1100], [1110, 900], [1060, 770]], [[1500, 1080], [1340, 900], [1140, 780]]]} />
      </KineticCard>
      <Kinetic at={4.8} x={HX} y={HY} lines={["WHY WAIT [[30 YEARS]]", "TO GROW A BRIDGE?"]} size={HS} out={8.6} />
      <Kinetic at={8.8} x={HX} y={HY} lines={["FIRST, THE {{GEOGRAPHY}}"]} size={HS} />
      <PinDrop at={14.1} x={pin[0]} y={pin[1]} lx={RC} ly={420} label="MEGHALAYA" sub="• Abode of Clouds •" />
      <Kinetic at={17.8} x={RC} y={620} lines={["[[BAY OF BENGAL]]", "MONSOON WINDS"]} size={40} rot={-1} />
    </KineticBeat>
  );
};

/* B4 · 62–85 · macro punch-in + SVG rain, odometer + race bars */
export const B4: React.FC = () => {
  const c = useCard([{ ...W, z: 1.4, fx: 0.54, fy: 0.64, at: 0 }, { at: 7.0, ...SPL, z: 1.18, fx: 0.54, fy: 0.64 }], "none", { seed: 4 });
  return (
    <KineticBeat card={c} seed={4}>
      <KineticCard card={c} src={P(2)}>
        <RainStreaks n={130} color="#5AA8D8" opacity={0.75} slant={18} len={52} />
        <Ripples points={[px(0.54, 0.66), px(0.5, 0.64), px(0.57, 0.62), px(0.52, 0.7), px(0.6, 0.68)]} color="#BFE6FF" period={1.2} r={60} />
      </KineticCard>
      <Fade out={6.8}>
        <AnimatedCallout at={1.0} anchor={c.at(0.5, 0.64)} label={[RC, 640]} text="Mawsynram" sub="WETTEST PLACE ON EARTH" color={WATER} />
        <AnimatedCallout at={1.6} anchor={c.at(0.57, 0.62)} label={[RC, 440]} text="Sohra (Cherrapunji)" color={WATER} />
      </Fade>
      <Kinetic at={2.8} x={HX} y={HY} lines={["CLOUDS SLAM THE SOUTHERN", "{{KHASI & JAINTIA HILLS}}"]} size={HS} out={6.8} />
      <Kinetic at={7.4} x={PX + 10} y={300} lines={["ANNUAL RAINFALL"]} size={34} strip={false} color={EMERALD} rot={0} />
      <Fade from={7.3}><div style={{ position: "absolute", left: PX, top: 355 }}><Odometer at={7.4} value={11871} size={104} suffix="MM / YR" dur={2.6} /></div></Fade>
      <RaceBars at={13.5} x={PX - 90} y={560} w={860} max={11871} rows={[{ label: "London", value: 600, color: SAGE }, { label: "Seattle", value: 950, color: SAGE }, { label: "Meghalaya", value: 11871, color: WATER }]} />
      <Kinetic at={15.8} x={HX} y={HY} lines={["[[10× LONDON]] OR SEATTLE"]} size={HS} />
    </KineticBeat>
  );
};

/* B5 · 85–110 · p03 slides left + flood-wave diagram */
export const B5: React.FC = () => {
  const c = useCard([{ ...W, at: 0 }, { at: 4, z: 1.22, fx: 0.25, fy: 0.6, soft: true }, { at: 9, ...SPL, z: 1.1, fx: 0.3, fy: 0.6 }], "drop", { seed: 5 });
  return (
    <KineticBeat card={c} seed={5}>
      <KineticCard card={c} src={P(3)} fx={<RainStreaks n={70} opacity={0.35} />} />
      <Kinetic at={4.1} x={HX} y={HY} lines={["CALM STREAMS →", "{{BOULDER-CRUSHING}} TORRENTS"]} accent={RUST} size={HS} out={8.8} />
      <Kinetic at={9.4} x={HX} y={HY} lines={["…IN A MATTER OF [[MINUTES]]"]} size={HS} out={16.6} />
      <FloodWave at={10} x={PX} y={290} w={750} h={500} />
      <InkStamp at={16.9} x={560} y={150} lines={["A NIGHTMARE"]} size={60} rot={-5} />
      <Kinetic at={19.9} x={PX + 10} y={820} lines={["[[Flash-Flood Undercutting]]"]} size={40} serif />
    </KineticBeat>
  );
};

/* B6 · 110–135 · steel & concrete decay. Strict flex split, nothing positioned on top of anything else:
 *   TOP BAND   headlines, one at a time
 *   LEFT 55%   rusted steel diorama card (pans across the cables, then settles)
 *   RIGHT 40%  corrosion thermometer widget, then the RIGID STRUCTURES FAIL stamp beneath it */
const DecayCard: React.FC = () => {
  const { t, f, sp } = useT();
  const enter = sp(0);
  const pan = sp(7.6, SOFT);
  const z = lerp(1.65, 1, pan), fx = lerp(0.86, 0.5, pan), fy = lerp(0.3, 0.5, pan);
  const fl = paperFloat(f, 6, 0.8);
  const w = 968, h = (w * 9) / 16, Wi = w * z, Hi = h * z;
  const L = Math.min(0, Math.max(w - Wi, w / 2 - fx * Wi)), T = Math.min(0, Math.max(h - Hi, h / 2 - fy * Hi));
  return (
    <div style={{ position: "relative", width: w, height: h, overflow: "hidden", background: "#EDE7D8", transform: `rotate(${-1.2 + fl.rot}deg) translateY(${fl.y}px) scale(${lerp(0.9, 1, Math.min(1, enter))})`, opacity: clamp01(t * 6 + 0.4), boxShadow: "0 0 0 6px #FFFFFF, 0 16px 32px rgba(0,0,0,0.22), 0 34px 60px rgba(40,30,10,0.18)" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "0 0", transform: `translate(${L}px, ${T}px) scale(${Wi / 1920})` }}>
        <Img src={staticFile(P(3))} style={{ width: 1920, height: 1080, display: "block" }} />
        <RainStreaks n={60} opacity={0.3} />
      </div>
      <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 40px rgba(60,40,10,0.12)" }} />
    </div>
  );
};

/** corrosion thermometer: a dial that creeps from 0 to 100 % rust, laid out as a normal block (no absolute coordinates) */
const CorrosionGauge: React.FC<{ at: number; dur: number }> = ({ at, dur }) => {
  const { t, sp } = useT();
  const pin = sp(at);
  const p = ramp(t, at + 0.4, dur);
  const r = 150, cx = 200, cy = 190;
  const a = Math.PI * (1 - p), jitter = p > 0.97 ? Math.sin(t * 40) * 1.5 : 0;
  const arc = (a0: number, a1: number) => `M${cx + Math.cos(a0) * r} ${cy - Math.sin(a0) * r} A${r} ${r} 0 0 1 ${cx + Math.cos(a1) * r} ${cy - Math.sin(a1) * r}`;
  return (
    <div style={{ width: "100%", boxSizing: "border-box", background: CARD, borderRadius: 18, padding: "22px 24px 18px", boxShadow: "0 0 0 6px #FFFFFF, 0 18px 36px rgba(0,0,0,0.25)", display: "flex", alignItems: "center", gap: 20, transform: `scale(${Math.min(1.04, pin)})`, opacity: clamp01(pin * 2) }}>
      <svg width={400} height={210} viewBox="0 0 400 210" style={{ flex: "0 0 auto" }}>
        <path d={arc(Math.PI, 0)} fill="none" stroke="#E2DCCB" strokeWidth={38} />
        {p > 0.002 && <path d={arc(Math.PI, Math.PI * (1 - p))} fill="none" stroke={RUST} strokeWidth={38} />}
        {Array.from({ length: 11 }, (_, i) => { const q = Math.PI * (1 - i / 10); return <line key={i} x1={cx + Math.cos(q) * (r - 30)} y1={cy - Math.sin(q) * (r - 30)} x2={cx + Math.cos(q) * (r - 48)} y2={cy - Math.sin(q) * (r - 48)} stroke={INK} strokeWidth={i % 5 ? 2 : 4} />; })}
        <line x1={cx} y1={cy} x2={cx + Math.cos(a) * (r - 26)} y2={cy - Math.sin(a) * (r - 26) + jitter} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={17} fill={INK} />
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 24, letterSpacing: 5, color: INK }}>CORROSION</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 84, lineHeight: 1, color: RUST }}>{Math.round(p * 100)}%</div>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 24, color: EMERALD }}>one monsoon season</div>
      </div>
    </div>
  );
};

/** ink stamp that thumps down inside its own reserved slot */
const FlowStamp: React.FC<{ at: number; lines: string[]; size?: number; rot?: number }> = ({ at, lines, size = 56, rot = -3 }) => {
  const { t, sp } = useT();
  const p = sp(at, { mass: 0.8, damping: 9, stiffness: 160 });
  const o = t < at ? 0 : clamp01((t - at) * 7);
  return (
    <div style={{ border: `8px solid ${RUST}`, outline: `3px solid ${RUST}`, outlineOffset: 6, padding: "12px 30px", color: RUST, fontFamily: SANS, fontWeight: 900, textAlign: "center", background: "rgba(249,247,241,0.94)", whiteSpace: "nowrap", boxShadow: "0 12px 26px rgba(0,0,0,0.25)", opacity: o, transform: `rotate(${rot}deg) scale(${lerp(2.2, 1, Math.min(1.1, p))})` }}>
      {lines.map((l, i) => <div key={i} style={{ fontSize: size, letterSpacing: 2, lineHeight: 1.1 }}>{l}</div>)}
    </div>
  );
};

export const B6: React.FC = () => (
  <KineticBeat seed={6}>
    <Kinetic at={0.2} x={HX} y={HY} lines={["HUMIDITY → {{RUST}}"]} accent={RUST} size={HS} out={5.4} />
    <Kinetic at={2.8} x={HX} y={HY + 90} lines={["WOODEN PLANKS → {{MUSH}}"]} accent={RUST} size={HS} out={5.4} />
    <Kinetic at={5.6} x={HX} y={HY} lines={["…IN A SINGLE [[MONSOON SEASON]]"]} size={HS} out={9.9} />
    <Kinetic at={10.2} x={HX} y={HY} lines={["BUILD A {{RIGID}} STRUCTURE HERE…"]} accent={RUST} size={HS} out={14.4} />
    <Kinetic at={14.6} x={HX} y={HY} lines={["…NATURE WILL {{TEAR IT DOWN}}"]} accent={RUST} size={HS} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 262, height: 620, boxSizing: "border-box", padding: "0 80px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 48 }}>
      <div style={{ width: "55%", flex: "0 0 55%", display: "flex", justifyContent: "flex-start", alignItems: "center", position: "relative", zIndex: 1 }}>
        <DecayCard />
      </div>
      <div style={{ width: "40%", flex: "0 0 40%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 44, position: "relative", zIndex: 2 }}>
        <div style={{ width: "100%", position: "relative", zIndex: 2 }}><CorrosionGauge at={0.3} dur={4.5} /></div>
        <div style={{ position: "relative", zIndex: 3 }}><FlowStamp at={10.1} lines={["RIGID STRUCTURES", "FAIL"]} size={50} /></div>
      </div>
    </div>
  </KineticBeat>
);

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
      <Kinetic at={4.1} x={110} y={90} lines={["THE ONLY MATERIAL STRONG", "ENOUGH TO {{SURVIVE}}…"]} size={56} out={9.3} />
      <Kinetic at={9.5} x={110} y={90} lines={["…WAS ALREADY [[GROWING]]", "ON THE RIVERBANKS"]} size={56} out={18.5} />
      <InfoCard at={11.5} x={1140} y={600} w={680} from="right" kicker="Field guide · species" title={<i>Ficus elastica</i>} sub={<HighlighterSweep at={14.2}>Indian Rubber Fig</HighlighterSweep>} body="Riverbanks of the Khasi & Jaintia Hills" />
    </KineticBeat>
  );
};

/* B8 · 155–175 · macro on the branches, emerald arrows down the aerial roots */
const ROOT_X = [0.352, 0.4, 0.563, 0.61, 0.66];
export const B8: React.FC = () => {
  const c = useCard([{ ...FULL, z: 1.6, fx: 0.5, fy: 0.28, at: 0 }, { at: 9.7, z: 1.45, fy: 0.72, soft: true }, { at: 12.9, z: 1.0, fy: 0.5, soft: true }], "none", { bleed: true, shake: 2 });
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
      <AnimatedCallout at={6.1} anchor={c.at(0.4, 0.62)} label={[110, 130]} text="Secondary Aerial Roots" sub="GROWN DOWN FROM THE BRANCHES" out={12.2} />
      <Kinetic at={12.5} x={110} y={90} lines={["SEARCHING FOR", "[[WATER & NUTRIENTS]]"]} size={56} />
    </KineticBeat>
  );
};

/* B9 · 175–198 · p05 tilted card + Step 1 badge */
export const B9: React.FC = () => {
  const c = useCard([{ ...W, rot: 2.5, at: 0 }, { at: 12, z: 1.35, fx: 0.42, fy: 0.55, rot: 1, soft: true }, { at: 19.5, z: 1.12, fx: 0.45, soft: true }], "tilt", { seed: 9 });
  return (
    <KineticBeat card={c} seed={9}>
      <KineticCard card={c} src={P(5)} fx={<Pollen n={18} seed={9} opacity={0.5} />} />
      <Kinetic at={6.3} x={HX} y={HY} lines={["[[HIJACK]] THE", "GROWTH SYSTEM"]} size={HS} out={11.6} />
      <Kinetic at={12.3} x={HX} y={HY} lines={["NO TREES CHOPPED"]} size={HS} />
      <InkStamp at={14.3} x={RCX} y={400} lines={["NO TIMBER", "CUT"]} color={EMERALD} size={54} rot={6} out={18.3} />
      <InfoCard at={18.7} x={RC} y={340} w={450} from="right" kicker="Step 1" title="Hollowed Betel Nut Palm" titleSize={40} sub={<>locally <HighlighterSweep at={21.1}>“Kwai”</HighlighterSweep></>} />
    </KineticBeat>
  );
};

/* B10 · 198–220 · zoom into the tube, glowing root path across the stream */
export const B10: React.FC = () => {
  const c = useCard([{ ...W, rot: -1, z: 1.5, fx: 0.45, fy: 0.56, at: 0 }, { at: 11, z: 1, fx: 0.5, fy: 0.5, soft: true }, { at: 12.6, ...SPL }], "none", { seed: 10 });
  return (
    <KineticBeat card={c} seed={10}>
      <KineticCard card={c} src={P(5)}>
        <FlowPath at={3.1} pts={[px(0.2, 0.5), px(0.45, 0.55), px(0.69, 0.59)]} dur={3} width={12} />
        <FlowPath at={6.5} pts={[px(0.69, 0.59), px(0.725, 0.72), px(0.8, 0.66), px(0.87, 0.6)]} dur={4} width={12} />
      </KineticCard>
      <Kinetic at={3.1} x={HX} y={HY} lines={["LAID ACROSS LIKE", "NATURAL {{PIPES}}"]} size={HS} out={10.8} />
      <Kinetic at={6.5} x={RC} y={360} lines={["ROOTS THREADED", "{{THROUGH THE TUBE}}"]} size={38} out={12.3} />
      <Kinetic at={12.4} x={HX} y={HY} lines={["[[INCH BY INCH]] →", "THE OPPOSITE BANK"]} size={HS} />
      <StepList x={PX} y={330} w={720} title="HOW A ROOT BRIDGE IS GUIDED" titleAt={12.9} items={[{ at: 13.2, text: "Lay a hollow palm trunk" }, { at: 13.6, text: "Thread young aerial roots" }, { at: 14.0, text: "Guide them across the river" }, { at: 14.4, text: "Anchor in the far bank" }]} />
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
      <Kinetic at={3.5} x={110} y={90} lines={["ONCE THE ROOTS REACH", "THE OTHER SIDE…"]} size={54} out={5.8} />
      <Kinetic at={6.1} x={110} y={90} lines={["ANCHORED DEEP", "INTO THE {{SOIL}}"]} size={60} out={10.8} />
      <InfoCard at={11.3} x={110} y={470} w={860} kicker="Definition" title="INOSCULATION" titleSize={74} sub={<>Nature’s <HighlighterSweep at={13.9}>Self-Grafting</HighlighterSweep></>} body={<><i>(noun)</i> · in-oss-kyoo-LAY-shun</>} />
    </KineticBeat>
  );
};

/* B12 · 242–265 · magnifiers on fusing roots + vascular merge */
export const B12: React.FC = () => {
  const c = useCard([{ ...W, rot: 2, at: 0 }, { at: 3.3, ...SPL }, { at: 7.0, z: 1.9, fx: 0.44, fy: 0.58, soft: true }], "drop", { seed: 12 });
  return (
    <KineticBeat card={c} seed={12}>
      <KineticCard card={c} src={P(6)} fx={<Glints rect={[0.3, 0.3, 0.8, 0.8]} n={10} />}>
        <Magnifier at={0.5} x={845} y={626} r={120} out={6.8} />
        <Magnifier at={0.8} x={1190} y={464} r={120} out={6.8} />
        <Rings at={7.0} x={845} y={626} r={190} />
      </KineticCard>
      <Kinetic at={1.7} x={HX} y={HY} lines={["OUTER {{BARK}} WEARS AWAY"]} size={HS} out={6.9} />
      <VascularMerge at={3.3} x={PX} y={300} w={750} h={380} />
      <Kinetic at={5.6} x={PX + 10} y={730} lines={["ONE CONTINUOUS", "[[LIVING ORGANISM]]"]} size={50} />
      <Kinetic at={7.0} x={HX} y={HY} lines={["THE ROOTS {{FUSE}} — PERMANENTLY"]} size={HS} />
    </KineticBeat>
  );
};

/* B13 · 265–282 · footsteps press the root deck */
const FEET: [number, number][] = [[600, 215], [870, 205], [1140, 195]];
export const B13: React.FC = () => {
  const c = useCard([{ ...W, at: 0 }, { at: 9.4, ...SPL }], "scale", { seed: 13 });
  return (
    <KineticBeat card={c} seed={13}>
      <KineticCard card={c} src={P(7)}>
        <FootPress at={4.5} pts={FEET} />
      </KineticCard>
      <Kinetic at={2.1} x={HX} y={HY} lines={["HOW DOES IT RESPOND", "TO [[WEIGHT]]?"]} size={HS} />
      <InfoCard at={9.4} x={PX} y={300} w={740} from="right" kicker="Plant biology" title="Thigmomorphogenesis" titleSize={50} sub="thig-mo-mor-fo-JEN-uh-sis" />
      <Kinetic at={12.4} x={PX + 10} y={600} lines={["STRESS + PRESSURE ↓"]} size={44} />
      <Kinetic at={15.7} x={PX + 10} y={710} lines={["[[THICKER · DENSER · STRONGER]]"]} size={38} />
    </KineticBeat>
  );
};

/* B14 · 282–300 · pulsing growth rings + yellow bar */
export const B14: React.FC = () => {
  const c = useCard([{ ...W, rot: 1, z: 1.6, fx: 0.45, fy: 0.58, at: 0 }, { at: 7.1, z: 1, fx: 0.5, fy: 0.5, soft: true }], "none", { seed: 14 });
  return (
    <KineticBeat card={c} seed={14}>
      <KineticCard card={c} src={P(7)}>
        <Rings at={0} x={864} y={626} r={210} />
        <FootPress at={7.1} pts={FEET} period={1.1} />
      </KineticCard>
      <Kinetic at={0.4} x={HX} y={HY} lines={["[[THIGMOMORPHOGENESIS:]]", "STRONGER UNDER WEIGHT"]} size={HS} out={8.9} />
      <Kinetic at={9.2} x={HX} y={HY} lines={["FOOTSTEPS SEND", "{{MECHANICAL SIGNALS}}"]} size={HS} out={11.9} />
      <Kinetic at={12.2} x={HX} y={HY} lines={["REINFORCING", "[[LOAD-BEARING FIBERS]]"]} size={HS} />
      <StampBadge at={13.2} x={RCX} y={500} ring="STRONGER WITH EVERY STEP • " center={["GROWS", "UNDER LOAD"]} d={330} />
    </KineticBeat>
  );
};

/* B15–B16 · 300–345 · four-stage panel pans with a timeline bar */
const STAGES = (o: number) => [{ at: 0.6 - o, label: "Plant the fig", year: "Year 0" }, { at: 11 - o, label: "Thread the roots", year: "Years 1–5" }, { at: 22 - o, label: "Roots thicken", year: "15–30 yrs" }, { at: 30 - o, label: "Built for generations", year: "500+ yrs" }];
const PANEL = { x: 960, y: 560, w: 1300, rot: -1, z: 1.9, fy: 0.5 };
export const B15: React.FC = () => {
  const c = useCard([{ ...PANEL, fx: 0.18, at: 0 }, { at: 11, fx: 0.39, soft: true }], "drop", { seed: 15 });
  return (
    <KineticBeat card={c} seed={15}>
      <KineticCard card={c} src={P(8)} />
      <TimelineBar x0={330} x1={1560} y={1005} stops={STAGES(0)} start={0} />
      <Kinetic at={6.0} x={HX} y={HY} lines={["[[FOREST TIME]], NOT HUMAN TIME"]} size={50} out={11.2} />
      <Kinetic at={11.6} x={HX} y={HY} lines={["{{15–30 YEARS}} BEFORE IT CAN CARRY A PERSON"]} size={46} />
    </KineticBeat>
  );
};
export const B16: React.FC = () => {
  const c = useCard([{ ...PANEL, fx: 0.61, at: 0 }, { at: 8, fx: 0.83, soft: true }, { at: 13.6, ...W, y: 580 }], "none", { seed: 15 });
  return (
    <KineticBeat card={c} seed={15}>
      <KineticCard card={c} src={P(8)} />
      <TimelineBar x0={330} x1={1560} y={1005} stops={STAGES(22)} start={-22} />
      <Kinetic at={2.6} x={HX} y={HY} lines={["THE PLANTER [[RARELY WALKS IT]]"]} size={50} out={8.5} />
      <Kinetic at={8.8} x={HX} y={HY} lines={["A DELIBERATE, {{PATIENT}} ACT"]} size={50} out={13.3} />
      <Kinetic at={13.4} x={HX} y={HY} lines={["BUILT FOR {{CHILDREN}} & GRANDCHILDREN"]} size={50} />
      <StampBadge at={13.9} x={RCX} y={520} ring="BUILT FOR THE NEXT GENERATION • " center={["FOR", "GRAND-", "CHILDREN"]} d={340} />
    </KineticBeat>
  );
};

/* B17–B18 · 345–385 · lifespan race + capacity stamp */
export const B17: React.FC = () => {
  const c = useCard([{ ...W, rot: 2, at: 0 }, { at: 6, z: 1.3, fx: 0.74, fy: 0.5, soft: true }, { at: 12, ...SPL, z: 1 }], "left", { seed: 17 });
  return (
    <KineticBeat card={c} seed={17}>
      <KineticCard card={c} src={P(9)} />
      <Kinetic at={3.5} x={HX} y={HY} lines={["A MATURE {{JINGKIENG JRI}}"]} size={HS} out={11.7} />
      <AnimatedCallout at={6.6} anchor={c.at(0.74, 0.5)} label={[RC, 560]} text="Living root bridge" sub="UNMATCHED BY CONCRETE" size={28} out={11.7} />
      <Kinetic at={12.2} x={HX} y={HY} lines={["LIFESPAN IN A {{MONSOON ZONE}}"]} size={HS} />
      <Fade from={13.3}><LifespanBars x={1180} y={850} h={560} concreteAt={13.5} rootsAt={26.6} /></Fade>
    </KineticBeat>
  );
};
export const B18: React.FC = () => {
  const c = useCard([{ ...SPL, fx: 0.5, fy: 0.5, at: 0 }, { at: 9.4, ...W, rot: -1, z: 1.25, fx: 0.74, fy: 0.5 }], "none", { seed: 17 });
  return (
    <KineticBeat card={c} seed={17}>
      <KineticCard card={c} src={P(9)}>
        <WeightArrows at={9.8} pts={[[1290, 450], [1420, 440], [1550, 460]]} len={90} />
      </KineticCard>
      <Kinetic at={-20} x={HX} y={HY} lines={["LIFESPAN IN A {{MONSOON ZONE}}"]} size={HS} out={9.2} />
      <Fade out={9.2}>
        <LifespanBars x={1180} y={850} h={560} concreteAt={-6.5} rootsAt={6.6} />
      </Fade>
      <StampBadge at={10.0} x={RCX} y={520} ring="CAPACITY • CAPACITY • CAPACITY • " center={["50+", "PEOPLE", "AT ONCE"]} d={360} />
      <Kinetic at={10.0} x={HX} y={HY} lines={["NO REINFORCED CONCRETE.", "[[JUST ROOTS.]]"]} size={HS} />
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
        <Magnifier at={9.7} x={922} y={605} r={130} out={12.8} />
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
  const c = useCard([{ ...W, fy: 0.45, z: 1.05, at: 0 }, { at: 11.9, ...SPL, rot: -2 }], "none", { seed: 20 });
  return (
    <KineticBeat card={c} seed={20}>
      <KineticCard card={c} src={P(10)} fx={<LiveRegion src={P(10)} id="b20r" rect={[0, 0.7, 1, 0.94]} speed={70} />}>
        <WaterLevel at={0} from={486} to={486} dur={0.1} label="HISTORIC FLOODLINE" labelX={360} />
      </KineticCard>
      <Kinetic at={0.4} x={HX} y={HY} lines={["FLOODS SURGED {{ABOVE}}", "THE ORIGINAL BRIDGE"]} size={HS} out={6.3} />
      <Kinetic at={6.6} x={HX} y={HY} lines={["SO THEY WOVE", "A [[SECOND BRIDGE]] ON TOP"]} size={HS} />
      <Fade out={11.6}>
        <AnimatedCallout at={2.2} anchor={c.at(0.48, 0.62)} label={[RC, 700]} text="Lower Tier" sub="THE ORIGINAL BRIDGE" color={SAGE} />
        <AnimatedCallout at={6.6} anchor={c.at(0.5, 0.33)} label={[RC, 380]} text="Upper Tier" sub="ABOVE THE HISTORIC FLOODLINE" />
      </Fade>
      <StampBadge at={11.9} x={PX + 380} y={590} ring="UMSHIANG DOUBLE-DECKER • ROOT BRIDGE • " center={["NONGRIAT", "MEGHALAYA"]} d={440} />
    </KineticBeat>
  );
};

/* B21 · 420–440 · the longest span: scale-in + tape measure */
export const B21: React.FC = () => {
  const c = useCard([{ ...W, rot: -1, at: 0 }, { at: 14.3, z: 1.12, fx: 0.5, fy: 0.45, soft: true }], "scale", { seed: 21 });
  return (
    <KineticBeat card={c} seed={21}>
      <KineticCard card={c} src={P(11)} fx={<><LiveRegion src={P(11)} id="b21r" rect={[0.45, 0.65, 0.8, 0.92]} speed={55} /><Mist y={0.3} opacity={0.3} /></>} />
      <Kinetic at={3.8} x={HX} y={HY} lines={["ACROSS THE VALLEYS", "OF {{MEGHALAYA}}"]} size={HS} out={13.9} />
      <Pill at={7.2} x={RCX} y={420} big="100+" small="BRIDGES" size={46} out={13.9} />
      <Pill at={10.0} x={RCX} y={540} big="70+" small="VILLAGES" size={46} out={13.9} />
      <Kinetic at={14.3} x={HX} y={HY} lines={["NEAR {{PYNURSLA}}"]} size={HS} />
      <TapeMeasure at={17.9} a={c.at(0.31, 0.43)} b={c.at(0.71, 0.43)} label="50+ METERS (160+ FT)" />
    </KineticBeat>
  );
};

/* B22 · 440–460 · LONGEST LIVING ROOT BRIDGE stamp, then field atlas */
export const B22: React.FC = () => {
  const c = useCard([{ ...W, rot: -1, z: 1.4, at: 0 }, { at: 5.2, z: 1.05, soft: true }], "none", { seed: 22 });
  return (
    <KineticBeat card={c} seed={22}>
      <KineticCard card={c} src={P(11)} fx={<><LiveRegion src={P(11)} id="b22r" rect={[0.45, 0.65, 0.8, 0.92]} speed={55} /><Mist y={0.3} opacity={0.3} /></>} />
      <Kinetic at={1.0} x={HX} y={HY} lines={["HIGH ABOVE A", "[[ROARING CANYON]]"]} size={HS} out={5.2} />
      <StampBadge at={4.1} x={RCX} y={540} ring="LONGEST LIVING ROOT BRIDGE ON EARTH • " center={["RANGTHILLIANG", "PYNURSLA"]} d={400} />
      <Kinetic at={5.4} x={HX} y={HY} lines={["THE {{LONGEST}} KNOWN ON EARTH"]} size={HS} />
    </KineticBeat>
  );
};

/* B23 · 460–478 · stewards: p12 tilts in + bouncing badges */
export const B23: React.FC = () => {
  const c = useCard([{ ...W, rot: 2.5, at: 0 }, { at: 12.3, z: 1.45, fx: 0.45, fy: 0.42, soft: true }], "tilt", { seed: 23 });
  return (
    <KineticBeat card={c} seed={23}>
      <KineticCard card={c} src={P(12)} fx={<Pollen n={16} seed={23} opacity={0.5} />} />
      <Kinetic at={5.6} x={HX} y={HY} lines={["NEVER TRULY", "[[“FINISHED”]]"]} size={HS} out={8.8} />
      <Kinetic at={9.0} x={HX} y={HY} lines={["LIVING {{PARTNERSHIPS}}"]} size={HS} />
      <AnimatedCallout at={12.6} anchor={c.at(0.45, 0.42)} label={[RC, 400]} text="Local stewards" sub="GENERATION AFTER GENERATION" size={28} />
      <AnimatedCallout at={15.2} anchor={c.at(0.36, 0.7)} label={[RC, 600]} text="Tucking stray tendrils" sub="INTO THE HANDRAILS" color={SAGE} size={28} />
    </KineticBeat>
  );
};

/* B24 · 478–495 · maintenance pointers */
export const B24: React.FC = () => {
  const c = useCard([{ ...W, rot: -1, z: 1.45, fx: 0.58, fy: 0.62, at: 0 }, { at: 8.6, z: 1, fx: 0.5, fy: 0.5, soft: true }], "none", { seed: 24 });
  return (
    <KineticBeat card={c} seed={24}>
      <KineticCard card={c} src={P(12)} />
      <Kinetic at={0.2} x={HX} y={HY} lines={["HOW STEWARDS {{MAINTAIN}} IT"]} size={HS} out={8.0} />
      <Fade out={9.8}>
        <AnimatedCallout at={0.3} num={1} anchor={c.at(0.4, 0.42)} label={[RC, 380]} text="Handrail Weaving" size={28} />
        <AnimatedCallout at={1.3} num={2} anchor={c.at(0.32, 0.74)} label={[RC, 510]} text="Debris Clearing" sub="SO THE ROOTS DON’T ROT" size={28} />
        <AnimatedCallout at={3.8} num={3} anchor={c.at(0.6, 0.66)} label={[RC, 640]} text="Stone Decking" size={28} />
      </Fade>
      <Kinetic at={8.3} x={HX} y={HY} lines={["A FLAT, [[NON-SLIP]]", "WALKING DECK"]} size={HS} />
    </KineticBeat>
  );
};

/* B25 · 495–520 · UNESCO dossier */
export const B25: React.FC = () => {
  const c = useCard([{ ...W, rot: -2, at: 0 }, { at: 10, z: 1.3, fx: 0.5, fy: 0.45, soft: true }, { at: 20, ...SPL }], "drop", { seed: 25 });
  return (
    <KineticBeat card={c} seed={25}>
      <KineticCard card={c} src={P(13)} />
      <Kinetic at={2.5} x={HX} y={HY} lines={["[[2026 · UNESCO WORLD HERITAGE NOMINATION]]"]} size={46} rot={-1} out={19.7} />
      <Kinetic at={5.7} x={HX} y={HY + 92} lines={["The Jingkieng Jri Cultural Landscape"]} size={40} serif italic rot={-1} out={15.2} />
      <StampBadge at={8.8} x={RCX} y={520} ring="WORLD HERITAGE • NOMINATED • " center={["UNESCO", "2026"]} d={340} out={19.7} />
      <Kinetic at={15.5} x={HX} y={HY + 92} lines={["AN [[INDIGENOUS]] KNOWLEDGE SYSTEM"]} size={44} rot={-1} out={18.3} />
      <Kinetic at={18.5} x={HX} y={HY + 92} lines={["{{ZERO-CARBON}} ENGINEERING"]} size={44} rot={-1} out={19.7} />
      <Kinetic at={20.2} x={PX + 20} y={380} lines={["NOT JUST", "BRIDGES —", "A [[SYSTEM]]"]} size={84} serif stagger={0.12} />
    </KineticBeat>
  );
};

/* B26 · 520–545 · Khasi → Baubotanik */
export const B26: React.FC = () => {
  const c = useCard([{ ...W, rot: 1.5, at: 0 }, { at: 14, z: 1.35, fx: 0.68, fy: 0.45, soft: true }, { at: 19, z: 1, fx: 0.5, fy: 0.5, soft: true }], "right", { seed: 26 });
  const l = c.at(0.25, 0.42), r = c.at(0.72, 0.42);
  return (
    <KineticBeat card={c} seed={26}>
      <KineticCard card={c} src={P(14)} fx={<Pollen n={14} seed={26} opacity={0.45} />} />
      <Kinetic at={2.2} x={HX} y={HY} lines={["ENGINEERS & {{BIO-ARCHITECTS}}", "STUDY IT WORLDWIDE"]} size={HS} out={9.0} />
      <Fade from={6.9} out={13.8}>
        <FlowPath at={7.6} pts={[l, [(l[0] + r[0]) / 2, l[1] - 170], r]} dur={1.6} width={10} color={OCHRE} />
        <AnimatedCallout at={6.9} anchor={l} label={[RC, 360]} text="Khasi Jingkieng Jri" sub="LIVING ROOT BRIDGES" size={28} />
        <AnimatedCallout at={8.4} anchor={r} label={[RC, 520]} text="European Baubotanik" sub="MODERN LIVING ARCHITECTURE" size={28} />
      </Fade>
      <Kinetic at={9.3} x={HX} y={HY} lines={["INSPIRING [[CLIMATE-RESILIENT]]", "CITIES"]} size={HS} out={17.2} />
      <InkStamp at={12.6} x={RCX} y={720} lines={["STUDIED", "WORLDWIDE"]} color={EMERALD} size={46} rot={6} out={16.8} />
      <Kinetic at={17.3} x={HX} y={HY} lines={["SHAPING TREES INTO…"]} size={HS} />
      <AnimatedCallout at={17.5} anchor={c.at(0.25, 0.55)} label={[RC, 380]} text="Self-repairing" sub="FLOOD BARRIERS" color={SAGE} size={28} />
      <AnimatedCallout at={19.8} anchor={c.at(0.7, 0.42)} label={[RC, 560]} text="Living walkways" sub="URBAN INFRASTRUCTURE" size={28} />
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
