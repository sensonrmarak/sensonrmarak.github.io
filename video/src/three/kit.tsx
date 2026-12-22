import React, { useMemo } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Water } from "three/examples/jsm/objects/Water.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/* Cinematic kit for the 3D stepwell film. Everything is a pure function of the frame passed in (never useFrame). */
export type V3 = [number, number, number];
export const rnd = (a: number, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const ss = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

/** camera key: [time s, position, look-at]; Catmull-Rom through the keys so the move never stops or kinks */
export type Key = [number, V3, V3];
export const fly = (k: Key[], t: number): { pos: V3; look: V3 } => {
  if (t <= k[0][0]) return { pos: k[0][1], look: k[0][2] };
  const n = k.length - 1; if (t >= k[n][0]) return { pos: k[n][1], look: k[n][2] };
  let i = 0; while (t > k[i + 1][0]) i++;
  const a = k[Math.max(0, i - 1)], b = k[i], c = k[i + 1], d = k[Math.min(n, i + 2)], h = c[0] - b[0], u = (t - b[0]) / h;
  const u2 = u * u, u3 = u2 * u;
  const f = (s: 1 | 2) => [0, 1, 2].map((j) => {
    const m0 = i === 0 ? 0 : ((c[s][j] - a[s][j]) / (c[0] - a[0])) * h, m1 = i + 1 === n ? 0 : ((d[s][j] - b[s][j]) / (d[0] - b[0])) * h;
    return (2 * u3 - 3 * u2 + 1) * b[s][j] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * c[s][j] + (u3 - u2) * m1;
  }) as V3;
  return { pos: f(1), look: f(2) };
};

/* ── textures (generated, seeded) ── */
const tex = (size: number, px: (x: number, y: number) => [number, number, number]) => {
  const d = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const c = px(x / size, y / size), i = (y * size + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; }
  const t = new THREE.DataTexture(d, size, size); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
};
const vnoise = (x: number, y: number, p: number) => { // tileable value noise, period p
  const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v), h = (a: number, b: number) => rnd(((a % p) + p) % p, ((b % p) + p) % p + p * 3.7);
  return lerp(lerp(h(xi, yi), h(xi + 1, yi), su), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), su), sv);
};
const fbm = (x: number, y: number, p: number, o = 4) => { let s = 0, a = 0.5, q = p; for (let i = 0; i < o; i++) { s += a * vnoise(x * q, y * q, q); a *= 0.5; q *= 2; } return s; };
let stoneT: THREE.DataTexture, normT: THREE.DataTexture;
/** r = weathered albedo, g = height (chisel pits + grain), b = dark stains */
const stoneTex = () => (stoneT ??= tex(512, (x, y) => { const big = fbm(x, y, 4, 5), grain = vnoise(x * 128, y * 128, 128), layer = fbm(x * 0.5, y * 3, 8, 3), pit = Math.pow(vnoise(x * 48, y * 48, 48), 5); return [255 * clamp01(0.6 + (big - 0.47) * 1.0 + (layer - 0.45) * 0.35 + (grain - 0.5) * 0.14), 255 * clamp01(0.55 + (big - 0.47) * 0.5 + (grain - 0.5) * 0.3 - pit * 0.6), 255 * ss(0.52, 0.72, fbm(x + 0.3, y * 0.5 + 0.1, 6, 4))]; }));
const waterNormals = () => (normT ??= tex(256, (x, y) => { const e = 1 / 256, h = (a: number, b: number) => fbm(((a % 1) + 1) % 1, ((b % 1) + 1) % 1, 6, 4); const dx = (h(x + e, y) - h(x - e, y)) * 26, dy = (h(x, y + e) - h(x, y - e)) * 26, l = Math.hypot(dx, dy, 1); return [127.5 + (127.5 * -dx) / l, 127.5 + (127.5 * -dy) / l, 127.5 + 127.5 / l]; }));

