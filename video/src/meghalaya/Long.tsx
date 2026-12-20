import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useVideoConfig } from "remotion";
import { geo, indiaPath } from "../bgmi/ui";
import {
  CalloutLine, Cam, ChannelLogo, CrackLine, DISPLAY, FOREST, Grain, HighlighterText, INK, KenBurns, LifespanCounter, MUTED, NewspaperCutout, PAPER, PaperTag, RUST, SANS, SERIF,
  StatBadge, Stamp, TitleCard, YELLOW, camPoint, clamp01, paperStyle, ramp, useClock,
} from "./components";
import { SCENES } from "./data_long";

/* ── The Living Root Bridges of Meghalaya — long-form cut (15 scenes, 4 acts) ── */

const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const BLUE = "#2A6FA8";
export const longDur = (n: number) => SCENES[n - 1].dur;
const useW = (n: number) => {
  const ws = SCENES[n - 1].words;
  const norm = (s: string) => s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9-]/g, "");
  return (tok: string, k = 0, fb = 1) => {
    const m = ws.filter((x) => norm(x.w).startsWith(norm(tok)));
    return m[k] ? m[k].s : m.length ? m[m.length - 1].s : fb;
  };
};

const Shell: React.FC<{ n: number; children: React.ReactNode; hideLogo?: number }> = ({ n, children, hideLogo }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    {children}
    <ChannelLogo hide={hideLogo} />
    <Audio src={staticFile(`meghalaya/long/s${String(n).padStart(2, "0")}.wav`)} />
  </AbsoluteFill>
);
const PaperBG: React.FC = () => <AbsoluteFill style={{ background: PAPER, backgroundImage: `url(${staticFile("bgmi/grain.png")})`, backgroundSize: "420px", backgroundBlendMode: "multiply" }} />;

/** torn photo cutout showing a crop (fractions of the source image) with a slow inner push-in */
const Cutout: React.FC<{ src: string; x: number; y: number; w: number; h: number; crop: [number, number, number, number]; at: number; rot?: number; zoom?: number; filter?: string; children?: React.ReactNode }> = ({ src, x, y, w, h, crop, at, rot = 0, zoom = 0, filter, children }) => {
  const { spr, f } = useClock();
  const p = spr(at);
  if (p <= 0) return null;
  const wig = (((Math.floor(f / 6) * 7919 + Math.round(x)) % 9) - 4) * 0.12; // ±0.5° stop-motion jitter on top of the base tilt
  const [fx0, fy0, fx1, fy1] = crop;
  let iw = w / (fx1 - fx0), ih = (iw * 9) / 16;
  if (ih * (fy1 - fy0) < h) { ih = h / (fy1 - fy0); iw = (ih * 16) / 9; }
  const left = w / 2 - ((fx0 + fx1) / 2) * iw, top = h / 2 - ((fy0 + fy1) / 2) * ih;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `translateY(${(1 - p) * 70}px) rotate(${rot + wig + (1 - p) * 4}deg)`, opacity: clamp01(p * 1.6) }}>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", border: "4px solid #F9F7F1", boxShadow: "0 12px 28px rgba(0,0,0,0.28)", boxSizing: "border-box" }}>
        <Img src={staticFile(src)} style={{ position: "absolute", left, top, width: iw, height: ih, transform: `scale(${1 + zoom})`, transformOrigin: `${w / 2 - left}px ${h / 2 - top}px`, filter }} />
        {children}
      </div>
    </div>
  );
};

/** section header strip used on the graphic (paper) scenes */
const Header: React.FC<{ at: number; children: React.ReactNode; y?: number }> = ({ at, children, y = 54 }) => {
  const { t } = useClock();
  const o = ramp(t, at, 0.6);
  return <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", opacity: o, transform: `translateY(${(1 - o) * -16}px)` }}><span style={{ background: INK, color: PAPER, padding: "8px 26px", fontFamily: SANS, fontWeight: 800, fontSize: 26, letterSpacing: 6 }}>{children}</span></div>;
};

/** flowing dashed arrow between two screen points */
const FlowArrow: React.FC<{ at: number; from: [number, number]; to: [number, number]; color?: string; dur?: number; w?: number; bend?: number; out?: number }> = ({ at, from, to, color = FOREST, dur = 0.9, w = 5, bend = 0, out }) => {
  const { t } = useClock();
  const p = ramp(t, at, dur);
  if (p <= 0) return null;
  const o = out !== undefined ? 1 - ramp(t, out, 0.4) : 1;
  const mx = (from[0] + to[0]) / 2 + (to[1] - from[1]) * bend, my = (from[1] + to[1]) / 2 - (to[0] - from[0]) * bend;
  const id = `ah${Math.round(from[0])}${Math.round(from[1])}`;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: o }}>
      <defs><marker id={id} markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill={color} /></marker></defs>
      <path d={`M${from[0]} ${from[1]} Q${mx} ${my} ${to[0]} ${to[1]}`} pathLength={1} fill="none" stroke={color} strokeWidth={w} strokeDasharray={`${p} 1`} opacity={0.0001} />
      <path d={`M${from[0]} ${from[1]} Q${lerp(from[0], mx, p)} ${lerp(from[1], my, p)} ${lerp(lerp(from[0], mx, p), lerp(mx, to[0], p), p)} ${lerp(lerp(from[1], my, p), lerp(my, to[1], p), p)}`} fill="none" stroke={color} strokeWidth={w} strokeDasharray="16 12" strokeDashoffset={-t * 60} markerEnd={p > 0.08 ? `url(#${id})` : undefined} />
    </svg>
  );
};

/** zoom-in ring: a white circle that closes in on a point */
const ZoomRing: React.FC<{ at: number; x: number; y: number; r?: number; out?: number; color?: string }> = ({ at, x, y, r = 70, out, color = "#FFF" }) => {
  const { t, spr } = useClock();
  const p = spr(at);
  if (p <= 0) return null;
  const o = out !== undefined ? 1 - ramp(t, out, 0.4) : 1;
  const rr = r * (3.2 - 2.2 * p);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: clamp01(p * 1.5) * o, filter: "drop-shadow(0 0 4px rgba(0,0,0,0.7))" }}>
      <circle cx={x} cy={y} r={rr} fill="none" stroke={color} strokeWidth={5} />
      <circle cx={x} cy={y} r={rr + 14} fill="none" stroke={color} strokeWidth={2} strokeDasharray="6 10" opacity={0.7} />
    </svg>
  );
};

