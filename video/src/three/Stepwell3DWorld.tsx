import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { useSceneDur } from "../stepwell/theme";
import { BOX, DOME, Dust, Item, Key, PILLAR, Pool, STATUE, Shafts, Sky, Stage3D, V3, clamp01, desert, flight, fly, inst, lerp, makeU, people, rnd, stoneMat, trees, wall , ss } from "./kit";

/* A full-scale 7-story stepwell under an open desert surface: a stair corridor running down −z between terraced,
 * sculpted walls, through pillared pavilions, to a deep tank. Ground level is y = 0, one story = 2.6. */
export const S = 7, H = 2.6, RUN = 5.2, LAND = 1.9, STEPS = 9, ZB = -S * RUN - 11;
export const hw = (k: number) => 5.2 + (S - 1 - k) * 0.65;
export const waterYAt = (level: number) => -S * H + level * 7.5;
/** height of the stair surface under z */
export const floorAt = (z: number) => { if (z >= 0) return 0; const k = Math.min(S - 1, Math.floor(-z / RUN)), u = -z - k * RUN; return -k * H - clamp01((u - LAND) / (RUN - LAND)) * H; };
const L = ["#C98A54", "#D39A63", "#C08049"], D = ["#B5733E", "#BD7D48", "#A96A38"], TRIM = "#E0B27C";

