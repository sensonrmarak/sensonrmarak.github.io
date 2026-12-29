// Tardigrades, second film: measures every scene's narration by decoding it with ffmpeg (exact sample count, no mp3
// padding — matches getAudioDurationInSeconds at render time) and writes src/tardigrades2/durations.json.
// Timeline (same formula as swTimeline in src/tardigrades2/Video.tsx):
//   scene i  = Math.ceil(seconds_i * 30) + 4 frames, back-to-back (zero gaps, 0.13 s breath)
//   total    = sum of all 15 scenes + 30 frames (clean 1-second fade-out); the last <Sequence> runs to the end
// usage (from video/): node scripts/td2_durations.mjs
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
const FPS = 30, BREATH = 4, BUFFER = 30, N = 15;
const seconds = Array.from({ length: N }, (_, i) =>
  +(execFileSync("ffmpeg", ["-v", "error", "-i", `public/audio/tardigrades2/scene_${i + 1}.mp3`, "-f", "s16le", "-ac", "1", "-ar", "48000", "-"], { maxBuffer: 1 << 28 }).length / 2 / 48000).toFixed(3));
const frames = seconds.map((s) => Math.ceil(s * FPS) + BREATH);
const from = frames.map((_, i) => frames.slice(0, i).reduce((a, b) => a + b, 0));
const total = frames.reduce((a, b) => a + b, 0) + BUFFER;
const dur = frames.map((d, i) => (i === N - 1 ? d + BUFFER : d));
const audioEndSec = from[N - 1] / FPS + seconds[N - 1];
writeFileSync("src/tardigrades2/durations.json", JSON.stringify({ fps: FPS, breath: BREATH, buffer: BUFFER, seconds, frames, from, dur, audioEndSec: +audioEndSec.toFixed(3), total }, null, 1));

const pad = (x, n) => String(x).padStart(n);
console.log("scene   audio(s)    from   durationInFrames   end");
seconds.forEach((s, i) => console.log(`${pad(i + 1, 5)}   ${pad(s.toFixed(3), 8)}   ${pad(from[i], 5)}   ${pad(dur[i], 16)}   ${pad(from[i] + dur[i], 5)}${i < N - 1 && from[i] + dur[i] !== from[i + 1] ? "  GAP!" : ""}`));
console.log(`\nsum of the 15 audio files    : ${seconds.reduce((a, b) => a + b, 0).toFixed(3)} s`);
console.log(`durationInFrames             : ${frames.reduce((a, b) => a + b, 0)} (15 scenes) + ${BUFFER} = ${total} frames = ${(total / FPS).toFixed(3)} s`);
console.log(`last narration sample plays  : ${audioEndSec.toFixed(3)} s → ${(total / FPS - audioEndSec).toFixed(3)} s of clean tail`);
console.log(`sequences end at frame       : ${from[N - 1] + dur[N - 1]} (${from[N - 1] + dur[N - 1] === total ? "= total: zero gaps, zero truncation" : "MISMATCH"})`);
