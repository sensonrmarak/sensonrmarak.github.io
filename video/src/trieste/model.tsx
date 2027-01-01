import React, { useMemo } from "react";
import * as THREE from "three";
import { C, M, Many, RoundedBoxGeometry, V3, glassy, lathe, lerp, mg, paint, rnd, steel } from "./gl";

/* The Trieste, built from code. 1 unit = 1 m. Bow is +x. Float: 15 m long, 3.5 m across, centre at y = 0. Crew sphere: 2.16 m, centre (1.1, -3.05, 0).
   Entrance tunnel runs from the deck down through the float to the hatch behind the sphere. */
export const R = 1.75, HALF = 7.5, SPH: V3 = [1.1, -3.05, 0], SR = 1.08, WALL = 0.127, FLOOR = -4.55, SILO: number[] = [-3.6, 4.4], TUN = -0.95;
const prof = (r: number, half: number, n = 14): [number, number][] => { const p: [number, number][] = [], cap = 1.35 * (r / R); for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI / 2; p.push([Math.max(0.001, r * Math.sin(a)), -half + cap * (1 - Math.cos(a))]); } for (let i = n; i >= 0; i--) { const a = (i / n) * Math.PI / 2; p.push([Math.max(0.001, r * Math.sin(a)), half - cap * (1 - Math.cos(a))]); } return p; };
/** float skin; `cut` removes the quarter facing the camera (+z, upper) */
const skin = (r: number, half: number, cut: boolean) => lathe(prof(r, half), 72, cut ? Math.PI * 0.5 : 0, cut ? Math.PI * 1.17 : Math.PI * 2).rotateZ(-Math.PI / 2);
const ring = (r: number, t: number, x: number, a = Math.PI * 2, a0 = 0) => new THREE.TorusGeometry(r, t, 8, 72, a).rotateZ(a0).rotateY(Math.PI / 2).translate(x, 0, 0);
const cyl = (r: number, h: number, p: V3, seg = 28, r2 = r) => new THREE.CylinderGeometry(r, r2, h, seg).translate(...p);
const box = (w: number, h: number, d: number, p: V3, rad = 0.03) => new RoundedBoxGeometry(w, h, d, 2, rad).translate(...p);
const tube = (a: V3, b: V3, r: number) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), 10); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); return g.translate(...A.add(B).multiplyScalar(0.5).toArray() as V3); };
const pipe = (p: V3[], r: number) => mg(p.slice(1).map((q, i) => tube(p[i], q, r)));

/** sphere wall: outer and inner shells plus the cut faces, so the 12.7 cm of steel is visible. `a` = open angle about +z */
export const shellGeo = (ro: number, ri: number, open: number) => { const a0 = open ? open / 2 : 0, a = Math.PI * 2 - open, n = 40, P: [number, number][] = []; for (let i = 0; i <= n; i++) { const u = -Math.PI / 2 + (i / n) * Math.PI; P.push([Math.max(0.0005, ro * Math.cos(u)), ro * Math.sin(u)]); } const Q: [number, number][] = []; for (let i = n; i >= 0; i--) { const u = -Math.PI / 2 + (i / n) * Math.PI; Q.push([Math.max(0.0005, ri * Math.cos(u)), ri * Math.sin(u)]); }
  return { out: lathe(P, 72, a0, a), inn: lathe(Q, 72, a0, a) }; };
export const faceGeo = (ro: number, ri: number) => { const s = new THREE.Shape(); s.absarc(0, 0, ro, -Math.PI / 2, Math.PI / 2, false); s.absarc(0, 0, ri, Math.PI / 2, -Math.PI / 2, true); s.closePath(); return new THREE.ShapeGeometry(s, 40); };