const BigLine: React.FC<{ at: number; x: number; y: number; w: number; children: React.ReactNode; size?: number; color?: string; align?: "left" | "center"; out?: number }> = ({ at, x, y, w, children, size = 56, color = "#FFF", align = "left", out }) => {
  const { t } = useClock();
  const o = ramp(t, at, 0.6) * (out !== undefined ? 1 - ramp(t, out, 0.5) : 1);
  return <div style={{ position: "absolute", left: x, top: y, width: w, textAlign: align, fontFamily: SERIF, fontWeight: 800, fontSize: size, lineHeight: 1.2, color, textShadow: color === "#FFF" ? "0 3px 14px rgba(0,0,0,0.75)" : undefined, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>{children}</div>;
};

/* ═════════ ACT I — THE IMPOSSIBLE ENVIRONMENT ═════════ */

/* 1 · the hook: a steel bridge failing, then the double-decker root bridge */
export const Long01: React.FC = () => {
  const { t } = useClock();
  const w = useW(1);
  const D = longDur(1);
  const tCut = w("centuries") - 0.4;
  const shake = 1 - ramp(t, tCut, 1);
  const hit = Math.exp(-Math.max(0, t - w("obliterates")) * 2.2) * (t > w("obliterates") ? 1 : 0);
  const cam: Cam = { s: lerp(1.02, 1.16, clamp01(t / tCut)), tx: (Math.sin(t * 23) * 3 + Math.sin(t * 7.3) * 4) * shake + Math.sin(t * 61) * 14 * hit, ty: (Math.cos(t * 19) * 3) * shake + Math.cos(t * 53) * 10 * hit };
  const x2 = ramp(t, tCut, 1.2);
  const cam2: Cam = { s: lerp(1.2, 1.06, clamp01((t - tCut) / (D - tCut))), tx: 0, ty: lerp(-40, 20, clamp01((t - tCut) / (D - tCut))) };
  const out1 = w("most") - 0.5;
  return (
    <Shell n={1}>
      <KenBurns src="meghalaya/bg1.jpg" cam={cam} filter={`contrast(1.06) saturate(${0.9 - 0.3 * ramp(t, w("obliterates"), 0.5)})`} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 45%)" }} />
      <PaperTag at={w("steel")} x={110} y={130} size={36} accent={RUST} out={out1}>STEEL RUSTS</PaperTag>
      <PaperTag at={w("concrete")} x={110} y={225} size={36} accent={RUST} rot={1} out={out1}>CONCRETE CRACKS</PaperTag>
      <PaperTag at={w("rains")} x={110} y={320} size={36} accent={RUST} out={out1}>FOUNDATIONS WASH AWAY</PaperTag>
      <CrackLine at={w("cracks")} pts={[[0, 360], [180, 410], [260, 380], [420, 470], [520, 440], [660, 540], [760, 510], [900, 600], [1010, 570], [1130, 660], [1260, 630], [1380, 720], [1520, 690], [1650, 780], [1780, 760], [1920, 830]]} />
      <div style={{ opacity: 1 - ramp(t, out1, 0.5) }}><Stamp at={w("steel") - 0.2} x={1430} y={250} top="LIFESPAN" big="50–75 YEARS" /></div>
      <PaperTag at={w("maintenance") - 0.1} x={110} y={150} size={32} out={w("northeast") - 0.4}>Elsewhere: maintenance + thick paint</PaperTag>
      <PaperTag at={w("northeast")} x={110} y={240} size={32} accent={RUST} rot={1} out={tCut - 0.2}>Northeast India: the climate wins</PaperTag>
      <div style={{ opacity: 1 - ramp(t, tCut - 0.3, 0.4) }}><Stamp at={w("obliterates")} x={1340} y={720} top="CLIMATE" big="OBLITERATED" rot={-6} /></div>
      <AbsoluteFill style={{ opacity: x2 }}>
        <KenBurns src="meghalaya/bg2.jpg" cam={cam2} />
        <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 40%)" }} />
      </AbsoluteFill>
      <PaperTag at={w("kah-see") - 0.1} x={110} y={110} size={30} accent={FOREST} out={w("growing") - 0.3}>Khasi &amp; Jaintia communities · Meghalaya</PaperTag>
      <TitleCard at={w("growing") - 0.1} kicker="Northeast India" title={<>The Living Root Bridges<br />of Meghalaya</>} sub="Bio-Engineering That Outlasts Steel" y={600} />
      <Grain />
    </Shell>
  );
};

