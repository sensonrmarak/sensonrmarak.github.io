import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ChannelLogo } from "../meghalaya/components";
import DUR from "./durations.json";
import { cue } from "./cues";
import { Desk, DurCtx, E, Pn, Stage, clamp01 } from "./kit";
import { D, END, Finale, SCENES } from "./Scenes";

/* Audio-locked at 60 fps. Scene starts come from the measured narration (durations.json, 30 fps units, doubled here). */
export const FPS = 60, FROM = DUR.from.map((f) => f * 2), LEN = DUR.dur.map((f) => f * 2), SPEECH_END = DUR.total * 2, TOTAL = SPEECH_END + Math.round(END * FPS) - 30;
const A = (f: string) => staticFile(`audio/tibet/${f}`), UNDER = 0.14, SWELL = 0.28;
const smooth = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
/** the score drops out for 1.2 s before each of these words */
const DROPS: [number, number][] = [[4, cue(4, "sudden")], [6, cue(6, "Over", 1)], [15, cue(15, "But")]];
const music = (f: number) => { const s = f / FPS, end = TOTAL / FPS, b = Math.max(...FROM.slice(1).map((c) => smooth(1 - Math.abs(s - c / FPS) / 0.75)), smooth((s - (end - 3.6)) / 0.8)), d = Math.min(...DROPS.map(([n, at]) => { const x = s - (FROM[n - 1] / FPS + at); return x < -1.45 || x > 0.12 ? 1 : x < -1.2 ? smooth((-1.2 - x) / 0.25) : x < 0 ? 0 : smooth(x / 0.12); })); return (UNDER + (SWELL - UNDER) * b) * d * smooth(s) * (1 - smooth((s - (end - 2)) / 1.9)); };
const FX: [f: string, scene: number, at: number, vol: number, sec: number][] = [
  ["ping", 1, cue(1, "massive"), 0.18, 2.4], ["ping", 2, cue(2, "detour"), 0.15, 2.4], ["alarm", 4, cue(4, "depressurization"), 0.16, 1.5], ["rush", 4, cue(4, "sudden"), 0.2, 2.6], ["rush", 4, cue(4, "pilots") + 0.3, 0.17, 2.6],
  ["tick", 5, cue(5, "thirty", 1), 0.18, 3], ["tick", 5, cue(5, "After") + 0.5, 0.18, 3], ["thud", 6, cue(6, "impossible"), 0.22, 1], ["alarm", 7, cue(7, "long", 1), 0.15, 1.5], ["rush", 9, cue(9, "slam"), 0.2, 2.6], ["shake", 9, cue(9, "violent"), 0.2, 2.6],
  ["ice", 10, cue(10, "freeze"), 0.17, 1.8], ["ping", 11, cue(11, "forces") + 0.3, 0.15, 2.4], ["ping", 14, cue(14, "rely"), 0.17, 2.4], ["thud", 14, cue(14, "block"), 0.18, 1], ["tick", 15, cue(15, "outrunning"), 0.18, 3],
];
const SoundMix: React.FC = () => <>
  <Audio src={A("bg_music.mp3")} loop volume={music} loopVolumeCurveBehavior="extend" />
  {FROM.map((from, i) => <React.Fragment key={i}><Sequence from={from} durationInFrames={LEN[i]} name={`voice ${i + 1}`}><Audio src={A(`scene_${i + 1}.mp3`)} /></Sequence>{i > 0 && <Sequence from={from - 6} durationInFrames={36} name={`cut ${i + 1}`}><Audio src={A("sfx/whoosh.wav")} volume={0.17} /></Sequence>}</React.Fragment>)}
  {FX.map(([f, n, at, vol, sec], i) => <Sequence key={i} from={FROM[n - 1] + Math.round(at * FPS)} durationInFrames={Math.round(sec * FPS)} name={f}><Audio src={A(`sfx/${f}.wav`)} volume={(q) => vol * interpolate(q, [sec * FPS - 18, sec * FPS], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} /></Sequence>)}
</>;
/** rack focus: a scene leaves by blurring towards the viewer; only once it is gone does the next one pull into focus */
const Rack: React.FC<{ len: number; dir: number; children: React.ReactNode }> = ({ len, dir, children }) => { const f = useCurrentFrame(), t = f / FPS, i = 1 - E(t, 0, 0.6), o = Pn(f, len - 13, 12), b = 12 * i + 16 * o; return <AbsoluteFill style={{ opacity: 1 - o, filter: b > 0.3 ? `blur(${b}px)` : undefined, transform: `translateX(${dir * 90 * i}px) scale(${1 - 0.05 * i + 0.06 * o})` }}>{children}</AbsoluteFill>; };
export const TibetFilm: React.FC = () => { const f = useCurrentFrame(); useVideoConfig(); const fade = interpolate(f, [TOTAL - 45, TOTAL - 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }); return <AbsoluteFill>
  <SoundMix /><Desk />
  {SCENES.map((els, i) => { const len = i === 14 ? LEN[i] - 30 : LEN[i]; return <Sequence key={i} from={FROM[i]} durationInFrames={len} name={`Scene ${i + 1}`}><DurCtx.Provider value={D[i]}><Rack len={len} dir={i % 2 ? 1 : -1}><Stage els={els} /></Rack></DurCtx.Provider></Sequence>; })}
  <Sequence from={SPEECH_END - 30} name="end card"><Finale /></Sequence>
  <Sequence durationInFrames={SPEECH_END - 30} name="logo"><ChannelLogo /></Sequence>
  <AbsoluteFill style={{ background: "#FFF", opacity: fade }} />
</AbsoluteFill>; };
export const TibetSound: React.FC = () => <AbsoluteFill><SoundMix /></AbsoluteFill>;
