// Tardigrade beat check: longest stretch without a new spoken-word cue on screen, per scene. usage (from video/): node scripts/td_beats.mjs
import { build } from "esbuild"; import { readFileSync, mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import path from "node:path";
const out = path.join(mkdtempSync(path.join(tmpdir(), "tdb-")), "c.mjs"); await build({ entryPoints: ["src/tardigrade/cues.ts"], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error" });
const { cue } = await import(out), src = readFileSync("src/tardigrade/Scenes.tsx", "utf8"), D = JSON.parse(readFileSync("src/tardigrade/durations.json", "utf8")); let bad = 0;
for (let n = 1; n <= 12; n++) {
  const a = src.indexOf(`const S${n}: S`), b = n < 12 ? src.indexOf(`const S${n + 1}: S`) : src.indexOf("const Finale"), dur = D.dur[n - 1] / 30, s = src.slice(a, b);
  const names = new Map(); for (const m of s.matchAll(/c\("([^"]+)"(?:, (\d))?\)/g)) names.set(m[0], [m[1], +(m[2] ?? 0)]);
  if (n !== 7) for (const m of s.matchAll(/\["(\w+)", "\w+", "[^"]+", "[^"]+"\]/g)) names.set(m[1], [m[1], 0]);
  const ts = [0.35, ...[...names.values()].map(([w, k]) => cue(n, w, k)), ...(n === 12 ? [dur - 3.9, dur - 2.4] : []), dur].sort((x, y) => x - y); let g = 0, at = 0;
  for (let i = 1; i < ts.length; i++) if (ts[i] - ts[i - 1] > g) { g = ts[i] - ts[i - 1]; at = ts[i - 1]; } if (g > 4.5) bad++;
  console.log(`S${n} ${dur.toFixed(1)}s  ${names.size} cues  longest gap ${g.toFixed(1)}s from ${at.toFixed(1)}${g > 4.5 ? " <-- LONG" : ""}`);
}
process.exit(bad ? 1 : 0);
