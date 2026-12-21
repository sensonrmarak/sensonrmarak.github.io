import { staticFile } from "remotion";
/* shared engine pieces (fonts, clocks, springs, scene-duration context) come from the AlphaFold build */
export { SANS, SERIF, clamp01, ramp, useT, SNAP, SOFT, GROW, CARD, SceneDurCtx, useSceneDur } from "../alphafold/theme";

/* one unified cream-paper blueprint palette */
export const PAPER = "#F3EFE4"; // warm cream paper
export const GRID = "#E2DDD2"; // light-grey architectural grid
export const INK = "#18222F"; // deep forest charcoal: ink, borders, arrows
export const GOLD = "#F5C518"; // golden-yellow highlighter
export const TEAL = "#0F766E"; // bio-teal: CRISPR / base-editing accents
export const CORAL = "#DC2626"; // coral red: mutations / hurdles
export const EMERALD = "#15803D"; // cures / remission
export const SLATE = "#64748B"; // corner line art
export const MUTED = "#5B6670";

export const IMG = (stem: string) => staticFile(`crispr/img/${stem}.png`);
export const STICKER = (name: string) => staticFile(`crispr/stickers/sticker_${name}.png`);
export { WORDS, cue, sceneSpeechEnd } from "./cues";