/* 2 · the wettest place on Earth: paper map, monsoon winds, rain and the rainfall counter */
const G = geo(0, 0, 10);
const MEGH: [number, number][] = [[89.82, 25.95], [90.3, 26.1], [90.9, 25.95], [91.5, 26.05], [91.95, 26.1], [92.3, 25.95], [92.8, 25.6], [92.6, 25.25], [92.2, 25.05], [91.5, 25.15], [91.0, 25.2], [90.4, 25.15], [89.85, 25.3]];
const meghPath = MEGH.map(([lo, la], i) => { const [x, y] = G(lo, la); return `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`; }).join(" ") + "Z";
const Cloud: React.FC<{ x: number; y: number; s: number; p: number }> = ({ x, y, s, p }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) translateY(${(1 - p) * 260}px) scale(${s})`, opacity: clamp01(p * 1.4), filter: "drop-shadow(0 10px 12px rgba(0,0,0,0.3))" }}>
    <svg width={360} height={190} viewBox="0 0 360 190"><path d="M40 150 C0 150 5 95 50 100 C45 55 105 40 130 70 C140 20 225 15 240 65 C270 40 330 60 315 110 C355 115 350 160 310 160 L60 162 Z" fill="#FBFAF6" stroke="#9FA6AD" strokeWidth={4} /></svg>
  </div>
);
export const Long02: React.FC = () => {
  const { t } = useClock();
  const w = useW(2);
  const z = ramp(t, w("geography") - 0.3, 2.2);
  const vw = Math.exp(lerp(Math.log(600), Math.log(120), z)), cx = lerp(150, 232, z), cy = lerp(160, 128, z), vh = (vw * 9) / 16;
  const S = (lo: number, la: number): [number, number] => { const [x, y] = G(lo, la); return [((x - (cx - vw / 2)) / vw) * 1920, ((y - (cy - vh / 2)) / vh) * 1080]; };
  const tBay = w("bay"), tSlam = w("slam"), tEl = w("eleven"), tTen = w("ten");
  const [mx, my] = S(91.58, 25.3), [sx, sy] = S(91.73, 25.27);
  const cl = ramp(t, tSlam - 0.2, 0.9);
  const rain = ramp(t, tSlam + 0.5, 0.6);
  const escarp = S(91.3, 25.16);
  return (
    <Shell n={2}>
      <PaperBG />
      <svg width={1920} height={1080} viewBox={`${cx - vw / 2} ${cy - vh / 2} ${vw} ${vh}`} style={{ position: "absolute", inset: 0 }}>
        <path d={indiaPath(G)} fill="#E4DCC4" stroke={INK} strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
        <path d={meghPath} fill={FOREST} fillOpacity={0.9} stroke={INK} strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
      </svg>
      <Header at={0.3}>ACT I · THE IMPOSSIBLE ENVIRONMENT</Header>
      <PaperTag at={0.7} x={S(91.3, 25.6)[0] + 40} y={S(91.3, 25.6)[1] - 30} size={26} out={w("geography") - 0.2}>Meghalaya, Northeast India</PaperTag>
      <div style={{ position: "absolute", left: 960, top: 230, transform: "translateX(-50%)", textAlign: "center", opacity: ramp(t, w("abode") - 0.2, 0.6) * (1 - ramp(t, tSlam - 0.4, 0.5)) }}>
        <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 84, color: INK }}>MEGHALAYA</div>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 44, color: FOREST }}>“<HighlighterText at={w("abode")}>the abode of clouds</HighlighterText>”</div>
      </div>
      {[820, 1000, 1180].map((x, i) => <FlowArrow key={x} at={tBay + i * 0.2} from={[x - 60, 1110]} to={[x, 640]} color={BLUE} w={7} bend={0.08} out={tEl - 0.3} />)}
      <PaperTag at={tBay + 0.2} x={960} y={940} size={28} align="center" accent={BLUE} out={tEl - 0.3}>Bay of Bengal monsoon winds ↑</PaperTag>
      <CalloutLine at={w("es-carp") - 0.2} from={escarp} to={[560, 760]} color={INK} bend={0.15} out={tEl - 0.3} />
      <PaperTag at={w("es-carp")} x={250} y={760} size={26} out={tEl - 0.3}>steep southern escarpment</PaperTag>
      {/* rain under the clouds */}
      {rain > 0 && (
        <div style={{ position: "absolute", left: mx - 210, top: my - 60, width: 470, height: 230, overflow: "hidden", opacity: rain, WebkitMaskImage: "linear-gradient(180deg, #000 60%, transparent)" }}>
          {Array.from({ length: 34 }, (_, i) => { const xx = (i * 137) % 470, sp = 260 + ((i * 53) % 120), yy = ((t * sp + i * 71) % 290) - 60; return <div key={i} style={{ position: "absolute", left: xx, top: yy, width: 7, height: 38, background: BLUE, opacity: 0.85, borderRadius: 3, transform: "skewX(-8deg)" }} />; })}
        </div>
      )}
      {cl > 0 && <><div style={{ position: "absolute", left: mx - 22, top: my - 2 }}><div style={{ width: 16, height: 16, borderRadius: 8, background: YELLOW, border: `3px solid ${INK}` }} /></div>
        <div style={{ position: "absolute", left: sx + 2, top: sy + 6 }}><div style={{ width: 16, height: 16, borderRadius: 8, background: YELLOW, border: `3px solid ${INK}` }} /></div></>}
      <Cloud x={mx - 90} y={my - 120} s={0.9} p={cl} />
      <Cloud x={sx + 90} y={sy - 135} s={1.0} p={ramp(t, tSlam, 0.9)} />
      <div style={{ position: "absolute", left: S(90.6, 24.4)[0], top: S(90.6, 24.4)[1], transform: "translate(-50%,-50%)", fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 10, color: MUTED, opacity: ramp(t, w("geography") + 1.5, 0.6) * (1 - ramp(t, tTen - 0.6, 0.4)) }}>BANGLADESH</div>
      <div style={{ position: "absolute", left: 960, top: 40, fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 10, color: MUTED, opacity: ramp(t, w("geography") + 1.5, 0.6) * (1 - ramp(t, tSlam - 0.3, 0.4)), transform: "translateX(-50%)", display: "none" }}>INDIA</div>
      <PaperTag at={tSlam + 0.6} x={mx - 40} y={my + 150} size={26} align="right">Mawsynram</PaperTag>
      <PaperTag at={tSlam + 0.8} x={sx + 40} y={sy + 150} size={26}>Sohra (Cherrapunji)</PaperTag>
      <LifespanCounter at={tEl - 0.1} x={1580} y={150} label="RAIN PER YEAR" to={11871} final="11,871 mm" color={BLUE} dur={1.6} highlight />
      {/* comparison bars */}
      {(() => { const p = ramp(t, tTen - 0.3, 0.6); if (p <= 0) return null; const rows: [string, number, string][] = [["Mawsynram", 11871, "11,871 mm"], ["Seattle", 950, "≈ 950 mm"], ["London", 600, "≈ 600 mm"]]; return (
        <div style={{ position: "absolute", left: 90, top: 620, width: 640, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, filter: "drop-shadow(0 10px 16px rgba(0,0,0,0.3))" }}>
          <div style={{ ...paperStyle(-1), padding: "22px 34px 28px" }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 22, letterSpacing: 4, color: "#444" }}>ANNUAL RAINFALL</div>
            {rows.map(([nm, v, lab], i) => { const g = ramp(t, tTen + 0.1 + i * 0.25, 0.8); return (
              <div key={nm} style={{ marginTop: 14 }}>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, color: INK }}>{nm} <span style={{ color: MUTED, fontWeight: 600 }}>{lab}</span></div>
                <div style={{ height: 22, width: Math.max(10, (v / 11871) * 560 * g), background: i ? MUTED : BLUE, marginTop: 4, borderRadius: 3 }} />
              </div>); })}
            <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 30, color: INK, marginTop: 14 }}><HighlighterText at={tTen + 1.0}>10× London or Seattle</HighlighterText></div>
          </div>
        </div>); })()}
      <Grain paper vignette={0.12} />
    </Shell>
  );
};

/* 3 · why steel and concrete fail here: split diagram */
export const Long03: React.FC = () => {
  const { t } = useClock();
  const w = useW(3);
  const D = longDur(3), p = t / D;
  const flood = ramp(t, w("torrents") - 0.4, 1.6);
  const rust = ramp(t, w("humidity"), 2.5);
  return (
    <Shell n={3}>
      <PaperBG />
      <Header at={0.2}>WHY MODERN BRIDGES FAIL HERE</Header>
      <Cutout src="meghalaya/bg5.jpg" x={110} y={150} w={800} h={560} crop={[0.03, 0.06, 0.475, 0.94]} at={0.3} rot={-1.2} zoom={0.06 * p}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${18 + 30 * flood}%`, background: "linear-gradient(180deg, rgba(120,90,50,0.55), rgba(70,55,30,0.75))", borderTop: "4px solid rgba(255,255,255,0.65)", transform: `translateY(${Math.sin(t * 3) * 4}px)` }} />
      </Cutout>
      <Cutout src="meghalaya/bg1.jpg" x={1010} y={150} w={800} h={560} crop={[0.28, 0.02, 0.98, 0.72]} at={0.6} rot={1.2} zoom={0.06 * p} filter={`sepia(${0.55 * rust}) saturate(${1 + 0.6 * rust}) hue-rotate(${-10 * rust}deg)`} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}><line x1={960} y1={130} x2={960} y2={130 + 600 * ramp(t, 0.5, 1.0)} stroke={INK} strokeWidth={5} /></svg>
      <PaperTag at={w("flash") - 0.6} x={510} y={630} size={34} align="center" serif rot={-1}>Flash-Flood Undercutting</PaperTag>
      <PaperTag at={w("humidity") - 0.6} x={1410} y={630} size={34} align="center" serif rot={1}>High-Humidity Corrosion</PaperTag>
      <PaperTag at={w("calm") - 0.1} x={960} y={110} size={26} align="center" out={w("nightmare")}>calm stream → boulder-crushing torrent in minutes</PaperTag>
      <PaperTag at={w("flash") - 0.1} x={150} y={735} size={30} accent={RUST}>FLASH FLOODS → undercut concrete abutments</PaperTag>
      <PaperTag at={w("humidity") - 0.1} x={1050} y={735} size={30} accent={RUST} rot={1}>HUMIDITY → rusting steel cables</PaperTag>
      <PaperTag at={w("wooden") - 0.1} x={960} y={850} size={30} align="center" accent={RUST}>WOODEN PLANKS → rot in a single monsoon</PaperTag>
      <div style={{ position: "absolute", left: 0, right: 0, top: 950, textAlign: "center", fontFamily: SERIF, fontWeight: 800, fontSize: 46, color: INK, opacity: ramp(t, w("rigid") - 0.3, 0.5) }}>
        Rigid structures <HighlighterText at={w("tear") - 0.2}>get torn down.</HighlighterText>
      </div>
      <Grain paper vignette={0.1} />
    </Shell>
  );
};

/* ═════════ ACT II — THE BIO-ENGINEERING BLUEPRINT ═════════ */

