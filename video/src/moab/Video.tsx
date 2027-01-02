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
const A = (f: string) => staticFile(`audio/moab/${f}`), UNDER = 0.14, SWELL = 0.28, { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12 } = T;
const smooth = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
const music = (f: number) => { const s = f / FPS, end = TOTAL / FPS, b = Math.max(...FROM.slice(1).map((c) => smooth(1 - Math.abs(s - c / FPS) / 0.75)), smooth((s - (end - 4.2)) / 0.8)); return (UNDER + (SWELL - UNDER) * b) * smooth(s) * (1 - smooth((s - (end - 3)) / 2.9)); };
const FX: [f: string, scene: number, at: number, vol: number, sec: number][] = [
  ["laser", 1, 0.4, 0.16, 2.6], ["servo", 1, S1.lets + 0.3, 0.16, 1.5], ["air", 1, S1.how, 0.15, 1.8], ["boom", 1, S1.blast + 0.1, 0.18, 2.6], ["chute", 2, S2.blu + 1, 0.18, 2.2], ["clunk", 2, S2.b2 + 0.8, 0.15, 1.4], ["tick", 2, S2.longer, 0.18, 0.9], ["air", 2, S2.so, 0.15, 3.4],
  ["clunk", 3, S3.rails, 0.15, 1.4], ["servo", 3, S3.when + 0.2, 0.18, 1.5], ["chute", 3, S3.air, 0.2, 2.2], ["strain", 3, S3.tight - 0.4, 0.16, 2.4], ["roll", 3, S3.pulls + 0.5, 0.17, 3.2], ["roll", 3, S3.ten, 0.2, 3.2], ["air", 3, S3.out, 0.19, 2.2],
  ["clunk", 4, S4.let + 0.15, 0.2, 0.9], ["clunk", 4, S4.let + 0.57, 0.19, 0.9], ["clunk", 4, S4.let + 0.99, 0.18, 0.9], ["clunk", 4, S4.let + 1.41, 0.2, 1.4], ["air", 4, S4.bomb + 0.2, 0.17, 3.4], ["air", 4, S4.nose, 0.17, 3.4], ["servo", 4, S4.guided - 0.2, 0.17, 1.5],
  ["servo", 5, S5.lock, 0.18, 1.2], ["clunk", 5, S5.all + 0.1, 0.22, 0.9], ["clunk", 5, S5.all + 0.55, 0.2, 1.4], ["servo", 5, S5.one, 0.16, 1.5], ["servo", 5, S5.two, 0.16, 1.5], ["rumble", 5, S5.back - 0.4, 0.15, 2.2], ["air", 6, S6.flat, 0.15, 3], ["air", 6, S6.breaks - 0.3, 0.19, 3], ["servo", 6, S6.thin, 0.15, 1.5], ["press", 6, S6.near, 0.18, 2.4],
  ["servo", 7, 0.3, 0.17, 1.5], ["tick", 7, S7.gps, 0.17, 0.9], ["laser", 7, S7.one, 0.17, 2.6], ["laser", 7, S7.two, 0.18, 2.6], ["servo", 7, S7.if2 + 0.3, 0.15, 1.5], ["tick", 7, S7.pitch, 0.16, 0.9], ["tick", 7, S7.roll, 0.16, 0.9], ["tick", 7, S7.yaw, 0.16, 0.9],
  ["laser", 8, 0.4, 0.15, 2.6], ["clunk", 8, S8.rdx, 0.15, 0.8], ["clunk", 8, S8.tnt, 0.15, 0.8], ["clunk", 8, S8.pow, 0.15, 1.2], ["air", 8, S8.cloud - 0.6, 0.17, 2.4], ["press", 8, S8.al + 0.2, 0.15, 2.4], ["boom", 9, S9.brk, 0.2, 3], ["strain", 9, S9.surv, 0.18, 2.4], ["boom", 9, S9.brk2, 0.2, 2.4], ["press", 9, S9.less + 0.3, 0.15, 2.4],
  ["rumble", 10, S10.inn + 0.3, 0.2, 3.2], ["boom", 10, S10.above + 0.2, 0.18, 3], ["air", 10, S10.so, 0.16, 1.6], ["press", 10, S10.solid, 0.18, 2.6], ["press", 10, S10.cannot + 0.3, 0.18, 2.6], ["boom", 10, S10.shock, 0.2, 1.9], ["boom", 11, 0.05, 0.17, 2], ["rumble", 11, S11.hits, 0.17, 2.6], ["press", 11, S11.catches - 0.5, 0.17, 2.4], ["boom", 11, S11.single, 0.18, 2.6],
  ["rumble", 12, S12.hiro, 0.16, 3], ["tick", 12, S12.eight, 0.17, 0.9], ["air", 12, S12.later, 0.15, 2], ["laser", 12, S12.so, 0.16, 2.6],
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
export const MoabFilm: React.FC = () => { const f = useCurrentFrame(), fade = interpolate(f, [TOTAL - 66, TOTAL - 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }); return <AbsoluteFill style={{ background: "#FFFFFF" }}>
  <SoundMix />
  {SCENES.map((_, i) => <Sequence key={i} from={FROM[i]} durationInFrames={LEN[i]} name={`Scene ${i + 1}`}><Scene i={i} /></Sequence>)}
  <ChannelLogo />
  <AbsoluteFill style={{ background: "#FFF", opacity: fade }} />
</AbsoluteFill>; };
/** type only, on white: used to measure that no lettering leaves its zone */
export const MoabType: React.FC = () => <AbsoluteFill style={{ background: "#FFF" }}>{SCENES.map((els, i) => <Sequence key={i} from={FROM[i]} durationInFrames={LEN[i]}><DurCtx.Provider value={D[i]}><Stage els={els} /></DurCtx.Provider></Sequence>)}</AbsoluteFill>;
export const MoabSound: React.FC = () => <AbsoluteFill><SoundMix /></AbsoluteFill>;
