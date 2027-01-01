import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ChannelLogo } from "../meghalaya/components";
import { DurCtx, Stage } from "../seasons/kit";
import DUR from "./durations.json";
import { Stage3D, VIEW, camAt, clamp01, distOf, eo, io } from "./gl";
import { D, SCENES } from "./hud";
import { T, WORLDS } from "./worlds";

/* Audio-locked at 60 fps: scene starts come from the measured narration (durations.json, 30 fps units, doubled here). */
export const FPS = 60, FROM = DUR.from.map((f) => f * 2), LEN = DUR.dur.map((f) => f * 2), TOTAL = DUR.total * 2;
const A = (f: string) => staticFile(`audio/trieste/${f}`), UNDER = 0.14, SWELL = 0.28, { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12 } = T;
const smooth = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
const music = (f: number) => { const s = f / FPS, end = TOTAL / FPS, b = Math.max(...FROM.slice(1).map((c) => smooth(1 - Math.abs(s - c / FPS) / 0.75)), smooth((s - (end - 4.2)) / 0.8)); return (UNDER + (SWELL - UNDER) * b) * smooth(s) * (1 - smooth((s - (end - 3)) / 2.9)); };
const FX: [f: string, scene: number, at: number, vol: number, sec: number][] = [
  ["crack", 1, S1.bang, 0.22, 2.2], ["groan", 1, S1.force - 0.6, 0.16, 3], ["crack", 1, S1.sound + 0.2, 0.16, 2.2], ["ping", 2, S2.ten + 0.5, 0.15, 2.4], ["sink", 2, S2.go - 0.4, 0.17, 3], ["thud", 2, S2.stack + 0.2, 0.16, 2],
  ["crush", 3, S3.buck, 0.2, 2.4], ["pour", 4, S4.fill, 0.16, 3.2], ["bubbles", 4, S4.sea, 0.18, 2.8], ["thud", 5, S5.forged, 0.17, 2], ["groan", 5, S5.tot, 0.16, 3], ["air", 5, S5.oxy, 0.15, 2.2],
  ["crack", 6, S6.crack, 0.17, 2], ["groan", 6, S6.wedge, 0.15, 3], ["hum", 7, S7.mag, 0.17, 3.2], ["iron", 7, S7.cut + 0.3, 0.19, 3], ["iron", 7, S7.rel, 0.15, 2.4], ["power", 8, S8.fail, 0.18, 2.2], ["iron", 8, S8.dump, 0.18, 3], ["bubbles", 8, S8.exp, 0.17, 2.8],
  ["sink", 9, S9.sank, 0.16, 3], ["crack", 9, S9.bang, 0.22, 2.2], ["ping", 9, S9.sph, 0.15, 2.4], ["land", 10, S10.touch, 0.19, 2.6], ["ping", 11, S11.lit, 0.15, 2.4], ["iron", 12, S12.rel, 0.16, 2.6], ["surface", 12, S12.broke, 0.2, 3.2],
];
const SoundMix: React.FC = () => <>
  <Audio src={A("bg_music.mp3")} loop volume={music} loopVolumeCurveBehavior="extend" />
  {FROM.map((from, i) => <React.Fragment key={i}><Sequence from={from} durationInFrames={LEN[i]} name={`voice ${i + 1}`}><Audio src={A(`scene_${i + 1}.mp3`)} /></Sequence>{i > 0 && <Sequence from={from - 8} durationInFrames={40} name={`cut ${i + 1}`}><Audio src={A("sfx/whoosh.wav")} volume={0.16} /></Sequence>}</React.Fragment>)}
  {FX.map(([f, n, at, vol, sec], i) => <Sequence key={i} from={FROM[n - 1] + Math.round(at * FPS)} durationInFrames={Math.round(sec * FPS)} name={f}><Audio src={A(`sfx/${f}.wav`)} volume={(q) => vol * interpolate(q, [sec * FPS - 18, sec * FPS], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} /></Sequence>)}
</>;
/** the window's edges melt into the page; the closer the camera, the wider the melt, so a close-up never looks like a box */
const feather = (e: number) => `linear-gradient(90deg, transparent 0, rgba(0,0,0,0.5) ${e * 0.45}px, #000 ${e}px, #000 ${VIEW.w - e}px, rgba(0,0,0,0.5) ${VIEW.w - e * 0.45}px, transparent 100%), linear-gradient(transparent 0, rgba(0,0,0,0.5) ${e * 0.4}px, #000 ${e * 0.9}px, #000 ${VIEW.h - e * 0.9}px, rgba(0,0,0,0.5) ${VIEW.h - e * 0.4}px, transparent 100%)`;
/** one scene: its own WebGL stage on the right, type on the left. Only the current scene is ever mounted */
const Scene: React.FC<{ i: number }> = ({ i }) => { const f = useCurrentFrame(), t = f / FPS, { W, K, span, target, env } = WORLDS[i], last = i === WORLDS.length - 1, a = eo(t, 0, 0.55), cam = camAt(K, t), ship = ![1, 5, 10].includes(i), m = feather(ship ? 24 + 176 * (1 - clamp01((distOf(cam) - 11) / 9)) * (i === 4 && t > T.S5.krupp - 1.19 ? 0.25 : i === 2 || i === 6 ? 0.25 : 1) : 40), o = last ? 0 : io(f, LEN[i] - 13, 12);
  return <AbsoluteFill><AbsoluteFill style={{ opacity: a * (1 - o) }}><div style={{ position: "absolute", left: VIEW.x, top: VIEW.y, width: VIEW.w, height: VIEW.h, maskImage: m, WebkitMaskImage: m, maskComposite: "intersect", WebkitMaskComposite: "source-in" }}><div style={{ position: "absolute", left: -VIEW.x, top: -VIEW.y }}><Stage3D t={t} cam={cam} span={span} target={target} env={env}><W /></Stage3D></div></div></AbsoluteFill><AbsoluteFill style={{ opacity: 1 - o }}><DurCtx.Provider value={D[i]}><Stage els={SCENES[i]} /></DurCtx.Provider></AbsoluteFill></AbsoluteFill>; };
export const TriesteFilm: React.FC = () => { const f = useCurrentFrame(), fade = interpolate(f, [TOTAL - 66, TOTAL - 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }); return <AbsoluteFill style={{ background: "#FFFFFF" }}>
  <SoundMix />
  {SCENES.map((_, i) => <Sequence key={i} from={FROM[i]} durationInFrames={LEN[i]} name={`Scene ${i + 1}`}><Scene i={i} /></Sequence>)}
  <ChannelLogo />
  <AbsoluteFill style={{ background: "#FFF", opacity: fade }} />
</AbsoluteFill>; };
/** type only, on white: used to measure that no lettering leaves its zone */
export const TriesteType: React.FC = () => <AbsoluteFill style={{ background: "#FFF" }}>{SCENES.map((els, i) => <Sequence key={i} from={FROM[i]} durationInFrames={LEN[i]}><DurCtx.Provider value={D[i]}><Stage els={els} /></DurCtx.Provider></Sequence>)}</AbsoluteFill>;
export const TriesteSound: React.FC = () => <AbsoluteFill><SoundMix /></AbsoluteFill>;