export type Look = { cut?: boolean; gas?: number; /** 0..1 how far the petrol has been pumped in */ fill?: number; /** 0..1 height of the sea water under the petrol */ sea?: number; glassHull?: boolean; crack?: number; iron?: number; lights?: number; sphereOpen?: number; stand?: boolean };
/** whole vessel */
export const Trieste: React.FC<Look> = ({ cut = false, gas = 1, fill = 1, sea = 0.06, crack = 0, iron = 1, lights = 0, sphereOpen = 0 }) => {
  const g = useMemo(() => ({
    skin: skin(R, HALF, cut), inner: skin(R - 0.05, HALF - 0.05, cut),
    ribs: mg([-6, -4.5, -3, -1.5, 0, 1.5, 3, 4.5, 6].map((x) => ring(R + 0.008, 0.02, x, cut ? Math.PI * 1.17 : Math.PI * 2, cut ? -Math.PI / 2 : 0))),
    bulk: mg([-5, -2.4, 2.9, 5.6].map((x) => new THREE.CircleGeometry(R - 0.07, 48).rotateY(Math.PI / 2).translate(x, 0, 0))),
    deck: mg([box(10.4, 0.07, 1.1, [0, R + 0.1, 0]), ...[-4.6, -2.3, 0, 2.3, 4.6].map((x) => box(0.1, 0.22, 0.9, [x, R - 0.02, 0]))]),
    rails: mg([...[-0.5, 0.5].flatMap((z) => [tube([-5, R + 0.75, z], [5, R + 0.75, z], 0.016), tube([-5, R + 0.45, z], [5, R + 0.45, z], 0.012), ...Array.from({ length: 11 }, (_, i) => tube([-5 + i, R + 0.12, z], [-5 + i, R + 0.75, z], 0.016))])]),
    tower: mg([cyl(0.52, 0.95, [TUN, R + 0.55, 0], 32), cyl(0.58, 0.07, [TUN, R + 1.05, 0], 32), cyl(0.3, 0.14, [TUN, R + 1.13, 0], 24)]),
    mast: mg([tube([TUN - 0.9, R + 0.1, 0], [TUN - 0.9, R + 2.0, 0], 0.025), tube([TUN - 1.2, R + 1.7, 0], [TUN - 0.6, R + 1.7, 0], 0.014)]),
    fins: mg([box(1.35, 2.7, 0.07, [-7.7, 0.25, 0], 0.03), box(1.1, 0.07, 3.2, [-7.65, 0, 0], 0.03)]),
    keel: mg([box(9.6, 0.16, 0.14, [0.3, -R - 0.06, 0.75]), box(9.6, 0.16, 0.14, [0.3, -R - 0.06, -0.75])]),
    motors: mg([-1.5, 0.2, 1.9].flatMap((x): THREE.BufferGeometry[] => [cyl(0.15, 0.62, [0, 0, 0], 20).rotateZ(Math.PI / 2).translate(x, R + 0.36, 0.78), new THREE.TorusGeometry(0.26, 0.022, 8, 28).rotateY(Math.PI / 2).translate(x - 0.42, R + 0.36, 0.78)])),
    cradle: mg(([-0.62, 0.62].flatMap((z) => [tube([SPH[0] - 1.05, -R, z], [SPH[0] - 0.72, SPH[1] + 0.25, z * 1.15], 0.05), tube([SPH[0] + 1.05, -R, z], [SPH[0] + 0.72, SPH[1] + 0.25, z * 1.15], 0.05)]) as THREE.BufferGeometry[]).concat([new THREE.TorusGeometry(SR + 0.03, 0.045, 10, 72).rotateX(Math.PI / 2).translate(SPH[0], SPH[1] + 0.22, 0)])),
    neck: mg([cyl(0.52, 0.5, [SPH[0], -R - 0.1, 0], 36, 0.56)]),
    tunnelOut: pipe([[TUN, R + 0.2, 0], [TUN, -R - 0.75, 0], [SPH[0] - 0.75, SPH[1] + 0.25, 0]], 0.34),
    silo: mg(SILO.flatMap((x): THREE.BufferGeometry[] => [cyl(0.5, 2 * R + 0.35, [x, 0.05, 0], 36), new THREE.CylinderGeometry(0.5, 0.16, 0.75, 36).translate(x, -R - 0.5, 0)])),
    coil: mg(SILO.flatMap((x) => [0, 1, 2].map((i) => new THREE.TorusGeometry(0.2, 0.05, 10, 28).rotateX(Math.PI / 2).translate(x, -R - 0.92 - i * 0.085, 0)))),
    lamps: mg([[SPH[0] + 1.7, -R - 0.24, 0.75], [SPH[0] + 1.7, -R - 0.24, -0.75], [SPH[0] - 2.9, -R - 0.24, 0.75]].map(([x, y, z]) => new THREE.CylinderGeometry(0.1, 0.17, 0.26, 20).rotateZ(x > SPH[0] ? 0.5 : -0.5).translate(x, y, z))),
    lens: mg([[SPH[0] + 1.7, -R - 0.24, 0.75], [SPH[0] + 1.7, -R - 0.24, -0.75], [SPH[0] - 2.9, -R - 0.24, 0.75]].map(([x, y, z]) => new THREE.CylinderGeometry(0.15, 0.15, 0.03, 24).translate(0, -0.135, 0).rotateZ(x > SPH[0] ? 0.5 : -0.5).translate(x, y, z))),
    win: new THREE.CylinderGeometry(0.2, 0.2, 0.1, 30).rotateX(Math.PI / 2), winR: new THREE.TorusGeometry(0.23, 0.045, 10, 36),
  }), [cut]);
  const m = useMemo(() => ({ white: paint(C.hull), orange: paint("#F26B21"), navy: paint(C.navy, { roughness: 0.55 }), in: paint("#D5DCE2"), steel: steel(), dark: steel(C.dark, 0.6), cop: steel("#C9772B", 0.35), lamp: new THREE.MeshStandardMaterial({ color: "#FFF6D8", emissive: "#FFE9A0", emissiveIntensity: 1 }), pane: glassy(C.acrylic, 0.6), bulk: paint("#C9D2D9", { transparent: true, opacity: 0.45, depthWrite: false }) }), []);
  m.lamp.emissiveIntensity = 0.3 + 2.2 * lights;
  return <group>
    <M g={g.skin} m={m.white} />{cut && <><M g={g.inner} m={m.in} /><M g={g.bulk} m={m.bulk} cast={false} /><Fuel gas={gas} sea={sea} fill={fill} /></>}
    <M g={g.ribs} m={m.in} /><M g={g.deck} m={m.navy} /><M g={g.rails} m={m.dark} /><M g={g.tower} m={m.orange} /><M g={g.mast} m={m.dark} /><M g={g.fins} m={m.orange} /><M g={g.keel} m={m.navy} /><M g={g.motors} m={m.dark} />
    <M g={g.cradle} m={m.dark} /><M g={g.neck} m={m.steel} /><M g={g.tunnelOut} m={m.steel} /><M g={g.silo} m={m.dark} /><M g={g.coil} m={m.cop} /><M g={g.lamps} m={m.dark} /><M g={g.lens} m={m.lamp} cast={false} />
    <CrewSphere open={sphereOpen} />
    <group position={[TUN, -R - 0.42, 0.36]}><M g={g.win} m={m.pane} cast={false} order={4} /><M g={g.winR} m={m.steel} />{crack > 0 && <Crack k={crack} r={0.19} z={0.06} />}</group>
    {iron > 0 && null}{!cut && <Name />}
  </group>;
};