const build = (silt: boolean) => {
  const u = makeU(), b: Item[] = [], pil: Item[] = [], st: Item[] = [], dome: Item[] = [], fine: Item[] = [];
  for (let k = 0; k < S; k++) {
    const y1 = -k * H, y0 = y1 - H, w = hw(k), zs = k ? -k * RUN : 1.5, back = ZB - (S - 1 - k) * 0.65, col = k % 2 ? D : L;
    for (const sx of [-1, 1]) {
      b.push(...wall({ axis: "z", from: back, to: zs, fixed: sx * (w + 0.5), y0, y1: y1 - 0.24, depth: 1, colors: col }));
      b.push({ p: [sx * (w + 0.42), y1 - 0.12, (back + zs) / 2], s: [1.12, 0.24, zs - back], c: TRIM, j: 0 }, { p: [sx * (w + 0.44), y0 + 0.12, (back + zs) / 2], s: [1.2, 0.24, zs - back], c: "#A46A3A", j: 0 });
      for (let z = back + 0.3; z < zs; z += 0.52) fine.push({ p: [sx * (w - 0.06), y1 - 0.34, z], s: [0.16, 0.18, 0.26], c: "#CF9A62" }); // dentil frieze
      let i = 0; for (let z = zs - (k ? RUN : 6.7) - 0.9; z > back + 1.2; z -= 2.7, i++) {
        if (i % 3 === 2 && k < S - 1) { b.push(...flight((v) => [sx * (w - 0.31), z + v], y0, H - 0.25, 2.5, 0.62, 7, true, ["#DDA973", "#CF9860"])); continue; }
        fine.push({ p: [sx * (w - 0.02), y0 + 1.22, z], s: [0.12, 1.5, 0.92], c: "#5E3518", j: 0 }, { p: [sx * (w - 0.08), y0 + 2.02, z], s: [0.24, 0.12, 1.3], c: TRIM }, { p: [sx * (w - 0.07), y0 + 2.13, z], s: [0.2, 0.1, 0.8], c: TRIM }, { p: [sx * (w - 0.14), y0 + 0.44, z], s: [0.34, 0.14, 1.16], c: TRIM });
        for (const dz of [-0.56, 0.56]) fine.push({ p: [sx * (w - 0.09), y0 + 1.22, z + dz], s: [0.18, 1.5, 0.13], c: "#D8A871" });
        for (const dz of [-1.35]) pil.push({ p: [sx * (w - 0.04), y0 + 0.05, z + dz], s: [1.3, H - 0.4, 1.7], c: "#B87A48" });
        st.push({ p: [sx * (w - 0.15), y0 + 0.5, z], s: [1.3, 1.4, 1.3], c: "#E2B682", r: [0, -sx * Math.PI / 2, 0] });
      }
    }
    b.push(...wall({ axis: "x", from: -w - 1, to: w + 1, fixed: back - 0.5, y0, y1: y1 - 0.24, depth: 1, colors: ["#A36231", "#AE6D3A", "#9A5A2B"] }), { p: [0, y1 - 0.12, back - 0.42], s: [2 * w + 2, 0.24, 1.12], c: TRIM, j: 0 });
    for (let x = -w + 1.2; x <= w - 1.1; x += (2 * w - 2.4) / Math.round((2 * w - 2.4) / 1.9)) { fine.push({ p: [x, y0 + 1.2, back + 0.02], s: [1, 1.6, 0.12], c: "#4E2A12", j: 0 }, { p: [x, y0 + 2.08, back + 0.1], s: [1.35, 0.14, 0.26], c: TRIM }); st.push({ p: [x, y0 + 0.42, back + 0.16], s: [1.35, 1.5, 1.2], c: "#D9A871" }); pil.push({ p: [x + 0.95, y0 + 0.05, back + 0.1], s: [1.2, H - 0.4, 1.2], c: "#B87A48" }); }
    const z0 = -k * RUN;
    b.push({ p: [0, y1 - 0.5, z0 - LAND / 2 + (k ? 0 : 0.75)], s: [2 * w + 0.1, 1, LAND + (k ? 0 : 1.5)], c: "#D2A069", j: 0 });
    for (let j = 0; j < STEPS; j++) { const dz = (RUN - LAND) / STEPS, y = y1 - ((j + 1) * H) / STEPS; for (const [xc, sw] of [[-0.67, 0.66], [0, 0.66], [0.67, 0.66]]) b.push({ p: [xc * w, y - 0.5, z0 - LAND - (j + 0.5) * dz], s: [sw * w, 1, dz], c: j % 2 ? "#D8A772" : "#CC9A62", j: 0.1 }); fine.push({ p: [0, y - 0.03, z0 - LAND - j * dz - 0.03], s: [2 * w, 0.07, 0.07], c: "#EBC592", j: 0 }); }
  }
  const wb = hw(S - 1); // submerged tank
  for (const sx of [-1, 1]) b.push({ p: [sx * (wb + 0.5), -S * H - 2, ZB / 2 - 18], s: [1, 4, 14], c: "#7C4A26" }); b.push({ p: [0, -S * H - 4, ZB + 5.5], s: [2 * wb, 0.4, 12], c: "#6E4424" });
  // pavilions
  for (const k of [2, 4, 6]) { const z = -k * RUN - LAND / 2; for (let s = k - 1; s >= 0; s--) { const y0 = -(s + 1) * H, w = hw(s);
    for (const f of [-0.92, -0.52, 0.52, 0.92]) for (const dz of [-0.72, 0.72]) pil.push({ p: [f * w, y0, z + dz], s: [1.75, H - 0.42, 1.75], c: "#C08450" });
    for (const sd of [-1, 1]) b.push({ p: [sd * w * 0.7, y0 + H - 0.24, z], s: [w * 0.6, 0.4, 2.05], c: "#B97A45" }, { p: [sd * w * 0.7, y0 + H - 0.01, z], s: [w * 0.62, 0.1, 2.5], c: TRIM, j: 0 }); // side galleries, open nave in the middle
    b.push({ p: [0, y0 + H - 0.22, z], s: [w * 0.82, 0.36, 0.62], c: "#B97A45" }, { p: [0, y0 + H - 0.02, z], s: [w * 0.82, 0.08, 0.8], c: TRIM, j: 0 });
    for (let x = -w + 0.25; x < w; x += 0.5) for (const dz of Math.abs(x) < w * 0.4 ? [-0.34, 0.34] : [-1.06, 1.06]) fine.push({ p: [x, y0 + H - 0.2, z + dz], s: [0.24, 0.24, 0.1], c: "#DDAF7A" });
    if (s < k - 1 || k < 6) for (const sd of [-1, 1]) for (const dz of [1.02]) { fine.push({ p: [sd * w * 0.72, y0 + 0.42, z + dz], s: [w * 0.4, 0.09, 0.14], c: TRIM }); for (let i = 0; i < 7; i++) fine.push({ p: [sd * w * (0.54 + i * 0.06), y0 + 0.2, z + dz], s: [0.1, 0.4, 0.1], c: "#CF9A62" }); }
  } }
  // surface: paving, parapet, chhatris
  const W = hw(0) + 1; for (const sx of [-1, 1]) { b.push(...wall({ axis: "z", from: ZB - 9, to: 7, fixed: sx * (W + 2.5), y0: -0.35, y1: 0.06, depth: 5, colors: ["#CFA06C", "#D8AB78", "#C69561"], courses: 1, len: 2.2 })); b.push({ p: [sx * (W + 0.18), 0.45, (ZB - 4) / 2], s: [0.36, 0.8, -ZB + 4], c: "#C98A54" }, { p: [sx * (W + 0.18), 0.9, (ZB - 4) / 2], s: [0.56, 0.12, -ZB + 4], c: TRIM }); }
  b.push(...wall({ axis: "x", from: -W, to: W, fixed: ZB - 7, y0: -0.35, y1: 0.06, depth: 5, colors: ["#CFA06C", "#D8AB78"], courses: 1, len: 2.2 }), { p: [0, 0.45, ZB - 4.6], s: [2 * W + 0.7, 0.8, 0.36], c: "#C98A54" }, { p: [0, 0.9, ZB - 4.6], s: [2 * W + 0.9, 0.12, 0.56], c: TRIM }, ...wall({ axis: "x", from: -W, to: W, fixed: 4.4, y0: -0.35, y1: 0.05, depth: 6, colors: ["#CFA06C", "#D8AB78"], courses: 1, len: 2.2 }));
  for (const [cx, cz, q] of [[-W - 2.4, 1.6, 1.25], [W + 2.4, 1.6, 1.25], [-W - 2.4, ZB - 6.4, 1.25], [W + 2.4, ZB - 6.4, 1.25], [-W - 2.2, -24, 1], [W + 2.2, -24, 1], [0, ZB - 7.4, 1.8]] as const) { b.push({ p: [cx, 0.25, cz], s: [3.1 * q, 0.5, 3.1 * q], c: "#C08049" }); for (const a of [-1, 1]) for (const c of [-1, 1]) pil.push({ p: [cx + a * 1.05 * q, 0.5, cz + c * 1.05 * q], s: [1.35 * q, 2.3 * q, 1.35 * q], c: "#C98F5B" }); dome.push({ p: [cx, 0.5 + 2.25 * q, cz], s: [1.85 * q, 1.75 * q, 1.85 * q], c: "#E0B27C", j: 0.04 }); }
  const g = new THREE.Group(), m = stoneMat(u); if (silt) u.uStain.value = 0.85;
  g.add(inst(BOX, m, b, 1), inst(BOX, m, fine, 2), inst(PILLAR, m, pil, 3), inst(STATUE, m, st, 4), inst(DOME, m, dome, 5), desert(u, { x: W + 3, z0: ZB - 7, z1: 5 }, -0.1));
  g.add(trees([[-34, 0, 2], [-29, 0, -22], [28, 0, -10], [31, 0, -34], [-26, 0, -48], [36, 0, 8], [-44, 0, -8], [40, 0, -56], [-42, 0, -66], [14, 0, -74], [-12, 0, -80], [52, 0, -24]]));
  return { g, u };
};
const rubble = (u: ReturnType<typeof makeU>, wy: number) => { const it: Item[] = []; for (let i = 0; i < 620; i++) { const z = lerp(-9, ZB + 1, Math.sqrt(rnd(i, 1))), k = Math.min(S - 1, Math.floor(-z / RUN)), big = rnd(i, 4) > 0.9, s = big ? 0.9 : 0.12 + rnd(i, 2) * 0.32, e = Math.pow(rnd(i, 3), 0.6); it.push({ p: [(i % 2 ? 1 : -1) * e * (hw(k) - 0.4), Math.max(floorAt(z), wy) + s * 0.25, z], s: [s * 1.5, s * 0.8, s * 1.1], c: ["#8A6A48", "#6F5A41", "#9A7A54", "#5F513F", "#A98A63"][i % 5], r: [(rnd(i, 7) - 0.5) * 0.8, rnd(i, 5) * 3, (rnd(i, 6) - 0.5) * 0.9] }); }
  const silt: Item[] = []; for (let i = 0; i < 70; i++) { const z = lerp(-14, ZB + 1, rnd(i, 21)), k = Math.min(S - 1, Math.floor(-z / RUN)); silt.push({ p: [(rnd(i, 22) - 0.5) * 2 * (hw(k) - 1), Math.max(floorAt(z), wy) - 0.15, z], s: [3 + rnd(i, 23) * 3, 0.7 + rnd(i, 24) * 0.9, 2.4 + rnd(i, 25) * 2], c: ["#7A6448", "#6B5840", "#86704F"][i % 3] }); }
  const g = new THREE.Group(), m = stoneMat(u, { roughness: 1 }); g.add(inst(BOX, m, it, 11), inst(new THREE.SphereGeometry(0.5, 14, 8), m, silt, 12)); return g; };

