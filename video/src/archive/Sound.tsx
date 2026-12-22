import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile } from "remotion";
import { AUDIO, SWProps, swTimeline } from "../stepwell/Video";
import { CUES } from "../three/cues";

/* Sound mix for the archival stepwells film. Score and effects are made for this topic by scripts/generate_music.py. */
const FPS = 30, UNDER = 0.14, SWELL = 0.28;
const smooth = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
/** 0.14 under narration, a 1.5 s swell to 0.28 centred on every scene change, and a last 3 s swell that fades to silence */
export const musicVolume = (f: number, cuts: number[], total: number) => {
  const s = f / FPS, end = total / FPS, bump = Math.max(...cuts.map((c) => smooth(1 - Math.abs(s - c / FPS) / 0.75)), smooth((s - (end - 3)) / 0.8));
  return (UNDER + (SWELL - UNDER) * bump) * smooth(s / 1.2) * (1 - smooth((s - (end - 1.6)) / 1.5));
};
type Fx = { file: string; scene: number; at: number; vol: number; sec: number; name: string };
const WATER = { file: "water_ripple", sec: 5.5 }, FX: Fx[] = [
  // the pool comes into view / the camera goes down to the water
  { ...WATER, scene: 1, at: CUES[1].prec - 0.1, vol: 0.2, name: "water: aquifer pool" }, { ...WATER, scene: 4, at: CUES[4].cross + 1, vol: 0.2, name: "water: well fills" }, { ...WATER, scene: 4, at: CUES[4].edge, vol: 0.18, name: "water: at the edge" }, { ...WATER, scene: 11, at: 0.6, vol: 0.18, name: "water: restored pool" }, { ...WATER, scene: 11, at: CUES[11].mil, vol: 0.2, name: "water: harvested rain" },
  { file: "monsoon_rain", sec: 9, scene: 2, at: CUES[2].june - 0.6, vol: 0.22, name: "monsoon cloudburst" },
];
export const SoundMix: React.FC<SWProps> = ({ secs }) => {
  const tl = swTimeline(secs), cuts = tl.from.slice(1), one = (file: string) => staticFile(`audio/sfx/${file}.wav`);
  return <>
    <Audio src={staticFile("audio/bg_music.mp3")} loop volume={(f) => musicVolume(f, cuts, tl.total)} loopVolumeCurveBehavior="extend" />
    {tl.from.map((from, i) => <React.Fragment key={i}>
      <Sequence from={from} durationInFrames={tl.dur[i]} name={`voice ${i + 1}`}><Audio src={AUDIO(i + 1)} /></Sequence>
      <Sequence from={from} durationInFrames={24} name={`print lands ${i + 1}`}><Audio src={one("paper_slide")} volume={0.2} /></Sequence></React.Fragment>)}
    {FX.map((x) => <Sequence key={x.name} from={tl.from[x.scene - 1] + Math.round(x.at * FPS)} durationInFrames={Math.round(x.sec * FPS)} name={x.name}><Audio src={one(x.file)} volume={(f) => x.vol * interpolate(f, [x.sec * FPS - 20, x.sec * FPS], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} /></Sequence>)}
  </>;
};
/** sound only: lets the mix be re-rendered in a minute without drawing the pictures again */
export const SoundOnly: React.FC<SWProps> = (p) => <AbsoluteFill><SoundMix {...p} /></AbsoluteFill>;