/* 4 · meet the Ficus elastica: botanical card over the diagram's tree */
export const Long04: React.FC = () => {
  const { t, spr } = useClock();
  const w = useW(4);
  const D = longDur(4), p = t / D;
  const cam: Cam = { s: lerp(1.3, 1.4, p), tx: lerp(275, 300, p), ty: lerp(140, 120, p) };
  const aer = camPoint(cam, 0.3646, 0.305);
  const card = spr(w("fy-kus") - 0.2);
  const tU = w("unlike"), tR = w("reaching");
  return (
    <Shell n={4}>
      <KenBurns src="meghalaya/bg3.jpg" cam={cam} />
      <Grain paper vignette={0.12} />
      <Header at={0.2}>ACT II · THE BIO-ENGINEERING BLUEPRINT</Header>
      {card > 0 && (
        <div style={{ position: "absolute", left: 1170, top: 170, width: 640, transform: `translateX(${(1 - card) * 700}px) rotate(1.5deg)`, filter: "drop-shadow(0 14px 22px rgba(0,0,0,0.35))" }}>
          <div style={{ ...paperStyle(0), padding: "30px 40px 34px", border: `3px solid ${FOREST}` }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 20, letterSpacing: 5, color: FOREST }}>BOTANICAL CARD · No. 01</div>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 800, fontSize: 60, color: INK, marginTop: 6 }}>Ficus elastica</div>
            <div style={{ fontFamily: SERIF, fontSize: 32, color: "#333" }}>Indian rubber fig</div>
            <div style={{ height: 3, background: INK, margin: "16px 0" }} />
            {[["Habitat", "riverbanks of Meghalaya"], ["Roots", "secondary aerial roots"], ["Trait", "long, flexible, fast-growing"]].map(([a, b], i) => (
              <div key={a} style={{ display: "flex", gap: 16, fontFamily: SANS, fontSize: 28, marginTop: 8, opacity: ramp(t, w("fy-kus") + 0.6 + i * 0.5, 0.4) }}><b style={{ width: 120 }}>{a}</b><span>{b}</span></div>
            ))}
          </div>
        </div>
      )}
      <CalloutLine at={w("secondary") - 0.1} from={aer} to={[760, 250]} color={INK} bend={-0.15} />
      <PaperTag at={w("secondary")} x={770} y={215} size={28} accent={FOREST}>secondary aerial roots</PaperTag>
      <PaperTag at={tU - 0.1} x={1190} y={720} size={28} accent={MUTED} out={D - 0.6}>Ordinary tree: roots hidden underground</PaperTag>
      <PaperTag at={tU + 1.6} x={1190} y={810} size={28} accent={FOREST} rot={1} out={D - 0.6}>Ficus: roots drop from trunk &amp; branches</PaperTag>
      {[[0.3, 0.2, 0.3, 0.62], [0.36, 0.22, 0.36, 0.6], [0.205, 0.25, 0.205, 0.6]].map(([a, b, c, d], i) => (
        <FlowArrow key={i} at={tR - 0.2 + i * 0.25} from={camPoint(cam, a, b)} to={camPoint(cam, c, d)} color={FOREST} w={6} />
      ))}
      <PaperTag at={tR + 0.6} x={90} y={930} size={28}>↓ searching for water &amp; nutrients</PaperTag>
    </Shell>
  );
};

/* 5 · the betel-nut scaffolding: hollow kwai trunk, roots threaded inch by inch */
export const Long05: React.FC = () => {
  const { t } = useClock();
  const w = useW(5);
  const D = longDur(5), p = t / D;
  const cam: Cam = { s: lerp(1.22, 1.32, p), tx: lerp(-120, -170, p), ty: lerp(40, 20, p) };
  const trk = camPoint(cam, 0.5878, 0.372), rts = camPoint(cam, 0.554, 0.633);
  const a0 = camPoint(cam, 0.29, 0.5), a1 = camPoint(cam, 0.79, 0.335);
  const b0 = camPoint(cam, 0.33, 0.655), b1 = camPoint(cam, 0.82, 0.49);
  const tT = w("threaded");
  return (
    <Shell n={5}>
      <KenBurns src="meghalaya/bg3.jpg" cam={cam} />
      <Grain paper vignette={0.12} />
      <PaperTag at={w("chop") - 0.1} x={110} y={110} size={32} color={RUST} out={w("instead") + 1.2}>✗ <s>chop trees for timber planks</s></PaperTag>
      <PaperTag at={w("betel") - 0.1} x={110} y={200} size={32} accent={FOREST} out={tT - 0.3}>✓ betel-nut palm trunks — “kwai”</PaperTag>
      <CalloutLine at={w("hollowed") - 0.1} from={trk} to={[1240, 170]} color={INK} bend={-0.12} />
      <PaperTag at={w("hollowed")} x={1250} y={135} size={28} accent={YELLOW}>hollowed out → a natural pipe</PaperTag>
      <FlowArrow at={tT - 0.2} from={a0} to={a1} color={FOREST} dur={2.2} />
      <PaperTag at={w("pipes") - 0.1} x={1250} y={225} size={30} serif rot={1}>Natural Guidance Conduit</PaperTag>
      <FlowArrow at={tT + 0.4} from={b0} to={b1} color={FOREST} dur={2.2} />
      <CalloutLine at={w("pliable") - 0.1} from={rts} to={[760, 960]} color={INK} bend={0.15} />
      <PaperTag at={w("pliable")} x={450} y={935} size={28} accent={FOREST}>young, pliable aerial roots</PaperTag>
      <PaperTag at={w("inch") - 0.1} x={1810} y={790} size={30} align="right" rot={1.5}>inch by inch → the opposite bank</PaperTag>
    </Shell>
  );
};

/* 6 · inosculation: definition stamp + zoom rings on the fused roots */
export const Long06: React.FC = () => {
  const { t, spr } = useClock();
  const w = useW(6);
  const D = longDur(6), p = t / D;
  const cam: Cam = { s: lerp(1.0, 1.14, p), tx: 0, ty: lerp(0, 25, p) };
  const k1 = camPoint(cam, 0.485, 0.53), k2 = camPoint(cam, 0.6, 0.3);
  const tI = w("in-oss");
  const card = spr(tI - 0.2);
  return (
    <Shell n={6}>
      <KenBurns src="meghalaya/bg4.jpg" cam={cam} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 50%)" }} />
      {card > 0 && (
        <div style={{ position: "absolute", left: 90, top: 140, width: 700, transform: `translateX(${(1 - card) * -820}px) rotate(-1deg)`, filter: "drop-shadow(0 14px 24px rgba(0,0,0,0.5))" }}>
          <div style={{ ...paperStyle(0), padding: "36px 44px 40px" }}>
            <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 64, color: INK, lineHeight: 1 }}>INOSCULATION</div>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 30, color: FOREST, marginTop: 8 }}>(noun) · in-oss-kyoo-LAY-shun</div>
            <div style={{ height: 3, background: INK, margin: "18px 0" }} />
            <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 31, color: "#222", lineHeight: 1.38 }}>Natural <HighlighterText at={w("self-grafting")}>self-grafting</HighlighterText>: separate roots fuse into a single, load-bearing living lattice.</div>
          </div>
        </div>
      )}
      <PaperTag at={w("welded") - 0.4} x={110} y={600} size={30} accent={YELLOW}>⚡ like two pieces of metal, welded</PaperTag>
      <ZoomRing at={w("pressed") - 0.1} x={k1[0]} y={k1[1]} r={80} />
      <ZoomRing at={w("pressed") + 0.5} x={k2[0]} y={k2[1]} r={60} />
      <PaperTag at={w("bark") - 0.1} x={k1[0] + 110} y={k1[1] - 40} size={26}>outer bark wears away</PaperTag>
      <PaperTag at={w("vascular") - 0.1} x={k1[0] + 110} y={k1[1] + 30} size={26} rot={1} accent={FOREST}>vascular systems fuse</PaperTag>
      <div style={{ position: "absolute", left: 110, top: 900, fontFamily: SERIF, fontWeight: 900, fontSize: 64, color: INK, opacity: ramp(t, w("single") - 0.3, 0.4) }}>
        <HighlighterText at={w("single") - 0.2} dur={0.8}>ONE LIVING ORGANISM</HighlighterText>
      </div>
      <Grain />
    </Shell>
  );
};

