import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { useSceneDur } from "../stepwell/theme";
import { BOX, DOME, Item, Key, PILLAR, Pool, STATUE, Sky, Stage3D, V3, clamp01, flight, fly, inst, lerp, makeU, people, rnd, ss, stoneMat, trees, wall } from "./kit";

/* A block of desert sawn open through the middle of a stepwell. Front cut face is z = 0; ground is y = 0; 7 tiers of 2.6. */
const T = 7, H = 2.6, X = 23, D = 17, BOT = -24;
const hw = (k: number) => 11 - k * 1.15, dp = (k: number) => 12.4 - k * 1.2;
export const DRY = -16.2, WET = -4.6; // water table: end of the dry months ↔ after the monsoon
const STRATA = ["#C9995F", "#BE8C55", "#A87348", "#97623B", "#855333", "#6F442B", "#5F3B27"];

const build = () => {
  const u = makeU(), soil: Item[] = [], b: Item[] = [], st: Item[] = [], pil: Item[] = [], dome: Item[] = [], rocks: Item[] = [];
  for (let k = 0; k <= T; k++) {
    const y1 = -k * H, y0 = k === T ? BOT : y1 - H, w = k === T ? 0 : hw(k), d = k === T ? 0 : dp(k), n = 2, h = (y1 - y0) / n;
    for (let r = 0; r < n; r++) { const y = y1 - (r + 0.5) * h, c = STRATA[Math.min(6, k)]; if (k === T) { soil.push({ p: [0, y, -D / 2], s: [2 * X, h, D], c, j: 0.08 }); continue; } for (const s of [-1, 1]) soil.push({ p: [s * (X + w + 0.5) / 2, y, -D / 2], s: [X - w - 0.5, h, D], c, j: 0.08 }); soil.push({ p: [0, y, -(D + d + 0.5) / 2], s: [2 * w + 1, h, D - d - 0.5], c, j: 0.08 }); }
    if (k === T) continue;
    const col = k % 2 ? ["#B5733E", "#BD7D48", "#A96A38"] : ["#C98A54", "#D39A63", "#C08049"];
    for (const s of [-1, 1]) { b.push(...wall({ axis: "z", from: -d, to: 0, fixed: s * (w + 0.25), y0, y1: y1 - 0.2, depth: 0.5, colors: col, len: 1.3 }), { p: [s * (w + 0.6), y1 - 0.1, -d / 2 - 0.2], s: [1.3, 0.2, d + 0.4], c: "#E6BC88", j: 0 }); if (k) for (let z = -1.9; z > -d + 1.2; z -= 3.6) b.push(...flight((v) => [s * (w + 0.55 - 1.15 + 0.05), z + v], y0, H, 3.2, 1.1, 7, true, ["#DDA973", "#CF9860"])); }
    b.push(...wall({ axis: "x", from: -w - 0.5, to: w + 0.5, fixed: -d - 0.25, y0, y1: y1 - 0.2, depth: 0.5, colors: col, len: 1.3 }), { p: [0, y1 - 0.1, -d - 0.6], s: [2 * w + 1, 0.2, 1.3], c: "#E6BC88", j: 0 });
    const m = Math.max(1, Math.floor((2 * w - 1) / 3.7)); for (let i = 0; i < m; i++) b.push(...flight((v) => [(i - (m - 1) / 2) * 3.7 + v, -d + 0.55], y0, H, 3.2, 1.1, 7, false, ["#DDA973", "#CF9860"]));
  }
  b.push({ p: [0, -T * H + 0.05, -2.6], s: [2 * hw(T - 1), 0.1, 5.2], c: "#7A4A28" });
  for (let i = 0; i < 260; i++) { const x = (rnd(i, 1) - 0.5) * 2 * X, y = BOT + rnd(i, 2) * (-BOT - 1), k = Math.min(T - 1, Math.floor(-y / H)); if (Math.abs(x) < hw(k) + 1.2 && y > -T * H - 0.6) continue; const s = 0.15 + Math.pow(rnd(i, 3), 3) * 0.95; rocks.push({ p: [x, y, 0], s: [s * 1.4, s, 0.24], c: ["#8D7A66", "#B59A7A", "#6B5444", "#A5805A"][i % 4], r: [0, 0, rnd(i, 4) * 3] }); }
  for (const s of [-1, 1]) { dome.push({ p: [s * 13.6, 2.7, -14], s: [1.9, 1.8, 1.9], c: "#E0B27C" }); for (const a of [-1, 1]) for (const c of [-1, 1]) pil.push({ p: [s * 13.6 + a * 1.1, 0, -14 + c * 1.1], s: [1.4, 2.7, 1.4], c: "#C98F5B" }); }
  const g = new THREE.Group(), m = stoneMat(u), sm = stoneMat(u, { roughness: 1 }, 0.09, 2.5); u.uStain.value = 0.25;
  g.add(inst(BOX, sm, soil, 1), inst(BOX, m, b, 2), inst(PILLAR, m, pil, 3), inst(DOME, m, dome, 4), inst(STATUE, m, st, 5), inst(new THREE.IcosahedronGeometry(0.5, 1), sm, rocks, 6));
  g.add(trees([[-19, 0, -13], [19.5, 0, -14.5], [-8, 0, -15.4], [7, 0, -15.6], [21, 0, -6]]));
  return { g, u };
};
const emis = (c: string, i = 1.6) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.4 });

