// Builds an After Effects ExtendScript (.jsx) that recreates the Indian Monsoon whiteboard as editable layers.
// usage: node scripts/ae/build_wb_ae.mjs <wb.json> <outDir>
//   wb.json comes from scripts/ae/export_entry.ts (boards, items, timings, narration words).
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const [, , inJson, outDir] = process.argv;
const D = JSON.parse(fs.readFileSync(inJson, "utf8"));
const FONT_FILE = path.resolve("public/fonts/PatrickHand.woff2");
const BW = D.BW, BH = D.BH, TOTAL = D.nar.total, END_CARD = 4;
const BOARD_X = 60, BOARD_Y = 30; // board's top-left inside the 1920x1080 frame
const r1 = (v) => Math.round(v * 10) / 10;
const r3 = (v) => Math.round(v * 1000) / 1000;

// ---------- measure handwriting text widths in the real font ----------
const texts = [];
D.boards.forEach((b) => b.items.forEach((it) => { if (it.k === "t") texts.push([it.s, it.size]); }));
const capPages = buildCaptionPages();
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(`<html><body></body></html>`);
const widths = await page.evaluate(async ({ font, list }) => {
  const ff = new FontFace("PH", `url(data:font/woff2;base64,${font})`); await ff.load(); document.fonts.add(ff);
  const c = document.createElement("canvas").getContext("2d");
  return list.map(([s, size]) => { c.font = `${size}px PH`; return c.measureText(s).width; });
}, { font: fs.readFileSync(FONT_FILE).toString("base64"), list: texts });
await browser.close();
let wi = 0;
D.boards.forEach((b) => b.items.forEach((it) => { if (it.k === "t") it.w = widths[wi++]; }));

