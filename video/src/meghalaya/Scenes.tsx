import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useVideoConfig } from "remotion";
import { geo, indiaPath } from "../bgmi/ui";
import {
  CalloutLine, Cam, ChannelLogo, CrackLine, DISPLAY, FOREST, Grain, HighlighterText, INK, KenBurns, LifespanCounter, MUTED, NewspaperCutout, PAPER, PaperTag, RUST, SANS, SERIF,
  StatBadge, Stamp, TitleCard, YELLOW, camPoint, clamp01, paperStyle, ramp, sceneDur, useClock, useWords,
} from "./components";

const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

/** each scene: background, overlays, narration audio and the corner logo */
const SceneShell: React.FC<{ n: number; children: React.ReactNode; logo?: boolean; hideLogo?: number }> = ({ n, children, logo = true, hideLogo }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    {children}
    {logo && <ChannelLogo hide={hideLogo} />}
    <Audio src={staticFile(`meghalaya/s${String(n).padStart(2, "0")}.wav`)} />
  </AbsoluteFill>
);

/* ── Scene 1: the hook, a modern bridge failing in the monsoon ── */
export const MgScene1: React.FC = () => {
  const { t } = useClock();
  const w = useWords(1);
  const D = sceneDur(1), p = t / D;
  const shake = 1 - ramp(t, 12, 3);
  const cam: Cam = { s: lerp(1.02, 1.14, p), tx: (Math.sin(t * 23) * 3 + Math.sin(t * 7.3) * 4) * shake, ty: (Math.cos(t * 19) * 3 + Math.sin(t * 5.1) * 3) * shake };
  const dim = ramp(t, w("battle") - 0.4, 0.8);
  return (
    <SceneShell n={1}>
      <KenBurns src="meghalaya/bg1.jpg" cam={cam} filter="contrast(1.06) saturate(0.9)" />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 45%)" }} />
      <PaperTag at={w("steel")} x={110} y={130} size={36} accent={RUST} out={w("battle") - 0.6}>STEEL RUSTS</PaperTag>
      <PaperTag at={w("concrete")} x={110} y={225} size={36} accent={RUST} rot={1} out={w("battle") - 0.6}>CONCRETE CRACKS</PaperTag>
      <PaperTag at={w("rains")} x={110} y={320} size={36} accent={RUST} out={w("battle") - 0.6}>FOUNDATIONS WASH AWAY</PaperTag>
      <CrackLine at={w("cracks")} pts={[[0, 360], [180, 410], [260, 380], [420, 470], [520, 440], [660, 540], [760, 510], [900, 600], [1010, 570], [1130, 660], [1260, 630], [1380, 720], [1520, 690], [1650, 780], [1780, 760], [1920, 830]]} />
      <div style={{ opacity: 1 - ramp(t, w("battle") - 0.6, 0.5) }}><Stamp at={w("steel") - 0.2} x={1430} y={250} top="LIFESPAN" big="50–75 YEARS" /></div>
      <AbsoluteFill style={{ background: "rgba(10,12,14,0.55)", opacity: dim }} />
      <TitleCard at={w("battle") - 0.2} kicker="A Vox-style explainer" title={<>The Living Root Bridges<br />of Meghalaya</>} sub="Bio-Engineering That Outlasts Steel" />
      <Grain />
    </SceneShell>
  );
};

