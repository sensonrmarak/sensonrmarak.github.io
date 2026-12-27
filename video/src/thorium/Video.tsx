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
const X = 14, FPS = 30, UNDER = 0.14, SWELL = 0.26, A = (f: string) => staticFile(`audio/thorium/${f}`), VO = (n: number) => A(`scene_${n}.mp3`);
export type THProps = { secs: number[] };
export const TH_DEFAULT: THProps = { secs: DUR.seconds }, TH_TL = swTimeline(DUR.seconds);
export const thMetadata: CalculateMetadataFunction<THProps> = async () => { const secs = await Promise.all(SCENES.map((_, i) => getAudioDurationInSeconds(VO(i + 1)))); return { durationInFrames: swTimeline(secs).total, props: { secs } }; };

/* ── sound: own score and effects from scripts/generate_music_thorium.py ── */
const smooth = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
/** 0.14 under narration, a 1.5 s swell to 0.26 centred on every scene change, and a last 3 s swell that fades to silence */
const music = (f: number, cuts: number[], total: number) => { const s = f / FPS, end = total / FPS, b = Math.max(...cuts.map((c) => smooth(1 - Math.abs(s - c / FPS) / 0.75)), smooth((s - (end - 3)) / 0.8)); return (UNDER + (SWELL - UNDER) * b) * smooth(s / 1.2) * (1 - smooth((s - (end - 1.6)) / 1.5)); };
const FX: { f: string; n: number; at: number; vol: number; sec: number }[] = [
  { f: "surge", n: 1, at: cue(1, "surges") - 0.4, vol: 0.18, sec: 2.6 }, { f: "wave", n: 1, at: cue(1, "Yet"), vol: 0.18, sec: 5 }, ...["Kerala", "Tamil", "Andhra", "Odisha"].map((w) => ({ f: "pin", n: 2, at: cue(2, w), vol: 0.17, sec: 0.8 })),
  { f: "neutron", n: 3, at: cue(3, "absorbs") - 0.3, vol: 0.2, sec: 1.8 }, { f: "relay", n: 4, at: cue(4, "becomes") - 0.2, vol: 0.18, sec: 1.4 }, { f: "relay", n: 4, at: cue(4, "breeds") - 0.2, vol: 0.18, sec: 1.4 }, { f: "neutron", n: 5, at: cue(5, "convert"), vol: 0.17, sec: 1.8 },
  { f: "stamp", n: 6, at: cue(6, "April"), vol: 0.18, sec: 0.6 }, { f: "neutron", n: 6, at: cue(6, "transmuting"), vol: 0.16, sec: 1.8 }, { f: "drain", n: 8, at: cue(8, "melts"), vol: 0.2, sec: 3 }, { f: "stamp", n: 10, at: 1.6, vol: 0.18, sec: 0.6 },
  ...[["India", 0], ["China", 0], ["Europe", 0], ["United", 0]].map(([w]) => ({ f: "pin", n: 11, at: cue(11, w as string), vol: 0.17, sec: 0.8 })), { f: "wave", n: 12, at: cue(12, "shore") - 2.6, vol: 0.2, sec: 5 },
];
const SoundMix: React.FC<THProps> = ({ secs }) => { const tl = swTimeline(secs), cuts = tl.from.slice(1); return <>
  <Audio src={A("bg_music.mp3")} loop volume={(f) => music(f, cuts, tl.total)} loopVolumeCurveBehavior="extend" />
  {tl.from.map((from, i) => <React.Fragment key={i}><Sequence from={from} durationInFrames={tl.dur[i]} name={`voice ${i + 1}`}><Audio src={VO(i + 1)} /></Sequence><Sequence from={from} durationInFrames={24} name={`print lands ${i + 1}`}><Audio src={A("sfx/card.wav")} volume={0.18} /></Sequence></React.Fragment>)}
  {FX.map((x, i) => <Sequence key={i} from={tl.from[x.n - 1] + Math.round(x.at * FPS)} durationInFrames={Math.round(x.sec * FPS)} name={x.f}><Audio src={A(`sfx/${x.f}.wav`)} volume={(f) => x.vol * interpolate(f, [x.sec * FPS - 20, x.sec * FPS], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} /></Sequence>)}
</>; };
/** sound only: re-renders the mix in a minute without drawing pictures */
export const ThoriumSound: React.FC<THProps> = (p) => <AbsoluteFill><SoundMix {...p} /></AbsoluteFill>;

const Dissolve: React.FC<{ len: number; first: boolean; last: boolean; children: React.ReactNode }> = ({ len, first, last, children }) => {
  const f = useCurrentFrame(), i = first ? 1 : E(f / 30, 0, X / 30), o = last ? 0 : E(f / 30, len / 30, X / 30), a = first || f >= 6 ? 1 : 0, b = last ? 0 : Math.min(1, Math.max(0, (f - len) / 6)); /* the old scene clears in 6 frames, then the new card whips in fully opaque */
  return <AbsoluteFill style={{ opacity: a * (1 - b), transform: `translateX(${(1 - i) * 30 - o * 30}px) scale(${0.98 + 0.02 * i})` }}>{children}</AbsoluteFill>;
};
const Fade: React.FC<{ total: number }> = ({ total }) => <AbsoluteFill style={{ background: "#000", opacity: interpolate(useCurrentFrame(), [total - 16, total - 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />;
export const ThoriumFilm: React.FC<THProps> = ({ secs }) => { const tl = swTimeline(secs); return <AbsoluteFill>
  <SoundMix secs={secs} />
  <Desk total={tl.total} />
  {SCENES.map((C, i) => { const last = i === SCENES.length - 1; return <Sequence key={i} from={tl.from[i]} durationInFrames={tl.dur[i] + (last ? 0 : X)} name={`S${i + 1}`}><SceneDurCtx.Provider value={tl.dur[i] / 30}><Dissolve len={tl.dur[i]} first={i === 0} last={last}><C dur={tl.dur[i] / 30} /></Dissolve></SceneDurCtx.Provider></Sequence>; })}
  {/* one steady logo above every scene; it hands over to the end card */}
  <Sequence durationInFrames={tl.from[11] + tl.dur[11] - Math.round(FINALE * 30)} name="logo"><ChannelLogo /></Sequence>
  <DeskTop /><Fade total={tl.total} />
</AbsoluteFill>; };
