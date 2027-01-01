import React, { createContext, useContext, useMemo } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { clamp01, lerp, rnd } from "../stepwell/theme";

/* 3D kit for the Trieste film. 1 unit = 1 metre. Everything is a pure function of scene time t; nothing uses useFrame.
   The 3D window is a fixed rectangle on the right (VIEW); type lives on the left and never enters it. */
export type V3 = [number, number, number];
export { clamp01, lerp, rnd, mergeGeometries, RoundedBoxGeometry };
export const VIEW = { x: 776, y: 108, w: 952, h: 864 };
export const C = { steel: "#9AA7B2", dark: "#3A444E", hull: "#E9EDF0", navy: "#0B2A45", gas: "#F5A800", water: "#1C9BD6", coral: "#FF5A36", yel: "#FFD60A", mint: "#00B894", iron: "#59626B", acrylic: "#9FE3F5", ink: "#1A1D20" };
const bez = (x1: number, y1: number, x2: number, y2: number) => (x: number) => { x = clamp01(x); let a = 0, b = 1, u = x; for (let i = 0; i < 22; i++) { u = (a + b) / 2; const q = 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u; if (q < x) a = u; else b = u; } return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u; };
const outE = bez(0.16, 1, 0.3, 1), panE = bez(0.65, 0, 0.35, 1);
/** the brief's ease-out, and a symmetric one for camera moves and long travel */
export const eo = (t: number, at: number, d = 1) => (t <= at ? 0 : outE((t - at) / d));
export const io = (t: number, at: number, d = 1) => (t <= at ? 0 : t >= at + d ? 1 : panE((t - at) / d));
export const pulse = (t: number, at: number, d = 1) => { const u = (t - at) / d; return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u); };

/* ── camera: keys [time, position, look-at, fov]; each leg eases in and out, plus a slow drift so nothing ever freezes ── */
/** optional fifth value: extra turn in radians on the way to this key */
export type Key = [number, V3, V3, number?, number?];
export type Cam = { pos: V3; look: V3; fov: number };
export const camAt = (k: Key[], t: number, drift = 0.02): Cam => {
  let i = 0; while (i < k.length - 1 && t >= k[i + 1][0]) i++; const a = k[i], b = k[Math.min(i + 1, k.length - 1)];
  const u = b === a ? 0 : clamp01((t - a[0]) / (b[0] - a[0])), e = panE(u), mx = (p: V3, q: V3) => p.map((v, j) => lerp(v, q[j], e)) as V3, look = mx(a[2], b[2]);
  const A = new THREE.Vector3(...a[1]).sub(new THREE.Vector3(...a[2])), B = new THREE.Vector3(...b[1]).sub(new THREE.Vector3(...b[2])), sa = new THREE.Spherical().setFromVector3(A), sb = new THREE.Spherical().setFromVector3(B); // move on an arc, not a chord
  let dth = sb.theta - sa.theta; if (dth > Math.PI) dth -= 2 * Math.PI; if (dth < -Math.PI) dth += 2 * Math.PI;
  const s = new THREE.Spherical(Math.exp(lerp(Math.log(sa.radius), Math.log(sb.radius), e)), lerp(sa.phi, sb.phi, e) + Math.sin(t * 0.31) * drift * 0.5, sa.theta + (dth + (b[4] ?? 0)) * e + Math.sin(t * 0.23 + 1) * drift), v = new THREE.Vector3().setFromSpherical(s);
  return { pos: [v.x + look[0], v.y + look[1], v.z + look[2]], look, fov: lerp(a[3] ?? 32, b[3] ?? a[3] ?? 32, e) };
};
const HULL: V3[] = [-8.45, 7.6].flatMap((x) => [2.9, -4.4].flatMap((y) => [1.75, -1.75].map((z): V3 => [x, y > 0 ? 1.9 : y, z]))).concat([[-1.85, 3.9, 0], [0, -4.6, 0]]);
/** wide shots of the whole ship: move the camera back until every corner of the ship is inside the window */
export const fit = (ks: Key[], pad = 26): Key[] => ks.map((k) => { const d = new THREE.Vector3(...k[1]).sub(new THREE.Vector3(...k[2])); if (d.length() < 18.5) return k; for (let i = 0; i < 60; i++) { const pos = d.clone().add(new THREE.Vector3(...k[2])).toArray() as V3; if (HULL.every((p) => { const [x, y] = project({ pos, look: k[2], fov: k[3] ?? 32 }, p); return x > VIEW.x + pad && x < VIEW.x + VIEW.w - pad && y > VIEW.y + pad && y < VIEW.y + VIEW.h - pad; })) return [k[0], pos, k[2], k[3], k[4]]; d.multiplyScalar(1.02); } return k; });
/** screen position (1920×1080 pixels) of a 3D point: the type layer uses this for its leader lines */
export const project = (c: Cam, p: V3): [number, number] => { const m = new THREE.PerspectiveCamera(c.fov, VIEW.w / VIEW.h, 0.1, 400); m.position.set(...c.pos); m.lookAt(...c.look); m.updateMatrixWorld(); m.updateProjectionMatrix(); const v = new THREE.Vector3(...p).project(m); return [VIEW.x + (v.x * 0.5 + 0.5) * VIEW.w, VIEW.y + (0.5 - v.y * 0.5) * VIEW.h]; };

