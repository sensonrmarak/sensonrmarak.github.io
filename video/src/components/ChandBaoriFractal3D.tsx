import React, { useMemo } from "react";
import * as THREE from "three";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Box, StoneStage, boxes, doubleFlight, wall } from "./three-kit";
import { clamp01, ease, lerp, useSceneDur } from "../stepwell/theme";

/* Chand Baori: a 13-tier inverted pyramid. Three walls carry the V-shaped double flights; the fourth (nearest the
 * camera) is the plain gallery side. Assembles tier by tier from the rim down to the pool. */
const TIERS = 13, H = 0.95, LEDGE = 0.56;
const hw = (k: number) => 9.7 - k * LEDGE;
const tier = (k: number) => {
  const y1 = -k * H, y0 = y1 - H, w = hw(k), cols = k % 2 ? ["#C87D55", "#C27650"] : ["#D99B66", "#D29360"], b: Box[] = [];
  for (const s of [-1, 1]) {
    b.push(...wall({ axis: "z", from: -w - 0.5, to: w + 0.5, fixed: s * (w + 0.3), y0, y1, depth: 0.6, colors: cols, courses: 2 }), ...wall({ axis: "x", from: -w, to: w, fixed: s * (w + 0.3), y0, y1, depth: 0.6, colors: cols, courses: 2 }));
    b.push({ p: [s * (w + 0.28), y1 + 0.02, 0], s: [0.62, 0.07, 2 * w + 1.1], c: "#F0D5AE", j: 0 }, { p: [0, y1 + 0.02, s * (w + 0.28)], s: [2 * w, 0.07, 0.62], c: "#F0D5AE", j: 0 });
  }
  const n = Math.max(3, Math.round((2 * w) / 1.75)), u = (2 * w) / n, e = LEDGE * 0.86;
  for (let i = 0; i < n; i++) {
    const m = -w + (i + 0.5) * u, c: [string, string] = ["#F3DEC0", "#E3BC8B"];
    b.push(...doubleFlight((d) => [m + d, -w + e / 2], y0, H, u * 0.96, e, 6, false, c), ...doubleFlight((d) => [-w + e / 2, m + d], y0, H, u * 0.96, e, 6, true, c), ...doubleFlight((d) => [w - e / 2, m + d], y0, H, u * 0.96, e, 6, true, c));
  }
  return b;
};

export const ChandBaoriFractal3D: React.FC<{ width?: number; height?: number; buildFrames?: number }> = ({ width = 960, height = 680, buildFrames = 13 }) => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig(), dur = useSceneDur();
  const p = clamp01(frame / fps / dur), t = frame / fps;
  const groups = useMemo(() => Array.from({ length: TIERS }, (_, k) => boxes(tier(k), k + 1)), []);
  const ground = useMemo(() => { const r = hw(0) + 0.6, b: Box[] = []; for (const s of [-1, 1]) b.push({ p: [s * (r + 0.8), -0.4, 0], s: [1.6, 0.8, 2 * r + 3.2], c: "#E3C08F", j: 0 }, { p: [0, -0.4, s * (r + 0.8)], s: [2 * r, 0.8, 1.6], c: "#E3C08F", j: 0 }); return boxes(b, 3); }, []);
  // start almost overhead (the hypnotic plan view), tilt down into the pit, then drift closer
  const el = lerp(1.38, 0.86, ease(clamp01((t - 5.5) / 5))), az = 0.2 * Math.sin(t / 4.2), R = lerp(49, 45, ease(clamp01(t / dur)));
  const look: [number, number, number] = [0, lerp(-2, -3.6, ease(p)), lerp(0, -1.2, p)];
  const pos: [number, number, number] = [Math.sin(az) * Math.cos(el) * R, look[1] + Math.sin(el) * R, look[2] + Math.cos(az) * Math.cos(el) * R];
  const poolY = -TIERS * H + 0.75, pw = hw(TIERS - 1) * 2, wet = spring({ frame: frame - TIERS * buildFrames, fps, config: { damping: 20, stiffness: 60 } });
  return (
    <StoneStage width={width} height={height} pos={pos} look={look} fov={42} sun={[-14, 22, 9]} span={15} water={[0, poolY + 1.5, 0]}>
      <primitive object={ground} />
      {groups.map((g, k) => {
        const s = spring({ frame: frame - k * buildFrames, fps, config: { damping: 14, stiffness: 130 } });
        return <primitive key={k} object={g} position={[0, (1 - s) * 5, 0]} visible={s > 0.02} />;
      })}
      <mesh position={[0, lerp(poolY - 1, poolY, wet), 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[pw, pw]} /><meshStandardMaterial color="#0E7490" emissive="#0B6F6A" emissiveIntensity={0.6} roughness={0.45} metalness={0.15} /></mesh>
      {[0, 1, 2].map((r) => { const u = (t / 3.2 + r / 3) % 1; return <mesh key={r} position={[0, lerp(poolY - 1, poolY, wet) + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={0.2 + u * 2.5}><ringGeometry args={[0.93, 1, 48]} /><meshBasicMaterial color="#67E8F9" transparent opacity={(1 - u) * 0.8 * wet} side={THREE.DoubleSide} /></mesh>; })}
    </StoneStage>
  );
};
