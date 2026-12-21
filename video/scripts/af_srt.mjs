// Builds SRT subtitles + YouTube chapters from per-scene word timings and the frame-exact scene starts.
import fs from "node:fs";
const D = JSON.parse(fs.readFileSync("src/alphafold/durations.json"));
const S = JSON.parse(fs.readFileSync("src/alphafold/script.json"));
const ts = (s, sep = ",") => { const ms = Math.round(s * 1000), h = Math.floor(ms / 3.6e6), m = Math.floor(ms / 6e4) % 60, x = Math.floor(ms / 1000) % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(x).padStart(2, "0")}${sep}${String(ms % 1000).padStart(3, "0")}`; };
let off = 0, n = 0; const srt = [], ch = [];
D.frames.forEach((fr, i) => {
  const ws = JSON.parse(fs.readFileSync(`public/alphafold/audio/scene_${i + 1}_words.json`)).words;
  const mm = Math.floor(off / 60), ss = Math.floor(off % 60);
  ch.push(`${mm}:${String(ss).padStart(2, "0")} ${S.scenes[i].title}`);
  let cur = [];
  const flush = () => { if (!cur.length) return; const nx = ws[ws.indexOf(cur.at(-1)) + 1]; const end = Math.min(cur.at(-1).e + 0.15, nx ? nx.s - 0.01 : 1e9);
    srt.push(`${++n}\n${ts(off + cur[0].s)} --> ${ts(off + end)}\n${cur.map((w) => w.w).join(" ")}\n`); cur = []; };
  ws.forEach((w, k) => { cur.push(w); const txt = cur.map((x) => x.w).join(" "); const gap = ws[k + 1] ? ws[k + 1].s - w.e : 9;
    if (txt.length > 34 || gap > 0.2 || /[.?!]$/.test(w.w)) flush(); });
  flush(); off += fr / D.fps;
});
// undo TTS respellings in subtitles
const fix = (t) => t.replace(/Kasp fourteen/g, "CASP14").replace(/Kasp/g, "CASP").replace(/Ha-sah-biss/g, "Hassabis").replace(/day no-vo/g, "de novo")
  .replace(/R F diffusion/g, "RFdiffusion").replace(/protein M P N N/g, "ProteinMPNN").replace(/\bP H D\./g, "PhD.").replace(/\bA I\b/g, "AI")
  .replace(/\bD N A\b/g, "DNA").replace(/\bR N A\b/g, "RNA").replace(/three-D/g, "3D");
fs.writeFileSync("../samples/alphafold/alphafold_code_of_life.srt", fix(srt.join("\n")));
fs.writeFileSync("../samples/alphafold/youtube_chapters.txt", ch.join("\n") + "\n");
console.log(n, "cues;", ch.join(" | "));