/** glowing 3D force arrow from a to b */
const Arrow: React.FC<{ a: V3; b: V3; c: string; o: number; r?: number }> = ({ a, b, c, o, r = 0.26 }) => {
  if (o <= 0.02) return null; const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), v = B.clone().sub(A), L = v.length() * o, q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()), hd = Math.min(1.35, L * 0.5);
  return <group position={a} quaternion={q}><mesh position={[0, (L - hd) / 2, 0]} castShadow><cylinderGeometry args={[r, r, L - hd, 16]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.22} roughness={0.35} /></mesh><mesh position={[0, L - hd / 2, 0]} castShadow><coneGeometry args={[r * 2.4, hd, 20]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.22} roughness={0.35} /></mesh>
    <mesh position={[0, L / 2, 0]}><cylinderGeometry args={[r * 2.6, r * 2.6, L * 1.05, 16]} /><meshBasicMaterial color={c} transparent opacity={0.13} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh></group>;
};
const O = new THREE.Object3D();
/** instanced points moved every frame by fn(i) → [x, y, z, sx, sy, sz] */
const Swarm: React.FC<{ n: number; geo: THREE.BufferGeometry; mat: THREE.Material; fn: (i: number) => number[] }> = ({ n, geo, mat, fn }) => {
  const m = useMemo(() => { const q = new THREE.InstancedMesh(geo, mat, n); q.frustumCulled = false; return q; }, [n]); for (let i = 0; i < n; i++) { const a = fn(i); O.position.set(a[0], a[1], a[2]); O.rotation.set(0, 0, a[6] ?? 0); O.scale.set(a[3], a[4], a[5]); O.updateMatrix(); m.setMatrixAt(i, O.matrix); } m.instanceMatrix.needsUpdate = true; return <primitive object={m} />;
};

