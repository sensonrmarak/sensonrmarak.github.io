export { SANS, SERIF, clamp01, ramp, useT, SNAP, SOFT, GROW, CARD, SceneDurCtx, useSceneDur } from "../alphafold/theme";
/* warm cream paper blueprint + sandstone palette */
export const PAPER = "#F3EFE4", GRID = "#E2DDD2", INK = "#18222F", TERRA = "#C87D55", OCHRE = "#E2B47D", TEAL = "#0E7490", UMBER = "#78553A", GOLD = "#F5C518";
export const HEAT = "#DC5A1E", CORAL = "#DC2626", MUTED = "#5B6670", CYAN = "#22D3EE";
export { WORDS, cue, sceneSpeechEnd } from "./cues";
/** deterministic 0..1 noise */
export const rnd = (a: number, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const ease = (u: number) => u * u * (3 - 2 * u);
/** piecewise-linear (smoothed) curve through [time, value] keys */
export const keys = (t: number, k: [number, number][]) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) return lerp(k[i - 1][1], k[i][1], ease((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])));
  return k[k.length - 1][1];
};
