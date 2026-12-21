// Measures every scene's narration by decoding it with ffmpeg (exact sample count, no mp3 padding —
// matches getAudioDurationInSeconds at render time) and writes src/alphafold/durations.json.
// Timeline (same formula as afTimeline in src/alphafold/Video.tsx):
//   scene i     = Math.ceil(seconds_i * 30) + 4 frames, back-to-back (zero gaps)
//   total       = Math.ceil(totalAudioSeconds * 30) + 30   (1-second fade-out buffer after the last word)
//   totalAudioSeconds = the moment the final narration sample plays = start of scene 13 + its audio length
//   the last scene's <Sequence> runs to the end of the video, so nothing is truncated
// usage (from video/): node scripts/af_durations.mjs
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
const FPS = 30, BREATH = 4, BUFFER = 30, N = 13;
const seconds = Array.from({ length: N }, (_, i) =>
  +(execFileSync("ffmpeg", ["-v", "error", "-i", `public/alphafold/audio/scene_${i + 1}.mp3`, "-f", "s16le", "-ac", "1", "-ar", "48000", "-"], { maxBuffer: 1 << 28 }).length / 2 / 48000).toFixed(3));
const frames = seconds.map((s) => Math.ceil(s * FPS) + BREATH);
const from = frames.map((_, i) => frames.slice(0, i).reduce((a, b) => a + b, 0));
const audioEndSec = from[N - 1] / FPS + seconds[N - 1];
const total = Math.ceil(audioEndSec * FPS) + BUFFER;
const dur = frames.map((d, i) => (i === N - 1 ? total - from[N - 1] : d));
writeFileSync("src/alphafold/durations.json", JSON.stringify({ fps: FPS, breath: BREATH, buffer: BUFFER, seconds, frames, from, dur, audioEndSec: +audioEndSec.toFixed(3), total }, null, 1));

const pad = (x, n) => String(x).padStart(n);
console.log("scene   audio(s)    from   durationInFrames   end    (from+dur)");
seconds.forEach((s, i) => console.log(`${pad(i + 1, 5)}   ${pad(s.toFixed(3), 8)}   ${pad(from[i], 5)}   ${pad(dur[i], 16)}   ${pad(from[i] + dur[i], 5)}${i < N - 1 && from[i] + dur[i] !== from[i + 1] ? "  GAP!" : ""}`));
const sumFiles = seconds.reduce((a, b) => a + b, 0);
console.log(`\nsum of the 13 audio files       : ${sumFiles.toFixed(3)} s`);
console.log(`last narration sample plays at  : ${audioEndSec.toFixed(3)} s  (files + the brief's 4-frame breaths between scenes)`);
console.log(`durationInFrames                : Math.ceil(${audioEndSec.toFixed(3)} * 30) + 30 = ${total} frames = ${(total / FPS).toFixed(3)} s`);
console.log(`sequences end at frame          : ${from[N - 1] + dur[N - 1]} (= total: ${from[N - 1] + dur[N - 1] === total ? "yes, zero gaps / zero truncation" : "NO"})`);
console.log(`buffer after the last word      : ${(total / FPS - audioEndSec).toFixed(3)} s`);