/* 7 · thigmomorphogenesis: footsteps send pulses, cell walls thicken */
export const Long07: React.FC = () => {
  const { t, spr } = useClock();
  const w = useW(7);
  const D = longDur(7), p = t / D;
  const cam: Cam = { s: 1.16, tx: lerp(40, -40, p), ty: lerp(-60, -20, p) };
  const tTh = w("thig"), tTk = w("thicker"), tF = w("footsteps");
  const card = spr(tTh - 0.3);
  const steps = Array.from({ length: 9 }, (_, i) => ({ fx: 0.16 + i * 0.075, fy: 0.62 + (i % 2 ? 0.018 : -0.012), at: tF - 1.0 + i * 0.45 }));
  return (
    <Shell n={7}>
      <KenBurns src="meghalaya/bg2.jpg" cam={cam} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 42%)" }} />
      <PaperTag at={0.4} x={110} y={110} size={30} out={tTh - 0.6}>How does the bridge respond to weight?</PaperTag>
      {card > 0 && (
        <div style={{ position: "absolute", left: 90, top: 90, width: 1000, transform: `translateY(${(1 - card) * -300}px) rotate(-0.8deg)`, filter: "drop-shadow(0 14px 24px rgba(0,0,0,0.5))", opacity: 1 - ramp(t, tF - 1.4, 0.5) }}>
          <div style={{ ...paperStyle(0), padding: "28px 40px 32px" }}>
            <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 60, color: INK, lineHeight: 1 }}>THIGMO·MORPHO·GENESIS</div>
            <div style={{ display: "flex", gap: 14, marginTop: 14 }}>
              {[["thigmo", "touch"], ["morpho", "shape"], ["genesis", "creation"]].map(([a, b], i) => (
                <span key={a} style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, padding: "4px 14px", background: i === 0 ? YELLOW : "#E6E1D4", opacity: ramp(t, tTh + 0.6 + i * 0.35, 0.3) }}>{a} = {b}</span>
              ))}
            </div>
            <div style={{ fontFamily: SANS, fontSize: 30, color: "#222", marginTop: 16, lineHeight: 1.35 }}>Mechanical stress makes a plant grow <HighlighterText at={tTk - 0.1}>thicker, denser, stronger</HighlighterText> cell walls.</div>
          </div>
        </div>
      )}
      {/* footsteps along the lower deck, each sending a green pulse */}
      {steps.map((s, i) => {
        if (t < s.at) return null;
        const [x, y] = camPoint(cam, s.fx, s.fy);
        const age = t - s.at;
        const op = clamp01(age * 4) * (1 - ramp(t, D - 0.8, 0.6));
        return (
          <React.Fragment key={i}>
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: op }}>
              {[0, 1].map((k) => { const a = (age + k * 0.6) % 1.2; return <circle key={k} cx={x} cy={y} r={10 + a * 90} fill="none" stroke="#7CFC9A" strokeWidth={4 * (1 - a / 1.2)} opacity={1 - a / 1.2} />; })}
            </svg>
            <div style={{ position: "absolute", left: x - 13, top: y - 22, width: 26, height: 44, borderRadius: "50% 50% 45% 45%", background: PAPER, border: `3px solid ${INK}`, transform: `rotate(${i % 2 ? 12 : -8}deg)`, opacity: op }} />
          </React.Fragment>
        );
      })}
      <PaperTag at={tF + 0.3} x={110} y={140} size={30} accent="#2E9E57">every footstep → a mechanical signal</PaperTag>
      {/* cell-wall diagram */}
      {(() => { const q = ramp(t, w("reinforce") - 2.2, 0.6); if (q <= 0) return null; const th = 2 + 9 * ramp(t, w("reinforce") - 1.6, 2.2); return (
        <div style={{ position: "absolute", left: 1350, top: 640, width: 460, opacity: q, filter: "drop-shadow(0 10px 16px rgba(0,0,0,0.4))" }}>
          <div style={{ ...paperStyle(1), padding: "18px 26px 22px" }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 18, letterSpacing: 2, color: "#444", whiteSpace: "nowrap" }}>ROOT FIBRE · CROSS-SECTION</div>
            <svg width={408} height={170} viewBox="0 0 408 170" style={{ marginTop: 8 }}>
              {Array.from({ length: 12 }, (_, i) => { const cx = 32 + (i % 6) * 62 + (Math.floor(i / 6) % 2) * 28, cy = 44 + Math.floor(i / 6) * 80; return <ellipse key={i} cx={cx} cy={cy} rx={28} ry={32} fill="#CFE6C4" stroke={FOREST} strokeWidth={th} />; })}
            </svg>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, color: FOREST }}>cell walls thicken under load</div>
          </div>
        </div>); })()}
      <div style={{ position: "absolute", left: 110, top: 930, fontFamily: SERIF, fontWeight: 900, fontSize: 58, color: INK, opacity: ramp(t, w("reinforce") - 0.3, 0.4) }}>
        <HighlighterText at={w("reinforce") - 0.2} dur={0.8}>A SELF-REINFORCING BRIDGE</HighlighterText>
      </div>
      <Grain />
    </Shell>
  );
};

/* ═════════ ACT III — INTERGENERATIONAL TIME & SCALE ═════════ */

/* 8 · the 30-year timeline */
export const Long08: React.FC = () => {
  const { t } = useClock();
  const w = useW(8);
  const t0 = 1.0, t1 = w("means", 0, 20) - 0.6;
  const fill = ramp(t, t0, t1 - t0);
  const ms: { x: number; yr: string; name: string; src: string; crop: [number, number, number, number] }[] = [
    { x: 306, yr: "YEAR 1", name: "Guiding", src: "meghalaya/bg3.jpg", crop: [0.4, 0.25, 0.8, 0.6] },
    { x: 720, yr: "YEAR 10", name: "Anchoring", src: "meghalaya/bg3.jpg", crop: [0.62, 0.3, 0.98, 0.75] },
    { x: 1180, yr: "YEAR 20", name: "Self-Grafting", src: "meghalaya/bg4.jpg", crop: [0.25, 0.25, 0.75, 0.8] },
    { x: 1640, yr: "YEAR 30", name: "Load-Bearing", src: "meghalaya/bg7.jpg", crop: [0.45, 0.6, 0.85, 1.0] },
  ];
  const fx = (x: number) => (x - 260) / (1640 - 260);
  const yr = Math.round(30 * fill);
  const tQ = w("means") - 0.3;
  return (
    <Shell n={8}>
      <PaperBG />
      <Header at={0.2}>ACT III · FOREST TIME, NOT HUMAN TIME</Header>
      <div style={{ position: "absolute", left: 110, top: 120, fontFamily: DISPLAY, fontWeight: 700, fontSize: 96, color: FOREST, opacity: ramp(t, 0.5, 0.5) }}>YEAR {yr}</div>
      {ms.map((m, i) => {
        const on = ramp(t, t0 + fx(m.x) * (t1 - t0) - 0.2, 0.01) > 0 ? t0 + fx(m.x) * (t1 - t0) - 0.2 : 9999;
        return (
          <React.Fragment key={i}>
            <Cutout src={m.src} x={m.x - 180} y={270} w={360} h={240} crop={m.crop} at={on} rot={i % 2 ? 1.5 : -1.5} />
            <PaperTag at={on + 0.2} x={m.x} y={545} size={24} align="center" rot={i % 2 ? 1 : -1}>{m.name}</PaperTag>
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: 260, top: 660, width: 1380, height: 14, background: "#D8D1BE", borderRadius: 7 }}>
        <div style={{ width: `${fill * 100}%`, height: "100%", background: FOREST, borderRadius: 7 }} />
        {ms.map((m, i) => { const on = fill >= fx(m.x) - 0.001; return (
          <div key={i} style={{ position: "absolute", left: `${fx(m.x) * 100}%`, top: -15, transform: "translateX(-50%)", textAlign: "center" }}>
            <div style={{ width: 44, height: 44, borderRadius: "50%", margin: "0 auto", background: on ? YELLOW : PAPER, border: `4px solid ${INK}` }} />
            <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 32, color: on ? INK : MUTED, marginTop: 8, whiteSpace: "nowrap" }}>{m.yr}</div>
          </div>); })}
      </div>
      <div style={{ position: "absolute", left: 160, right: 160, top: 830, textAlign: "center", fontFamily: SERIF, fontWeight: 800, fontSize: 50, lineHeight: 1.25, color: INK, opacity: ramp(t, tQ, 0.6) }}>
        The person who plants the roots rarely lives to cross the bridge.
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36, marginTop: 12, opacity: ramp(t, w("children") - 0.4, 0.4) }}>Built for <HighlighterText at={w("children") - 0.2}>children and grandchildren</HighlighterText></div>
      </div>
      <Grain paper vignette={0.1} />
    </Shell>
  );
};

