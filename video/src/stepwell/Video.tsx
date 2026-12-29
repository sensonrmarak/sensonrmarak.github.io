import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import type { CalculateMetadataFunction } from "remotion";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import DUR from "./durations.json";
import { SCENES } from "./Scenes";
import { SceneDurCtx } from "./theme";

/*
 * Audio-locked timeline (the brief's formula):
 *  • each Sequence = Math.ceil(audioSeconds * 30) + 4 frames, back-to-back (zero gaps)
 *  • total = sum of the 12 sequences + 30 frames; the last scene's Sequence absorbs the 30-frame tail
 */
export const SW_FPS = 30;
export const AUDIO = (n: number) => staticFile(`audio/scene_${n}.mp3`);
export type SWTimeline = { from: number[]; dur: number[]; total: number };
export const swTimeline = (secs: number[], fps = SW_FPS): SWTimeline => {
  const base = secs.map((s) => Math.ceil(s * fps) + 4);
  const from = base.map((_, i) => base.slice(0, i).reduce((a, b) => a + b, 0));
  const total = base.reduce((a, b) => a + b, 0) + 30;
  const dur = base.map((d, i) => (i === base.length - 1 ? d + 30 : d));
  return { from, dur, total };
};
export type SWProps = { secs: number[] };
export const SW_DEFAULT: SWProps = { secs: DUR.seconds };
export const swMetadata: CalculateMetadataFunction<SWProps> = async () => {
  const secs = await Promise.all(SCENES.map((_, i) => getAudioDurationInSeconds(AUDIO(i + 1))));
  return { durationInFrames: swTimeline(secs).total, props: { secs } };
};

const Whoosh: React.FC = () => {
  const f = useCurrentFrame();
  return <Audio src={staticFile("meghalaya/sfx/whoosh.wav")} volume={interpolate(f, [0, 14], [0.3, 0], { extrapolateRight: "clamp" })} />;
};

export const StepwellFull: React.FC<SWProps> = ({ secs }) => {
  const tl = swTimeline(secs);
  return (
    <AbsoluteFill style={{ background: "#F3EFE4" }}>
      {SCENES.map((C, i) => (
        <React.Fragment key={i}>
          <Sequence from={tl.from[i]} durationInFrames={tl.dur[i]} name={`S${i + 1}`}>
            <SceneDurCtx.Provider value={tl.dur[i] / SW_FPS}><C dur={tl.dur[i] / SW_FPS} /></SceneDurCtx.Provider>
            <Audio src={AUDIO(i + 1)} />
          </Sequence>
          {i > 0 && <Sequence from={Math.max(0, tl.from[i] - 6)} durationInFrames={20} name={`whoosh${i + 1}`}><Whoosh /></Sequence>}
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};

export const SW_TL = swTimeline(DUR.seconds);
export const StepwellScene: React.FC<{ i: number }> = ({ i }) => {
  const C = SCENES[i];
  const d = SW_TL.dur[i] / SW_FPS;
  return (
    <AbsoluteFill>
      <SceneDurCtx.Provider value={d}><C dur={d} /></SceneDurCtx.Provider>
      <Audio src={AUDIO(i + 1)} />
    </AbsoluteFill>
  );
};
