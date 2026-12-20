import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { LONG_SLOTS } from "../Long";
import { BEATS, BEAT_STARTS } from "./Beats";
import { TRANS_FRAMES, TransitionIn, type Trans } from "./KineticBeat";
import { CANVAS } from "./motion";

/** incoming transition for each beat (B1 opens cold, B28 continues B27's drone shot) */
export const BEAT_TRANS: Trans[] = ["none", "whip", "slide", "pop", "whipL", "pop", "whip", "pop", "slide", "pop", "whip", "slide", "whipL", "pop", "slide", "pop", "whip", "pop", "whipL", "pop", "slide", "pop", "whip", "pop", "slide", "whipL", "whip", "none"];
export const kineticTotalFrames = (fps: number) => BEAT_STARTS[BEAT_STARTS.length - 1] * fps;
export const beatFrames = (i: number, fps: number) => Math.round((BEAT_STARTS[i + 1] - BEAT_STARTS[i]) * fps);

/** single beat preview: transition-in plays from frame 0 */
export const KineticBeatPreview: React.FC<{ i: number }> = ({ i }) => {
  const B = BEATS[i];
  return <AbsoluteFill style={{ background: CANVAS }}><TransitionIn kind="none"><B /></TransitionIn></AbsoluteFill>;
};

export const MeghalayaKineticFull: React.FC = () => {
  const fps = 30;
  return (
    <AbsoluteFill style={{ background: CANVAS }}>
      {BEATS.map((B, i) => {
        const from = Math.round(BEAT_STARTS[i] * fps);
        const nextHasTrans = i + 1 < BEATS.length && BEAT_TRANS[i + 1] !== "none" && BEAT_TRANS[i + 1] !== "pop";
        const dur = beatFrames(i, fps) + (nextHasTrans ? TRANS_FRAMES : 0);
        return (
          <Sequence key={i} from={from} durationInFrames={dur} name={`B${i + 1}`}>
            <TransitionIn kind={BEAT_TRANS[i]}><B /></TransitionIn>
          </Sequence>
        );
      })}
      {LONG_SLOTS.slice(0, -1).map((s, n) => (
        <Sequence key={`a${n}`} from={s * fps} durationInFrames={(LONG_SLOTS[n + 1] - s) * fps} name={`VO S${n + 1}`}>
          <Audio src={staticFile(`meghalaya/long/s${String(n + 1).padStart(2, "0")}.wav`)} />
        </Sequence>
      ))}
      {BEAT_TRANS.map((k, i) => (k === "none" ? null : (
        <Sequence key={`w${i}`} from={Math.round(BEAT_STARTS[i] * fps) - 2} durationInFrames={15} name={`whoosh B${i + 1}`}>
          <Audio src={staticFile("meghalaya/sfx/whoosh.wav")} volume={k === "pop" ? 0.16 : 0.32} />
        </Sequence>
      )))}
    </AbsoluteFill>
  );
};