/* 9 · concrete (50–75 years) vs roots (500+ years): Vox bar chart */
export const Long09: React.FC = () => {
  const { t } = useClock();
  const w = useW(9);
  const D = longDur(9);
  const base = 880, k = 4.2; // px per year
  const tC = w("fifty") - 0.2, tR = w("five", 0, 12) - 0.2, tP = w("fifty", 1, 18);
  const c = ramp(t, tC, 1.2), r = ramp(t, tR, 1.6);
  const hC = 75 * k * c, hR = Math.min(730, 500 * k * r);
  const crack = w("demolition") - 0.2;
  const ticks = [0, 25, 50, 75, 100];
  return (
    <Shell n={9}>
      <PaperBG />
      <Header at={0.2}>LIFESPAN IN A HEAVY-MONSOON ZONE</Header>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <line x1={300} y1={base} x2={1620} y2={base} stroke={INK} strokeWidth={4} />
        {ticks.map((y) => <g key={y} opacity={ramp(t, 0.6, 0.6)}><line x1={300} y1={base - y * k} x2={1620} y2={base - y * k} stroke={INK} strokeOpacity={0.12} strokeWidth={2} /><text x={280} y={base - y * k + 10} textAnchor="end" fontFamily="'BG Franklin', sans-serif" fontWeight={700} fontSize={28} fill={MUTED}>{y} yrs</text></g>)}
        {/* concrete: 50–75 band */}
        <rect x={520} y={base - hC} width={300} height={hC} fill={RUST} opacity={0.9} />
        <rect x={520} y={base - Math.min(hC, 75 * k)} width={300} height={Math.max(0, Math.min(hC, 75 * k) - 50 * k)} fill="url(#hatch)" />
        <defs><pattern id="hatch" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="16" height="16" fill="#C96A6A" /><rect width="7" height="16" fill={RUST} /></pattern></defs>
        {/* living roots: off the chart */}
        <rect x={1100} y={base - hR} width={300} height={hR} fill={YELLOW} stroke={INK} strokeWidth={4} />
        {hR >= 729 && <path d={`M1100 ${base - 730} l30 -22 l40 18 l40 -26 l45 20 l40 -22 l50 24 l55 -18 v40 h-300 z`} fill={YELLOW} stroke={INK} strokeWidth={4} />}
      </svg>
      <CrackLine at={crack} pts={[[540, base - 300], [600, base - 250], [580, base - 200], [660, base - 160], [640, base - 110], [720, base - 70], [700, base - 20]]} />
      {c > 0.95 && <PaperTag at={tC + 1.0} x={670} y={base - 75 * k - 230} size={56} align="center" color={RUST} serif>50–75 yrs</PaperTag>}
      <PaperTag at={crack + 0.2} x={670} y={base - 75 * k - 70} size={24} align="center" color={MUTED}>then demolition or major overhaul</PaperTag>
      {r > 0 && <div style={{ position: "absolute", left: 1420, top: 140, fontFamily: DISPLAY, fontWeight: 700, fontSize: 92, color: INK, fontVariantNumeric: "tabular-nums" }}>{r < 1 ? `${Math.round(500 * r)} YRS` : <HighlighterText at={tR + 1.6}>500+ YRS ↑</HighlighterText>}</div>}
      {r > 0.6 && <PaperTag at={tR + 1.4} x={1440} y={270} size={24} rot={2}>off the chart</PaperTag>}
      <div style={{ position: "absolute", left: 520, top: base + 18, width: 300, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 30, color: INK }}>REINFORCED CONCRETE</div>
      <div style={{ position: "absolute", left: 1100, top: base + 18, width: 300, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 30, color: INK }}>LIVING ROOTS</div>
      <PaperTag at={tP - 0.2} x={1440} y={560} size={34} accent={FOREST} rot={-2}>CAPACITY: 50+ PEOPLE</PaperTag>
      <div style={{ opacity: 1 - ramp(t, D - 0.6, 0.5) }} />
      <Grain paper vignette={0.1} />
    </Shell>
  );
};

/* 10 · self-healing and the double-decker (flood level rises past the lower tier) */
export const Long10: React.FC = () => {
  const { t } = useClock();
  const w = useW(10);
  const D = longDur(10), p = t / D;
  const cam: Cam = { s: 1.15, tx: 0, ty: lerp(-60, 60, p) };
  const tN = w("nong-ree"), tF = w("floods"), tW = w("wove");
  const fl = ramp(t, tF - 0.3, 2.0) * (1 - ramp(t, tW + 2.2, 1.5));
  const deck = camPoint(cam, 0.5, 0.64)[1], upper = camPoint(cam, 0.47, 0.375);
  const waterTop = lerp(1100, deck - 70, fl);
  const wound = camPoint(cam, 0.7, 0.45);
  return (
    <Shell n={10}>
      <KenBurns src="meghalaya/bg2.jpg" cam={cam} />
      <ZoomRing at={w("cyclone") + 0.2} x={wound[0]} y={wound[1]} r={60} out={tN - 0.6} color="#7CFC9A" />
      <PaperTag at={w("cyclone")} x={110} y={110} size={30} accent={RUST} out={tN - 0.6}>cyclone damage? no repair crew needed</PaperTag>
      <PaperTag at={w("heals") - 0.1} x={110} y={200} size={30} accent={FOREST} rot={1} out={tN - 0.6}>✓ heals itself with new root tissue</PaperTag>
      <PaperTag at={tN - 0.1} x={1810} y={110} size={30} align="right" serif>Umshiang Double-Decker Bridge, Nongriat</PaperTag>
      {fl > 0 && (
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <path d={`M0 ${waterTop} ${Array.from({ length: 13 }, (_, i) => `Q${i * 160 + 80} ${waterTop + Math.sin(t * 2 + i) * 14 - 10} ${(i + 1) * 160} ${waterTop}`).join(" ")} V1080 H0 Z`} fill="rgba(70,120,160,0.55)" />
          <line x1={0} y1={deck - 70} x2={1920} y2={deck - 70} stroke="#FFF" strokeWidth={3} strokeDasharray="18 12" opacity={ramp(t, tF + 1.2, 0.4)} />
        </svg>
      )}
      <PaperTag at={tF + 1.3} x={1810} y={deck - 140} size={26} align="right" accent={BLUE} out={tW + 3}>historic flood level</PaperTag>
      <CalloutLine at={tW - 0.1} from={upper} to={[1300, 260]} bend={-0.15} />
      <PaperTag at={tW + 0.2} x={1310} y={225} size={28} accent={YELLOW}>Upper Tier (Flood-Response)</PaperTag>
      <CalloutLine at={tW + 0.8} from={camPoint(cam, 0.6, 0.62)} to={[1300, 780]} bend={0.12} />
      <PaperTag at={tW + 1.0} x={1310} y={750} size={28}>Lower Tier (Original)</PaperTag>
      <div style={{ position: "absolute", left: 110, top: 900, fontFamily: SERIF, fontWeight: 900, fontSize: 64, color: INK, opacity: ramp(t, w("double") - 0.3, 0.4) }}>
        <HighlighterText at={w("double") - 0.2} dur={0.8}>THE DOUBLE-DECKER ROOT BRIDGE</HighlighterText>
      </div>
      <Grain />
    </Shell>
  );
};

