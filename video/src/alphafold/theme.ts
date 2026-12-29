import React from "react";
import { spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SANS, SERIF, clamp01, ramp } from "../meghalaya/long/theme"; // also loads the bundled Inter + Lora fonts
export { SANS, SERIF, clamp01, ramp };

/* Single cream blueprint palette (SLATE kept only for reference, no scene uses it) */
export const SLATE = "#0E161E"; // dark lab slate (3D molecular scenes)
export const PAPER = "#F3EFE4"; // warm tactile cream paper (editorial / data scenes)
export const CARD = "#FBF9F3";
export const INK = "#18222F"; // deep charcoal
export const TEAL = "#0F766E"; // bio-teal (deep, for cream paper)
export const CYAN = "#0E7490"; // deep cyan, readable on cream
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

export { WORDS, cue, sceneSpeechEnd } from "./cues";
/* length (s) of the scene's <Sequence>, provided by Video.tsx so backgrounds can move across the whole scene */
export const SceneDurCtx = React.createContext(30);
export const useSceneDur = () => React.useContext(SceneDurCtx);
/* every chart / counter / highlighter grows 0 → 100 % over its first 45 frames */
export const GROW = 1.5;
export const POP = { mass: 1, damping: 10, stiffness: 150 }; // sticker bounce