export const AquiferCutaway3D: React.FC<{
  showSeismicVectors?: boolean; showWatershedRecharge?: boolean; showStepMarkers?: boolean; /** water-table height, −24…0 */ waterY?: number; rain?: number; path?: Key[];
  /** scene-time cues (s) */ at?: { soil?: number; lattice?: number; out?: number; quake?: number; channel?: number; basin?: number; shaft?: number; perc?: number; village?: number };
}> = ({ showSeismicVectors, showWatershedRecharge, showStepMarkers, waterY, rain = 0, path, at = {} }) => {
  const frame = useCurrentFrame(), { width, height, fps } = useVideoConfig(), dur = useSceneDur(), t = frame / fps, on = (a?: number, l = 0.9) => (a === undefined ? 1 : ss(a, a + l, t));
  const { g, u } = useMemo(build, []), wy = waterY ?? lerp(DRY, WET, 0.5 + 0.5 * Math.sin(t * 0.5));
  u.uWaterY.value = wy; u.uTime.value = t; u.uDeep.value = -22; u.uCaustic.value = 0.9;
  const SUN: V3 = [-16, 26, 24], { pos, look } = fly(path ?? [[0, [-20, 9, 34], [0, -8, -5]], [dur, [20, 6, 32], [0, -9, -5]]], t);
  const q = showSeismicVectors && at.quake !== undefined ? on(at.quake, 0.5) : 0, shx = q * Math.sin(t * 41) * 0.13, shy = q * Math.sin(t * 33) * 0.07;
  const M = useMemo(() => ({ drop: new THREE.MeshBasicMaterial({ color: "#A9DDF2", transparent: true, opacity: 0.55, depthWrite: false }), seep: emis("#22C9EE", 1.4), mud: new THREE.MeshStandardMaterial({ color: "#7A5632" }), flow: emis("#1FB2E6", 0.9), sph: new THREE.SphereGeometry(1, 8, 6), cloud: new THREE.MeshStandardMaterial({ color: "#59636E", roughness: 1, transparent: true, opacity: 0.95 }) }), []); M.cloud.opacity = 0.95 * rain;
  const act = Math.max(1, Math.min(T - 1, Math.floor(-wy / H)));
  const folk = 14, lat = showSeismicVectors ? on(at.lattice, 2.4) : 0;
  const lattice = useMemo(() => { if (!showSeismicVectors) return null; const m = stoneMat(u, { emissive: "#0B5E45", emissiveIntensity: 0.25 }); return Array.from({ length: T }, (_, k) => { const y0 = -(k + 1) * H, w = hw(k) - (k ? 1.1 : 0), p: Item[] = [], bm: Item[] = []; for (const z of [-0.6, -3.6]) { for (const f of [-0.86, -0.43, 0, 0.43, 0.86]) p.push({ p: [f * w, y0, z], s: [1.7, H - 0.3, 1.7], c: "#D9A067" }); bm.push({ p: [0, y0 + H - 0.16, z], s: [2 * hw(k), 0.32, 0.5], c: "#E6BC88" }); } for (const f of [-0.86, -0.43, 0, 0.43, 0.86]) bm.push({ p: [f * w, y0 + H - 0.16, -2.1], s: [0.4, 0.28, 3], c: "#D9A871" }); const q = new THREE.Group(); q.add(inst(PILLAR, m, p, k), inst(BOX, m, bm, k + 9)); return q; }); }, []);
  const rc = showWatershedRecharge, ch = rc ? on(at.channel, 1.4) : 0, ba = rc ? on(at.basin) : 0, sf = rc ? on(at.shaft) : 0, pc = rc ? on(at.perc) : 0, vi = rc ? on(at.village) : 0;
  const homes = useMemo(() => { const w: Item[] = [], r: Item[] = []; const at: V3[] = rc ? [[-19.2, 0, -5], [19.2, 0, -5], [-15.5, 0, -9.5], [16, 0, -9.6]] : [[-18.6, 0, -6.5], [18, 0, -8.5], [-15, 0, -10.6]]; at.forEach((p) => { w.push({ p: [p[0], 1, p[2]], s: [2.9, 2, 2.6], c: "#D9A873" }, { p: [p[0], 0.75, p[2] + 1.33], s: [0.75, 1.5, 0.08], c: "#3B2414" }); r.push({ p: [p[0], 2.6, p[2]], s: [2.6, 1.4, 2.4], c: "#8F5A32", r: [0, Math.PI / 4, 0] }); }); const q = new THREE.Group(), m = stoneMat(u); q.add(inst(BOX, m, w), inst(new THREE.ConeGeometry(1, 1, 4), m, r)); return q; }, []);
  const band = (x0: number, x1: number, y0: number, y1: number, z: number, c: string, o: number, key: React.Key) => y1 - y0 > 0.01 && <mesh key={key} position={[(x0 + x1) / 2, (y0 + y1) / 2, z]} renderOrder={3}><planeGeometry args={[Math.abs(x1 - x0), y1 - y0]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.28} transparent opacity={o} depthWrite={false} roughness={0.25} /></mesh>;
  return (
    <Stage3D width={width} height={height} pos={[pos[0] + shx, pos[1] + shy, pos[2]]} look={look} fov={44} exposure={lerp(1.05, 0.85, rain)} sun={SUN} sunI={lerp(4.4, 1.7, rain)} sunC="#FFE2BC" target={[0, -8, -6]} span={31} hemi={["#C4D6E8", "#6E4E36", lerp(1.25, 1.5, rain)]} fog={["#12161C", 55, 130]}>
      <Sky sun={[-30, 10, -60]} zenith="#0A0D11" horizon="#2B3642" glow="#6B4A24" low="#0D1014" />
      <group position={[shx * 2, shy, 0]}>
        <primitive object={g} /><primitive object={homes} />
        <Pool y={wy} w={22.6} d={12.6} z={-6.32} t={t} sun={SUN} res={0.4} color="#067F92" />
        {/* groundwater glowing through the cut face: the soil band and the body of water in the well */}
        {Array.from({ length: T }, (_, k) => { const y1 = Math.min(wy, -k * H), y0 = -(k + 1) * H; return y1 > y0 && <React.Fragment key={k}>{band(-hw(k), hw(k), y0, y1, 0.03, "#0C9FBC", 0.62, "a")}{band(-X, -hw(k), y0, y1, 0.14, "#1391B5", 0.42, "b")}{band(hw(k), X, y0, y1, 0.14, "#1391B5", 0.42, "c")}</React.Fragment>; })}
        {band(-X, X, BOT, -T * H, 0.14, "#1391B5", 0.42, "d")}
        <mesh position={[X + 0.03, (BOT + wy) / 2, -D / 2]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[D, wy - BOT]} /><meshStandardMaterial color="#1391B5" emissive="#1391B5" emissiveIntensity={0.2} transparent opacity={0.4} depthWrite={false} /></mesh>
        <mesh position={[-X - 0.03, (BOT + wy) / 2, -D / 2]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[D, wy - BOT]} /><meshStandardMaterial color="#1391B5" emissive="#1391B5" emissiveIntensity={0.2} transparent opacity={0.4} depthWrite={false} /></mesh>
        <mesh position={[0, wy, 0.18]}><boxGeometry args={[2 * X, 0.09, 0.06]} /><meshBasicMaterial color="#7FF0FF" /></mesh>
        <pointLight position={[0, wy + 2, -3]} intensity={16} distance={12} color="#22C7DE" />
        {/* monsoon */}
        {rain > 0.02 && <><Swarm n={620} geo={BOX} mat={M.drop} fn={(i) => { const v = (t * 1.5 + rnd(i, 1)) % 1, k = rnd(i, 4) < rain ? 1 : 0; return [(rnd(i, 2) - 0.5) * 46 - v * 1.6, 15 - v * 15.2, -rnd(i, 3) * 17, 0.035 * k, 1.5 * k, 0.035 * k, -0.1]; }} />
          <Swarm n={46} geo={M.sph} mat={M.cloud} fn={(i) => { const s = (2.4 + rnd(i, 6) * 2.6) * ss(0, 0.8, rain); return [(rnd(i, 7) - 0.5) * 46 + Math.sin(t * 0.2 + i) * 0.8, 15.4 + rnd(i, 8) * 2.2, -1 - rnd(i, 9) * 16, s * 1.4, s * 0.62, s]; }} /></>}
        {(rain > 0.02 || pc > 0) && !rc && <Swarm n={190} geo={M.sph} mat={M.seep} fn={(i) => { const v = (t * 0.16 + rnd(i, 11)) % 1, x = (i % 2 ? 1 : -1) * (12.2 + rnd(i, 12) * 10.4), s = 0.075 * rain * Math.min(1, v * 8, (1 - v) * 8); return [x + Math.sin(v * 12 + i) * 0.15, lerp(-0.2, wy, v), 0.2, s, s * 1.9, s]; }} />}
        {/* the terrace that meets the water */}
        {showStepMarkers && Array.from({ length: T - 1 }, (_, j) => { const k = j + 1, a = k === act ? 1 : k < act ? 0.16 : 0, w = hw(k), d = dp(k), y = -k * H + 0.07, I = a * (1.5 + 0.6 * Math.sin(t * 4)); return a > 0 && <group key={k}>{[[[-w - 0.55, y, -d / 2], [0.95, 0.06, d]], [[w + 0.55, y, -d / 2], [0.95, 0.06, d]], [[0, y, -d - 0.5], [2 * w + 2, 0.06, 0.95]]].map(([p, s], i) => <mesh key={i} position={p as V3}><boxGeometry args={s as V3} /><meshStandardMaterial color="#FF9A1F" emissive="#FF8A00" emissiveIntensity={I} transparent opacity={0.4 + a * 0.6} /></mesh>)}{k === act && [-1, 1].map((s) => <pointLight key={s} position={[s * (w - 1.6), y + 1.3, -3]} intensity={7} distance={7} color="#FFB640" />)}</group>; })}
        {showStepMarkers && <Folk n={folk} wy={wy} t={t} />}
        {/* lateral soil pressure vs stone lattice */}
        {lattice?.map((o, k) => { const p = clamp01(lat * T - (T - 1 - k)); return p > 0 && <primitive key={k} object={o} scale={[1, 1, 1]} position={[0, (1 - p) * -1.2, (1 - p) * 5]} />; })}
        {showSeismicVectors && [0, 1, 2, 3, 4].map((i) => { const y = -1.9 - i * 2.75, k = Math.min(T - 1, Math.floor(-y / H)), w = hw(k), len = 3.4 + i * 0.95, pu = 0.3 * Math.sin(t * 4 + i), o1 = on((at.soil ?? 0) + i * 0.18, 0.5), o2 = on((at.out ?? 99) + i * 0.15, 0.5); return <React.Fragment key={i}>{[-1, 1].map((s) => <React.Fragment key={s}><Arrow a={[s * (w + len + 0.8 + pu), y, 1]} b={[s * (w + 0.7 + pu), y, 1]} c="#E01818" o={o1} r={0.2 + i * 0.04} /><Arrow a={[s * w * 0.12, y - 0.9, 1.1]} b={[s * (w - 0.35 + pu * 0.4), y - 0.9, 1.1]} c="#00A566" o={o2} r={0.24} /></React.Fragment>)}</React.Fragment>; })}
        {q > 0 && [0, 1, 2].map((i) => { const v = ((t - at.quake!) * 0.55 + i / 3) % 1; return <mesh key={i} position={[0, BOT + 1, 0.6]} scale={2 + v * 24}><torusGeometry args={[1, 0.012, 8, 80, Math.PI]} /><meshBasicMaterial color="#FFC24A" transparent opacity={(1 - v) * q} /></mesh>; })}
        {/* watershed: channel → silt basin → shaft → aquifer → village well */}
        {rc && [-1, 1].map((s) => <group key={s}>
          {ch > 0 && <>{[-0.55, 0.55].map((dz) => <mesh key={dz} position={[s * (22.6 - 5.4 * ch), 0.22, -2.2 + dz]} castShadow><boxGeometry args={[10.8 * ch, 0.44, 0.22]} /><meshStandardMaterial color="#C98A54" roughness={0.8} /></mesh>)}<mesh position={[s * (22.6 - 5.4 * ch), 0.16, -2.2]}><boxGeometry args={[10.8 * ch, 0.16, 0.9]} /><meshStandardMaterial color="#8A6A3C" roughness={0.25} /></mesh>
            <Swarm n={26} geo={BOX} mat={M.flow} fn={(i) => { const v = (t * 0.33 + i / 26) % 1; return [s * lerp(22.6, 12, v), 0.27, -2.2 + (rnd(i, 3) - 0.5) * 0.6, v < ch ? 0.5 : 0, 0.05, 0.1]; }} /></>}
          {ba > 0 && <group position={[s * 14.1, 0, -1.7]} scale={[1, Math.max(0.01, ba), 1]}>{[[0, 0.9, -1.65, 3.8, 1.8, 0.3], [-1.8, 0.9, 0, 0.3, 1.8, 3.3], [1.8, 0.9, 0, 0.3, 1.8, 3.3]].map((a, i) => <mesh key={i} position={[a[0], a[1], a[2]]} castShadow receiveShadow><boxGeometry args={[a[3], a[4], a[5]]} /><meshStandardMaterial color="#D39A63" roughness={0.8} /></mesh>)}<mesh position={[0, 0.25, 0]}><boxGeometry args={[3.3, 0.5, 3.2]} /><meshStandardMaterial color="#6B4A2B" roughness={1} /></mesh><mesh position={[0, 1, 0]}><boxGeometry args={[3.3, 1, 3.2]} /><meshStandardMaterial color="#38BDE0" emissive="#0E86A8" emissiveIntensity={0.4} transparent opacity={0.5} depthWrite={false} /></mesh>
            <Swarm n={46} geo={M.sph} mat={M.mud} fn={(i) => { const v = (t * 0.28 + rnd(i, 1)) % 1; return [(rnd(i, 2) - 0.5) * 3, lerp(1.45, 0.5, v), (rnd(i, 3) - 0.5) * 2.9, 0.07, 0.07, 0.07]; }} /></group>}
          {sf > 0 && <Swarm n={70} geo={M.sph} mat={M.flow} fn={(i) => { const v = (t * 0.55 + rnd(i, 5)) % 1, k = sf * 0.11; return [s * (11.2 - v * 2.6), lerp(0.4, wy, v * v), -2.2 + (rnd(i, 6) - 0.5) * 0.8, k, k * 2.4, k]; }} />}
          {pc > 0 && [0, 1, 2].map((i) => { const y = Math.min(wy - 1.3, -8) - i * 3, k = Math.min(T - 1, Math.floor(-y / H)), w = Math.max(3.4, hw(k)), v = (t * 0.45 + i * 0.27) % 1; return <Arrow key={i} a={[s * (w + 0.3 + v * 2.4), y, 0.9]} b={[s * (w + 3.4 + v * 2.4), y, 0.9]} c="#22D3EE" o={pc * Math.min(1, v * 5) * (v > 0.85 ? (1 - v) / 0.15 : 1)} r={0.2} />; })}
          {vi > 0 && <group><mesh position={[s * 19, -9.6, 0.16]}><planeGeometry args={[1.7 * vi, 19.2]} /><meshBasicMaterial color="#1B1108" /></mesh>{band(s * 19 - 0.8 * vi, s * 19 + 0.8 * vi, -19, wy, 0.2, "#22C3E6", 0.95, "w")}<mesh position={[s * 19, 0.35, -0.9]} castShadow><cylinderGeometry args={[1.15, 1.25, 0.7, 20]} /><meshStandardMaterial color="#C98A54" /></mesh><mesh position={[s * 19, 0.72, -0.9]}><cylinderGeometry args={[0.85, 0.85, 0.04, 20]} /><meshStandardMaterial color="#22C3E6" emissive="#1193B5" emissiveIntensity={0.7} /></mesh></group>}
        </group>)}
      </group>
    </Stage3D>
  );
};
/** villagers walking down the terraces after the falling water */
const Folk: React.FC<{ n: number; wy: number; t: number }> = ({ n, wy, t }) => {
  const g = useMemo(() => Array.from({ length: n }, (_, i) => people([{ p: [0, 0, 0], pot: i % 3 !== 1, h: 1.45 }], i + 3)), [n]);
  return <>{g.map((o, i) => { const s = i % 2 ? 1 : -1, f = Math.min(T - 1.02, Math.max(0, -wy / H - 0.12 - (i % 7 > 3 ? 1.1 : 0) - rnd(i, 3) * 0.35)), k = Math.floor(f), fr = ss(0.3, 0.9, f - k), y = -H * (k + fr), x = s * (lerp(hw(k), hw(Math.min(T - 1, k + 1)), fr) + 0.45); return <primitive key={i} object={o} position={[x, y + Math.abs(Math.sin(t * 5 + i)) * 0.05, -0.9 - ((i * 1.37) % 5.2)]} rotation={[0, s * (Math.PI / 2) + Math.sin(t + i) * 0.4, Math.sin(t * 5 + i) * 0.03]} />; })}</>;
};
