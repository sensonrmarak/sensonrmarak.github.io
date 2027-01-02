import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ChannelLogo } from "../meghalaya/components";
import { DurCtx, Stage } from "../seasons/kit";
import DUR from "./durations.json";
import { Stage3D, VIEW, camAt, clamp01, distOf, eo, io } from "../trieste/gl";
import { D, SCENES } from "./hud";
import { T, WORLDS } from "./worlds";

/* Audio-locked at 60 fps: scene starts come from the measured narration (durations.json, 30 fps units, doubled here). */
export const FPS = 60, FROM = DUR.from.map((f) => f * 2), LEN = DUR.dur.map((f) => f * 2), TOTAL = DUR.total * 2;
const A = (f: string) => staticFile(`audio/dam/${f}`), UNDER = 0.14, SWELL = 0.28, { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12 } = T;
const smooth = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
const music = (f: number) => { const s = f / FPS, end = TOTAL / FPS, b = Math.max(...FROM.slice(1).map((c) => smooth(1 - Math.abs(s - c / FPS) / 0.75)), smooth((s - (end - 4.2)) / 0.8)); return (UNDER + (SWELL - UNDER) * b) * smooth(s) * (1 - smooth((s - (end - 3)) / 2.9)); };
const FX: [f: string, scene: number, at: number, vol: number, sec: number][] = [
  ["fill", 1, 0.6, 0.15, 4], ["strain", 1, S1.bends, 0.18, 3], ["crack", 1, S1.brk - 0.15, 0.21, 2.4], ["strain", 1, S1.fail - 2.6, 0.16, 2.6], ["crack", 1, S1.fail, 0.19, 2.4], ["thud", 2, S2.down, 0.16, 1.8], ["fill", 2, S2.water - 0.2, 0.15, 3], ["strain", 2, S2.slide - 0.2, 0.16, 3],
  ["fill", 3, S3.watch + 0.2, 0.17, 4], ["fill", 3, S3.dbl + 0.2, 0.16, 4], ["strain", 3, S3.bow - 0.4, 0.18, 3], ["press", 4, S4.sq - 0.4, 0.16, 2.6], ["strain", 4, S4.pull - 0.5, 0.17, 2.4], ["crack", 4, S4.str - 0.1, 0.15, 2], ["fill", 4, S4.so, 0.15, 4], ["crack", 4, S4.crack, 0.18, 2.4], ["crack", 4, S4.brk - 0.1, 0.22, 2.4], ["rumble", 4, S4.brk, 0.19, 2.2],
  ["thud", 5, S5.wt, 0.18, 1.8], ["thud", 5, S5.cub + 0.25, 0.17, 1.8], ["rumble", 5, S5.press - 0.4, 0.15, 3], ["press", 6, S6.water - 0.2, 0.15, 2.4], ["thud", 6, S6.wt, 0.17, 1.8], ["strain", 6, S6.drift, 0.17, 3], ["tick", 6, S6.safe, 0.15, 0.9], ["rumble", 6, S6.price, 0.15, 3.2],
  ["thud", 7, S7.turn + 0.7, 0.15, 1.8], ["rumble", 7, S7.hoo + 0.5, 0.15, 3], ["fill", 7, S7.fill - 0.2, 0.17, 4], ["press", 8, S8.press - 0.2, 0.16, 2.6], ["flow", 8, S8.ins, 0.16, 3.2], ["rumble", 8, S8.rk - 0.2, 0.17, 2.4], ["crack", 8, S8.gave, 0.19, 1.8], ["pump", 8, S8.test - 0.4, 0.15, 2.4],
  ["strain", 9, S9.shr, 0.15, 2.4], ["pump", 9, S9.pump, 0.17, 3], ["fill", 9, S9.lake, 0.15, 3], ["press", 9, S9.sq - 0.2, 0.18, 2.6], ["drip", 10, S10.hides, 0.19, 2.6], ["pump", 10, S10.drill, 0.16, 3], ["pump", 10, S10.fill, 0.15, 3], ["drip", 10, S10.esc, 0.18, 2.6],
  ["crack", 11, S11.fails - 0.1, 0.19, 1.8], ["thud", 11, S11.heavy, 0.17, 1.8], ["flow", 11, S11.hands - 0.2, 0.16, 3.2], ["press", 12, S12.turns - 0.4, 0.15, 2.6], ["fill", 12, S12.push, 0.15, 4], ["flow", 12, S12.gives - 0.2, 0.18, 3.2],
];
const SoundMix: React.FC = () => <>
  <Audio src={A("bg_music.mp3")} loop volume={music} loopVolumeCurveBehavior="extend" />
  {FROM.map((from, i) => <React.Fragment key={i}><Sequence from={from} durationInFrames={LEN[i]} name={`voice ${i + 1}`}><Audio src={A(`scene_${i + 1}.mp3`)} /></Sequence>{i > 0 && <Sequence from={from - 8} durationInFrames={40} name={`cut ${i + 1}`}><Audio src={A("sfx/whoosh.wav")} volume={0.16} /></Sequence>}</React.Fragment>)}
  {FX.map(([f, n, at, vol, sec], i) => <Sequence key={i} from={FROM[n - 1] + Math.round(at * FPS)} durationInFrames={Math.round(sec * FPS)} name={f}><Audio src={A(`sfx/${f}.wav`)} volume={(q) => vol * interpolate(q, [sec * FPS - 18, sec * FPS], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} /></Sequence>)}
</>;
/** the window's edges melt into the page; the closer the camera, the wider the melt, so a close-up never looks like a box */
const feather = (e: number) => `linear-gradient(90deg, transparent 0, rgba(0,0,0,0.5) ${e * 0.45}px, #000 ${e}px, #000 ${VIEW.w - e}px, rgba(0,0,0,0.5) ${VIEW.w - e * 0.45}px, transparent 100%), linear-gradient(transparent 0, rgba(0,0,0,0.5) ${e * 0.4}px, #000 ${e * 0.9}px, #000 ${VIEW.h - e * 0.9}px, rgba(0,0,0,0.5) ${VIEW.h - e * 0.4}px, transparent 100%)`;
/** one scene: its own WebGL stage on the right, type on the left. Only the current scene is ever mounted */
const Scene: React.FC<{ i: number }> = ({ i }) => { const f = useCurrentFrame(), t = f / FPS, { W, K, span, target, env } = WORLDS[i], last = i === WORLDS.length - 1, a = eo(t, 0, 0.55), cam = camAt(K, t), m = feather(16 + 120 * (1 - clamp01((distOf(cam) - 12) / 8))), o = last ? 0 : io(f, LEN[i] - 13, 12);
  return <AbsoluteFill><AbsoluteFill style={{ opacity: a * (1 - o) }}><div style={{ position: "absolute", left: VIEW.x, top: VIEW.y, width: VIEW.w, height: VIEW.h, maskImage: m, WebkitMaskImage: m, maskComposite: "intersect", WebkitMaskComposite: "source-in" }}><div style={{ position: "absolute", left: -VIEW.x, top: -VIEW.y }}><Stage3D t={t} cam={cam} span={span} target={target} env={env}><W /></Stage3D></div></div></AbsoluteFill><AbsoluteFill style={{ opacity: 1 - o }}><DurCtx.Provider value={D[i]}><Stage els={SCENES[i]} /></DurCtx.Provider></AbsoluteFill></AbsoluteFill>; };
export const DamFilm: React.FC = () => { const f = useCurrentFrame(), fade = interpolate(f, [TOTAL - 66, TOTAL - 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }); return <AbsoluteFill style={{ background: "#FFFFFF" }}>
  <SoundMix />
  {SCENES.map((_, i) => <Sequence key={i} from={FROM[i]} durationInFrames={LEN[i]} name={`Scene ${i + 1}`}><Scene i={i} /></Sequence>)}
  <ChannelLogo />
  <AbsoluteFill style={{ background: "#FFF", opacity: fade }} />
</AbsoluteFill>; };
/** type only, on white: used to measure that no lettering leaves its zone */
export const DamType: React.FC = () => <AbsoluteFill style={{ background: "#FFF" }}>{SCENES.map((els, i) => <Sequence key={i} from={FROM[i]} durationInFrames={LEN[i]}><DurCtx.Provider value={D[i]}><Stage els={els} /></DurCtx.Provider></Sequence>)}</AbsoluteFill>;
export const DamSound: React.FC = () => <AbsoluteFill><SoundMix /></AbsoluteFill>;