/* ═════════ ACT IV — LIVING HERITAGE & THE FUTURE ═════════ */

/* 11 · the 50-metre Rangthylliang span with a measuring ruler */
export const Long11: React.FC = () => {
  const { t } = useClock();
  const w = useW(11);
  const D = longDur(11), p = t / D;
  const cam: Cam = { s: 1.13, tx: lerp(100, -100, p), ty: 0 };
  const a = camPoint(cam, 0.14, 0.165), b = camPoint(cam, 0.83, 0.15);
  const tP = w("pin-oor") - 0.2;
  const r = ramp(t, tP, 1.2);
  const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2;
  const l = [lerp(cx, a[0], r), lerp(cy, a[1], r)], rr = [lerp(cx, b[0], r), lerp(cy, b[1], r)];
  return (
    <Shell n={11}>
      <KenBurns src="meghalaya/bg6.jpg" cam={cam} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 32%), linear-gradient(0deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 35%)" }} />
      <Header at={0.2} y={980}>ACT IV · LIVING HERITAGE &amp; THE FUTURE</Header>
      <PaperTag at={w("hundred") - 0.2} x={110} y={820} size={30} accent={FOREST}>100+ living bridges · 70+ villages</PaperTag>
      {r > 0 && <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 0 4px rgba(0,0,0,0.8))" }}>
        <line x1={l[0]} y1={l[1]} x2={rr[0]} y2={rr[1]} stroke="#FFF" strokeWidth={4} />
        {r > 0.98 && <path d={`M${a[0]} ${a[1] - 22} V${a[1] + 22} M${b[0]} ${b[1] - 22} V${b[1] + 22} M${a[0] + 22} ${a[1] - 12} L${a[0] + 2} ${a[1]} L${a[0] + 22} ${a[1] + 12} M${b[0] - 22} ${b[1] - 12} L${b[0] - 2} ${b[1]} L${b[0] - 22} ${b[1] + 12}`} stroke="#FFF" strokeWidth={4} fill="none" />}
        {Array.from({ length: 19 }, (_, i) => { const u = (i + 1) / 20; if (Math.abs(u - 0.5) > r / 2) return null; const x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u); return <line key={i} x1={x} y1={y} x2={x} y2={y + (i % 5 === 4 ? 16 : 9)} stroke="#FFF" strokeWidth={3} />; })}
      </svg>}
      <div style={{ position: "absolute", left: cx, top: cy - 80, transform: "translateX(-50%)", fontFamily: DISPLAY, fontWeight: 700, fontSize: 56, color: "#FFF", letterSpacing: 2, textShadow: "0 2px 12px rgba(0,0,0,0.8)", opacity: ramp(t, w("fifty") - 0.2, 0.5), whiteSpace: "nowrap" }}>50+ METERS <span style={{ fontSize: 40, color: YELLOW }}>(160+ FT)</span></div>
      <PaperTag at={tP + 0.4} x={cx} y={cy + 34} size={28} align="center" serif>Rangthylliang Bridge, near Pynursla</PaperTag>
      <PaperTag at={w("longest") - 0.2} x={1810} y={820} size={32} align="right" accent={YELLOW}>longest known living root bridge</PaperTag>
      <Grain />
    </Shell>
  );
};

/* 12 · continuous community stewardship */
export const Long12: React.FC = () => {
  const { t } = useClock();
  const w = useW(12);
  const D = longDur(12), p = t / D;
  const cam: Cam = { s: lerp(1.0, 1.09, p), tx: 0, ty: lerp(0, -20, p) };
  const hands = camPoint(cam, 0.375, 0.455), roots = camPoint(cam, 0.24, 0.62), stones = camPoint(cam, 0.635, 0.85);
  return (
    <Shell n={12}>
      <KenBurns src="meghalaya/bg7.jpg" cam={cam} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0) 35%)" }} />
      <StatBadge at={1.0} x={1180} y={190} big="100+" small="Bridges" />
      <StatBadge at={w("partnerships") - 0.2} x={1440} y={190} big="70+" small="Villages" />
      <StatBadge at={w("generations") - 0.2} x={1700} y={190} big="ZERO" small="Carbon" />
      <PaperTag at={w("finished") - 0.4} x={110} y={100} size={36} serif>never truly “finished”</PaperTag>
      <PaperTag at={w("partnerships") - 0.3} x={110} y={190} size={32} accent={FOREST} rot={1}>a living partnership</PaperTag>
      <CalloutLine at={w("tuck") - 0.1} from={hands} to={[560, 430]} bend={-0.2} />
      <PaperTag at={w("tuck")} x={210} y={405} size={28} rot={-1}>tuck tendrils into handrails</PaperTag>
      <CalloutLine at={w("clear") - 0.1} from={roots} to={[330, 620]} bend={0.1} />
      <PaperTag at={w("clear")} x={90} y={600} size={28}>clear leaves so roots don’t rot</PaperTag>
      <CalloutLine at={w("wedge") - 0.1} from={stones} to={[1000, 960]} bend={-0.1} />
      <PaperTag at={w("wedge")} x={1010} y={935} size={28} rot={1}>wedge flat stones → non-slip deck</PaperTag>
      <Grain />
    </Shell>
  );
};

