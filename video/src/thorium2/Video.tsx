import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import type { CalculateMetadataFunction } from "remotion";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import { SceneDurCtx } from "../stepwell/theme";
import { swTimeline } from "../stepwell/Video";
import { ChannelLogo } from "../meghalaya/components";
import { Desk, DeskTop, E } from "../thorium/kit";
import DUR from "./durations.json";
import { cue } from "./cues";
import { FINALE, SCENES } from "./Scenes";

/* Audio-locked: scene = ceil(audio × 30) + 4 frames; total = sum + 30. */
const FPS = 30, UNDER = 0.14, SWELL = 0.26, A = (f: string) => staticFile(`audio/thorium2/${f}`), VO = (n: number) => A(`scene_${n}.mp3`);
export type T2Props = { secs: number[] };
export const T2_DEFAULT: T2Props = { secs: DUR.seconds }, T2_TL = swTimeline(DUR.seconds);
export const t2Metadata: CalculateMetadataFunction<T2Props> = async () => { const secs = await Promise.all(SCENES.map((_, i) => getAudioDurationInSeconds(VO(i + 1)))); return { durationInFrames: swTimeline(secs).total, props: { secs } }; };
const smooth = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
/** the score goes silent for 1.2 s just before each of these words, then returns with a low hit on the reveal */
const DROPS: [number, number][] = [[1, cue(1, "forty")], [4, cue(4, "designed")], [7, cue(7, "melts")], [11, cue(11, "it", 0)]];
/** 0.14 under narration, 1.5 s swells to 0.26 centred on scene changes, drops before reveals, closing swell and fade */
const music = (f: number, from: number[], total: number) => { const s = f / FPS, end = total / FPS, b = Math.max(...from.slice(1).map((c) => smooth(1 - Math.abs(s - c / FPS) / 0.75)), smooth((s - (end - 3)) / 0.8)), d = Math.min(...DROPS.map(([n, at]) => { const x = s - (from[n - 1] / FPS + at); return x < -1.45 || x > 0.12 ? 1 : x < -1.2 ? smooth((-1.2 - x) / 0.25) : x < 0 ? 0 : smooth(x / 0.12); })); return (UNDER + (SWELL - UNDER) * b) * d * smooth(s / 1) * (1 - smooth((s - (end - 1.6)) / 1.5)); };
const FX: [f: string, n: number, at: number, vol: number, sec: number][] = [
  ["tick", 1, 0.3, 0.2, 1.7], ["surge", 1, cue(1, "grids") - 0.5, 0.16, 2.2], ["wave", 1, cue(1, "Yet"), 0.18, 5], ...["Kerala", "Tamil", "Odisha"].map((w) => ["lock", 2, cue(2, w), 0.16, 0.7] as [string, number, number, number, number]), ["wave", 2, cue(2, "import") - 0.6, 0.16, 5],
  ["lock", 3, cue(3, "already") - 0.3, 0.18, 0.7], ["hit", 3, cue(3, "uranium"), 0.18, 1.5], ["whoosh", 4, cue(4, "becomes") - 0.2, 0.2, 0.6], ["whoosh", 4, cue(4, "breeds") - 0.2, 0.2, 0.6], ["lock", 5, cue(5, "Kakrapar"), 0.16, 0.7], ["lock", 5, cue(5, "Rawatbhata"), 0.16, 0.7], ["hit", 5, cue(5, "ignite"), 0.17, 1.5],
  ["lock", 6, cue(6, "Kalpakkam") - 0.3, 0.16, 0.7], ["drain", 7, cue(7, "draining"), 0.2, 3], ["tick", 8, 0.4, 0.17, 1.7], ["geiger", 9, cue(9, "gives"), 0.18, 2.6], ...["China", "Europe", "United"].map((w) => ["lock", 10, cue(10, w), 0.16, 0.7] as [string, number, number, number, number]), ["wave", 11, cue(11, "waiting") - 0.8, 0.18, 4.2],
  ...DROPS.map(([n, at]) => ["hit", n, at, 0.2, 1.5] as [string, number, number, number, number]),
];
const SoundMix: React.FC<T2Props> = ({ secs }) => { const tl = swTimeline(secs); return <>
  <Audio src={A("bg_music.mp3")} loop volume={(f) => music(f, tl.from, tl.total)} loopVolumeCurveBehavior="extend" />
  {tl.from.map((from, i) => <React.Fragment key={i}><Sequence from={from} durationInFrames={tl.dur[i]} name={`voice ${i + 1}`}><Audio src={VO(i + 1)} /></Sequence><Sequence from={from} durationInFrames={18} name={`card ${i + 1}`}><Audio src={A("sfx/whoosh.wav")} volume={0.18} /></Sequence></React.Fragment>)}
  {FX.map(([f, n, at, vol, sec], i) => <Sequence key={i} from={tl.from[n - 1] + Math.round(at * FPS)} durationInFrames={Math.round(sec * FPS)} name={f}><Audio src={A(`sfx/${f}.wav`)} volume={(q) => vol * interpolate(q, [sec * FPS - 10, sec * FPS], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} /></Sequence>)}
</>; };
export const Thorium2Sound: React.FC<T2Props> = (p) => <AbsoluteFill><SoundMix {...p} /></AbsoluteFill>;
/** the old scene clears in 6 frames while the next card is already on its way in */
const Cut: React.FC<{ len: number; last: boolean; children: React.ReactNode }> = ({ len, last, children }) => { const f = useCurrentFrame(), o = last ? 0 : E(f / 30, (len - 5) / 30, 5 / 30); return <AbsoluteFill style={{ opacity: 1 - o, transform: `translateX(${-40 * o}px)` }}>{children}</AbsoluteFill>; };
export const Thorium2Film: React.FC<T2Props> = ({ secs }) => { const tl = swTimeline(secs), fade = interpolate(useCurrentFrame(), [tl.total - 16, tl.total - 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }); return <AbsoluteFill>
  <SoundMix secs={secs} /><Desk total={tl.total} />
  {SCENES.map((C, i) => <Sequence key={i} from={tl.from[i]} durationInFrames={tl.dur[i]} name={`S${i + 1}`}><SceneDurCtx.Provider value={tl.dur[i] / 30}><Cut len={tl.dur[i]} last={i === SCENES.length - 1}><C dur={tl.dur[i] / 30} /></Cut></SceneDurCtx.Provider></Sequence>)}
  <Sequence durationInFrames={tl.total - Math.round(FINALE * 30)} name="logo"><ChannelLogo /></Sequence>
  <DeskTop /><AbsoluteFill style={{ background: "#000", opacity: fade }} />
</AbsoluteFill>; };