/* ── a white photo studio as the reflection map ── */
let envScene: THREE.Scene | null = null; const envs = new WeakMap<THREE.WebGLRenderer, THREE.Texture>();
const studio = (gl: THREE.WebGLRenderer) => { let e = envs.get(gl); if (e) return e;
  if (!envScene) { envScene = new THREE.Scene(); envScene.background = new THREE.Color("#AEB9C3"); const q = (w: number, h: number, p: V3, c: string, k: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); envScene!.add(m); }; q(9, 9, [0, 9, 0], "#FFFFFF", 5); q(3, 9, [-9, 2, 4], "#FFFFFF", 6); q(2.4, 9, [8, 2, 6], "#EAF6FF", 4); q(14, 3, [0, 1, -10], "#FFFFFF", 2.2); q(1.2, 10, [3, 1, 10], "#FFFFFF", 4); q(20, 20, [0, -7, 0], "#DDE2E6", 1); q(5, 7, [10, 0, -4], "#39444F", 1); q(4, 7, [-9, -1, -5], "#39444F", 1); }
  const p = new THREE.PMREMGenerator(gl); e = p.fromScene(envScene, 0.02).texture; p.dispose(); envs.set(gl, e); return e; };
const Rig: React.FC<{ cam: Cam; envI: number }> = ({ cam, envI }) => { const s = useThree(), c = s.camera as THREE.PerspectiveCamera; c.fov = cam.fov; c.near = 0.1; c.far = 400; c.position.set(...cam.pos); c.lookAt(...cam.look); c.updateProjectionMatrix(); c.updateMatrixWorld(); s.scene.environment = studio(s.gl); s.scene.environmentIntensity = envI; s.gl.localClippingEnabled = true; return null; };
const TC = createContext(0), DC = createContext(99); export const useDist = () => useContext(DC); export const distOf = (c: Cam) => Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]); export const useT = () => useContext(TC);
export const Stage3D: React.FC<{ t: number; cam: Cam; span?: number; target?: V3; env?: number; sun?: number; children: React.ReactNode }> = ({ t, cam, span = 12, target = [0, 0, 0], env = 0.62, sun = 2.3, children }) => {
  const L = useMemo(() => { const l = new THREE.DirectionalLight("#FFFFFF", 1); l.castShadow = true; l.shadow.mapSize.set(1536, 1536); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.03; l.shadow.radius = 5; return l; }, []);
  L.intensity = sun; L.position.set(target[0] - span * 0.7, target[1] + span * 1.6, target[2] + span * 1.0); L.target.position.set(...target); const k = L.shadow.camera; k.left = k.bottom = -span; k.right = k.top = span; k.near = 0.1; k.far = span * 5; k.updateProjectionMatrix();
  return <div style={{ position: "absolute", left: VIEW.x, top: VIEW.y, width: VIEW.w, height: VIEW.h }}>
    <ThreeCanvas width={VIEW.w} height={VIEW.h} shadows="soft" gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.12 }} style={{ background: "transparent" }}>
      <Rig cam={cam} envI={env} /><primitive object={L} /><primitive object={L.target} /><hemisphereLight args={["#FFFFFF", "#CBD3DA", 0.7]} /><TC.Provider value={t}><DC.Provider value={distOf(cam)}>{children}</DC.Provider></TC.Provider>
    </ThreeCanvas></div>;
};

