import React from "react";
import { spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SANS, SERIF, clamp01, ramp } from "../meghalaya/long/theme"; // also loads the bundled Inter + Lora fonts
import W1 from "../../public/alphafold/audio/scene_1_words.json";
import W2 from "../../public/alphafold/audio/scene_2_words.json";
import W3 from "../../public/alphafold/audio/scene_3_words.json";
import W4 from "../../public/alphafold/audio/scene_4_words.json";
import W5 from "../../public/alphafold/audio/scene_5_words.json";
import W6 from "../../public/alphafold/audio/scene_6_words.json";
import W7 from "../../public/alphafold/audio/scene_7_words.json";
import W8 from "../../public/alphafold/audio/scene_8_words.json";
import W9 from "../../public/alphafold/audio/scene_9_words.json";
import W10 from "../../public/alphafold/audio/scene_10_words.json";
import W11 from "../../public/alphafold/audio/scene_11_words.json";
import W12 from "../../public/alphafold/audio/scene_12_words.json";
import W13 from "../../public/alphafold/audio/scene_13_words.json";

export { SANS, SERIF, clamp01, ramp };

/* Dual-canvas palette */
export const SLATE = "#0E161E"; // dark lab slate (3D molecular scenes)
export const PAPER = "#F3EFE4"; // warm tactile cream paper (editorial / data scenes)
export const CARD = "#FBF9F3";
export const INK = "#14202B";
export const TEAL = "#14B8A6"; // bio-teal
export const CYAN = "#38BDF8"; // AlphaFold cyan
export const GOLD = "#F5C518"; // Nobel gold
export const CORAL = "#F43F5E"; // bottleneck coral
export const EMERALD = "#10B981";

export const FPS = 30;
export const SNAP = { mass: 0.7, damping: 11, stiffness: 190 }; // die-cut sticker physics
export const SOFT = { mass: 1, damping: 22, stiffness: 80 };

export const IMG = (n: number, name: string) => staticFile(`alphafold/img/scene_${n}_${name}.png`);
export const STICKER = (name: string) => staticFile(`alphafold/stickers/sticker_${name}.png`);

/** scene-local clock + spring helper */
export const useT = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const sp = (at: number, cfg = SNAP) => (t < at ? 0 : spring({ frame: f - at * fps, fps, config: cfg }));
  return { f, t, fps, sp };
};

/* word-level cues: every animation is keyed to the moment its word is spoken */
type Words = { words: { w: string; s: number; e: number }[] };
const WORDS: Words[] = [W1, W2, W3, W4, W5, W6, W7, W8, W9, W10, W11, W12, W13];
const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, "");
/** start time (s, scene-local) of the nth occurrence of `word` (prefix match) in scene n; throws if absent */
export const cue = (scene: number, word: string, nth = 0, lead = 0.1) => {
  const ws = WORDS[scene - 1].words, k = norm(word);
  const hits = ws.filter((w) => norm(w.w).startsWith(k));
  if (!hits[nth]) throw new Error(`cue: "${word}" #${nth} not spoken in scene ${scene}`);
  return Math.max(0, hits[nth].s - lead);
};
/* length (s) of the scene's <Sequence>, provided by Video.tsx so backgrounds can move across the whole scene */
export const SceneDurCtx = React.createContext(30);
export const useSceneDur = () => React.useContext(SceneDurCtx);
/* every chart / counter / highlighter grows 0 → 100 % over its first 45 frames */
export const GROW = 1.5;
export const POP = { mass: 1, damping: 10, stiffness: 150 }; // sticker bounce
export const sceneSpeechEnd = (scene: number) => { const ws = WORDS[scene - 1].words; return ws[ws.length - 1].e; };
