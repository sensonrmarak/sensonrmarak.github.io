/* Pure (no Remotion imports) word-timing helpers for the second tardigrade film, so Node scripts can use them too. */
import W1 from "../../public/audio/tardigrades2/scene_1_words.json";
import W2 from "../../public/audio/tardigrades2/scene_2_words.json";
import W3 from "../../public/audio/tardigrades2/scene_3_words.json";
import W4 from "../../public/audio/tardigrades2/scene_4_words.json";
import W5 from "../../public/audio/tardigrades2/scene_5_words.json";
import W6 from "../../public/audio/tardigrades2/scene_6_words.json";
import W7 from "../../public/audio/tardigrades2/scene_7_words.json";
import W8 from "../../public/audio/tardigrades2/scene_8_words.json";
import W9 from "../../public/audio/tardigrades2/scene_9_words.json";
import W10 from "../../public/audio/tardigrades2/scene_10_words.json";
import W11 from "../../public/audio/tardigrades2/scene_11_words.json";
import W12 from "../../public/audio/tardigrades2/scene_12_words.json";
import W13 from "../../public/audio/tardigrades2/scene_13_words.json";
import W14 from "../../public/audio/tardigrades2/scene_14_words.json";
import W15 from "../../public/audio/tardigrades2/scene_15_words.json";
export type Word = { w: string; s: number; e: number };
type Words = { words: Word[] };
export const WORDS: Words[] = [W1, W2, W3, W4, W5, W6, W7, W8, W9, W10, W11, W12, W13, W14, W15];
const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, "");
/** start time (s, scene-local) of the nth occurrence of `word` (prefix match) in scene n; throws if absent */
export const cue = (scene: number, word: string, nth = 0, lead = 0.1) => {
  const ws = WORDS[scene - 1].words, k = norm(word);
  const exact = word.endsWith("."); // "by." matches only the whole word
  const hits = ws.filter((w) => (exact ? norm(w.w) === k : norm(w.w).startsWith(k)));
  if (!hits[nth]) throw new Error(`cue: "${word}" #${nth} not spoken in scene ${scene}`);
  return Math.max(0, hits[nth].s - lead);
};
export const sceneSpeechEnd = (scene: number) => { const ws = WORDS[scene - 1].words; return ws[ws.length - 1].e; };