// ---------- SVG path -> AE shapes (vertices + relative tangents) ----------
function parsePath(d) {
  const toks = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g);
  const subs = []; let cur = null, i = 0, cmd = "", x = 0, y = 0, sx = 0, sy = 0;
  const num = () => parseFloat(toks[i++]);
  const start = (px, py) => { cur = { v: [[px, py]], it: [[0, 0]], ot: [[0, 0]], closed: false }; subs.push(cur); x = sx = px; y = sy = py; };
  const cubic = (c1x, c1y, c2x, c2y, ex, ey) => {
    cur.ot[cur.ot.length - 1] = [c1x - x, c1y - y];
    cur.v.push([ex, ey]); cur.it.push([c2x - ex, c2y - ey]); cur.ot.push([0, 0]); x = ex; y = ey;
  };
  while (i < toks.length) {
    if (/[a-zA-Z]/.test(toks[i])) cmd = toks[i++];
    switch (cmd) {
      case "M": start(num(), num()); cmd = "L"; break;
      case "m": start(x + num(), y + num()); cmd = "l"; break;
      case "L": { const ex = num(), ey = num(); cubic(x, y, ex, ey, ex, ey); break; }
      case "l": { const ex = x + num(), ey = y + num(); cubic(x, y, ex, ey, ex, ey); break; }
      case "C": cubic(num(), num(), num(), num(), num(), num()); break;
      case "Q": case "q": {
        const rel = cmd === "q"; let qx = num(), qy = num(), ex = num(), ey = num();
        if (rel) { qx += x; qy += y; ex += x; ey += y; }
        cubic(x + (2 / 3) * (qx - x), y + (2 / 3) * (qy - y), ex + (2 / 3) * (qx - ex), ey + (2 / 3) * (qy - ey), ex, ey); break;
      }
      case "Z": case "z": {
        // AE closes the path itself: drop a duplicated end vertex if it lands on the start
        const n = cur.v.length - 1, [lx, ly] = cur.v[n];
        if (n > 0 && Math.hypot(lx - sx, ly - sy) < 0.5) { cur.it[0] = cur.it[n]; cur.v.pop(); cur.it.pop(); cur.ot.pop(); }
        cur.closed = true; x = sx; y = sy; break;
      }
      default: throw new Error("unsupported path command " + cmd);
    }
  }
  return subs;
}
// sample points along all subpaths (for the marker tip and bounding boxes)
function samplePath(subs, n = 24) {
  const segs = [];
  subs.forEach((s) => {
    const m = s.v.length, cnt = s.closed ? m : m - 1;
    for (let k = 0; k < cnt; k++) {
      const a = s.v[k], b = s.v[(k + 1) % m], c1 = [a[0] + s.ot[k][0], a[1] + s.ot[k][1]], c2 = [b[0] + s.it[(k + 1) % m][0], b[1] + s.it[(k + 1) % m][1]];
      const pts = []; for (let j = 0; j <= 12; j++) { const t = j / 12, u = 1 - t;
        pts.push([u * u * u * a[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * b[0], u * u * u * a[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * b[1]]); }
      segs.push(pts);
    }
  });
  const poly = segs.flat(); const L = [0];
  for (let k = 1; k < poly.length; k++) L.push(L[k - 1] + Math.hypot(poly[k][0] - poly[k - 1][0], poly[k][1] - poly[k - 1][1]));
  const tot = L[L.length - 1] || 1, out = [];
  for (let j = 0; j <= n; j++) { const target = (tot * j) / n; let k = 1; while (k < L.length - 1 && L[k] < target) k++;
    const f = (target - L[k - 1]) / ((L[k] - L[k - 1]) || 1); out.push([poly[k - 1][0] + (poly[k][0] - poly[k - 1][0]) * f, poly[k - 1][1] + (poly[k][1] - poly[k - 1][1]) * f]); }
  return { pts: out, all: poly };
}
const bbox = (pts) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
const hex = (c) => [1, 3, 5].map((k) => r3(parseInt(c.slice(k, k + 2), 16) / 255));

// ---------- build the per-page data ----------
const segs = D.nar.segments;
const pages = D.boards.map((b, bi) => {
  const seg = segs.find((s) => s.id === b.id), next = segs[bi + 1];
  const inT = bi === 0 ? 0 : seg.start - 0.45;
  const outT = next ? next.start - 0.1 : TOTAL;
  const items = []; const pen = { t: [], p: [], ct: [], c: [] }; const spot = [];
  b.items.forEach((it, ii) => {
    let tipPts, box;
    if (it.k === "t") {
      const x0 = it.anchor === "middle" ? it.x - it.w / 2 : it.anchor === "end" ? it.x - it.w : it.x;
      box = [x0, it.y - it.size * 0.85, x0 + it.w, it.y + it.size * 0.25];
      const n = Math.max(2, Math.min(18, Math.round(it.s.length / 2)));
      tipPts = Array.from({ length: n + 1 }, (_, j) => { const p = j / n; return [x0 + it.w * p, it.y - it.size * 0.3 + Math.sin(p * it.s.length * 2.2) * it.size * 0.16]; });
      const big = ii === 0 || it.size >= 90;
      items.push({ k: "t", n: `${String(ii + 1).padStart(3, "0")} text · ${it.s.slice(0, 28)}`, at: r3(it.at), dur: r3(it.dur), x: r1(it.x), y: r1(it.y), s: it.s, size: it.size, c: hex(it.c),
        j: it.anchor === "middle" ? 1 : it.anchor === "end" ? 2 : 0, hl: big ? { x0: r1(x0 - 10), x1: r1(x0 + it.w + 10), y: r1(it.y - it.size * 0.3), w: r1(it.size * 0.78) } : null });
    } else {
      const subs = parsePath(it.d); const sp = samplePath(subs, 20); tipPts = sp.pts; box = bbox(sp.all);
      const sh = subs.map((s) => ({ v: s.v.map((p) => [r1(p[0]), r1(p[1])]), i: s.it.map((p) => [r1(p[0]), r1(p[1])]), o: s.ot.map((p) => [r1(p[0]), r1(p[1])]), c: s.closed ? 1 : 0 }));
      const kind = /L[\d. ]+$/.test(it.d) && it.d.split("M").length === 3 ? "arrow" : subs.length > 3 ? "sketch" : "stroke";
      items.push({ k: "p", n: `${String(ii + 1).padStart(3, "0")} ${kind}`, at: r3(it.at), dur: r3(it.dur), sh, c: hex(it.c), w: it.w, fill: it.fill ? hex(it.fill) : null, fo: it.fill ? (it.fo ?? 0.25) : 0,
        dash: it.dash ? it.dash.split(/[ ,]+/).map(Number) : null });
    }
    // marker tip: travel to the item, then follow it
    if (pen.t.length) { const lt = pen.t[pen.t.length - 1]; const hold = Math.max(lt + 0.002, it.at - 0.4); if (hold < it.at - 0.004) { pen.t.push(r3(hold)); pen.p.push(pen.p[pen.p.length - 1]); } }
    tipPts.forEach((p, j) => { pen.t.push(r3(it.at + (it.dur * j) / (tipPts.length - 1))); pen.p.push([r1(p[0]), r1(p[1])]); });
    pen.ct.push(r3(it.at)); pen.c.push(hex(it.c));
    // attention spotlight: one oval around each item (merged when items sit close together in time and space)
    const pad = 90, cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2;
    const rx = Math.max(170, (box[2] - box[0]) / 2 + pad), ry = Math.max(120, (box[3] - box[1]) / 2 + pad);
    spot.push({ t: r3(it.at), x: r1(cx), y: r1(cy), rx: r1(rx), ry: r1(ry) });
  });
  // make pen keyframe times strictly increasing
  for (let k = 1; k < pen.t.length; k++) if (pen.t[k] <= pen.t[k - 1]) pen.t[k] = r3(pen.t[k - 1] + 0.002);
  // recap: open the spotlight to the whole board for the last moments of the page
  spot.push({ t: r3(Math.max(spot[spot.length - 1].t + 0.6, seg.end - 1.2)), x: BW / 2, y: BH / 2, rx: 1500, ry: 900 });
  const cams = (b.cams || []).map((c) => ({ t: r3(c.at), x: c.x, y: c.y, w: c.w }));
  return { id: b.id, name: `${String(bi + 1).padStart(2, "0")} ${b.id}`, inT: r3(inT), outT: r3(outT), segStart: r3(seg.start), segEnd: r3(seg.end), items, pen, spot, cams };
});

// ---------- caption pages (same rules as the Remotion version) ----------
function buildCaptionPages() {
  const out = [];
  D.nar.segments.forEach((s) => {
    let cur = [];
    const flush = () => { if (cur.length) out.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end }); cur = []; };
    s.words.forEach((w) => { cur.push(w); const len = cur.reduce((a, x) => a + x.text.length + 1, 0);
      if (/[.!?:]$/.test(w.text) || (/,$/.test(w.text) && len > 26) || len > 52) flush(); });
    flush();
  });
  return out.map((p, k) => {
    const nx = out[k + 1];
    return { s: p.words.map((w) => w.text).join(" "), in: r3(p.start - 0.08), out: r3(Math.min(p.end + 0.45, nx ? nx.start - 0.08 : 1e9)),
      w: p.words.map((w, j) => [r3(w.start - 0.03), j]) };
  });
}

const DATA = { total: r3(TOTAL), endCard: END_CARD, fps: 24, BW, BH, boardX: BOARD_X, boardY: BOARD_Y, pages, captions: capPages };
const jsx = fs.readFileSync(path.resolve("scripts/ae/wb_template.jsx"), "utf8").replace("/*__DATA__*/null", JSON.stringify(DATA));
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "build_indian_monsoon_whiteboard.jsx"), jsx);
fs.writeFileSync(path.join(outDir, "board_data.json"), JSON.stringify(DATA));
const n = pages.reduce((a, p) => a + p.items.length, 0);
console.log("pages", pages.length, "items", n, "captions", capPages.length, "jsx KB", Math.round(jsx.length / 1024));
