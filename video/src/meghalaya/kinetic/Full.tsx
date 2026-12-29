import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { BEATS, BEAT_STARTS } from "./Beats";
import { TRANS_FRAMES, TransitionIn, type Trans } from "./KineticBeat";
import { CANVAS } from "./motion";
import { BeatClockCtx, END_TAIL, LAST_WORD_END, PACKED, PHRASES, VO_SRC, beatStart, makeBeatClock } from "./timing";

/** incoming transition for each beat (B1 opens cold, B28 continues B27's drone shot) */
export const BEAT_TRANS: Trans[] = ["none", "whip", "slide", "pop", "whipL", "pop", "whip", "pop", "slide", "pop", "whip", "slide", "whipL", "pop", "slide", "pop", "whip", "pop", "whipL", "pop", "slide", "pop", "whip", "pop", "slide", "whipL", "whip", "none"];

/** beat boundaries on the packed, audio-first timeline (seconds); the last entry is the end of the video */
export const NEW_STARTS = [...BEAT_STARTS.slice(0, -1).map(beatStart), LAST_WORD_END + END_TAIL];
const CLOCKS = BEATS.map((_, i) => makeBeatClock(BEAT_STARTS[i], BEAT_STARTS[i + 1], NEW_STARTS[i], NEW_STARTS[i + 1]));

/** fallback length before calculateMetadata measures voiceover.mp3 */
export const kineticTotalFrames = (fps: number) => Math.ceil((LAST_WORD_END + END_TAIL) * fps);
export const beatFrames = (i: number, fps: number) => Math.round(NEW_STARTS[i + 1] * fps) - Math.round(NEW_STARTS[i] * fps);

/** single beat preview on the packed timing, with its narration */
export const KineticBeatPreview: React.FC<{ i: number }> = ({ i }) => {
  const B = BEATS[i];
  const { fps } = useVideoConfig();
  const from = Math.round(NEW_STARTS[i] * fps);
  return (
    <AbsoluteFill style={{ background: CANVAS }}>
      <BeatClockCtx.Provider value={CLOCKS[i]}><TransitionIn kind="none"><B /></TransitionIn></BeatClockCtx.Provider>
      <Sequence from={-from}><Narration /></Sequence>
    </AbsoluteFill>
  );
};

/** each spoken phrase is sliced out of voiceover.mp3 and placed back to back: ~0.25 s between sentences, no dead air */
const Narration: React.FC = () => {
  const { fps } = useVideoConfig();
  const src = staticFile(VO_SRC);
  return (
    <>
      {PHRASES.map((p, n) => {
        const trimBefore = Math.round(p.voIn * fps), trimAfter = Math.round(p.voOut * fps);
        return (
          <Sequence key={n} from={Math.round(PACKED[n] * fps)} durationInFrames={trimAfter - trimBefore} name={`VO ${n + 1} · S${p.slot}`}>
            <Audio src={src} trimBefore={trimBefore} trimAfter={trimAfter} />
          </Sequence>
        );
      })}
    </>
  );
};

export const MeghalayaKineticFull: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: CANVAS }}>
      {BEATS.map((B, i) => {
        const from = Math.round(NEW_STARTS[i] * fps);
        const nextHasTrans = i + 1 < BEATS.length && BEAT_TRANS[i + 1] !== "none" && BEAT_TRANS[i + 1] !== "pop";
        const dur = beatFrames(i, fps) + (nextHasTrans ? TRANS_FRAMES : 0);
        return (
          <Sequence key={i} from={from} durationInFrames={dur} name={`B${i + 1}`}>
            <BeatClockCtx.Provider value={CLOCKS[i]}>
              <TransitionIn kind={BEAT_TRANS[i]}><B /></TransitionIn>
            </BeatClockCtx.Provider>
          </Sequence>
        );
      })}
      <Narration />
      {BEAT_TRANS.map((k, i) => (k === "none" ? null : (
        <Sequence key={`w${i}`} from={Math.max(0, Math.round(NEW_STARTS[i] * fps) - 2)} durationInFrames={15} name={`whoosh B${i + 1}`}>
          <Audio src={staticFile("meghalaya/sfx/whoosh.wav")} volume={k === "pop" ? 0.16 : 0.32} />
        </Sequence>
      )))}
    </AbsoluteFill>
  );
};
