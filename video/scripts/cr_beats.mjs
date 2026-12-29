// CRISPR beat sheet check: every scene's visual beats and the longest stretch without a new one.
// usage (from video/): node scripts/cr_beats.mjs [-v]
import { build } from "esbuild";
import { readFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
const out = path.join(mkdtempSync(path.join(tmpdir(), "crb-")), "plan.mjs");
await build({ entryPoints: ["src/crispr/plan.ts"], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error" });
const { PLANS, phases } = await import(out);
const D = JSON.parse(readFileSync("src/crispr/durations.json", "utf8"));
const LIMIT = 4.6;
let worst = 0, bad = 0;
PLANS.forEach((p, i) => {
  const dur = D.dur[i] / D.fps;
  const { p2, p3, p4 } = phases(p);
  const beats = [[0, "P1 card flies in + headline slam"]];
  if (p2 < dur) beats.push([p2, "P2 card slides left, column builds"]);
  if (p3 < dur) beats.push([p3, `P3 ${p.sticker ? "sticker" : "callout"} pops`]);
  if (p4 < dur) beats.push([p4, "P4 punch-in + side zone"]);
  p.heads.forEach((h) => h.at > 0 && beats.push([h.at, `head: ${h.text.replace(/[[\]{}]/g, "")}`]));
  const b0 = p.layout === "panels" ? 0 : p2 + 0.3, b1 = Math.min(p4, dur) - 0.4;
  for (const [k, v] of Object.entries(p.t)) {
    if (v < b0 - 1e-6 || v > b1) { console.log(`  !! scene ${i + 1} build "${k}" at ${v.toFixed(2)} s outside ${b0.toFixed(2)}–${b1.toFixed(2)}`); bad++; }
    beats.push([v, `build: ${k}`]);
  }
  for (const [k, v] of Object.entries(p.side ?? {})) {
    if (v < p4 - 1e-6 || v > dur - 0.5) { console.log(`  !! scene ${i + 1} side "${k}" at ${v.toFixed(2)} s outside ${p4.toFixed(2)}–${dur.toFixed(2)}`); bad++; }
    beats.push([v, `side: ${k}`]);
  }
  if (i === 12) beats.push([dur - 3.5, "finale line"], [dur - 2.7, "like & subscribe"]);
  beats.sort((a, b) => a[0] - b[0]);
  const times = [...beats.map((b) => b[0]), dur];
  let gap = 0, at = 0;
  for (let k = 1; k < times.length; k++) if (times[k] - times[k - 1] > gap) { gap = times[k] - times[k - 1]; at = times[k - 1]; }
  worst = Math.max(worst, gap);
  if (gap > LIMIT) bad++;
  console.log(`scene ${String(i + 1).padStart(2)}  ${dur.toFixed(2)} s  ${String(beats.length).padStart(2)} beats  longest gap ${gap.toFixed(2)} s (from ${at.toFixed(2)})${gap > LIMIT ? "  <-- TOO LONG" : ""}`);
  if (process.argv.includes("-v")) beats.forEach(([t, l]) => console.log(`      ${t.toFixed(2).padStart(6)}  ${l}`));
});
console.log(`\nlongest gap anywhere: ${worst.toFixed(2)} s · problems: ${bad}`);
process.exit(bad ? 1 : 0);