/* ── Scene 2: the reveal, the double-decker root bridge at Nongriat ── */
export const MgScene2: React.FC = () => {
  const { t } = useClock();
  const w = useWords(2);
  const D = sceneDur(2), p = t / D;
  const cam: Cam = { s: 1.16, tx: 0, ty: lerp(-80, 80, p) };
  const up = camPoint(cam, 0.47, 0.375), low = camPoint(cam, 0.44, 0.615);
  const tJ = w("jing");
  return (
    <SceneShell n={2}>
      <KenBurns src="meghalaya/bg2.jpg" cam={cam} />
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 35%)" }} />
      <PaperTag at={w("kah-see") - 0.1} x={110} y={110} size={30} accent={FOREST} out={tJ - 0.5}>Khasi &amp; Jaintia communities</PaperTag>
      <PaperTag at={w("growing")} x={110} y={190} size={30} accent={FOREST} rot={1} out={tJ - 0.5}>grew infrastructure instead of building it</PaperTag>
      <CalloutLine at={tJ} from={up} to={[1330, 250]} bend={-0.15} />
      <CalloutLine at={tJ + 0.4} from={low} to={[1330, 470]} bend={0.12} />
      <PaperTag at={tJ - 0.2} x={1310} y={120} size={34} serif rot={-1}>JINGKIENG JRI <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 26 }}>— Nongriat, Meghalaya</span></PaperTag>
      <PaperTag at={tJ + 0.3} x={1340} y={222} size={26}>UPPER ROOT TIER</PaperTag>
      <PaperTag at={tJ + 0.7} x={1340} y={442} size={26} rot={1}>LOWER ROOT TIER</PaperTag>
      <div style={{ position: "absolute", left: 110, top: 850, fontFamily: SERIF, fontWeight: 900, fontSize: 92, color: INK, opacity: ramp(t, w("stronger") - 0.4, 0.4) }}>
        <HighlighterText at={w("stronger") - 0.3} dur={0.8}>STRONGER EVERY YEAR</HighlighterText>
      </div>
      <Grain />
    </SceneShell>
  );
};

