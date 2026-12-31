import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ChannelLogo } from "../meghalaya/components";
import DUR from "./durations.json";
import { cue } from "./cues";
import { Desk, DurCtx, E, Pn, Stage, clamp01 } from "./kit";
import { D, END, Finale, SCENES } from "./Scenes";

/* Audio-locked at 60 fps. Scene starts come from the measured narration (durations.json, 30 fps units, doubled here). */
export const FPS = 60, FROM = DUR.from.map((f) => f * 2), LEN = DUR.dur.map((f) => f * 2), SPEECH_END = DUR.total * 2, TOTAL = SPEECH_END + Math.round(END * FPS) - 30;
const A = (f: string) => staticFile(`audio/seasons/${f}`), UNDER = 0.14, SWELL = 0.28;
const smooth = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
/** the score drops out for 1.2 s before each of these words */
const DROPS: [number, number][] = [[4, cue(4, "reality")], [10, cue(10, "First")]];
/** gentle dips where the narrator pauses while the score is full: [scene, from, to, level] */
const DIPS: [number, number, number, number][] = [[2, 9.2, 11.8, 0.78], [5, 4.6, 7.4, 0.68]];
const dip = (s: number) => Math.min(...DIPS.map(([n, a, b, v]) => { const x = s - FROM[n - 1] / FPS; return 1 - (1 - v) * smooth((x - a + 0.6) / 0.6) * (1 - smooth((x - b) / 0.6)); }));
const music = (f: number) => { const s = f / FPS, end = TOTAL / FPS, b = Math.max(...FROM.slice(1).map((c) => smooth(1 - Math.abs(s - c / FPS) / 0.75)), smooth((s - (end - 3.6)) / 0.8)), d = Math.min(...DROPS.map(([n, at]) => { const x = s - (FROM[n - 1] / FPS + at); return x < -1.45 || x > 0.12 ? 1 : x < -1.2 ? smooth((-1.2 - x) / 0.25) : x < 0 ? 0 : smooth(x / 0.12); })); return (UNDER + (SWELL - UNDER) * b) * d * dip(s) * smooth(s) * (1 - smooth((s - (end - 2)) / 1.9)); };
const FX: [f: string, scene: number, at: number, vol: number, sec: number][] = [
  ["sweep", 1, cue(1, "sweeps"), 0.17, 2.4], ["chime", 1, cue(1, "lush"), 0.17, 2.6], ["hum", 1, cue(1, "delicate"), 0.16, 3], ["tick", 2, cue(2, "23"), 0.15, 2.4], ["sweep", 2, cue(2, "racing"), 0.18, 2.4], ["sun", 3, cue(3, "Sun"), 0.17, 2.6], ["sun", 3, cue(3, "soft"), 0.18, 2.6],
  ["thud", 4, cue(4, "myth"), 0.16, 1], ["chime", 4, cue(4, "Tilt"), 0.18, 2.2], ["impact", 5, cue(5, "slammed"), 0.15, 3], ["sun", 6, cue(6, "sunlight"), 0.17, 2.6], ["tick", 7, cue(7, "above"), 0.17, 2.2], ["ice", 8, cue(8, "winter"), 0.17, 2.2], ["chime", 9, cue(9, "scorching"), 0.16, 2.4],
  ["tide", 10, cue(10, "pulls"), 0.18, 3.2], ["tick", 10, cue(10, "one"), 0.17, 2.4], ["thud", 11, cue(11, "dinosaurs"), 0.16, 2.2], ["hum", 12, cue(12, "wobble"), 0.17, 3], ["hum", 13, cue(13, "tugs"), 0.16, 3], ["ice", 13, cue(13, "ice"), 0.17, 2], ["ice", 14, cue(14, "melts"), 0.18, 2.2], ["tide", 14, cue(14, "shifts"), 0.17, 3.2], ["chime", 15, cue(15, "sunrise"), 0.17, 2.6],
];
const SoundMix: React.FC = () => <>
  <Audio src={A("bg_music.mp3")} loop volume={music} loopVolumeCurveBehavior="extend" />
  {FROM.map((from, i) => <React.Fragment key={i}><Sequence from={from} durationInFrames={LEN[i]} name={`voice ${i + 1}`}><Audio src={A(`scene_${i + 1}.mp3`)} /></Sequence>{i > 0 && <Sequence from={from - 6} durationInFrames={36} name={`cut ${i + 1}`}><Audio src={A("sfx/whoosh.wav")} volume={0.17} /></Sequence>}</React.Fragment>)}
  {FX.map(([f, n, at, vol, sec], i) => <Sequence key={i} from={FROM[n - 1] + Math.round(at * FPS)} durationInFrames={Math.round(sec * FPS)} name={f}><Audio src={A(`sfx/${f}.wav`)} volume={(q) => vol * interpolate(q, [sec * FPS - 18, sec * FPS], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} /></Sequence>)}
</>;
/** rack focus: a scene leaves by blurring towards the viewer; only once it is gone does the next one pull into focus */
const Rack: React.FC<{ len: number; dir: number; children: React.ReactNode }> = ({ len, dir, children }) => { const f = useCurrentFrame(), t = f / FPS, i = 1 - E(t, 0, 0.6), o = Pn(f, len - 13, 12), b = 12 * i + 16 * o; return <AbsoluteFill style={{ opacity: 1 - o, filter: b > 0.3 ? `blur(${b}px)` : undefined, transform: `translateX(${dir * 90 * i}px) scale(${1 - 0.05 * i + 0.06 * o})` }}>{children}</AbsoluteFill>; };
export const SeasonsFilm: React.FC = () => { const f = useCurrentFrame(); useVideoConfig(); const fade = interpolate(f, [TOTAL - 45, TOTAL - 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }); return <AbsoluteFill>
  <SoundMix /><Desk />
  {SCENES.map((els, i) => { const len = i === 14 ? LEN[i] - 30 : LEN[i]; return <Sequence key={i} from={FROM[i]} durationInFrames={len} name={`Scene ${i + 1}`}><DurCtx.Provider value={D[i]}><Rack len={len} dir={i % 2 ? 1 : -1}><Stage els={els} /></Rack></DurCtx.Provider></Sequence>; })}
  <Sequence from={SPEECH_END - 30} name="end card"><Finale /></Sequence>
  <Sequence durationInFrames={SPEECH_END - 30} name="logo"><ChannelLogo /></Sequence>
  <AbsoluteFill style={{ background: "#FFF", opacity: fade }} />
</AbsoluteFill>; };
export const SeasonsSound: React.FC = () => <AbsoluteFill><SoundMix /></AbsoluteFill>;
