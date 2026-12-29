import React, { useMemo } from "react";
import * as THREE from "three";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Box, StoneStage, balls, boxes, cylinders, doubleFlight, wall } from "./three-kit";
import { clamp01, ease, lerp, rnd, useSceneDur } from "../stepwell/theme";

/* 7-story inverted stepwell: a stair corridor descending between terraced sandstone walls, through pillared
 * pavilions, to the aquifer pool. Local units: one story = 2.2. */
const STORIES = 7, H = 2.2, RUN = 3.6, Z0 = 10, LAND = 1.2, STEPS = 8, BACK = -21;
const hw = (k: number) => 3.2 + (STORIES - 1 - k) * 0.7; // half width of the shaft at level k
const LIGHT = ["#D99B66", "#E0A876", "#D29360"], DARK = ["#C87D55", "#C27650", "#CF8860"], REAR = ["#B86B43", "#C0744C"];

const buildTier = (k: number, sculptures: boolean) => {
  const y1 = -k * H, y0 = y1 - H, w = hw(k), zs = Z0 - k * RUN, cols = k % 2 ? DARK : LIGHT, back = BACK - (STORIES - 1 - k) * 0.35;
  const b: Box[] = [], c: Box[] = [], s: Box[] = [];
  for (const sx of [-1, 1]) {
    b.push(...wall({ axis: "z", from: back, to: zs, fixed: sx * (w + 0.5), y0, y1, depth: 1, colors: cols }));
    b.push({ p: [sx * (w + 0.42), y1 + 0.02, (back + zs) / 2], s: [1.0, 0.14, zs - back], c: "#EBCBA0", j: 0 }); // pale coping stone on each terrace
    // crisscrossing double-flight stairs standing on the ledge of the story below
    if (k < STORIES - 1) for (let z = zs - RUN - 1.6; z > BACK + 1.2; z -= 3.6)
      b.push(...doubleFlight((u) => [sx * (w - 0.3), z + u], y0, H, 3.1, 0.6, 5, true, ["#EAC393", "#DFAF7B"]));
    // carved niches with figures between the flights
    if (k < STORIES - 1) for (let z = zs - RUN - 3.4; z > BACK + 1.2; z -= 3.6) {
      b.push({ p: [sx * (w - 0.01), y0 + 1.15, z], s: [0.1, 1.35, 0.42], c: "#7A4326", j: 0 });
      if (sculptures) { c.push({ p: [sx * (w - 0.09), y0 + 1.0, z], s: [0.22, 0.8, 0.22], c: "#F0D2A8" }); s.push({ p: [sx * (w - 0.09), y0 + 1.52, z], s: [0.24, 0.26, 0.24], c: "#F0D2A8" }); }
    }
  }
  b.push(...wall({ axis: "x", from: -w, to: w, fixed: back - 0.4, y0, y1, depth: 0.9, colors: REAR })); // rear pavilion wall
  for (let x = -w + 0.9; x <= w - 0.8; x += 1.5) b.push({ p: [x, y0 + 1.05, back + 0.06], s: [0.62, 1.4, 0.08], c: "#6E3B20", j: 0 }, { p: [x, y0 + 1.85, back + 0.14], s: [0.85, 0.12, 0.2], c: "#EBCBA0", j: 0 });
  // main stair flight + landing
  b.push({ p: [0, y1 - 0.4, zs - LAND / 2], s: [w * 2, 0.8, LAND], c: "#D8AE7E", j: 0.05 });
  for (let j = 0; j < STEPS; j++) b.push({ p: [0, y1 - ((j + 1) * H) / STEPS - 0.4, zs - LAND - (j + 0.5) * ((RUN - LAND) / STEPS)], s: [w * 2, 0.8, (RUN - LAND) / STEPS], c: j % 2 ? "#E9C496" : "#DDB182", j: 0.04 });
  return { b, c, s };
};
/** pillared pavilion standing on the landing of level k, rising story by story to the surface */
const buildPavilion = (k: number) => {
  const b: Box[] = [], c: Box[] = [], z = Z0 - k * RUN - LAND / 2;
  for (let s = k - 1; s >= 0; s--) {
    const y0 = -(s + 1) * H, w = hw(s);
    for (const fx of [-0.94, -0.5, 0.5, 0.94]) for (const dz of [-0.42, 0.42]) {
      const x = fx * w;
      c.push({ p: [x, y0 + H / 2, z + dz], s: [0.3, H, 0.3], c: "#A9623C" });
      b.push({ p: [x, y0 + 0.12, z + dz], s: [0.46, 0.24, 0.46], c: "#8C4A27" }, { p: [x, y0 + H - 0.42, z + dz], s: [0.62, 0.18, 0.46], c: "#E6BA8A" });
    }
    b.push({ p: [0, y0 + H - 0.17, z], s: [w * 2, 0.32, 1.3], c: "#C9855A" }, { p: [0, y0 + H + 0.02, z], s: [w * 2, 0.08, 1.5], c: "#EBCBA0", j: 0 });
  }
  return { b, c };
};