export const Stepwell3DWorld: React.FC<{ cameraMode: "plunge" | "orbit" | "ascend" | "silt"; waterLevel?: number; showThermalParticles?: boolean; /** scene-timed camera path; defaults follow cameraMode */ path?: Key[]; sun?: V3; sunset?: boolean; fov?: number; crowd?: boolean; t?: number; quick?: number }> = ({ cameraMode, waterLevel = 0.4, showThermalParticles = false, path, sun, sunset, fov = 52, crowd = true }) => {
  const frame = useCurrentFrame(), { width, height, fps } = useVideoConfig(), dur = useSceneDur(), t = frame / fps, silt = cameraMode === "silt", wy = waterYAt(waterLevel);
  const { g, u } = useMemo(() => build(silt), [silt]);
  const SUN: V3 = sun ?? (silt ? [-16, 34, 10] : [-24, 38, 24]);
  const keys: Key[] = path ?? (cameraMode === "ascend" ? [[0, [0, wy + 1.6, -40], [0, wy + 3, -20]], [dur, [0, 16, 34], [0, -4, -14]]] : cameraMode === "orbit" ? [[0, [-24, 13, 14], [0, -6, -18]], [dur, [24, 13, 10], [0, -6, -18]]] : silt ? [[0, [-3, -5, -10], [2, -12, -30]], [dur, [3, -8, -18], [-1, -15, -40]]] : [[0, [6, 17, 32], [0, 0, -12]], [dur * 0.4, [0, 3, 6], [0, -5, -14]], [dur, [0, wy + 1.5, -36], [0, wy + 0.4, -48]]]);
  const { pos, look } = fly(keys, t);
  u.uTime.value = t; u.uWaterY.value = wy; u.uDeep.value = -17; u.uCaustic.value = silt ? 0 : 1;
  const junk = useMemo(() => (silt ? rubble(u, wy) : null), [silt]);
  const folk = useMemo(() => { if (silt || !crowd) return null; const a: Parameters<typeof people>[0] = []; for (let i = 0; i < 46; i++) { const z = lerp(2, -S * RUN, rnd(i, 31)), y = floorAt(z), k = Math.min(S - 1, Math.max(0, Math.floor(-z / RUN))); if (y < wy + 0.3) continue; const st = z < 0 ? Math.ceil((y + k * H) / (H / STEPS)) * (H / STEPS) - k * H : 0; a.push({ p: [(i % 2 ? 1 : -1) * (0.5 + 0.3 * rnd(i, 32)) * hw(k), Math.min(0, st), z], ry: rnd(i, 33) * 6, pot: rnd(i, 34) > 0.45, h: 1.35 + rnd(i, 35) * 0.25 }); }
    for (let i = 0; i < 10; i++) a.push({ p: [(i % 2 ? 1 : -1) * (12 + rnd(i, 41) * 3), 0.05, 3 - rnd(i, 42) * 40], ry: rnd(i, 43) * 6, pot: i % 3 === 0 }); return people(a); }, [silt, wy > -14]);
  const deep = clamp01((-pos[1] - 2) / 9); // eyes adapt as we leave the glare
  const tw = hw(S - 1) + 0.5;
  return (
    <Stage3D width={width} height={height} pos={pos} look={look} fov={fov} staticShadow exposure={silt ? 1.75 + deep * 1.5 : lerp(0.72, 1.5, deep)} sun={SUN} sunI={silt ? 3.2 : sunset ? 4.6 : 5} sunC={silt ? "#D9C6A6" : sunset ? "#FFB765" : "#FFE4BF"} target={[0, -6, -22]} span={36} hemi={silt ? ["#B9B2A2", "#4A3D30", 1.3] : ["#C9DDF0", "#A8703F", 1.25]} fog={silt ? ["#6E6350", 14, 95] : sunset ? ["#EBAE72", 50, 260] : ["#E6CDAA", 70, 330]} bg="#12161C">
      <Sky sun={SUN} {...(silt ? { zenith: "#77766E", horizon: "#A89A80", glow: "#C9BB9A", low: "#8A7A60" } : sunset ? { zenith: "#3A5F92", horizon: "#FFB066", glow: "#FFD08A", low: "#C98850" } : {})} />
      <primitive object={g} />{junk && <primitive object={junk} />}{folk && <primitive object={folk} />}
      <pointLight position={[0, wy + 2.2, ZB + 6]} intensity={silt ? 0 : 24} distance={20} color="#22C7DE" /><pointLight position={[0, wy + 2.4, -30]} intensity={silt ? 0 : 10} distance={14} color="#22C7DE" />
      <Pool y={wy} w={2 * (tw + 1.3)} d={30} z={ZB + 14.8} t={t} sun={SUN} murky={silt} />
      {!silt && <Shafts cam={pos} t={t} o={0.17} at={[{ p: [-1.5, -7, -18], w: 5, h: 24, rz: 0.42, ry: 0.2 }, { p: [1.5, -9, -28.5], w: 4.5, h: 26, rz: 0.42, ry: 0.1 }, { p: [0.5, -9, -41], w: 6, h: 27, rz: 0.4 }]} />}
      <Dust t={t} box={[[-6, wy + 0.5, ZB + 1], [6, 1, -4]]} color={silt ? "#CDB78F" : "#FFE7B8"} n={silt ? 420 : 260} opacity={silt ? 0.5 : 0.55} />
      {showThermalParticles && <Thermal cam={pos} t={t} wy={wy} />}
    </Stage3D>
  );
};