/** uniforms shared by every stone material on a stage: water line (wet band + caustics), time, depth of the shade */
export type StoneU = { uWaterY: { value: number }; uTime: { value: number }; uDeep: { value: number }; uCaustic: { value: number }; uStain: { value: number } };
export const makeU = (): StoneU => ({ uWaterY: { value: -99 }, uTime: { value: 0 }, uDeep: { value: -20 }, uCaustic: { value: 1 }, uStain: { value: 0.35 } });
export const stoneMat = (u: StoneU, o: THREE.MeshStandardMaterialParameters = {}, scale = 0.22, bump = 0.55) => {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.84, ...o });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, { uTex: { value: stoneTex() } });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP; varying vec3 vWN;").replace("#include <project_vertex>", `#include <project_vertex>
      vec4 wpS = vec4(transformed, 1.0); vec3 wnS = objectNormal;
      #ifdef USE_INSTANCING
        wpS = instanceMatrix * wpS; wnS = mat3(instanceMatrix) * (wnS / vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz), dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz), dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz)));
      #endif
      vWP = (modelMatrix * wpS).xyz; vWN = mat3(modelMatrix) * wnS;`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP; varying vec3 vWN; uniform sampler2D uTex; uniform float uWaterY, uTime, uDeep, uCaustic, uStain; float sH;")
      .replace("#include <map_fragment>", `vec3 an = abs(vWN); vec2 suv = an.y > an.x && an.y > an.z ? vWP.xz : (an.x > an.z ? vWP.zy : vWP.xy);
        vec3 st = texture2D(uTex, suv * ${scale.toFixed(3)}).rgb; sH = st.g; diffuseColor.rgb *= 0.55 + 0.75 * st.r; diffuseColor.rgb *= 1.0 - uStain * st.b * (an.y > 0.7 ? 0.4 : 1.0);
        float wet = 1.0 - smoothstep(0.0, 0.9, vWP.y - uWaterY); diffuseColor.rgb *= mix(1.0, 0.52, wet);`)
      .replace("#include <normal_fragment_maps>", `{ vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition); vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1); vec3 g = sign(det) * (dFdx(sH) * r1 + dFdy(sH) * r2) * ${(bump * 0.045).toFixed(3)}; normal = normalize(abs(det) * normal - g); }`)
      .replace("#include <aomap_fragment>", `float dk = mix(0.34, 1.0, smoothstep(uDeep, 1.0, vWP.y)); reflectedLight.indirectDiffuse *= dk;
        float cy = vWP.y - uWaterY; float cz = uCaustic * smoothstep(5.0, 0.0, cy) * step(-0.2, cy); if (cz > 0.01) { vec2 q = vec2(vWP.x + vWP.z, vWP.y * 1.3 + vWP.z * 0.3) * 1.5; float c1 = sin(q.x + uTime * 1.3 + sin(q.y * 1.7 + uTime)) + sin(q.y * 1.4 - uTime * 1.1 + sin(q.x * 1.3)); reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(0.6, 0.92, 0.95) * cz * pow(clamp(1.0 - abs(c1) * 0.75, 0.0, 1.0), 3.0) * 0.42; }`);
  };
  m.customProgramCacheKey = () => `stone${scale}${bump}`;
  return m;
};

/* ── instanced masonry ── */
export type Item = { p: V3; s: V3; c: string; r?: V3; j?: number };
const O = new THREE.Object3D(), C = new THREE.Color();
export const inst = (g: THREE.BufferGeometry, m: THREE.Material, items: Item[], seed = 1) => {
  const M = new THREE.InstancedMesh(g, m, Math.max(1, items.length)); M.count = items.length;
  items.forEach((b, i) => { O.position.set(...b.p); O.rotation.set(...(b.r ?? [0, 0, 0])); O.scale.set(...b.s); O.updateMatrix(); M.setMatrixAt(i, O.matrix); const j = b.j ?? 0.16; C.set(b.c).multiplyScalar(1 - j / 2 + j * rnd(i + 1, seed)); M.setColorAt(i, C); });
  M.castShadow = M.receiveShadow = true; M.frustumCulled = false; return M;
};
export const BOX = new THREE.BoxGeometry(1, 1, 1);
const cyl = (rt: number, rb: number, h: number, y: number, n = 8) => new THREE.CylinderGeometry(rt, rb, h, n).translate(0, y + h / 2, 0);
const bx = (w: number, h: number, d: number, y: number) => new THREE.BoxGeometry(w, h, d).translate(0, y + h / 2, 0);
const mg = (a: THREE.BufferGeometry[]) => mergeGeometries(a.map((g) => (g.index ? g.toNonIndexed() : g)))!;
/** carved temple pillar, 1 unit tall (scaled by story height): plinth, square shaft, octagon, ringed pot, bracket capital */
export const PILLAR = mg([bx(0.34, 0.07, 0.34, 0), bx(0.28, 0.05, 0.28, 0.07), bx(0.19, 0.2, 0.19, 0.12), cyl(0.12, 0.12, 0.03, 0.32), cyl(0.085, 0.095, 0.2, 0.35), cyl(0.125, 0.125, 0.03, 0.55), cyl(0.12, 0.08, 0.07, 0.58, 12), cyl(0.085, 0.12, 0.05, 0.65, 12), cyl(0.09, 0.085, 0.1, 0.7), bx(0.24, 0.04, 0.24, 0.8), bx(0.42, 0.06, 0.2, 0.84), bx(0.2, 0.06, 0.42, 0.84), bx(0.62, 0.05, 0.22, 0.9), bx(0.22, 0.05, 0.62, 0.9), bx(0.3, 0.06, 0.3, 0.94)]);
/** deity / dancer in relief, 1 unit tall */
export const STATUE = mg([bx(0.42, 0.07, 0.26, 0), cyl(0.06, 0.08, 0.36, 0.07, 7).translate(-0.06, 0, 0), cyl(0.06, 0.08, 0.34, 0.07, 7).rotateZ(0.12).translate(0.1, 0, 0), new THREE.SphereGeometry(0.13, 8, 6).translate(0.02, 0.45, 0), cyl(0.13, 0.08, 0.2, 0.48, 8), cyl(0.035, 0.035, 0.26, 0, 6).rotateZ(0.7).translate(0.24, 0.42, 0.02), cyl(0.035, 0.035, 0.28, 0, 6).rotateZ(-0.5).translate(-0.1, 0.62, 0.02).translate(-0.02, 0, 0), new THREE.SphereGeometry(0.085, 8, 6).translate(0, 0.78, 0), cyl(0.02, 0.075, 0.14, 0.83, 8)]);
/** robed visitor, about 1 unit tall */
export const PERSON = mg([new THREE.LatheGeometry([[0.0, 0], [0.2, 0], [0.17, 0.25], [0.12, 0.5], [0.15, 0.7], [0.06, 0.82], [0, 0.83]].map(([a, b]) => new THREE.Vector2(a, b)), 10), cyl(0.03, 0.035, 0.34, -0.34, 6).rotateZ(0.22).translate(0.11, 0.74, 0.02), cyl(0.03, 0.035, 0.34, -0.34, 6).rotateZ(-0.22).translate(-0.11, 0.74, 0.02)]);
export const HEAD = mg([new THREE.SphereGeometry(0.1, 10, 8)]);
export const POT = new THREE.LatheGeometry([[0, 0], [0.09, 0.01], [0.16, 0.1], [0.14, 0.18], [0.07, 0.22], [0.1, 0.26], [0, 0.26]].map(([a, b]) => new THREE.Vector2(a, b)), 12);
/** domed kiosk (chhatri): body in units where the pillars are 1 tall */
export const DOME = mg([bx(1.5, 0.12, 1.5, 0), bx(1.75, 0.07, 1.75, 0.12), new THREE.LatheGeometry([[0.62, 0], [0.7, 0.12], [0.66, 0.34], [0.46, 0.56], [0.2, 0.68], [0.09, 0.72], [0.11, 0.78], [0.04, 0.84], [0.05, 0.9], [0, 1.02]].map(([a, b]) => new THREE.Vector2(a, b)), 20).translate(0, 0.19, 0)]);
export const people = (at: { p: V3; ry?: number; pot?: boolean; h?: number }[], seed = 5) => {
  const col = ["#D9480F", "#0E8A9E", "#C81E3A", "#F2B705", "#8B3FC7", "#F4EDE0", "#1D9A6C", "#E8590C"], g = new THREE.Group(), body: Item[] = [], head: Item[] = [], pot: Item[] = [];
  at.forEach((a, i) => { const h = a.h ?? 1.5, y = a.p[1]; body.push({ p: a.p, s: [h * 0.95, h, h * 0.95], c: col[Math.floor(rnd(i, seed) * col.length)], r: [0, a.ry ?? 0, 0], j: 0 }); head.push({ p: [a.p[0], y + h * 0.9, a.p[2]], s: [h, h * 1.1, h], c: "#5A3521", j: 0 }); if (a.pot) pot.push({ p: [a.p[0], y + h * 0.99, a.p[2]], s: [h, h, h], c: "#B8642B", j: 0 }); });
  const mt = () => new THREE.MeshStandardMaterial({ roughness: 0.8 }); g.add(inst(PERSON, mt(), body), inst(HEAD, mt(), head), inst(POT, mt(), pot)); return g;
};
/** courses of dressed blocks filling a wall face */
export const wall = (o: { axis: "z" | "x"; from: number; to: number; fixed: number; y0: number; y1: number; depth: number; colors: string[]; len?: number; courses?: number }): Item[] => {
  const out: Item[] = [], n = o.courses ?? 4, h = (o.y1 - o.y0) / n, len = o.len ?? 1.6; if (o.to - o.from < 0.05) return out;
  for (let r = 0; r < n; r++) { let a = o.from, first = true; while (a < o.to - 0.01) { const w = first && r % 2 ? len / 2 : len * (0.8 + 0.4 * rnd(a * 7.3, r)), b = Math.min(o.to, a + w), mid = (a + b) / 2, l = b - a - 0.02; first = false; a = b; const c = o.colors[Math.floor(rnd(mid * 3.1, r + o.y0) * o.colors.length)], y = o.y0 + (r + 0.5) * h, dd = o.depth - rnd(mid, r + 9) * 0.05; out.push(o.axis === "z" ? { p: [o.fixed, y, mid], s: [dd, h - 0.018, Math.max(0.03, l)], c } : { p: [mid, y, o.fixed], s: [Math.max(0.03, l), h - 0.018, dd], c }); } }
  return out;
};
/** V-shaped double flight: steps climb to the centre from both sides */
export const flight = (at: (u: number) => [number, number], y0: number, h: number, w: number, e: number, m: number, alongZ: boolean, colors: [string, string]): Item[] => {
  const out: Item[] = [], sw = w / 2 / m;
  for (let j = 0; j < m; j++) for (const sd of [-1, 1]) { const top = ((j + 1) / m) * h, [x, z] = at(sd * (w / 2 - (j + 0.5) * sw)); out.push({ p: [x, y0 + top / 2, z], s: alongZ ? [e, top, sw * 0.99] : [sw * 0.99, top, e], c: colors[j % 2], j: 0.08 }); }
  return out;
};

/* ── sky, desert ── */
export const Sky: React.FC<{ zenith?: string; horizon?: string; glow?: string; sun: V3; low?: string }> = ({ zenith = "#2C6CB0", horizon = "#F2DDBE", glow = "#FFE3AE", sun, low = "#C99A66" }) => {
  const m = useMemo(() => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color(zenith) }, b: { value: new THREE.Color(horizon) }, g: { value: new THREE.Color(glow) }, l: { value: new THREE.Color(low) }, s: { value: new THREE.Vector3(...sun).normalize() }, uTex: { value: stoneTex() } },
    vertexShader: "varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: "varying vec3 d; uniform vec3 a,b,g,l,s; uniform sampler2D uTex; void main(){ vec3 n = normalize(d); float h = n.y; vec3 c = mix(b, a, pow(clamp(h*1.7,0.0,1.0),0.5)); if(h<0.0) c = mix(b,l,clamp(-h*8.0,0.0,1.0)); float k = max(dot(n,s),0.0); c += g*(pow(k,8.0)*0.35 + pow(k,60.0)*0.6 + smoothstep(0.9988,0.9994,k)*6.0); if(h>0.02){ vec2 q = n.xz/(h+0.25)*0.11; vec2 r2 = vec2(q.x*0.8-q.y*0.6, q.x*0.6+q.y*0.8)*0.78; float cl = smoothstep(0.50,0.80,texture2D(uTex,q+0.5).r*0.6+texture2D(uTex,r2+0.5).r*0.4); c = mix(c, vec3(1.0,0.93,0.84), cl*0.55*smoothstep(0.02,0.25,h)); } gl_FragColor = vec4(c,1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}" }), []);
  return <mesh material={m} renderOrder={-10}><sphereGeometry args={[230, 32, 24]} /></mesh>;
};
/** dunes that flatten towards the monument, with a rectangular opening left for it */
export const desert = (u: StoneU, hole: { x: number; z0: number; z1: number }, y = 0) => {
  const N = 150, S = 380, g = new THREE.PlaneGeometry(S, S, N, N).rotateX(-Math.PI / 2), cz = (hole.z0 + hole.z1) / 2; g.translate(0, y, cz); const apron: Item[] = [], ax = hole.x + 5, lz = hole.z1 - hole.z0; for (const sd of [-1, 1]) apron.push({ p: [sd * ax, y - 0.24, cz], s: [10, 0.5, lz + 20], c: "#FFFFFF", j: 0 }, { p: [0, y - 0.24, sd > 0 ? hole.z1 + 5 : hole.z0 - 5], s: [2 * hole.x, 0.5, 10], c: "#FFFFFF", j: 0 }); const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x / 1.0, (z - cz) / 1.35), k = ss(24, 110, r); p.setY(i, y + k * (fbm(((x + 400) / 800) % 1, ((z + 400) / 800) % 1, 9, 3) * 22 - 6 + 2.4 * Math.sin(x * 0.07 + z * 0.045)) + 0.12 * (rnd(i, 2) - 0.5) * ss(18, 40, r)); }
  const ix = g.index!, keep: number[] = [], cell = S / N; for (let i = 0; i < ix.count; i += 3) { const v = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)], x = (p.getX(v[0]) + p.getX(v[1]) + p.getX(v[2])) / 3, z = (p.getZ(v[0]) + p.getZ(v[1]) + p.getZ(v[2])) / 3; if (Math.abs(x) < hole.x + 1.5 && z > hole.z0 - 1.5 && z < hole.z1 + 1.5) continue; keep.push(...v); }
  g.setIndex(keep); g.computeVertexNormals(); const mt = stoneMat(u, { color: "#D8AC78", roughness: 1 }, 0.045, 3), m = new THREE.Mesh(g, mt), o = new THREE.Group(); m.receiveShadow = true; m.frustumCulled = false; const ap = inst(BOX, mt, apron); ap.castShadow = false; o.add(m, ap); return o;
};
/** flat-crowned desert trees */
export const trees = (at: V3[]) => { const g = new THREE.Group(), tr: Item[] = [], lf: Item[] = []; at.forEach((p, i) => { const h = 2.6 + rnd(i, 3) * 1.8; tr.push({ p: [p[0], p[1] + h / 2, p[2]], s: [0.3, h, 0.3], c: "#5B3E26", r: [0, 0, (rnd(i, 1) - 0.5) * 0.25] }); for (let j = 0; j < 34; j++) lf.push({ p: [p[0] + (rnd(i, j + 5) - 0.5) * 4.2, p[1] + h + (rnd(i, j + 55) - 0.2) * 1.0, p[2] + (rnd(i, j + 105) - 0.5) * 4.2], s: [0.7 + rnd(j, i) * 0.8, 0.4 + rnd(j, i + 4) * 0.35, 0.7 + rnd(i, j) * 0.8], c: ["#4C5A2C", "#5E6B35", "#3F4C26"][j % 3], r: [0, rnd(i, j) * 3, 0] }); }); g.add(inst(new THREE.CylinderGeometry(0.35, 0.55, 1, 7), new THREE.MeshStandardMaterial({ roughness: 1 }), tr), inst(new THREE.IcosahedronGeometry(0.5, 1), new THREE.MeshStandardMaterial({ roughness: 1 }), lf)); return g; };

/* ── water: planar reflections + drifting ripples ── */
export const Pool: React.FC<{ y: number; w: number; d: number; z?: number; t: number; color?: string; sun: V3; ripple?: number; res?: number; murky?: boolean; tex?: number }> = ({ y, w, d, z = 0, t, color = "#05798C", sun, ripple = 0.55, res = 0.5, murky, tex: ts = 2.6 }) => {
  const m = useMemo(() => { const q = new Water(new THREE.PlaneGeometry(w, d), { textureWidth: Math.round(1280 * res), textureHeight: Math.round(720 * res), waterNormals: waterNormals(), sunDirection: new THREE.Vector3(...sun).normalize(), sunColor: "#FFE0A6", waterColor: color, distortionScale: ripple, fog: false, alpha: 1 }); q.rotation.x = -Math.PI / 2; q.frustumCulled = false; const wm = q.material as THREE.ShaderMaterial; wm.uniforms.size.value = ts; wm.fragmentShader = wm.fragmentShader.replace("float rf0 = 0.3;", "float rf0 = 0.13;").replace("* waterColor;", "* waterColor * 1.15 + waterColor * 0.12;"); return q; }, [w, d]);
  if (!murky) { m.position.set(0, y, z); (m.material as THREE.ShaderMaterial).uniforms.time.value = t * 0.55; }
  return murky ? <mesh position={[0, y, z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[w, d]} /><meshStandardMaterial color="#5C4D3C" roughness={0.7} metalness={0.1} /></mesh> : <primitive object={m} />;
};
/** dust drifting in the sun shafts */
export const Dust: React.FC<{ n?: number; box: [V3, V3]; t: number; size?: number; color?: string; opacity?: number }> = ({ n = 260, box, t, size = 0.07, color = "#FFE7B8", opacity = 0.6 }) => {
  const g = useMemo(() => { const b = new THREE.BufferGeometry(); b.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); return b; }, [n]), a = g.attributes.position as THREE.BufferAttribute, pm = useMemo(() => { const q = new THREE.PointsMaterial({ size, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }); q.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <fog_vertex>", "gl_PointSize = min(gl_PointSize, 7.0);\n#include <fog_vertex>"); s.fragmentShader = s.fragmentShader.replace("#include <clipping_planes_fragment>", "if (length(gl_PointCoord - 0.5) > 0.5) discard;\n#include <clipping_planes_fragment>"); }; return q; }, []); // small round specks, never big squares near the lens
  for (let i = 0; i < n; i++) { const f = (j: number, sp: number) => { const u = (rnd(i, j) + t * sp * (0.4 + rnd(i, j + 9)) + 10) % 1; return lerp(box[0][j], box[1][j], u); }; a.setXYZ(i, f(0, 0.012) + Math.sin(t * 0.5 + i) * 0.3, f(1, -0.014), f(2, 0.008)); } a.needsUpdate = true;
  return <points geometry={g} material={pm} frustumCulled={false} />;
};
/** soft slanted light shafts */
export const Shafts: React.FC<{ at: { p: V3; w: number; h: number; ry?: number; rz?: number }[]; o?: number; t: number; cam?: V3 }> = ({ at, o = 0.1, t, cam }) => {
  const m = useMemo(() => { const c = tex(64, (x, y) => { const v = 255 * Math.pow(Math.sin(Math.PI * x), 2) * Math.pow(y, 1.1) * ss(1, 0.86, y); return [v, v * 0.88, v * 0.62]; }); return at.map(() => new THREE.MeshBasicMaterial({ map: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); }, []);
  return <>{at.map((a, i) => { m[i].opacity = o * (cam ? ss(3, 10, Math.abs(cam[2] - a.p[2])) : 1) * (0.75 + 0.25 * Math.sin(t * 0.6 + i * 2)); return <mesh key={i} position={a.p} rotation={[0, a.ry ?? 0, a.rz ?? 0]} material={m[i]}><planeGeometry args={[a.w, a.h]} /></mesh>; })}</>;
};

const Rig: React.FC<{ pos: V3; look: V3; fov: number; exposure: number }> = ({ pos, look, fov, exposure }) => {
  const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera, gl = useThree((s) => s.gl);
  cam.fov = fov; cam.near = 0.1; cam.far = 480; cam.position.set(...pos); cam.lookAt(...look); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); gl.toneMappingExposure = exposure; return null;
};
export const Stage3D: React.FC<{ width: number; height: number; pos: V3; look: V3; fov?: number; exposure?: number; sun: V3; sunI?: number; sunC?: string; target?: V3; span?: number; hemi?: [string, string, number]; fog?: [string, number, number]; bg?: string; staticShadow?: boolean; children: React.ReactNode }> = ({ width, height, pos, look, fov = 50, exposure = 1, sun, sunI = 4, sunC = "#FFD9A0", target = [0, 0, 0], span = 34, hemi = ["#FFE9C8", "#7A5534", 1.1], fog, bg = "#12161C", staticShadow, children }) => {
  const light = useMemo(() => { const l = new THREE.DirectionalLight(sunC, sunI); l.castShadow = true; l.shadow.mapSize.set(3072, 3072); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.06; l.shadow.radius = 2.2; Object.assign(l.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 1, far: 190 }); l.shadow.autoUpdate = !staticShadow; l.shadow.needsUpdate = true; return l; }, []);
  light.position.set(target[0] + sun[0], target[1] + sun[1], target[2] + sun[2]); light.target.position.set(...target);
  return <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping }} camera={{ fov, position: pos }}>
    <color attach="background" args={[bg]} />{fog && <fog attach="fog" args={fog} />}
    <Rig pos={pos} look={look} fov={fov} exposure={exposure} />
    <hemisphereLight args={hemi} /><primitive object={light} /><primitive object={light.target} />
    {children}
  </ThreeCanvas>;
};