/* inset map: India → zoom to Meghalaya with three pins */
const G = geo(0, 0, 10);
const MEGH: [number, number][] = [[89.82, 25.95], [90.3, 26.1], [90.9, 25.95], [91.5, 26.05], [91.95, 26.1], [92.3, 25.95], [92.8, 25.6], [92.6, 25.25], [92.2, 25.05], [91.5, 25.15], [91.0, 25.2], [90.4, 25.15], [89.85, 25.3]];
const meghPath = MEGH.map(([lo, la], i) => { const [x, y] = G(lo, la); return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`; }).join(" ") + "Z";
const MapInset: React.FC<{ at: number; zoomAt: number; x: number; y: number; w?: number; h?: number }> = ({ at, zoomAt, x, y, w = 460, h = 290 }) => {
  const { t, spr } = useClock();
  const p = spr(at);
  if (p <= 0) return null;
  const z = ramp(t, zoomAt, 1.6);
  const ar = w / h;
  const cw = Math.exp(lerp(Math.log(470), Math.log(44), z)), cx = lerp(150, 232, z), cy = lerp(150, 120, z);
  const vb = `${cx - cw / 2} ${cy - cw / ar / 2} ${cw} ${cw / ar}`;
  const pins: [string, number, number, number, number][] = [["Cherrapunji", 91.73, 25.27, -1, -1], ["Nongriat", 91.68, 25.2, -1, 1.2], ["Pynursla", 91.92, 25.3, 1, 0.3]];
  const fs = cw * 0.05, r = cw * 0.011;
  const pinsOp = ramp(t, zoomAt + 1.2, 0.5);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `scale(${0.8 + 0.2 * p})`, transformOrigin: "top right", opacity: clamp01(p * 1.5), filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.25))" }}>
      <div style={{ ...paperStyle(1), padding: 14, border: `2px solid ${INK}` }}>
        <svg width={w - 28} height={h - 28} viewBox={vb} style={{ display: "block" }}>
          <path d={indiaPath(G)} fill="#E6DFC9" stroke={INK} strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
          <path d={meghPath} fill={FOREST} fillOpacity={0.85} stroke={INK} strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
          <g opacity={pinsOp}>
            {pins.map(([name, lo, la, dx, dy]) => {
              const [px, py] = G(lo, la);
              return (
                <g key={name}>
                  <circle cx={px} cy={py} r={r} fill={YELLOW} stroke={INK} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
                  <text x={px + dx * r * 1.8} y={py + dy * fs * 0.9} fontSize={fs} fontFamily="'BG Franklin', sans-serif" fontWeight={800} fill={INK} textAnchor={dx < 0 ? "end" : "start"}>{name}</text>
                </g>
              );
            })}
          </g>
        </svg>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 18, letterSpacing: 3, color: FOREST, marginTop: 6 }}>{z < 0.5 ? "INDIA" : "MEGHALAYA, INDIA"}</div>
      </div>
    </div>
  );
};

/* ── Scene 3: the science, betel-nut trunk scaffolding (paper diagram) ── */
export const MgScene3: React.FC = () => {
  const { t } = useClock();
  const w = useWords(3);
  const D = sceneDur(3), p = t / D;
  const cam: Cam = { s: lerp(1.0, 1.06, p), tx: 0, ty: 0 };
  const aer = camPoint(cam, 0.3646, 0.305), trk = camPoint(cam, 0.5878, 0.372), rts = camPoint(cam, 0.554, 0.633);
  const a0 = camPoint(cam, 0.29, 0.5), a1 = camPoint(cam, 0.78, 0.335);
  const b0 = camPoint(cam, 0.33, 0.655), b1 = camPoint(cam, 0.82, 0.49);
  const tT = w("thread");
  const flow = ramp(t, w("lay") - 0.2, 0.9);
  const flow2 = ramp(t, tT - 0.2, 0.9);
  return (
    <SceneShell n={3}>
      <KenBurns src="meghalaya/bg3.jpg" cam={cam} />
      <Grain paper vignette={0.12} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs><marker id="ah" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill={FOREST} /></marker></defs>
        <path d={`M${a0[0]} ${a0[1]} L${lerp(a0[0], a1[0], flow)} ${lerp(a0[1], a1[1], flow)}`} stroke={FOREST} strokeWidth={5} strokeDasharray="16 12" strokeDashoffset={-t * 60} markerEnd={flow > 0.05 ? "url(#ah)" : undefined} opacity={flow > 0 ? 1 : 0} />
        <path d={`M${b0[0]} ${b0[1]} L${lerp(b0[0], b1[0], flow2)} ${lerp(b0[1], b1[1], flow2)}`} stroke={FOREST} strokeWidth={5} strokeDasharray="16 12" strokeDashoffset={-t * 60} markerEnd={flow2 > 0.05 ? "url(#ah)" : undefined} opacity={flow2 > 0 ? 1 : 0} />
      </svg>
      <PaperTag at={w("secondary") - 0.1} x={aer[0] + 12} y={aer[1] - 30} size={26} rot={-1} accent={FOREST}>Secondary aerial roots</PaperTag>
      <PaperTag at={w("hollowed") - 0.1} x={trk[0] + 12} y={trk[1] - 34} size={26} rot={1} accent={FOREST}>Hollow betel-nut trunk — “kwai”</PaperTag>
      <PaperTag at={w("pliable") - 0.2} x={rts[0] + 12} y={rts[1] - 10} size={26} rot={-1} accent={FOREST}>Young, pliable roots threaded through</PaperTag>
      <PaperTag at={w("bank") - 0.3} x={1420} y={790} size={24} rot={2}>→ take root in the far bank</PaperTag>
      <PaperTag at={w("fy-kus")} x={1000} y={960} size={30} rot={-1} accent={YELLOW}>Species: <i style={{ fontFamily: SERIF }}>Ficus elastica</i> (Indian Rubber Fig)</PaperTag>
      <PaperTag at={w("cement") - 0.1} x={110} y={925} size={30} rot={1} color={RUST}><s>Cement</s> &nbsp;<s>Steel</s></PaperTag>
      <MapInset at={0.4} zoomAt={w("understand") + 0.6} x={1420} y={40} />
    </SceneShell>
  );
};

/* ── Scene 4: inosculation, self-grafting roots ── */
export const MgScene4: React.FC = () => {
  const { t, spr } = useClock();
  const w = useWords(4);
  const D = sceneDur(4), p = t / D;
  const cam: Cam = { s: lerp(1.0, 1.13, p), tx: 0, ty: lerp(0, 25, p) };
  const tI = w("in-oss"), tB = w("because");
  const card = spr(tI - 0.2), cardOut = ramp(t, tB - 0.6, 0.6);
  const knot = camPoint(cam, 0.485, 0.53);
  const t15 = w("15");
  const fill = ramp(t, t15, 3.2);
  const ms: [number, string, string][] = [[1, "Year 1", "Guiding"], [15, "Year 15", "Grafting"], [30, "Year 30", "Load-Bearing"]];
  return (
    <SceneShell n={4}>
      <KenBurns src="meghalaya/bg4.jpg" cam={cam} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 50%), linear-gradient(0deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 30%)" }} />
      {card > 0 && (
        <div style={{ position: "absolute", left: 90, top: 140, width: 700, transform: `translateX(${(1 - card) * -820 - cardOut * 860}px) rotate(-1deg)`, filter: "drop-shadow(0 14px 24px rgba(0,0,0,0.5))" }}>
          <div style={{ ...paperStyle(0), padding: "36px 44px 40px" }}>
            <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 64, color: INK, lineHeight: 1 }}>INOSCULATION</div>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 30, color: FOREST, marginTop: 8 }}>(noun) · in-oss-kyoo-LAY-shun</div>
            <div style={{ height: 3, background: INK, margin: "18px 0" }} />
            <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 31, color: "#222", lineHeight: 1.38 }}>The natural <HighlighterText at={w("self-grafting")}>self-grafting</HighlighterText> of separate tree roots into a single, load-bearing wooden lattice.</div>
          </div>
        </div>
      )}
      <CalloutLine at={w("fuse") - 0.1} from={knot} to={[1380, 300]} bend={-0.2} out={tB - 0.4} />
      <PaperTag at={w("fuse") + 0.2} x={1360} y={240} size={30} out={tB - 0.4}>roots fuse into one lattice</PaperTag>
      <div style={{ position: "absolute", left: 100, top: 210, width: 820, fontFamily: SERIF, fontWeight: 800, fontSize: 56, lineHeight: 1.2, color: "#FFFFFF", textShadow: "0 3px 14px rgba(0,0,0,0.7)", opacity: ramp(t, tB, 0.6) }}>
        The person who plants the bridge rarely lives to cross it.
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34, marginTop: 22, color: INK, opacity: ramp(t, w("next") - 0.3, 0.4) }}><HighlighterText at={w("next") - 0.2}>Built for the next generation</HighlighterText></div>
      </div>
      {/* timeline: year 0 → 30 */}
      <div style={{ position: "absolute", left: 160, top: 860, width: 1440, opacity: ramp(t, t15 - 0.4, 0.5) }}>
        <div style={{ position: "relative", height: 16, background: "rgba(244,241,234,0.85)", borderRadius: 8, boxShadow: "0 4px 12px rgba(0,0,0,0.4)" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, background: YELLOW, borderRadius: 8 }} />
          {ms.map(([yr, a, b]) => {
            const fx = yr / 30, on = fill >= fx - 0.001;
            return (
              <div key={yr} style={{ position: "absolute", left: `${fx * 100}%`, top: -14, transform: "translateX(-50%)", textAlign: "center" }}>
                <div style={{ width: 40, height: 40, borderRadius: "50%", margin: "0 auto", background: on ? FOREST : PAPER, border: `4px solid ${INK}` }} />
                <div style={{ marginTop: 10, whiteSpace: "nowrap", opacity: on ? 1 : 0.35, filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.8))" }}>
                  <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 34, color: "#FFF" }}>{a}</div>
                  <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, color: YELLOW }}>{b}</div>
                </div>
              </div>
            );
          })}
          <div style={{ position: "absolute", left: -10, top: -50, fontFamily: SANS, fontWeight: 800, fontSize: 22, letterSpacing: 4, color: "#FFF", filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.8))" }}>15–30 YEARS BEFORE IT CAN HOLD A PERSON</div>
        </div>
      </div>
      <Grain />
    </SceneShell>
  );
};

/* ── Scene 5: lifespan comparison, concrete vs living roots ── */
export const MgScene5: React.FC = () => {
  const { t } = useClock();
  const w = useWords(5);
  const D = sceneDur(5), p = t / D;
  const cam: Cam = { s: lerp(1.0, 1.035, p), tx: 0, ty: 0 };
  const [dx] = camPoint(cam, 0.4993, 0.5);
  const div = ramp(t, 0.3, 1.1);
  const left = ramp(t, 0, 1), right = ramp(t, w("mature") - 0.6, 1);
  return (
    <SceneShell n={5}>
      <KenBurns src="meghalaya/bg5.jpg" cam={cam} filter={`saturate(${1 - 0.25 * ramp(t, w("concrete"), 1)})`} />
      <Grain paper vignette={0.1} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}><path d={`M${dx} 0 V${1080 * div}`} stroke={INK} strokeWidth={5} /></svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 26, textAlign: "center", opacity: ramp(t, 0.6, 0.6) }}><span style={{ background: PAPER, padding: "4px 22px", fontFamily: SANS, fontWeight: 800, fontSize: 26, letterSpacing: 6, color: INK }}>LIFESPAN IN A HIGH-RAINFALL ZONE</span></div>
      <div style={{ opacity: left }}>
        <LifespanCounter at={w("50") - 0.2} x={510} y={700} label="REINFORCED CONCRETE" to={75} final="50–75 YRS" color={RUST} />
        <PaperTag at={w("repairs") - 0.3} x={510} y={620} size={24} align="center" color={MUTED}>then massive repairs</PaperTag>
      </div>
      <div style={{ opacity: right }}>
        <LifespanCounter at={w("500") - 0.2} x={1420} y={700} label="LIVING ROOTS" to={500} final="500+ YRS" color={INK} highlight dur={1.0} />
        <PaperTag at={w("people") - 0.4} x={1420} y={150} size={32} align="center" rot={2} accent={FOREST}>CAPACITY: 50+ PEOPLE</PaperTag>
      </div>
    </SceneShell>
  );
};

/* ── Scene 6: the mega-span, Rangthylliang Bridge with a measurement ruler ── */
export const MgScene6: React.FC = () => {
  const { t } = useClock();
  const w = useWords(6);
  const D = sceneDur(6), p = t / D;
  const cam: Cam = { s: 1.13, tx: lerp(100, -100, p), ty: 0 };
  const a = camPoint(cam, 0.14, 0.165), b = camPoint(cam, 0.83, 0.15);
  const r = ramp(t, 0.6, 1.2);
  const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2;
  const l = [lerp(cx, a[0], r), lerp(cy, a[1], r)], rr = [lerp(cx, b[0], r), lerp(cy, b[1], r)];
  const ticks = 20;
  return (
    <SceneShell n={6}>
      <KenBurns src="meghalaya/bg6.jpg" cam={cam} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 32%), linear-gradient(0deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 35%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 0 4px rgba(0,0,0,0.8))" }}>
        <line x1={l[0]} y1={l[1]} x2={rr[0]} y2={rr[1]} stroke="#FFF" strokeWidth={4} />
        {r > 0.98 && <>
          <path d={`M${a[0]} ${a[1] - 22} V${a[1] + 22} M${b[0]} ${b[1] - 22} V${b[1] + 22}`} stroke="#FFF" strokeWidth={4} />
          <path d={`M${a[0] + 22} ${a[1] - 12} L${a[0] + 2} ${a[1]} L${a[0] + 22} ${a[1] + 12} M${b[0] - 22} ${b[1] - 12} L${b[0] - 2} ${b[1]} L${b[0] - 22} ${b[1] + 12}`} stroke="#FFF" strokeWidth={4} fill="none" />
        </>}
        {Array.from({ length: ticks - 1 }, (_, i) => { const u = (i + 1) / ticks; if (Math.abs(u - 0.5) > r / 2) return null; const x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u); return <line key={i} x1={x} y1={y} x2={x} y2={y + (i % 5 === 4 ? 16 : 9)} stroke="#FFF" strokeWidth={3} />; })}
      </svg>
      <div style={{ position: "absolute", left: cx, top: cy - 80, transform: "translateX(-50%)", fontFamily: DISPLAY, fontWeight: 700, fontSize: 56, color: "#FFF", letterSpacing: 2, textShadow: "0 2px 12px rgba(0,0,0,0.8)", opacity: ramp(t, 1.5, 0.5), whiteSpace: "nowrap" }}>50+ METERS <span style={{ fontSize: 40, color: YELLOW }}>(160+ FT)</span></div>
      <PaperTag at={1.9} x={cx} y={cy + 34} size={28} align="center" serif>Rangthylliang Bridge, Pynursla</PaperTag>
      <PaperTag at={w("self-healing") - 0.1} x={110} y={700} size={32} accent={FOREST}>✓ Self-healing</PaperTag>
      <PaperTag at={w("tissue") - 0.2} x={110} y={790} size={32} accent={FOREST} rot={1}>✓ Grows new tissue around wounds</PaperTag>
      <PaperTag at={w("weave") - 0.1} x={110} y={880} size={32} accent={YELLOW}>✓ A second bridge woven on top → <b>Double-Decker</b></PaperTag>
      <Grain />
    </SceneShell>
  );
};

/* ── Scene 7: cultural stewardship and the 2026 UNESCO nomination ── */
export const MgScene7: React.FC = () => {
  const { t } = useClock();
  const w = useWords(7);
  const D = sceneDur(7), p = t / D;
  const cam: Cam = { s: lerp(1.0, 1.09, p), tx: 0, ty: lerp(0, -20, p) };
  const t26 = w("2026");
  const hands = camPoint(cam, 0.375, 0.455), roots = camPoint(cam, 0.24, 0.62), stones = camPoint(cam, 0.635, 0.85);
  return (
    <SceneShell n={7}>
      <KenBurns src="meghalaya/bg7.jpg" cam={cam} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0) 35%)" }} />
      <StatBadge at={w("100") - 0.1} x={250} y={200} big="100+" small="Bridges" />
      <StatBadge at={w("70") - 0.1} x={540} y={200} big="70+" small="Villages" />
      <StatBadge at={w("zero-carbon") - 0.3} x={830} y={200} big="0" small="Carbon" />
      <CalloutLine at={w("tucking") - 0.1} from={roots} to={[330, 560]} out={t26 - 0.5} bend={0.1} />
      <PaperTag at={w("tucking")} x={120} y={540} size={28} out={t26 - 0.5}>tucking stray roots</PaperTag>
      <CalloutLine at={w("clearing") - 0.1} from={stones} to={[1000, 960]} out={t26 - 0.5} bend={-0.1} />
      <PaperTag at={w("clearing")} x={1010} y={935} size={28} rot={1} out={t26 - 0.5}>clearing debris</PaperTag>
      <CalloutLine at={w("weaving") - 0.1} from={hands} to={[560, 430]} out={t26 - 0.5} bend={-0.2} />
      <PaperTag at={w("weaving")} x={260} y={405} size={28} rot={-1} out={t26 - 0.5}>weaving handrails</PaperTag>
      <NewspaperCutout at={t26 - 0.3} x={1110} y={360} w={700} masthead="The Heritage Bulletin" kicker="2026 · WORLD HERITAGE" headline="2026 UNESCO World Heritage Nomination" sub="Jingkieng Jri Cultural Landscape, Meghalaya" hiAt={w("you-ness") - 0.2} />
      <Grain />
    </SceneShell>
  );
};

/* ── Scene 8: outro, aerial pull-back, end card, logo + Like & Subscribe ── */
export const MgScene8: React.FC = () => {
  const { t, spr } = useClock();
  const w = useWords(8);
  const D = sceneDur(8), p = clamp01(t / (D - 4));
  const cam: Cam = { s: lerp(1.2, 1.0, 1 - (1 - p) * (1 - p)), tx: 0, ty: 0 };
  const endAt = w("forever") + 1.2;
  const dim = ramp(t, endAt - 0.6, 1.2);
  const ls = spr(endAt + 2.6);
  const fadeOut = ramp(t, D - 1.0, 1.0);
  return (
    <SceneShell n={8} hideLogo={endAt - 0.5}>
      <KenBurns src="meghalaya/bg8.jpg" cam={cam} />
      <PaperTag at={0.8} x={110} y={110} size={30} serif out={9}>Meghalaya, India <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 22 }}>· “the abode of clouds”</span></PaperTag>
      <AbsoluteFill style={{ background: "rgba(8,14,12,0.58)", opacity: dim }} />
      <div style={{ position: "absolute", left: 160, right: 160, top: 300, textAlign: "center", fontFamily: SERIF, fontWeight: 800, fontSize: 70, lineHeight: 1.22, color: "#FFF", textShadow: "0 3px 16px rgba(0,0,0,0.6)", opacity: ramp(t, endAt, 1.0) }}>
        Work with nature, and what we build<br />can <span style={{ color: INK }}><HighlighterText at={endAt + 0.9} dur={0.8}>last forever.</HighlighterText></span>
      </div>
      {ls > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 600, display: "flex", justifyContent: "center", alignItems: "center", gap: 34, opacity: clamp01(ls * 1.4), transform: `scale(${0.85 + 0.15 * ls})` }}>
          <div style={{ width: 170, height: 170, borderRadius: "50%", background: "rgba(255,255,255,0.95)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 20px rgba(0,0,0,0.4)" }}>
            <Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 158, height: 158 }} />
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <svg width={58} height={58} viewBox="0 0 44 44"><path d="M6 20 H13 V38 H6 Z M13 20 L20 6 C24 5,27 8,25 13 L23 18 H35 C38 18,40 21,39 24 L36 35 C35 37,33 38,31 38 H13" fill={YELLOW} stroke="#FFF" strokeWidth={2.4} strokeLinejoin="round" /></svg>
              <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 66, color: "#FFF", letterSpacing: 1 }}>LIKE <span style={{ color: "#DDD", fontSize: 48 }}>&amp;</span> <span style={{ background: "#DC2626", color: "#FFF", padding: "0 18px", borderRadius: 10 }}>SUBSCRIBE</span></span>
            </div>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 30, color: "#E5E5E5", marginTop: 6 }}>for more stories that move the world</div>
          </div>
        </div>
      )}
      <Grain />
      <AbsoluteFill style={{ background: "#000", opacity: fadeOut }} />
    </SceneShell>
  );
};

export const MG_SCENES = [MgScene1, MgScene2, MgScene3, MgScene4, MgScene5, MgScene6, MgScene7, MgScene8];

/* ── full documentary: scenes chained with a short cross-dissolve so there are no hard cuts ── */
export const OVERLAP = 0.5;
export const mgTotalFrames = (fps: number) => Math.round([1, 2, 3, 4, 5, 6, 7, 8].reduce((a, n) => a + sceneDur(n), 0) * fps);
const Dissolve: React.FC<{ children: React.ReactNode; first: boolean }> = ({ children, first }) => {
  const { t } = useClock();
  return <AbsoluteFill style={{ opacity: first ? 1 : ramp(t, 0, OVERLAP) }}>{children}</AbsoluteFill>;
};
export const MeghalayaFull: React.FC = () => {
  const { fps } = useVideoConfig();
  let start = 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {MG_SCENES.map((Sc, i) => {
        const n = i + 1, from = Math.round(start * fps), len = Math.round((sceneDur(n) + (n < 8 ? OVERLAP : 0)) * fps);
        start += sceneDur(n);
        return <Sequence key={n} from={from} durationInFrames={len}><Dissolve first={n === 1}><Sc /></Dissolve></Sequence>;
      })}
    </AbsoluteFill>
  );
};