/** convection: 45 °C surface air sinks down the shaft and spreads out cool over the water */
const Thermal: React.FC<{ t: number; wy: number; cam: V3 }> = ({ t, wy, cam }) => {
  const N = 210, m = useMemo(() => { const q = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 8, 6), new THREE.MeshBasicMaterial({ toneMapped: false }), N * 5); q.frustumCulled = false; return q; }, []), glow = useMemo(() => { const q = new THREE.InstancedMesh(new THREE.SphereGeometry(0.34, 8, 6), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false }), N * 5); q.frustumCulled = false; return q; }, []);
  const O = new THREE.Object3D(), c = new THREE.Color(), hot = new THREE.Color("#FF6A13"), mid = new THREE.Color("#FFC46B"), cold = new THREE.Color("#19D3F0");
  for (let i = 0; i < N; i++) for (let j = 0; j < 5; j++) { const cyc = (t * 0.075 + rnd(i, 51) - j * 0.009 + 1) % 1, a = Math.min(1, cyc / 0.72), out = clamp01((cyc - 0.72) / 0.28), sd = rnd(i, 52) > 0.5 ? 1 : -1, x0 = (rnd(i, 53) - 0.5) * 9, y = lerp(3.5, wy + 0.9 + rnd(i, 55) * 0.8, a * a * 0.5 + a * 0.5), x = lerp(x0, x0 * 0.45, a) + Math.sin(a * 7 + i) * 0.45 + sd * out * 2.6, z = lerp(-12, ZB + 1.5, rnd(i, 54)), s = (1 - j * 0.17) * Math.min(1, cyc * 14, (1 - cyc) * 10); O.position.set(x, y, z); O.scale.setScalar(Math.max(0.001, ss(2, 6, Math.hypot(x - cam[0], y - cam[1], z - cam[2])) * (y < floorAt(z) + 0.2 ? 0.001 : s))); O.updateMatrix(); const n = i * 5 + j; m.setMatrixAt(n, O.matrix); glow.setMatrixAt(n, O.matrix); if (a < 0.5) c.copy(hot).lerp(mid, a * 2 * 0.7); else c.copy(mid).lerp(cold, clamp01((a - 0.5) * 2.4)); m.setColorAt(n, c); glow.setColorAt(n, c); }
  m.instanceMatrix.needsUpdate = glow.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; if (glow.instanceColor) glow.instanceColor.needsUpdate = true;
  return <><primitive object={m} /><primitive object={glow} /></>;
};