const floorY = (z: number) => -clamp01((Z0 - z) / (STORIES * RUN)) * STORIES * H;
/** camera pose along the visit: 0 = aerial view of the open well … 0.25 = top stair … 1 = above the pool */
const pose = (u: number, waterY: number, orbit: number, far: number) => {
  const a = ease(clamp01(u / 0.3)), z = lerp(14, -10.5, clamp01((u - 0.18) / 0.82));
  const eye = Math.max(floorY(z - 0.4) + 1.35, waterY + 1.3) + (z > Z0 ? (z - Z0) * 0.3 : 0);
  const air: [number, number, number] = [Math.sin(orbit) * 24 * far, 16 * far, 2 + Math.cos(orbit) * 22 * far], airLook: [number, number, number] = [0, -5.5, -5];
  const mix = (p: number[], q: number[]) => p.map((v, i) => lerp(v, q[i], a)) as [number, number, number];
  return { pos: mix(air, [0, eye, z]), look: mix(airLook, [0, Math.max(eye - 2.7, waterY - 0.6), z - 8]) };
};

export const Stepwell3DCorridor: React.FC<{
  mode?: "descent" | "ascent" | "silt"; waterLevel?: number; width?: number; height?: number; range?: [number, number]; orbit?: [number, number]; sculptures?: boolean; build?: boolean; progress?: number; shift?: number; far?: number;
}> = ({ mode = "descent", waterLevel = 0.35, width, height, range, orbit = [0.75, 0.35], sculptures = true, build = false, progress, shift = 0, far = 1 }) => {
  const frame = useCurrentFrame();
  const vc = useVideoConfig(), dur = useSceneDur();
  const silt = mode === "silt";
  const p = progress ?? clamp01(frame / vc.fps / dur), [r0, r1] = range ?? (mode === "ascent" ? [1, 0] : silt ? [0.6, 0.75] : [0, 1]);
  const waterY = -STORIES * H + waterLevel * 5.5;
  const cam = pose(lerp(r0, r1, p), waterY, lerp(orbit[0], orbit[1], p), far);

  const tiers = useMemo(() => Array.from({ length: STORIES }, (_, k) => {
    const g = new THREE.Group(), t = buildTier(k, sculptures);
    g.add(boxes(t.b, k + 1)); if (t.c.length) g.add(cylinders(t.c, k + 20), balls(t.s, k + 40));
    if (k === 2 || k === 4 || k === 6) { const v = buildPavilion(k); g.add(boxes(v.b, k + 60), cylinders(v.c, k + 80)); }
    return g;
  }), [sculptures]);
  const earth = useMemo(() => { // the block of desert the well is carved from
    const top = hw(0) + 1, b: Box[] = [];
    for (const sx of [-1, 1]) b.push({ p: [sx * (top + 2.2), -0.35, -6], s: [4.4, 0.7, 36], c: "#E3C08F", j: 0 }, { p: [sx * (top + 2.2), -4.7, -6], s: [4.4, 8, 36], c: "#9C6644", j: 0 }, { p: [sx * (top + 2.2), -12.6, -6], s: [4.4, 7.8, 36], c: "#78553A", j: 0 });
    b.push({ p: [0, -0.35, -24.2], s: [(top + 0) * 2, 0.7, 0.6], c: "#E3C08F", j: 0 }, { p: [0, -1.1, Z0 + 1], s: [top * 2, 2.2, 2], c: "#D9B080", j: 0 });
    b.push({ p: [0, -5.15, Z0 + 1.6], s: [top * 2, 5.9, 0.8], c: "#9C6644", j: 0 }, { p: [0, -12.3, Z0 + 1.6], s: [top * 2, 8.4, 0.8], c: "#78553A", j: 0 }); // front face of the block
    return boxes(b, 9);
  }, []);
  const people = useMemo(() => { // visitors on the landings, for scale
    const c: Box[] = [], h: Box[] = [], sari = ["#C2410C", "#0E7490", "#B91C1C", "#F5C518", "#7C3AED", "#F3EFE4"];
    for (let k = 1; k < 6; k++) for (let i = 0; i < 2; i++) {
      const x = (i ? 1 : -1) * hw(k) * (0.62 + 0.14 * rnd(k, i)), z = Z0 - k * RUN - 0.3 - 0.5 * rnd(i, k), y = -k * H;
      if (y < waterY + 0.1) continue;
      c.push({ p: [x, y + 0.42, z], s: [0.34, 0.84, 0.34], c: sari[(k * 2 + i) % 6], j: 0 }); h.push({ p: [x, y + 0.98, z], s: [0.25, 0.28, 0.25], c: "#6B3F24", j: 0 });
      if (i === k % 2) h.push({ p: [x, y + 1.24, z], s: [0.34, 0.3, 0.34], c: "#B45309", j: 0 }); // water pot
    }
    const g = new THREE.Group(); g.add(cylinders(c, 7), balls(h, 8)); return g;
  }, [waterY]);
  const junk = useMemo(() => { // silt, fallen masonry, rubbish
    const b: Box[] = [];
    for (let i = 0; i < 230; i++) {
      const z = lerp(2, -18, rnd(i, 1)), k = Math.min(6, Math.floor((Z0 - z) / RUN)), big = rnd(i, 4) > 0.86, s = big ? 0.55 : 0.16 + rnd(i, 2) * 0.32;
      b.push({ p: [(rnd(i, 3) * 2 - 1) * (hw(k) - 0.4), Math.max(floorY(z) + s * 0.3, waterY + 0.02), z], s: [s * 1.5, s, s], c: ["#A6774F", "#8A6A4A", "#7A7355", "#B98A5E", "#7C6A55"][i % 5], ry: rnd(i, 5) * 3, rz: (rnd(i, 6) - 0.5) * 0.9 });
    }
    return boxes(b, 5);
  }, [waterY]);
  const waves = useMemo(() => new THREE.PlaneGeometry(17, 34, 40, 80), []);
  { // gentle deterministic ripples
    const a = waves.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < a.count; i++) a.setZ(i, silt ? 0 : 0.045 * Math.sin(a.getX(i) * 2.1 + frame / 11) + 0.04 * Math.cos(a.getY(i) * 1.7 - frame / 14));
    a.needsUpdate = true; waves.computeVertexNormals();
  }
  return (
    <StoneStage width={width ?? vc.width} height={height ?? vc.height} pos={cam.pos} look={cam.look} fov={50} shift={shift} sun={[-9, 26, 16]} span={26} water={silt ? undefined : [0, waterY + 2, -17]} ambient={silt ? 0.7 : 0.95}>
      <primitive object={earth} />
      {tiers.map((g, k) => {
        const s = build ? spring({ frame: frame - k * 4, fps: vc.fps, config: { damping: 15, stiffness: 120 } }) : 1;
        return <primitive key={k} object={g} position={[0, (1 - s) * 9, 0]} visible={s > 0.01} />;
      })}
      {silt ? <primitive object={junk} /> : (!build || frame > 45) && <primitive object={people} />}
      <mesh geometry={waves} position={[0, waterY, -9]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial color={silt ? "#786852" : "#0E7490"} emissive={silt ? "#3A2F22" : "#0B5D75"} emissiveIntensity={0.55} metalness={0.15} roughness={silt ? 0.95 : 0.42} transparent opacity={0.94} />
      </mesh>
    </StoneStage>
  );
};
