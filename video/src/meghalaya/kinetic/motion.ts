import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useBeatClock } from "./timing";
export { CANVAS, CARD, EMERALD, INK, OCHRE, RUST, SAGE, SANS, SERIF, clamp01, lerp, ramp, outOf } from "../long/theme";

/* Kinetic Vox paper-cutout motion constants */
export const YELLOW = "#F5C518"; // golden highlighter
export const RED = "#C8372D"; // map pin
export const WATER = "#3E8FB8";
export const SNAP = { mass: 0.7, damping: 11, stiffness: 190 }; // die-cut sticker physics
export const SOFT = { mass: 1, damping: 22, stiffness: 80 }; // smooth camera pans

/** beat-local clock in the seconds the beat was authored in (the packed audio-first timeline is mapped back by the beat clock) */
export const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const clock = useBeatClock();
  const t = clock.toOld(frame / fps);
  const f = t * fps;
  /** snappy spring starting at time `at` (s) */
  const sp = (at: number, cfg = SNAP) => (t < at ? 0 : spring({ frame: f - at * fps, fps, config: cfg }));
  return { f, t, fps, sp };
};
/** stop-motion tactile float: stepped every 2 frames so it reads as hand-animated paper */
export const paperFloat = (f: number, seed = 0, amp = 1.1) => {
  const q = Math.floor(f / 2) * 2 + seed * 37;
  return { rot: Math.sin(q / 14) * amp, y: Math.sin(q / 23 + seed) * 5 };
};
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
