// Measures every scene's narration by decoding it with ffmpeg (exact sample count, no mp3 padding —
// matches getAudioDurationInSeconds at render time) and writes src/alphafold/durations.json.
// Scene length = Math.ceil(seconds * 30) + 4 frames (a 0.13 s breath, no dead air).
// The composition re-measures the same files at render time with getAudioDurationInSeconds (calculateMetadata).
// usage (from video/): node scripts/af_durations.mjs
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
const FPS = 30, BREATH = 4, N = 13;
const seconds = Array.from({ length: N }, (_, i) =>
  +(execFileSync("ffmpeg", ["-v", "error", "-i", `public/alphafold/audio/scene_${i + 1}.mp3`, "-f", "s16le", "-ac", "1", "-ar", "48000", "-"], { maxBuffer: 1 << 28 }).length / 2 / 48000).toFixed(3));
const frames = seconds.map((s) => Math.ceil(s * FPS) + BREATH);
const total = frames.reduce((a, b) => a + b, 0);
writeFileSync("src/alphafold/durations.json", JSON.stringify({ fps: FPS, breath: BREATH, seconds, frames, total }, null, 1));
seconds.forEach((s, i) => console.log(`scene ${i + 1}: ${s.toFixed(3)} s → ${frames[i]} frames`));
console.log(`total: ${total} frames = ${(total / FPS).toFixed(2)} s`);