/** petrol (gold) floating on sea water (blue) inside the cut-open float: horizontal slices of the hull volume */
export const Fuel: React.FC<{ gas: number; sea: number; fill?: number }> = ({ gas, sea, fill = 1 }) => {
  const r = R - 0.09, g = useMemo(() => skin(r, HALF - 0.1, false), []), pl = useMemo(() => [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)], []);
  const mm = useMemo(() => ({ gas: glassy(C.gas, 0.5, { clippingPlanes: [pl[0], pl[2]], side: THREE.DoubleSide, roughness: 0.12 }), sea: glassy(C.water, 0.62, { clippingPlanes: [pl[1]], side: THREE.DoubleSide, roughness: 0.1 }), top: glassy("#1586BE", 0.7) }), []);
  const y = lerp(-r, r, sea); pl[0].constant = -y; pl[1].constant = y; pl[2].constant = lerp(-r, r, fill) + 0.01; mm.gas.opacity = 0.5 * gas; mm.sea.opacity = 0.62 * gas;
  const half = Math.sqrt(Math.max(0, r * r - y * y)); const s = useMemo(() => { const q = new THREE.Shape(); q.absellipse(0, 0, 1, 1, 0, Math.PI * 2, false, 0); return new THREE.ShapeGeometry(q, 64).rotateX(-Math.PI / 2); }, []);
  void s; const sheet = useMemo(() => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), []);
  return <><M g={g} m={mm.sea} cast={false} order={2} /><M g={g} m={mm.gas} cast={false} order={3} /><M g={sheet} m={mm.top} p={[0, y, 0]} s={[2 * (HALF - 0.45 - 0.5 * Math.abs(y)), 1, 2 * half]} cast={false} order={2} /></>;
};