/* 13 · the 2026 UNESCO milestone */
export const Long13: React.FC = () => {
  const { t, spr } = useClock();
  const w = useW(13);
  const D = longDur(13), p = t / D;
  const cam: Cam = { s: lerp(1.08, 1.0, p), tx: 0, ty: 0 };
  const dos = spr(0.3);
  return (
    <Shell n={13}>
      <KenBurns src="meghalaya/bg2.jpg" cam={cam} filter="brightness(0.55) saturate(0.8) blur(2px)" />
      {dos > 0 && (
        <div style={{ position: "absolute", left: 170, top: 210, width: 640, height: 560, transform: `translateX(${(1 - dos) * -700}px) rotate(-4deg)`, filter: "drop-shadow(0 18px 28px rgba(0,0,0,0.5))" }}>
          <div style={{ position: "absolute", inset: 0, background: "#C9A66B", borderRadius: 8 }} />
          <div style={{ position: "absolute", left: 30, top: -26, width: 220, height: 50, background: "#C9A66B", borderRadius: "8px 8px 0 0" }} />
          <div style={{ position: "absolute", left: 40, top: 40, right: 40, padding: "30px 34px", ...paperStyle(0) }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 22, letterSpacing: 5, color: RUST }}>NOMINATION DOSSIER</div>
            <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 44, color: INK, marginTop: 10, lineHeight: 1.1 }}>Jingkieng Jri Cultural Landscape</div>
            <div style={{ fontFamily: SANS, fontSize: 26, color: "#333", marginTop: 14 }}>Meghalaya, India</div>
            {Array.from({ length: 5 }, (_, i) => <div key={i} style={{ height: 9, background: "#B9B3A6", marginTop: 14, width: `${90 - (i % 3) * 12}%` }} />)}
          </div>
        </div>
      )}
      <NewspaperCutout at={w("2026") - 0.2} x={960} y={250} w={760} masthead="The Heritage Bulletin" kicker="2026 · WORLD HERITAGE" headline="2026 UNESCO World Heritage Nomination" sub="Jingkieng Jri Cultural Landscape" hiAt={w("you-ness") - 0.2} />
      <PaperTag at={w("indigenous") - 0.2} x={170} y={850} size={30} accent={FOREST}>an indigenous knowledge system</PaperTag>
      <StatBadge at={w("zero") - 0.2} x={1460} y={860} big="0" small="Carbon" />
      <Grain />
    </Shell>
  );
};

/* 14 · modern architects studying Meghalaya: root bridge vs Baubotanik tower */
const BaubotanikTower: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const { t } = useClock();
  const g = ramp(t, at, 3.0);
  const lv = [0, 1, 2, 3];
  return (
    <svg width={454} height={560} viewBox="0 -140 600 740" style={{ position: "absolute", left: x, top: y, overflow: "visible" }}>
      {/* steel frame */}
      {[140, 300, 460].map((px) => <line key={px} x1={px} y1={560} x2={px} y2={lerp(560, 60, ramp(t, at, 1))} stroke={INK} strokeWidth={6} />)}
      {lv.map((i) => { const yy = 560 - i * 140; return <line key={i} x1={130} y1={yy} x2={lerp(130, 470, ramp(t, at + 0.3 + i * 0.2, 0.6))} y2={yy} stroke={INK} strokeWidth={5} />; })}
      {/* trees in pots on each level, trunks fusing into the frame */}
      {lv.slice(0, 3).map((i) => { const yy = 560 - i * 140; return [190, 410].map((px, j) => { const gg = ramp(t, at + 0.6 + i * 0.4 + j * 0.2, 1.2); return (
        <g key={`${i}${j}`}>
          <rect x={px - 22} y={yy - 30} width={44} height={30} fill="#B5835A" stroke={INK} strokeWidth={3} />
          <path d={`M${px} ${yy - 30} C${px + (j ? -30 : 30)} ${yy - 80} ${px + (j ? -60 : 60)} ${yy - 110} ${j ? 300 : 300} ${yy - 140}`} fill="none" stroke="#6B4A2E" strokeWidth={8} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - gg} />
        </g>); }); })}
      {/* canopy */}
      {[[300, 40, 120], [200, 70, 90], [400, 70, 90], [250, 0, 80], [360, 10, 80]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r * ramp(t, at + 1.6 + i * 0.15, 0.8)} fill="#4F8A5B" fillOpacity={0.85} stroke={FOREST} strokeWidth={4} />)}
      <circle cx={300} cy={40} r={0} opacity={g} />
    </svg>
  );
};
export const Long14: React.FC = () => {
  const { t } = useClock();
  const w = useW(14);
  const D = longDur(14), p = t / D;
  const tB = w("bow-bo") - 0.2;
  return (
    <Shell n={14}>
      <PaperBG />
      <Header at={0.2}>WHO’S STUDYING THE ROOT BRIDGES?</Header>
      <Cutout src="meghalaya/bg2.jpg" x={110} y={170} w={760} h={560} crop={[0.05, 0.05, 0.95, 0.95]} at={0.4} rot={-1.5} zoom={0.06 * p} />
      <PaperTag at={0.9} x={490} y={760} size={30} align="center" serif>Meghalaya Jingkieng Jri</PaperTag>
      <div style={{ position: "absolute", left: 1010, top: 110, width: 800, height: 640, ...paperStyle(0.8), opacity: ramp(t, tB - 0.3, 0.5) }} />
      <BaubotanikTower at={tB} x={1183} y={150} />
      <PaperTag at={tB + 0.3} x={1410} y={780} size={30} align="center" serif>Modern Baubotanik Architecture</PaperTag>
      <FlowArrow at={tB + 0.6} from={[880, 450]} to={[1000, 450]} color={INK} w={6} />
      <PaperTag at={w("climate-resilient") - 0.2} x={1410} y={860} size={24} align="center" rot={1}>living plants + steel, grown into one structure</PaperTag>
      <PaperTag at={w("self-repairing") - 0.1} x={180} y={880} size={28} accent={FOREST}>self-repairing flood barriers</PaperTag>
      <PaperTag at={w("walkways") - 0.3} x={640} y={940} size={28} accent={FOREST} rot={1}>urban walkways</PaperTag>
      <Grain paper vignette={0.1} />
    </Shell>
  );
};

/* 15 · outro: aerial pull-back, end card, logo + Like & Subscribe */
export const Long15: React.FC = () => {
  const { t, spr } = useClock();
  const w = useW(15);
  const D = longDur(15), p = clamp01(t / (D - 4));
  const cam: Cam = { s: lerp(1.2, 1.0, 1 - (1 - p) * (1 - p)), tx: 0, ty: 0 };
  const uiOut = 7.0, endAt = 13.0, subAt = Math.max(w("forever") + 0.9, D - 3.4);
  const dim = ramp(t, endAt - 0.6, 1.2);
  const ls = spr(subAt);
  const fadeOut = ramp(t, D - 1.0, 1.0);
  return (
    <Shell n={15} hideLogo={uiOut}>
      <KenBurns src="meghalaya/bg8.jpg" cam={cam} />
      <PaperTag at={0.6} x={110} y={110} size={30} serif out={uiOut}>Meghalaya, India · “the abode of clouds”</PaperTag>
      <PaperTag at={Math.min(w("lab") - 0.4, uiOut - 2)} x={110} y={200} size={30} color={RUST} rot={1} out={uiOut}>not invented in a lab…</PaperTag>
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
    </Shell>
  );
};

export const LONG_SCENES = [Long01, Long02, Long03, Long04, Long05, Long06, Long07, Long08, Long09, Long10, Long11, Long12, Long13, Long14, Long15];

/* full long-form documentary: half-second cross-dissolves between scenes */
const OVER = 0.5;
export const longTotalFrames = (fps: number) => Math.round(LONG_SCENES.reduce((a, _, i) => a + longDur(i + 1), 0) * fps);
const Dissolve: React.FC<{ children: React.ReactNode; first: boolean }> = ({ children, first }) => {
  const { t } = useClock();
  return <AbsoluteFill style={{ opacity: first ? 1 : ramp(t, 0, OVER) }}>{children}</AbsoluteFill>;
};
export const MeghalayaLongFull: React.FC = () => {
  const { fps } = useVideoConfig();
  let start = 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {LONG_SCENES.map((Sc, i) => {
        const n = i + 1, last = n === LONG_SCENES.length;
        const from = Math.round(start * fps), len = Math.round((longDur(n) + (last ? 0 : OVER)) * fps);
        start += longDur(n);
        return <Sequence key={n} from={from} durationInFrames={len}><Dissolve first={n === 1}><Sc /></Dissolve></Sequence>;
      })}
    </AbsoluteFill>
  );
};
