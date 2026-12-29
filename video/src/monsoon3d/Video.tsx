import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ChannelLogo } from "../meghalaya/components";
import DUR from "./durations.json";
import { cue } from "./cues";
import { Desk, DurCtx, E, Pn, Stage, clamp01 } from "./kit";
import { D, END, Finale, SCENES } from "./Scenes";

/* Audio-locked at 60 fps. Scene starts come from the measured narration (durations.json, 30 fps units, doubled here). */
export const FPS = 60, FROM = DUR.from.map((f) => f * 2), LEN = DUR.dur.map((f) => f * 2), SPEECH_END = DUR.total * 2, TOTAL = SPEECH_END + Math.round(END * FPS) - 30;
const A = (f: string) => staticFile(`audio/monsoon3d/${f}`), UNDER = 0.14, SWELL = 0.28;
const smooth = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
/** the score drops out for 1.2 s before each of these words */
const DROPS: [number, number][] = [[1, cue(1, "Yet")], [9, cue(9, "But")], [14, cue(14, "cloudburst")]];
const music = (f: number) => { const s = f / FPS, end = TOTAL / FPS, b = Math.max(...FROM.slice(1).map((c) => smooth(1 - Math.abs(s - c / FPS) / 0.75)), smooth((s - (end - 3.6)) / 0.8)), d = Math.min(...DROPS.map(([n, at]) => { const x = s - (FROM[n - 1] / FPS + at); return x < -1.45 || x > 0.12 ? 1 : x < -1.2 ? smooth((-1.2 - x) / 0.25) : x < 0 ? 0 : smooth(x / 0.12); })); return (UNDER + (SWELL - UNDER) * b) * d * smooth(s) * (1 - smooth((s - (end - 2)) / 1.9)); };
const FX: [f: string, scene: number, at: number, vol: number, sec: number][] = [
  ["wind", 1, cue(1, "sweeps"), 0.19, 3], ["rain", 1, cue(1, "Yet"), 0.16, 3], ["wind", 1, cue(1, "reversal"), 0.18, 3], ["sizzle", 2, cue(2, "heat"), 0.16, 2], ["gong", 3, cue(3, "Himalayan"), 0.17, 3],
  ["wind", 3, cue(3, "pulling"), 0.19, 3], ["wind", 4, cue(4, "trade"), 0.17, 3], ["drop", 5, cue(5, "splits"), 0.2, 1.4], ["thunder", 6, cue(6, "slams"), 0.2, 3.4], ["rain", 6, cue(6, "unleashing"), 0.18, 3], ["rain", 7, cue(7, "Mawsynram"), 0.18, 3],
  ["wind", 8, cue(8, "bend"), 0.18, 3], ["drop", 9, cue(9, "July"), 0.18, 1.4], ["creak", 10, cue(10, "El"), 0.18, 1.6], ["creak", 10, cue(10, "La"), 0.18, 1.6], ["wind", 11, cue(11, "sweep"), 0.18, 3], ["rain", 11, cue(11, "winter"), 0.15, 3],
  ["coin", 12, cue(12, "real") - 0.3, 0.17, 1.4], ["knock", 13, cue(13, "weak"), 0.22, 1.6], ["thunder", 14, cue(14, "violent"), 0.15, 3.4], ["ping", 15, cue(15, "Doppler"), 0.17, 2.4],
];
const SoundMix: React.FC = () => <>
  <Audio src={A("bg_music.mp3")} loop volume={music} loopVolumeCurveBehavior="extend" />
  {FROM.map((from, i) => <React.Fragment key={i}><Sequence from={from} durationInFrames={LEN[i]} name={`voice ${i + 1}`}><Audio src={A(`scene_${i + 1}.mp3`)} /></Sequence>{i > 0 && <Sequence from={from - 6} durationInFrames={36} name={`cut ${i + 1}`}><Audio src={A("sfx/whoosh.wav")} volume={0.17} /></Sequence>}</React.Fragment>)}
  {FX.map(([f, n, at, vol, sec], i) => <Sequence key={i} from={FROM[n - 1] + Math.round(at * FPS)} durationInFrames={Math.round(sec * FPS)} name={f}><Audio src={A(`sfx/${f}.wav`)} volume={(q) => vol * interpolate(q, [sec * FPS - 18, sec * FPS], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} /></Sequence>)}
</>;
/** rack focus: a scene leaves by blurring towards the viewer; only once it is gone does the next one pull into focus */
const Rack: React.FC<{ len: number; dir: number; children: React.ReactNode }> = ({ len, dir, children }) => { const f = useCurrentFrame(), t = f / FPS, i = 1 - E(t, 0, 0.6), o = Pn(f, len - 13, 12), b = 12 * i + 16 * o; return <AbsoluteFill style={{ opacity: 1 - o, filter: b > 0.3 ? `blur(${b}px)` : undefined, transform: `translateX(${dir * 90 * i}px) scale(${1 - 0.05 * i + 0.06 * o})` }}>{children}</AbsoluteFill>; };
export const MonsoonFilm: React.FC = () => { const f = useCurrentFrame(); useVideoConfig(); const fade = interpolate(f, [TOTAL - 45, TOTAL - 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }); return <AbsoluteFill>
  <SoundMix /><Desk />
  {SCENES.map((els, i) => { const len = i === 14 ? LEN[i] - 30 : LEN[i]; return <Sequence key={i} from={FROM[i]} durationInFrames={len} name={`Scene ${i + 1}`}><DurCtx.Provider value={D[i]}><Rack len={len} dir={i % 2 ? 1 : -1}><Stage els={els} /></Rack></DurCtx.Provider></Sequence>; })}
  <Sequence from={SPEECH_END - 30} name="end card"><Finale /></Sequence>
  <Sequence durationInFrames={SPEECH_END - 30} name="logo"><ChannelLogo /></Sequence>
  <AbsoluteFill style={{ background: "#FFF", opacity: fade }} />
</AbsoluteFill>; };
export const MonsoonSound: React.FC = () => <AbsoluteFill><SoundMix /></AbsoluteFill>;
