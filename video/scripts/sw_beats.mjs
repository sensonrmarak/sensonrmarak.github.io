// Stepwell beat check: longest stretch without a new on-screen beat in every scene. usage (from video/): node scripts/sw_beats.mjs
import { build } from "esbuild"; import { readFileSync, writeFileSync, mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import path from "node:path";
const dir = mkdtempSync(path.join(tmpdir(), "swb-")), src = readFileSync("src/stepwell/Scenes.tsx", "utf8");
const block = src.slice(src.indexOf("const c = cue;"), src.indexOf("export const FINALE")), root = path.resolve("src/stepwell/cues");
writeFileSync(path.join(dir, "p.ts"), `import { cue } from "${root}";\n${block}`);
await build({ entryPoints: [path.join(dir, "p.ts")], bundle: true, platform: "node", format: "esm", outfile: path.join(dir, "p.mjs"), logLevel: "error" });
const { CUES } = await import(path.join(dir, "p.mjs")), D = JSON.parse(readFileSync("src/stepwell/durations.json", "utf8")); let bad = 0;
for (let n = 1; n <= 12; n++) { const dur = D.dur[n - 1] / 30, e = Object.entries(CUES[n]).sort((a, b) => a[1] - b[1]); if (n === 12) e.push(["finale", dur - 3.4]); const ts = [0, ...e.map((x) => x[1]), dur]; let g = 0, at = 0; for (let i = 1; i < ts.length; i++) if (ts[i] - ts[i - 1] > g) { g = ts[i] - ts[i - 1]; at = ts[i - 1]; } if (g > 5) bad++; console.log(`S${n} ${dur.toFixed(1)}s  ${e.length} beats  longest gap ${g.toFixed(1)}s from ${at.toFixed(1)}${g > 5 ? " <-- LONG" : ""}`); }
process.exit(bad ? 1 : 0);