/** crew sphere with the forged wall; `open` radians of the near side are cut away. Two joints show the three forged parts */
export const CrewSphere: React.FC<{ open?: number; at?: V3; thick?: number }> = ({ open = 0, at = SPH, thick = WALL }) => {
  const g = useMemo(() => { const s = shellGeo(SR, SR - thick, open); return { ...s, face: faceGeo(SR, SR - thick), joint: mg([0.36, -0.36].map((y) => { const r = Math.sqrt(SR * SR - y * y) + 0.004; return new THREE.TorusGeometry(r, 0.012, 8, 90, Math.PI * 2 - open).rotateX(Math.PI / 2).rotateY(-(Math.PI / 2 - open / 2) + 0).translate(0, y, 0); })), port: new THREE.CylinderGeometry(0.17, 0.2, 0.16, 32).rotateZ(-Math.PI / 2).translate(SR - 0.02, 0, 0), pane: new THREE.CylinderGeometry(0.12, 0.12, 0.18, 32).rotateZ(-Math.PI / 2).translate(SR, 0, 0) }; }, [open, thick]);
  const m = useMemo(() => ({ out: steel("#A9B5BF", 0.42), inn: steel("#77838D", 0.55, { metalness: 0.5 }), face: new THREE.MeshPhysicalMaterial({ color: "#D8DEE3", metalness: 0.6, roughness: 0.38, side: THREE.DoubleSide }), joint: steel("#4B5660", 0.5), pane: glassy(C.acrylic, 0.75) }), []);
  return <group position={at}><M g={g.out} m={m.out} /><M g={g.inn} m={m.inn} />{open > 0 && <><M g={g.face} m={m.face} r={[0, -Math.PI / 2 + open / 2, 0]} /><M g={g.face} m={m.face} r={[0, -Math.PI / 2 - open / 2, 0]} /></>}{open === 0 && <M g={g.joint} m={m.joint} />}<M g={g.port} m={m.joint} /><M g={g.pane} m={m.pane} cast={false} /></group>;
};

