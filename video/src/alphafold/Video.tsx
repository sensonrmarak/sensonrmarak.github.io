import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import type { CalculateMetadataFunction } from "remotion";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import DUR from "./durations.json";
import { SCENES } from "./Scenes";
import { SceneDurCtx } from "./theme";

/*
 * Exact audio-duration lock.
 *  • scene i lasts Math.ceil(audioSeconds_i * 30) + 4 frames (the brief's breath between scenes)
 *  • sequences are back-to-back: from_i = from_(i-1) + dur_(i-1) — zero gaps, zero truncation
 *  • total = Math.ceil(totalAudioSeconds * 30) + 30, where totalAudioSeconds is the moment the last narration
 *    sample plays on the timeline → a clean 1-second fade-out buffer after the final word
 *  • the last scene's sequence runs to the very end of the video, so nothing is cut short
 */
export const AF_FPS = 30;
export const BUFFER = 30;
export const AUDIO = (n: number) => staticFile(`alphafold/audio/scene_${n}.mp3`);

export type AFTimeline = { from: number[]; dur: number[]; total: number; audioEndSec: number };
export const afTimeline = (secs: number[], fps = AF_FPS): AFTimeline => {
  const base = secs.map((s) => Math.ceil(s * fps) + 4);
  const from = base.map((_, i) => base.slice(0, i).reduce((a, b) => a + b, 0));
  const last = secs.length - 1;
  const audioEndSec = from[last] / fps + secs[last];
  const total = Math.ceil(audioEndSec * fps) + BUFFER;
  const dur = base.map((d, i) => (i === last ? total - from[last] : d));
  return { from, dur, total, audioEndSec };
};

export type AFProps = { secs: number[] };
export const AF_DEFAULT: AFProps = { secs: DUR.seconds };

/* Re-measures every scene's narration at render time, so a re-voiced scene re-times itself. */
export const afMetadata: CalculateMetadataFunction<AFProps> = async () => {
  const secs = await Promise.all(SCENES.map((_, i) => getAudioDurationInSeconds(AUDIO(i + 1))));
  return { durationInFrames: afTimeline(secs).total, props: { secs } };
};

const Whoosh: React.FC = () => {
  const f = useCurrentFrame();
  return <Audio src={staticFile("meghalaya/sfx/whoosh.wav")} volume={interpolate(f, [0, 14], [0.32, 0.0], { extrapolateRight: "clamp" })} />;
};

export const AlphaFoldFull: React.FC<AFProps> = ({ secs }) => {
  const tl = afTimeline(secs);
  return (
    <AbsoluteFill style={{ background: "#0E161E" }}>
      {SCENES.map((C, i) => (
        <React.Fragment key={i}>
          <Sequence from={tl.from[i]} durationInFrames={tl.dur[i]} name={`S${i + 1}`}>
            {/* the scene calls useCurrentFrame() itself, so its clock starts at 0 when it enters */}
            <SceneDurCtx.Provider value={tl.dur[i] / AF_FPS}>
              <C dur={tl.dur[i] / AF_FPS} />
            </SceneDurCtx.Provider>
            <Audio src={AUDIO(i + 1)} />
          </Sequence>
          {i > 0 && <Sequence from={Math.max(0, tl.from[i] - 6)} durationInFrames={20} name={`whoosh${i + 1}`}><Whoosh /></Sequence>}
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};

/* single-scene preview with its own narration (same lengths as in the full video) */
export const AF_TL = afTimeline(DUR.seconds);
export const AlphaFoldScene: React.FC<{ i: number }> = ({ i }) => {
  const C = SCENES[i];
  const d = AF_TL.dur[i] / AF_FPS;
  return (
    <AbsoluteFill>
      <SceneDurCtx.Provider value={d}><C dur={d} /></SceneDurCtx.Provider>
      <Audio src={AUDIO(i + 1)} />
    </AbsoluteFill>
  );
};
