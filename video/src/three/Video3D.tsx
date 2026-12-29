import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import type { CalculateMetadataFunction } from "remotion";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import DUR from "../stepwell/durations.json";
import { SCENES } from "./Scenes3D";
import { SceneDurCtx } from "../stepwell/theme";

/*
 * Audio-locked timeline (the brief's formula):
 *  • each Sequence = Math.ceil(audioSeconds * 30) + 4 frames, back-to-back (zero gaps)
 *  • total = sum of the 12 sequences + 30 frames; the last scene's Sequence absorbs the 30-frame tail
 */
export const W3_FPS = 30;
export const AUDIO = (n: number) => staticFile(`audio/scene_${n}.mp3`);
export type W3Timeline = { from: number[]; dur: number[]; total: number };
export const w3Timeline = (secs: number[], fps = W3_FPS): W3Timeline => {
  const base = secs.map((s) => Math.ceil(s * fps) + 4);
  const from = base.map((_, i) => base.slice(0, i).reduce((a, b) => a + b, 0));
  const total = base.reduce((a, b) => a + b, 0) + 30;
  const dur = base.map((d, i) => (i === base.length - 1 ? d + 30 : d));
  return { from, dur, total };
};
export type W3Props = { secs: number[] };
export const W3_DEFAULT: W3Props = { secs: DUR.seconds };
export const w3Metadata: CalculateMetadataFunction<W3Props> = async () => {
  const secs = await Promise.all(SCENES.map((_, i) => getAudioDurationInSeconds(AUDIO(i + 1))));
  return { durationInFrames: w3Timeline(secs).total, props: { secs } };
};

const Whoosh: React.FC = () => {
  const f = useCurrentFrame();
  return <Audio src={staticFile("meghalaya/sfx/whoosh.wav")} volume={interpolate(f, [0, 14], [0.3, 0], { extrapolateRight: "clamp" })} />;
};

export const Stepwell3DFull: React.FC<W3Props> = ({ secs }) => {
  const tl = w3Timeline(secs);
  return (
    <AbsoluteFill style={{ background: "#0B0E12" }}>
      {SCENES.map((C, i) => (
        <React.Fragment key={i}>
          <Sequence from={tl.from[i]} durationInFrames={tl.dur[i]} name={`S${i + 1}`}>
            <SceneDurCtx.Provider value={tl.dur[i] / W3_FPS}><C dur={tl.dur[i] / W3_FPS} /></SceneDurCtx.Provider>
            <Audio src={AUDIO(i + 1)} />
          </Sequence>
          {i > 0 && <Sequence from={Math.max(0, tl.from[i] - 6)} durationInFrames={20} name={`whoosh${i + 1}`}><Whoosh /></Sequence>}
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};

export const W3_TL = w3Timeline(DUR.seconds);
export const Stepwell3DScene: React.FC<{ i: number }> = ({ i }) => {
  const C = SCENES[i];
  const d = W3_TL.dur[i] / W3_FPS;
  return (
    <AbsoluteFill>
      <SceneDurCtx.Provider value={d}><C dur={d} /></SceneDurCtx.Provider>
      <Audio src={AUDIO(i + 1)} />
    </AbsoluteFill>
  );
};
