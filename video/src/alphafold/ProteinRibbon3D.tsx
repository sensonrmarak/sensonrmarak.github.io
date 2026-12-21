import React, { useId } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CORAL, CYAN, GOLD, TEAL } from "./theme";

/*
 * Procedural protein, drawn as pure animated SVG + CSS 3D (no WebGL, so it renders identically in headless Chrome).
 * A 1D amino-acid string (beads on a gently zig-zagging line) folds into a compact 3D structure: a trefoil-knot
 * backbone wrapped in an α-helix coil, so it reads as a packed bundle of helices. `progress` 0 → 1 morphs
 * flat → folded. Every frame the 3D points are rotated, perspective-projected, depth-sorted and stroked as
 * tube segments (shadow body + coloured core + specular highlight, plus an optional blurred glow layer).
 * It also breathes on its own (useCurrentFrame), so it is never static even when progress is held.
 */
type V = [number, number, number];
const N = 180; // backbone points
const BEADS = 36; // amino acids drawn on the flat string
const PALETTE = [CYAN, TEAL, "#22C55E", GOLD, "#FB923C", CORAL, "#A78BFA", CYAN];
const CAM_Z = 10.5, HALF_VIEW = CAM_Z * Math.tan((17.5 * Math.PI) / 180); // fov 35°

const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V): V => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const knot = (s: number): V => { const a = s * Math.PI * 2; return mul([Math.sin(a) + 2 * Math.sin(2 * a), Math.cos(a) - 2 * Math.cos(2 * a), -Math.sin(3 * a)], 0.72); };
const FOLDED: V[] = Array.from({ length: N }, (_, i) => {
  const s = i / (N - 1), k = knot(s), k2 = knot(s + 1e-3);
  const tan = norm([k2[0] - k[0], k2[1] - k[1], k2[2] - k[2]]);
  const n1 = norm(cross([0, 0, 1], tan)), n2 = norm(cross(tan, n1));
  const w = s * Math.PI * 2 * 11, r = 0.34; // ≈ 11 helix turns around the backbone
  return add(k, add(mul(n1, Math.cos(w) * r), mul(n2, Math.sin(w) * r)));
});
const FLAT: V[] = Array.from({ length: N }, (_, i) => { const s = i / (N - 1); return [(s - 0.5) * 9.2, Math.sin(s * Math.PI * 22) * 0.13, 0]; });

const PAL = PALETTE.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
const colorAt = (u: number, shade = 1) => {
  const x = Math.max(0, Math.min(1, u)) * (PAL.length - 1), i = Math.min(PAL.length - 2, Math.floor(x)), f = x - i;
  const c = PAL[i].map((v, j) => Math.round(Math.min(255, (v + (PAL[i + 1][j] - v) * f) * shade)));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/** transparent 3D protein overlay; place it inside a sized box (flex child or absolute) */
export const ProteinRibbon3D: React.FC<{ width: number; height: number; progress: number; rotY?: number; rotX?: number; glow?: boolean; scale?: number; style?: React.CSSProperties }> = ({ width, height, progress, rotY = 0, rotX = 0.25, glow = false, scale = 1, style }) => {
  const frame = useCurrentFrame(); // scene-local (component lives inside the scene's <Sequence>)
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const p = ease(Math.max(0, Math.min(1, progress)));
  // continuous life: breathing tilt on top of the scene-driven rotation
  const ax = rotX + Math.sin(frame / 38) * 0.12, ay = rotY + Math.sin(frame / 55) * 0.08;
  const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
  const px = (height / 2 / HALF_VIEW) * scale;
  const proj = (v: V) => {
    const x1 = v[0] * cy + v[2] * sy, z1 = -v[0] * sy + v[2] * cy; // rotate Y
    const y2 = v[1] * cx - z1 * sx, z2 = v[1] * sx + z1 * cx; // rotate X
    const k = CAM_Z / (CAM_Z - z2 * scale); // perspective
    return { x: width / 2 + x1 * px * k, y: height / 2 - y2 * px * k, z: z2, k };
  };
  const P = FLAT.map((fl, i) => proj(lerp(fl, FOLDED[i], p)));
  const radius = (0.1 + 0.03 * p) * px;
  const segs = P.slice(0, -1).map((a, i) => ({ a, b: P[i + 1], u: i / (N - 2), z: (a.z + P[i + 1].z) / 2 })).sort((m, n) => m.z - n.z);
  const beadR = 0.2 * px * Math.max(0, 1 - p * 1.6);
  const beads = beadR > 0.5 ? Array.from({ length: BEADS }, (_, i) => { const u = (i + 0.5) / BEADS; return { ...P[Math.round(u * (N - 1))], u }; }).sort((m, n) => m.z - n.z) : [];
  const shade = (z: number) => 0.62 + 0.38 * interpolate(z, [-3, 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  type Seg = (typeof segs)[number];
  const line = (s: Seg, w: number, stroke: string, op = 1, dy = 0) => <line x1={s.a.x} y1={s.a.y + dy} x2={s.b.x} y2={s.b.y + dy} stroke={stroke} strokeWidth={w} strokeLinecap="round" strokeOpacity={op} />;
  return (
    <div style={{ width, height, position: "relative", flex: "0 0 auto", perspective: 1400, ...style }}>
      <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateX(${Math.sin(frame / 47) * 6}deg) rotateZ(${Math.sin(frame / 61) * 2}deg) translateY(${Math.sin(frame / 29) * 6}px)` }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: "visible", display: "block" }}>
          <defs>
            <filter id={`g${id}`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={radius * 1.6} /></filter>
            {PALETTE.map((c, i) => (
              <radialGradient key={i} id={`b${id}${i}`} cx="35%" cy="30%" r="70%"><stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.85} /><stop offset="35%" stopColor={c} /><stop offset="100%" stopColor={c} stopOpacity={0.8} /></radialGradient>
            ))}
          </defs>
          {glow && <g filter={`url(#g${id})`} opacity={0.55}>{segs.map((s, i) => <React.Fragment key={i}>{line(s, radius * 5 * s.a.k, colorAt(s.u), 0.55)}</React.Fragment>)}</g>}
          {segs.map((s, i) => {
            const k = s.a.k, sh = shade(s.z);
            return (
              <g key={i}>
                {line(s, radius * 2.3 * k, colorAt(s.u, 0.45 * sh))}
                {line(s, radius * 1.75 * k, colorAt(s.u, sh))}
                {line(s, radius * 0.55 * k, "#FFFFFF", 0.35 * sh, -radius * 0.45 * k)}
              </g>
            );
          })}
          {beads.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={beadR * b.k} fill={`url(#b${id}${Math.round(b.u * (PALETTE.length - 1))})`} stroke="rgba(0,0,0,0.18)" strokeWidth={1.5} />)}
        </svg>
      </div>
    </div>
  );
};
