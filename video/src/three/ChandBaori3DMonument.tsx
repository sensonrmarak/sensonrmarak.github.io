import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { useSceneDur } from "../stepwell/theme";
import { BOX, DOME, Dust, Item, Key, PILLAR, Pool, STATUE, Sky, Stage3D, V3, clamp01, desert, flight, fly, inst, makeU, people, rnd, stoneMat, trees, wall } from "./kit";

/* Chand Baori: 13 tiers, three walls of V-shaped double flights, and the pillared royal gallery on the fourth side (+z). */
const N = 13, H = 2.3, LEDGE = 1.32;
const hw = (k: number) => 6.2 + (N - 1 - k) * LEDGE;
export const STEP_COUNT = { n: 0 };
const build = () => {
  const u = makeU(), b: Item[] = [], s: Item[] = [], pil: Item[] = [], dome: Item[] = [], fine: Item[] = [], st: Item[] = [];
  for (let k = 0; k < N; k++) {
    const y1 = -k * H, y0 = y1 - H, w = hw(k), col = k % 2 ? ["#B5733E", "#BD7D48", "#AD6E3B"] : ["#C08049", "#C98A54", "#B97A44"];
    for (const a of [-1, 1]) { b.push(...wall({ axis: "z", from: -w - 0.6, to: w + 0.6, fixed: a * (w + 0.3), y0, y1: y1 - 0.18, depth: 0.6, colors: col, courses: 3, len: 2 }), ...wall({ axis: "x", from: -w, to: w, fixed: a * (w + 0.3), y0, y1: y1 - 0.18, depth: 0.6, colors: col, courses: 3, len: 2 })); b.push({ p: [a * (w + 0.66), y1 - 0.09, 0], s: [1.42, 0.18, 2 * w + 2.7], c: "#E6BE8B", j: 0 }, { p: [0, y1 - 0.09, a * (w + 0.66)], s: [2 * w, 0.18, 1.42], c: "#E6BE8B", j: 0 }); }
    const n = Math.round((2 * w) / 4.15), pitch = (2 * w) / n, e = LEDGE * 0.8, c: [string, string] = ["#E9C494", "#D3A06A"];
    for (let i = 0; i < n; i++) { const m = -w + (i + 0.5) * pitch; for (const f of [flight((v) => [m + v, -w + e / 2], y0, H, pitch * 0.94, e, 6, false, c), flight((v) => [-w + e / 2, m + v], y0, H, pitch * 0.94, e, 6, true, c), flight((v) => [w - e / 2, m + v], y0, H, pitch * 0.94, e, 6, true, c)]) s.push(...f); for (const [x, z, r] of [[m, -w + 0.02, 0]] as const) fine.push({ p: [x + pitch / 2, y0 + 0.85, z], s: [0.7, 1.3, 0.1], c: "#4E2A12", r: [0, r, 0], j: 0 }); }
  }
  STEP_COUNT.n = s.length;
  // royal gallery: three pillared storeys over the +z wall, with domes
  const W0 = hw(0); for (let f = 0; f < 5; f++) { const y0 = 5.2 - f * 2.9, z = W0 + 1.8 - Math.max(0, f - 1) * 1.5, w = 9.5 + (f > 1 ? 1.2 : 0); b.push({ p: [0, y0 - 0.15, z + 1.4], s: [2 * w + 1.6, 0.3, 4.6], c: "#D9A871", j: 0 }, { p: [0, y0 + 1.4, z + 3.2], s: [2 * w, 2.8, 0.4], c: "#7E4B28" }); for (let x = -w; x <= w + 0.01; x += w / 5) { pil.push({ p: [x, y0, z - 0.5], s: [1.8, 2.6, 1.8], c: "#CB9159" }, { p: [x, y0, z + 1.5], s: [1.6, 2.6, 1.6], c: "#B87A48" }); if (x < w - 0.1) { fine.push({ p: [x + w / 10, y0 + 0.35, z - 0.75], s: [w / 5 - 0.5, 0.7, 0.12], c: "#DDAF7A" }); st.push({ p: [x + w / 10, y0 + 0.2, z + 2.85], s: [1.7, 2, 1.3], c: "#E2B682", r: [0, Math.PI, 0] }); } } b.push({ p: [0, y0 + 2.65, z + 0.4], s: [2 * w + 2.4, 0.22, 3.4], c: "#E6BE8B", j: 0 }); }
  for (const x of [-7.6, 0, 7.6]) { const q = x ? 1.1 : 1.7; for (const a of [-1, 1]) for (const c of [-1, 1]) pil.push({ p: [x + a * 1.05 * q, 7.98, W0 + 2.6 + c * 1.05 * q], s: [1.35 * q, 2.2 * q, 1.35 * q], c: "#CB9159" }); dome.push({ p: [x, 7.95 + 2.15 * q, W0 + 2.6], s: [1.85 * q, 1.75 * q, 1.85 * q], c: "#E0B27C" }); }
  // rim: paving, parapet, colonnade
  const R = W0 + 1.3; for (const a of [-1, 1]) { b.push(...wall({ axis: "z", from: -R - 6, to: R + 6, fixed: a * (R + 3), y0: -0.4, y1: 0.02, depth: 6, colors: ["#CFA06C", "#D8AB78", "#C69561"], courses: 1, len: 3 }), ...wall({ axis: "x", from: -R, to: R, fixed: a * (R + 3), y0: -0.4, y1: 0.02, depth: 6, colors: ["#CFA06C", "#D8AB78"], courses: 1, len: 3 })); for (let v = -R; v <= R; v += 1.15) { pil.push({ p: [a * (R + 0.35), 0, v], s: [1, 0.95, 1], c: "#C98F5B" }); if (a < 0) pil.push({ p: [v, 0, -R - 0.35], s: [1, 0.95, 1], c: "#C98F5B" }); } b.push({ p: [a * (R + 0.35), 1.02, 0], s: [0.42, 0.16, 2 * R + 0.7], c: "#E6BE8B", j: 0 }); }
  b.push({ p: [0, 1.02, -R - 0.35], s: [2 * R + 0.7, 0.16, 0.42], c: "#E6BE8B", j: 0 });
  const g = new THREE.Group(), m = stoneMat(u); g.add(inst(BOX, m, b, 1), inst(BOX, m, s, 2), inst(BOX, m, fine, 3), inst(PILLAR, m, pil, 4), inst(DOME, m, dome, 5), inst(STATUE, m, st, 6), desert(u, { x: R + 5, z0: -R - 5, z1: R + 5 }, -0.1), trees([[-40, 0, -20], [-36, 0, 18], [42, 0, -12], [38, 0, 26], [-14, 0, -46], [18, 0, -44], [50, 0, 6], [-52, 0, 2]]));
  const f: Parameters<typeof people>[0] = []; for (let i = 0; i < 34; i++) { const k = Math.floor(rnd(i, 1) * 11), w = hw(k), v = (rnd(i, 2) - 0.5) * 1.7 * w, q = i % 3; f.push({ p: q === 0 ? [v, -k * H, -w - 0.75] : [(q === 1 ? -1 : 1) * (w + 0.75), -k * H, v], ry: rnd(i, 4) * 6, pot: i % 2 === 0, h: 1.4 }); } g.add(people(f, 8));
  return { g, u };
};
export const ChandBaori3DMonument: React.FC<{ path?: Key[]; fov?: number; light?: number; children?: React.ReactNode }> = ({ path, fov = 50, light = 1, children }) => {
  const frame = useCurrentFrame(), { width, height, fps } = useVideoConfig(), dur = useSceneDur(), t = frame / fps, { g, u } = useMemo(build, []), wy = -N * H + 1.4, SUN: V3 = [-30, 42, 28];
  u.uWaterY.value = wy; u.uTime.value = t; u.uDeep.value = -30; u.uCaustic.value = 1;
  const { pos, look } = fly(path ?? [[0, [0, -24, 9], [0, -14, -18]], [dur, [26, 26, 40], [0, -12, -4]]], t), deep = clamp01((-pos[1] - 6) / 16);
  return <Stage3D width={width} height={height} pos={pos} look={look} fov={fov} staticShadow exposure={(0.74 + deep * 0.5) * light} sun={SUN} sunI={5} sunC="#FFE4BF" target={[0, -12, 0]} span={46} hemi={["#C9DDF0", "#A8703F", 1.5]} fog={["#E6CDAA", 90, 360]}>
    <Sky sun={SUN} /><primitive object={g} /><pointLight position={[0, wy + 3, 0]} intensity={40} distance={20} color="#19C9C0" />
    <Pool y={wy} w={2 * hw(N - 1) + 0.4} d={2 * hw(N - 1) + 0.4} t={t} sun={SUN} color="#067F74" res={0.4} /><Dust t={t} box={[[-16, -28, -16], [16, 0, 16]]} n={300} size={0.09} opacity={0.45} />{children}</Stage3D>;
};
