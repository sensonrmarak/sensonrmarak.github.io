import { createContext, useContext } from "react";
import VO from "./vo_phrases.json";

/*
 * Audio-first timing for the kinetic cut.
 *
 * voiceover.mp3 holds every spoken phrase separated by SEP s of silence. The composition plays it as one
 * trimmed <Audio> per phrase, packed so the silence between sentences is ~0.25 s (0.3 s at a chapter change).
 * The beats were authored against the old 9:30 slot timeline; `warp` maps that timeline onto the packed one so
 * every beat still lands on the words it was cut to, and silences shrink to the new short gaps.
 */
export const VO_SRC = "meghalaya/long/voiceover.mp3";
export const FPS = 30;
export const LEAD = 0.4;          // s before the first word
export const GAP = 0.15;          // between padded phrases → ~0.25 s of audible silence (PAD on each side)
export const CHAPTER_GAP = 0.2;   // between scenes → ~0.3 s
export const END_TAIL = 2.2;      // end card after the final word
export const OLD_END = 570;       // length of the old slot timeline
const MAX_RATE = 2.5;             // fastest a beat's own clock may run through a silence it starts/ends in

export type Phrase = { slot: number; voIn: number; voOut: number; visIn: number; visOut: number; words: { w: string; s: number; e: number }[]; new?: boolean };
export const PHRASES = VO.phrases as Phrase[];
export const PAD = VO.pad;
const SEP = VO.sep;

/** where each phrase starts in the packed timeline (seconds) */
export const PACKED: number[] = [];
{
  let t = LEAD;
  PHRASES.forEach((p, i) => {
    PACKED.push(t);
    const next = PHRASES[i + 1];
    t += p.voOut - p.voIn + (next ? (next.slot === p.slot ? GAP : CHAPTER_GAP) : 0);
  });
}
const last = PHRASES.length - 1;
export const LAST_WORD_END = PACKED[last] + (PHRASES[last].voOut - PHRASES[last].voIn) - PAD;

/**
 * Total length derived from the measured length of voiceover.mp3: drop the separators the slices remove,
 * add back the short packed gaps, the lead-in and the end card.
 */
export const totalFromAudio = (audioSeconds: number) => {
  const gaps = PHRASES.slice(1).reduce((a, p, i) => a + (p.slot === PHRASES[i].slot ? GAP : CHAPTER_GAP), 0);
  const speech = audioSeconds - SEP * last; // every padded phrase, back to back
  return LEAD + speech + gaps - PAD + END_TAIL;
};

/** piecewise-linear anchors old-timeline → packed-timeline (speech keeps its exact length) */
const ANCH: [number, number][] = [[0, 0]];
PHRASES.forEach((p, i) => {
  const n0 = PACKED[i] + PAD, n1 = PACKED[i] + (p.voOut - p.voIn) - PAD;
  ANCH.push([p.visIn, n0], [p.visOut, n1]);
});
ANCH.push([OLD_END, LAST_WORD_END + END_TAIL]);

const interp = (x: number, a: 0 | 1, b: 0 | 1) => {
  if (x <= ANCH[0][a]) return ANCH[0][b] + (x - ANCH[0][a]);
  for (let i = 1; i < ANCH.length; i++) {
    const [p, q] = [ANCH[i - 1], ANCH[i]];
    if (x <= q[a]) return p[b] + ((x - p[a]) / (q[a] - p[a] || 1)) * (q[b] - p[b]);
  }
  const z = ANCH[ANCH.length - 1];
  return z[b] + (x - z[a]);
};
/** old 9:30 time → packed time */
export const warp = (old: number) => interp(old, 0, 1);
/** packed time → old 9:30 time */
export const unwarp = (t: number) => interp(t, 1, 0);

/** packed start of a beat. A beat that began in a pause now begins right as the next sentence starts. */
export const beatStart = (old: number) => {
  const i = PHRASES.findIndex((p) => p.visIn >= old);
  const inPause = i >= 0 && (i === 0 || PHRASES[i - 1].visOut <= old);
  return inPause && i > 0 ? Math.max(PACKED[i - 1] + (PHRASES[i - 1].voOut - PHRASES[i - 1].voIn) - PAD, PACKED[i] + PAD - 0.15) : warp(old);
};

/** maps a beat's packed-local seconds to the old beat-local seconds its animation was authored in */
export type BeatClock = { toOld: (t: number) => number; toNew: (oldLocal: number) => number };
export const makeBeatClock = (oldStart: number, oldEnd: number, newStart: number, newEnd: number): BeatClock => {
  const inside = ANCH.filter(([o]) => o > oldStart && o < oldEnd).map(([o, n]) => [o - oldStart, n - newStart] as [number, number]);
  const oldDur = oldEnd - oldStart, newDur = newEnd - newStart;
  if (!inside.length) {
    const r = oldDur / newDur;
    return { toOld: (t) => t * r, toNew: (o) => o / r };
  }
  const [h, z] = [inside[0], inside[inside.length - 1]];
  const rHead = h[1] > 0 ? Math.min(MAX_RATE, h[0] / h[1]) : 1;
  const rTail = newDur - z[1] > 0 ? Math.min(MAX_RATE, Math.max(1, (oldDur - z[0]) / (newDur - z[1]))) : 1;
  const toOld = (t: number) => {
    if (t <= h[1]) return h[0] - (h[1] - t) * rHead;
    if (t >= z[1]) return z[0] + (t - z[1]) * rTail;
    return unwarp(t + newStart) - oldStart;
  };
  const toNew = (o: number) => {
    if (o <= h[0]) return h[1] - (h[0] - o) / rHead;
    if (o >= z[0]) return z[1] + (o - z[0]) / rTail;
    return warp(o + oldStart) - newStart;
  };
  return { toOld, toNew };
};

export const IDENTITY: BeatClock = { toOld: (t) => t, toNew: (o) => o };
export const BeatClockCtx = createContext<BeatClock>(IDENTITY);
export const useBeatClock = () => useContext(BeatClockCtx);
