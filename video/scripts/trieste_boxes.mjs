// Reads the real scene data and checks every pair of boxes that share the screen, plus the 3D window. Usage: node scripts/trieste_boxes.mjs [table.md]
import { build } from "esbuild"; import fs from "fs"; import { createRequire } from "module";
const tmp = "node_modules/.trieste_hud.cjs"; await build({ entryPoints: ["src/trieste/hud.tsx"], bundle: true, platform: "node", format: "cjs", outfile: tmp, external: ["react", "remotion", "@remotion/*", "three", "@react-three/*"], logLevel: "error", loader: { ".woff2": "empty" } });
const { SCENES, D } = createRequire(import.meta.url)(process.cwd() + "/" + tmp); fs.unlinkSync(tmp);
const V = [776, 108, 952, 864], LOGO = [1746, 912, 128, 128]; let bad = 0, pairs = 0, n = 0;
const hit = ([x, y, w, h], [a, b, c, d]) => x < a + c && a < x + w && y < b + d && b < y + h;
let md = `# Bounding boxes, all 12 scenes\n\nFrame 1920×1080. Safe area x 192–1728, y 108–972. Every graphic on the left is checked against the 3D window, the channel logo and every other graphic on screen at the same moment.\n\n| Zone | x0 | y0 | x1 | y1 |\n|---|---|---|---|---|\n| Type and gauges | 192 | 108 | 760 | 972 |\n| Gap | 760 | 108 | 776 | 972 |\n| 3D window | 776 | 108 | 1728 | 972 |\n| Channel logo | 1746 | 912 | 1874 | 1040 |\n`;
SCENES.forEach((els, s) => { md += `\n## Scene ${s + 1}\n\n| Graphic | x0 | y0 | x1 | y1 | on screen (s) | gap to 3D window |\n|---|---|---|---|---|---|---|\n`;
  els.forEach((e, i) => { n++; const [x, y, w, h] = e.b, out = e.out ?? D[s], X = x + w, Y = y + h; md += `| ${e.id} | ${x} | ${y} | ${X} | ${Y} | ${e.at.toFixed(1)}–${out.toFixed(1)} | ${V[0] - X} px |\n`; const say = (m) => { bad++; console.log(`S${s + 1} ${e.id} ${m}`); };
    if (x < 192 || X > 760 || y < 108 || Y > 972) say("outside the type zone"); if (hit(e.b, V) || hit(e.b, LOGO)) say("touches the 3D window or logo"); if (out - e.at < 0.9) say(`only ${(out - e.at).toFixed(2)} s on screen`); pairs += 2;
    for (const q of els.slice(i + 1)) { const qo = q.out ?? D[s]; if (Math.min(out, qo) - Math.max(e.at, q.at) <= 0.001) continue; pairs++; if (hit(e.b, q.b)) say(`OVERLAPS ${q.id} ${Math.max(e.at, q.at).toFixed(2)}–${Math.min(out, qo).toFixed(2)}`); } });
  for (let t = 1; t < D[s] - 1; t += 0.25) if (els.filter((e) => e.id !== "chip" && e.at <= t && (e.out ?? 99) > t).length === 0) console.log(`S${s + 1} no type at ${t}`); });
md += `\n${n} graphics, ${pairs} pairs checked, ${bad} problems.\n`; if (process.argv[2]) fs.writeFileSync(process.argv[2], md); console.log(`${n} graphics, ${pairs} pairs, ${bad} problems`);
