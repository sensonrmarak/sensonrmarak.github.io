import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import type { CalculateMetadataFunction } from "remotion";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import DUR from "./durations.json";
import { SCENES } from "./Scenes";

/* Timing contract: each scene lasts Math.ceil(audioSeconds * 30) + 4 frames; total = sum of all 13. */
export const AF_FPS = 30;
export const sceneFrames = (sec: number, fps = AF_FPS) => Math.ceil(sec * fps) + 4;
export const AUDIO = (n: number) => staticFile(`alphafold/audio/scene_${n}.mp3`);

export type AFProps = { frames: number[] };
export const AF_DEFAULT: AFProps = { frames: DUR.frames };
export const afTotal = (frames: number[]) => frames.reduce((a, b) => a + b, 0);

/* Re-measures every scene's narration at render time, so a re-voiced scene re-times itself. */
export const afMetadata: CalculateMetadataFunction<AFProps> = async () => {
  const secs = await Promise.all(SCENES.map((_, i) => getAudioDurationInSeconds(AUDIO(i + 1))));
  const frames = secs.map((s) => sceneFrames(s));
  return { durationInFrames: afTotal(frames), props: { frames } };
};

const Whoosh: React.FC = () => {
  const f = useCurrentFrame();
  return <Audio src={staticFile("meghalaya/sfx/whoosh.wav")} volume={interpolate(f, [0, 14], [0.32, 0.0], { extrapolateRight: "clamp" })} />;
};

export const AlphaFoldFull: React.FC<AFProps> = ({ frames }) => {
  let from = 0;
  return (
    <AbsoluteFill style={{ background: "#0E161E" }}>
      {SCENES.map((C, i) => {
        const start = from;
        from += frames[i];
        return (
          <React.Fragment key={i}>
            <Sequence from={start} durationInFrames={frames[i]} name={`S${i + 1}`}>
              <C dur={frames[i] / AF_FPS} />
              <Audio src={AUDIO(i + 1)} />
            </Sequence>
            {i > 0 && <Sequence from={Math.max(0, start - 6)} durationInFrames={20} name={`whoosh${i + 1}`}><Whoosh /></Sequence>}
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

/* single-scene preview with its own narration */
export const AlphaFoldScene: React.FC<{ i: number }> = ({ i }) => {
  const C = SCENES[i];
  return (
    <AbsoluteFill>
      <C dur={DUR.frames[i] / AF_FPS} />
      <Audio src={AUDIO(i + 1)} />
    </AbsoluteFill>
  );
};