/* ── materials ── */
const tx = (size: number, f: (x: number, y: number) => number) => { const d = new Uint8Array(size * size * 4); for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const i = (y * size + x) * 4, v = f(x, y); d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } const t = new THREE.DataTexture(d, size, size); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; };
let brushT: THREE.Texture; const brush = () => (brushT ??= (() => { const t = tx(256, (x, y) => 150 + 70 * (0.5 * rnd(y, 3) + 0.3 * rnd(Math.floor(x / 40) + y * 7, 5) + 0.2 * rnd(x, y))); t.repeat.set(2, 3); return t; })());
export const steel = (color = C.steel, rough = 0.5, o: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({ color, metalness: 0.85, roughness: rough, roughnessMap: brush(), clearcoat: 0.25, clearcoatRoughness: 0.4, side: THREE.DoubleSide, ...o });
export const paint = (color: string, o: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({ color, metalness: 0.05, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.25, side: THREE.DoubleSide, ...o });
export const glassy = (color: string, opacity = 0.35, o: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({ color, metalness: 0, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, ...o });
export const glow = (color: string, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, toneMapped: false, side: THREE.DoubleSide, depthWrite: opacity >= 1 });

/* ── geometry helpers ── */
export const lathe = (p: [number, number][], seg = 64, a0 = 0, a = Math.PI * 2) => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), seg, a0, a);
export const mg = (a: THREE.BufferGeometry[]) => mergeGeometries(a.map((g) => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!["position", "normal", "uv"].includes(k)) q.deleteAttribute(k); return q; }))!;
export const M: React.FC<{ g: THREE.BufferGeometry; m: THREE.Material; p?: V3; r?: V3; s?: number | V3; cast?: boolean; order?: number; children?: React.ReactNode }> = ({ g, m, p, r, s, cast = true, order, children }) => <mesh geometry={g} material={m} position={p} rotation={r} scale={s} castShadow={cast} receiveShadow={cast} renderOrder={order}>{children}</mesh>;

/* ── soft contact shadow on the white floor: a blurred ellipse, so the page itself stays #FFFFFF ── */
let blobT: THREE.Texture; const blob = () => (blobT ??= (() => { const n = 128, d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = Math.hypot(x / (n - 1) - 0.5, y / (n - 1) - 0.5) * 2, v = Math.pow(clamp01(1 - r), 1.7); d[(y * n + x) * 4 + 3] = 255 * v; d[(y * n + x) * 4] = 26; d[(y * n + x) * 4 + 1] = 34; d[(y * n + x) * 4 + 2] = 46; } const t = new THREE.DataTexture(d, n, n); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })());
export const Shadow: React.FC<{ p: V3; w: number; d: number; o?: number }> = ({ p, w, d, o = 0.42 }) => { const m = useMemo(() => new THREE.MeshBasicMaterial({ map: blob(), transparent: true, depthWrite: false, toneMapped: false }), []); m.opacity = o; return <mesh position={p} rotation={[-Math.PI / 2, 0, 0]} material={m} renderOrder={-5}><planeGeometry args={[w, d]} /></mesh>; };

/* ── force arrow: tip at `to`, coming from direction `dir` ── */
const SH = new THREE.CylinderGeometry(0.055, 0.055, 1, 12).translate(0, -0.5, 0), HD = new THREE.ConeGeometry(0.16, 0.34, 18).translate(0, -0.17, 0), UP = new THREE.Vector3(0, 1, 0);
const arrowM: Record<string, THREE.Material> = {};
export const Arrow: React.FC<{ to: V3; dir: V3; len?: number; c?: string; k?: number; s?: number }> = ({ to, dir, len = 1, c = C.coral, k = 1, s = 1 }) => { const m = (arrowM[c] ??= new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, emissive: c, emissiveIntensity: 0.35 })); if (k <= 0.01) return null; const d = new THREE.Vector3(...dir).normalize(), q = new THREE.Quaternion().setFromUnitVectors(UP, d), L = len * k; return <group position={to} quaternion={q} scale={s}><mesh geometry={HD} material={m} castShadow scale={Math.min(1, k * 1.6)} /><mesh geometry={SH} material={m} castShadow position={[0, -0.3 * Math.min(1, k * 1.6), 0]} scale={[1, Math.max(0.01, L / s - 0.3), 1]} /></group>; };

/** many copies of one shape; `at(i)` returns position, size and optional turn, or null to hide it */
export const Many: React.FC<{ n: number; g: THREE.BufferGeometry; m: THREE.Material; at: (i: number) => [V3, number, V3?] | null; cast?: boolean }> = ({ n, g, m, at, cast = true }) => { const q = useMemo(() => { const I = new THREE.InstancedMesh(g, m, n); I.frustumCulled = false; return I; }, [n, g, m]), o = useMemo(() => new THREE.Object3D(), []); q.castShadow = cast; let c = 0; for (let i = 0; i < n; i++) { const a = at(i); if (!a) continue; o.position.set(...a[0]); o.scale.setScalar(a[1]); o.rotation.set(...(a[2] ?? [0, 0, 0])); o.updateMatrix(); q.setMatrixAt(c++, o.matrix); } q.count = c; q.instanceMatrix.needsUpdate = true; return <primitive object={q} />; };
