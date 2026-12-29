// Verifies the beat sheet: lists every scene's visual beats and the longest stretch without a new one.
// usage (from video/): node scripts/af_beats.mjs
import { build } from "esbuild";
import { readFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
const out = path.join(mkdtempSync(path.join(tmpdir(), "afb-")), "plan.mjs");
await build({ entryPoints: ["src/alphafold/plan.ts"], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error" });
const { PLANS, P2, P3, P4, B0, B1 } = await import(out);
const D = JSON.parse(readFileSync("src/alphafold/durations.json", "utf8"));
let worst = 0, bad = 0;
PLANS.forEach((p, i) => {
  const dur = D.dur[i] / D.fps;
  const beats = [[0, "P1 card flies in + title slam"], [P2, "P2 card slides left, column builds"], [P3, `P3 ${p.sticker ? "sticker" : "callout"} pops + arrow draws`], [P4, "P4 camera punch-in + protein wave"]];
  p.heads.forEach((h) => h.at > 0 && beats.push([h.at, `head: ${h.text.replace(/[[\]{}]/g, "")}`]));
  for (const [k, v] of Object.entries(p.t)) {
    if (v < B0 - 1e-6 || v > B1) { console.log(`  !! scene ${i + 1} builder beat "${k}" at ${v.toFixed(2)} s is outside ${B0}–${B1}`); bad++; }
    if (v > P2 + 0.25) beats.push([v, `build: ${k}`]);
  }
  if (i === 12) { beats.push([dur - 3.5, "finale line"], [dur - 2.7, "like & subscribe"]); }
  beats.sort((a, b) => a[0] - b[0]);
  const times = [...beats.map((b) => b[0]), dur];
  let gap = 0, at = 0;
  for (let k = 1; k < times.length; k++) if (times[k] - times[k - 1] > gap) { gap = times[k] - times[k - 1]; at = times[k - 1]; }
  worst = Math.max(worst, gap);
  if (gap > 4.05) bad++;
  console.log(`scene ${String(i + 1).padStart(2)}  ${dur.toFixed(2)} s  ${beats.length} beats  longest gap ${gap.toFixed(2)} s (from ${at.toFixed(2)} s)${gap > 4.05 ? "  <-- TOO LONG" : ""}`);
  if (process.argv.includes("-v")) beats.forEach(([t, l]) => console.log(`      ${t.toFixed(2).padStart(6)}  ${l}`));
});
console.log(`\nlongest gap anywhere: ${worst.toFixed(2)} s · problems: ${bad}`);
process.exit(bad ? 1 : 0);
