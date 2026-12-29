// Reads the real scene data and checks every pair of graphics that share the screen. Usage: node scripts/monsoon3d_boxes.mjs [table.md] [frames.txt]
import { build } from "esbuild"; import fs from "fs"; import { createRequire } from "module";
const tmp = "node_modules/.monsoon3d_scenes.cjs"; await build({ entryPoints: ["src/monsoon3d/Scenes.tsx"], bundle: true, platform: "node", format: "cjs", outfile: tmp, packages: "external", logLevel: "error" });
const { SCENES, D } = createRequire(import.meta.url)(process.cwd() + "/" + tmp); fs.unlinkSync(tmp);
let bad = 0, pairs = 0, n = 0; const from = JSON.parse(fs.readFileSync("src/monsoon3d/durations.json")).from; const fr = [];
let md = "# Screen boxes, all 15 scenes\n\nSafe area x 192–1728, y 108–972 (1920×1080). Times are seconds inside the scene. `on` names the picture a label, line or effect is meant to sit on.\n";
SCENES.forEach((els, s) => { md += `\n## Scene ${s + 1}\n\n| Graphic | x0 | y0 | x1 | y1 | on screen | on |\n|---|---|---|---|---|---|---|\n`; const T = [];
  els.forEach((e, i) => { n++; const [x, y, w, h] = e.b, out = e.out ?? D[s], X = x + w, Y = y + h; md += `| ${e.id} | ${x} | ${y} | ${X} | ${Y} | ${e.at.toFixed(1)}–${out.toFixed(1)} | ${e.on?.join(", ") ?? ""} |\n`; T.push(e.at);
    if (x < 192 || X > 1728 || y < 108 || Y > 972) { bad++; console.log(`S${s + 1} ${e.id} outside safe area`); } if (out - e.at < 0.55) { bad++; console.log(`S${s + 1} ${e.id} only ${(out - e.at).toFixed(2)} s on screen`); }
    for (const q of els.slice(i + 1)) { const qo = q.out ?? D[s]; if (Math.min(out, qo) - Math.max(e.at, q.at) <= 0.001 || e.on?.includes(q.id) || q.on?.includes(e.id)) continue; pairs++; const [a, b, c, d] = q.b; if (x < a + c && a < X && y < b + d && b < Y) { bad++; console.log(`S${s + 1} OVERLAP ${e.id} × ${q.id} ${Math.max(e.at, q.at).toFixed(2)}–${Math.min(out, qo).toFixed(2)}`); } } });
  const ts = [...new Set(T.map((t) => +t.toFixed(2)))].sort((a, b) => a - b), big = [0, ...ts, D[s]]; for (let i = 1; i < big.length; i++) if (big[i] - big[i - 1] > 4.6) console.log(`S${s + 1} no new graphic for ${(big[i] - big[i - 1]).toFixed(1)} s from ${big[i - 1]}`);
  const outs = [...new Set(els.map((e) => +(e.out ?? D[s]).toFixed(2)))].sort((a, b) => a - b); outs.forEach((o) => fr.push(Math.round((from[s] / 30 + o - 0.36) * 60))); });
md += `\n${n} graphics, ${pairs} pairs that share the screen, ${bad} problems.\n`; if (process.argv[2]) fs.writeFileSync(process.argv[2], md); if (process.argv[3]) fs.writeFileSync(process.argv[3], fr.map((f) => `Monsoon3D@${f}`).join(" "));
console.log(`${n} graphics, ${pairs} pairs, ${bad} problems, ${fr.length} sample frames`);
