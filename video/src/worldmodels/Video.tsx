import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import type { CalculateMetadataFunction } from "remotion";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import { SceneDurCtx } from "../stepwell/theme";
import { swTimeline } from "../stepwell/Video";
import { ChannelLogo } from "../meghalaya/components";
import DUR from "./durations.json";
import { cue } from "./cues";
import { Desk, DeskTop, E } from "./kit";
import { FINALE, SCENES } from "./Scenes";

/* Audio-locked: each scene = ceil(audio × 30) + 4 frames; total = sum + 30 (swTimeline). Pictures overlap by 14 frames for the dissolve; audio never overlaps. */
const X = 14, FPS = 30, UNDER = 0.14, SWELL = 0.26, A = (f: string) => staticFile(`audio/worldmodels/${f}`), VO = (n: number) => A(`scene_${n}.mp3`);
export type WMProps = { secs: number[] };
export const WM_DEFAULT: WMProps = { secs: DUR.seconds }, WM_TL = swTimeline(DUR.seconds);
export const wmMetadata: CalculateMetadataFunction<WMProps> = async () => { const secs = await Promise.all(SCENES.map((_, i) => getAudioDurationInSeconds(VO(i + 1)))); return { durationInFrames: swTimeline(secs).total, props: { secs } }; };

/* ── sound: own score and effects from scripts/generate_music_worldmodels.py ── */
const smooth = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
/** 0.14 under narration, a 1.5 s swell to 0.26 centred on every scene change, and a last 3 s swell that fades to silence */
const music = (f: number, cuts: number[], total: number) => { const s = f / FPS, end = total / FPS, b = Math.max(...cuts.map((c) => smooth(1 - Math.abs(s - c / FPS) / 0.75)), smooth((s - (end - 3)) / 0.8)); return (UNDER + (SWELL - UNDER) * b) * smooth(s / 1.2) * (1 - smooth((s - (end - 1.6)) / 1.5)); };
const FX: { f: string; n: number; at: number; vol: number; sec: number }[] = [
  { f: "fall", n: 1, at: cue(1, "tipping"), vol: 0.2, sec: 2.2 }, { f: "glitch", n: 3, at: cue(3, "vanished") - 0.1, vol: 0.17, sec: 1.1 }, { f: "glitch", n: 3, at: cue(3, "floated"), vol: 0.15, sec: 1.1 },
  { f: "cube_lock", n: 4, at: cue(4, "compress") - 0.6, vol: 0.18, sec: 3.4 }, { f: "portal", n: 5, at: cue(5, "playable") - 1.2, vol: 0.18, sec: 3 }, { f: "scan", n: 8, at: cue(8, "simulates"), vol: 0.17, sec: 2.6 },
  { f: "glitch", n: 10, at: cue(10, "warps"), vol: 0.15, sec: 1.1 }, { f: "cube_lock", n: 11, at: cue(11, "uniting") - 0.4, vol: 0.17, sec: 3.4 },
];
const SoundMix: React.FC<WMProps> = ({ secs }) => { const tl = swTimeline(secs), cuts = tl.from.slice(1); return <>
  <Audio src={A("bg_music.mp3")} loop volume={(f) => music(f, cuts, tl.total)} loopVolumeCurveBehavior="extend" />
  {tl.from.map((from, i) => <React.Fragment key={i}><Sequence from={from} durationInFrames={tl.dur[i]} name={`voice ${i + 1}`}><Audio src={VO(i + 1)} /></Sequence><Sequence from={from} durationInFrames={24} name={`print lands ${i + 1}`}><Audio src={A("sfx/card.wav")} volume={0.19} /></Sequence></React.Fragment>)}
  {FX.map((x, i) => <Sequence key={i} from={tl.from[x.n - 1] + Math.round(x.at * FPS)} durationInFrames={Math.round(x.sec * FPS)} name={x.f}><Audio src={A(`sfx/${x.f}.wav`)} volume={(f) => x.vol * interpolate(f, [x.sec * FPS - 20, x.sec * FPS], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} /></Sequence>)}
</>; };
/** sound only: re-renders the mix in a minute without drawing pictures */
export const WorldModelsSound: React.FC<WMProps> = (p) => <AbsoluteFill><SoundMix {...p} /></AbsoluteFill>;

const Dissolve: React.FC<{ len: number; first: boolean; last: boolean; children: React.ReactNode }> = ({ len, first, last, children }) => {
  const f = useCurrentFrame(), i = first ? 1 : E(f / 30, 0, X / 30), o = last ? 0 : E(f / 30, len / 30, X / 30), a = first || f >= 6 ? 1 : 0, b = last ? 0 : Math.min(1, Math.max(0, (f - len) / 6)); /* the old scene clears in 6 frames, then the new card whips in fully opaque */
  return <AbsoluteFill style={{ opacity: a * (1 - b), transform: `translateX(${(1 - i) * 30 - o * 30}px) scale(${0.98 + 0.02 * i})` }}>{children}</AbsoluteFill>;
};
const Fade: React.FC<{ total: number }> = ({ total }) => <AbsoluteFill style={{ background: "#000", opacity: interpolate(useCurrentFrame(), [total - 16, total - 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />;
export const WorldModelsFilm: React.FC<WMProps> = ({ secs }) => { const tl = swTimeline(secs); return <AbsoluteFill>
  <SoundMix secs={secs} />
  <Desk total={tl.total} />
  {SCENES.map((C, i) => { const last = i === SCENES.length - 1; return <Sequence key={i} from={tl.from[i]} durationInFrames={tl.dur[i] + (last ? 0 : X)} name={`S${i + 1}`}><SceneDurCtx.Provider value={tl.dur[i] / 30}><Dissolve len={tl.dur[i]} first={i === 0} last={last}><C dur={tl.dur[i] / 30} /></Dissolve></SceneDurCtx.Provider></Sequence>; })}
  {/* one steady logo above every scene; it hands over to the end card */}
  <Sequence durationInFrames={tl.from[11] + tl.dur[11] - Math.round(FINALE * 30)} name="logo"><ChannelLogo /></Sequence>
  <DeskTop /><Fade total={tl.total} />
</AbsoluteFill>; };
