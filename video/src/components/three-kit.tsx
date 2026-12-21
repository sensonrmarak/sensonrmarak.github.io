import React from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { rnd } from "../stepwell/theme";

/* Shared kit for the procedural stone models: instanced masonry, a frame-driven camera, sun + shadows.
 * Nothing here uses useFrame(): every pose is a pure function of the props, so renders are deterministic. */
export type Box = { p: [number, number, number]; s: [number, number, number]; c: string; ry?: number; rz?: number; j?: number };
const O = new THREE.Object3D(), C = new THREE.Color();
const place = (m: THREE.InstancedMesh, items: Box[], seed: number) => {
  items.forEach((b, i) => {
    O.position.set(...b.p); O.rotation.set(0, b.ry ?? 0, b.rz ?? 0); O.scale.set(...b.s); O.updateMatrix(); m.setMatrixAt(i, O.matrix);
    const j = b.j ?? 0.1; C.set(b.c).multiplyScalar(1 - j / 2 + j * rnd(i + 1, seed)); m.setColorAt(i, C); // hand-cut stone: every block slightly different
  });
  m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  return m;
};
const stone = () => new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.86 });
export const boxes = (items: Box[], seed = 1) => place(new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), stone(), items.length), items, seed);
export const cylinders = (items: Box[], seed = 2) => place(new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 0.58, 1, 10), stone(), items.length), items, seed);
export const balls = (items: Box[], seed = 3) => place(new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 8, 6), stone(), items.length), items, seed);

/** a running wall of masonry blocks along z (or x), `courses` high */
export const wall = (o: { axis: "z" | "x"; from: number; to: number; fixed: number; y0: number; y1: number; depth: number; colors: string[]; len?: number; courses?: number }): Box[] => {
  const out: Box[] = [], n = o.courses ?? 4, h = (o.y1 - o.y0) / n, L = o.to - o.from, len = o.len ?? 1.5;
  if (L <= 0.05) return out;
  for (let r = 0; r < n; r++) {
    let a = o.from; const shift = (r % 2) * len * 0.5; let first = true;
    while (a < o.to - 0.01) {
      const b = Math.min(o.to, a + (first && shift ? shift : len)), mid = (a + b) / 2, l = b - a - 0.035; first = false; a = b;
      const c = o.colors[Math.floor(rnd(mid * 3.1, r + o.y0) * o.colors.length)];
      out.push(o.axis === "z" ? { p: [o.fixed, o.y0 + (r + 0.5) * h, mid], s: [o.depth, h - 0.03, Math.max(0.05, l)], c } : { p: [mid, o.y0 + (r + 0.5) * h, o.fixed], s: [Math.max(0.05, l), h - 0.03, o.depth], c });
    }
  }
  return out;
};
/** one V-shaped double flight (steps rise to the centre from both sides), projecting `e` from a wall */
export const doubleFlight = (at: (u: number) => [number, number], y0: number, h: number, w: number, e: number, m: number, alongZ: boolean, colors: [string, string]): Box[] => {
  const out: Box[] = [], sw = w / 2 / m;
  for (let j = 0; j < m; j++) for (const side of [-1, 1]) {
    const top = ((j + 1) / m) * h, [x, z] = at(side * (w / 2 - (j + 0.5) * sw));
    out.push({ p: [x, y0 + top / 2, z], s: alongZ ? [e, top, sw * 0.98] : [sw * 0.98, top, e], c: colors[j % 2], j: 0.06 });
  }
  return out;
};

const Rig: React.FC<{ pos: [number, number, number]; look: [number, number, number]; fov: number; shift: number }> = ({ pos, look, fov, shift }) => {
  const size = useThree((s) => s.size);
  const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  cam.fov = fov; cam.near = 0.1; cam.far = 160; cam.position.set(...pos); cam.lookAt(...look); cam.setViewOffset(size.width, size.height, -shift, 0, size.width, size.height); cam.updateProjectionMatrix();
  return null;
};

export const StoneStage: React.FC<{ width: number; height: number; pos: [number, number, number]; look: [number, number, number]; fov?: number; sun?: [number, number, number]; span?: number; water?: [number, number, number]; ambient?: number; /** px the picture is moved right, without clipping */ shift?: number; children: React.ReactNode }> =
  ({ width, height, pos, look, fov = 48, sun = [-12, 24, 12], span = 24, water, ambient = 0.9, shift = 0, children }) => (
    <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, toneMapping: THREE.NoToneMapping }} camera={{ fov, position: pos }} style={{ background: "transparent" }}>
      <Rig pos={pos} look={look} fov={fov} shift={shift} />
      <hemisphereLight args={["#FFF6E2", "#8A6A4A", ambient * 1.5]} />
      <directionalLight position={sun} intensity={2.3} color="#FFF1D6" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0015} shadow-normalBias={0.12}>
        <orthographicCamera attach="shadow-camera" args={[-span, span, span, -span, 1, 90]} />
      </directionalLight>
      {water && <pointLight position={water} intensity={14} distance={12} color="#22D3EE" />}
      {children}
    </ThreeCanvas>
  );