/** branching fracture that grows with k: thin coral ribbons on the window pane */
export const crackPaths = (r: number, n = 11, seed = 3) => { const out: [number, number, number, number, number][] = []; for (let i = 0; i < n; i++) { let a = (i / n) * Math.PI * 2 + rnd(i, seed) * 0.4, x = 0, y = 0, d = 0; const steps = 5; for (let j = 0; j < steps; j++) { a += (rnd(i * 7 + j, seed) - 0.5) * 0.9; const l = (r / steps) * (0.85 + 0.3 * rnd(i, j + seed)), X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; if (Math.hypot(X, Y) > r) break; out.push([x, y, X, Y, d / steps]); if (rnd(i + j * 3, seed + 5) > 0.55) { const b = a + (rnd(j, i) > 0.5 ? 0.7 : -0.7), q = l * 0.7, U = X + Math.cos(b) * q, V = Y + Math.sin(b) * q; if (Math.hypot(U, V) < r) out.push([X, Y, U, V, (d + 1) / steps]); } x = X; y = Y; d++; } } return out; };
export const Crack: React.FC<{ k: number; r: number; z?: number; w?: number; c?: string }> = ({ k, r, z = 0, w = 0.012, c = C.coral }) => { const ps = useMemo(() => crackPaths(r), [r]), g = useMemo(() => new THREE.BoxGeometry(1, 1, 1).translate(0.5, 0, 0), []), m = useMemo(() => new THREE.MeshBasicMaterial({ color: c, toneMapped: false }), [c]);
  return <>{ps.map(([a, b, x, y, d], i) => { const u = Math.max(0, Math.min(1, (k - d * 0.8) / 0.2)); if (u <= 0) return null; const l = Math.hypot(x - a, y - b) * u; return <mesh key={i} geometry={g} material={m} position={[a, b, z]} rotation={[0, 0, Math.atan2(y - b, x - a)]} scale={[l, w * (1.3 - 0.8 * d), 0.006]} renderOrder={6} />; })}</>; };

/** iron shot falling in a loose stream from (x, y0); n0..n1 control when it starts and stops */
const SHOT = new THREE.IcosahedronGeometry(1, 1);
export const Shot: React.FC<{ t: number; x: number; y0: number; z?: number; on: number; off: number; r?: number; spread?: number; n?: number; depth?: number; v?: number }> = ({ t, x, y0, z = 0, on, off, r = 0.045, spread = 0.13, n = 420, depth = 3, v = 2.6 }) => { const m = useMemo(() => steel(C.iron, 0.45, { clearcoat: 0 }), []), life = depth / v;
  return <Many n={n} g={SHOT} m={m} at={(i) => { const per = life, u = (t / per + i / n) % 1, born = t - u * per; if (born < on || born > off || t < on) return null; const y = y0 - u * depth * (0.9 + 0.2 * rnd(i, 4)), w = spread * (0.5 + 1.1 * u); return [[x + (rnd(i, 1) - 0.5) * 2 * w, y, z + (rnd(i, 2) - 0.5) * 2 * w], r * (0.8 + 0.4 * rnd(i, 3))]; }} />; };

let nameT: THREE.Texture;
const nameTex = () => (nameT ??= (() => { const c = document.createElement("canvas"); c.width = 1024; c.height = 192; const x = c.getContext("2d")!; x.fillStyle = C.navy; x.font = "900 168px 'Archivo Black', 'Liberation Sans', Arial, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("T R I E S T E", 512, 100); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })());
/** the ship's name, wrapped on both flanks of the float */
const Name: React.FC = () => { const g = useMemo(() => { const q = new THREE.PlaneGeometry(4.6, 0.86, 1, 14), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getY(i) / R + 0.12; p.setXYZ(i, p.getX(i), (R + 0.036) * Math.sin(a), (R + 0.036) * Math.cos(a)); } q.computeVertexNormals(); return q; }, []), m = useMemo(() => new THREE.MeshStandardMaterial({ map: nameTex(), transparent: true, roughness: 0.6 }), []); return <><M g={g} m={m} p={[0.75, 0, 0]} cast={false} order={1} /><M g={g} m={m} p={[0.75, 0, 0]} r={[0, Math.PI, 0]} cast={false} order={1} /></>; };
