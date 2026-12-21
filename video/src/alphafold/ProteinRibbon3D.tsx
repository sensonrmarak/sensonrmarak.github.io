import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { CORAL, CYAN, GOLD, TEAL } from "./theme";

/*
 * Procedural protein: a 1D amino-acid string (beads on a gently zig-zagging line) that folds into a compact 3D
 * structure. The folded form is a trefoil-knot backbone wrapped in an α-helix coil, so it reads as a packed bundle
 * of helices. `progress` 0 → 1 morphs flat → folded; the tube is rebuilt along a CatmullRomCurve3 every frame.
 */
const N = 180; // backbone control points
const BEADS = 36; // amino acids drawn on the flat string
const PALETTE = [CYAN, TEAL, "#22C55E", GOLD, "#FB923C", CORAL, "#A78BFA", CYAN].map((c) => new THREE.Color(c));

const flatPoint = (s: number) => new THREE.Vector3((s - 0.5) * 9.2, Math.sin(s * Math.PI * 22) * 0.13, 0);
const foldedPoint = (s: number) => {
  // trefoil knot backbone
  const a = s * Math.PI * 2;
  const k = new THREE.Vector3(Math.sin(a) + 2 * Math.sin(2 * a), Math.cos(a) - 2 * Math.cos(2 * a), -Math.sin(3 * a)).multiplyScalar(0.72);
  // helical coil around it (≈ 11 helix turns): offset in the plane normal to the local tangent
  const e = 1e-3, a2 = (s + e) * Math.PI * 2;
  const k2 = new THREE.Vector3(Math.sin(a2) + 2 * Math.sin(2 * a2), Math.cos(a2) - 2 * Math.cos(2 * a2), -Math.sin(3 * a2)).multiplyScalar(0.72);
  const tan = k2.sub(k).normalize();
  const n1 = new THREE.Vector3(0, 0, 1).cross(tan).normalize();
  const n2 = tan.clone().cross(n1).normalize();
  const w = s * Math.PI * 2 * 11, r = 0.34;
  return k.add(n1.multiplyScalar(Math.cos(w) * r)).add(n2.multiplyScalar(Math.sin(w) * r));
};
const colorAt = (u: number) => {
  const x = u * (PALETTE.length - 1), i = Math.min(PALETTE.length - 2, Math.floor(x));
  return PALETTE[i].clone().lerp(PALETTE[i + 1], x - i);
};
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

const Cam: React.FC = () => { const { camera } = useThree(); camera.position.set(0, 0, 10.5); camera.lookAt(0, 0, 0); return null; };

const Ribbon: React.FC<{ progress: number; rotY: number; rotX: number; glow: boolean; scale: number }> = ({ progress, rotY, rotX, glow, scale }) => {
  const p = ease(Math.max(0, Math.min(1, progress)));
  const { geo, glowGeo, beads } = useMemo(() => {
    const pts = Array.from({ length: N }, (_, i) => { const s = i / (N - 1); return flatPoint(s).lerp(foldedPoint(s), p); });
    const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
    const make = (radius: number) => {
      const g = new THREE.TubeGeometry(curve, 620, radius, 10, false);
      const cols: number[] = [], rings = 621, radial = 11;
      for (let i = 0; i < rings; i++) { const c = colorAt(i / (rings - 1)); for (let j = 0; j < radial; j++) cols.push(c.r, c.g, c.b); }
      g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
      return g;
    };
    const beads = Array.from({ length: BEADS }, (_, i) => { const u = (i + 0.5) / BEADS; return { pos: curve.getPointAt(u), color: colorAt(u) }; });
    return { geo: make(0.1 + 0.03 * p), glowGeo: glow ? make(0.3) : null, beads };
  }, [p, glow]);
  const beadScale = Math.max(0, 1 - p * 1.6);
  return (
    <group rotation={[rotX, rotY, 0]} scale={scale}>
      <mesh geometry={geo}><meshStandardMaterial vertexColors roughness={0.35} metalness={0.1} emissive={glow ? "#0b3a4a" : "#000000"} /></mesh>
      {glowGeo && <mesh geometry={glowGeo}><meshBasicMaterial vertexColors transparent opacity={0.16} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>}
      {beadScale > 0 && beads.map((b, i) => (
        <mesh key={i} position={b.pos} scale={beadScale}>
          <sphereGeometry args={[0.2, 18, 14]} />
          <meshStandardMaterial color={b.color} roughness={0.3} emissive={glow ? b.color : "#000000"} emissiveIntensity={glow ? 0.25 : 0} />
        </mesh>
      ))}
    </group>
  );
};

/** transparent 3D protein overlay; place it inside a sized box (flex child or absolute) */
export const ProteinRibbon3D: React.FC<{ width: number; height: number; progress: number; rotY?: number; rotX?: number; glow?: boolean; scale?: number; style?: React.CSSProperties }> = ({ width, height, progress, rotY = 0, rotX = 0.25, glow = false, scale = 1, style }) => (
  <div style={{ width, height, position: "relative", flex: "0 0 auto", ...style }}>
    <ThreeCanvas width={width} height={height} camera={{ fov: 35 }} gl={{ alpha: true, antialias: true }} style={{ background: "transparent" }}>
      <Cam />
      <ambientLight intensity={glow ? 0.7 : 0.9} />
      <directionalLight position={[4, 6, 8]} intensity={glow ? 2.2 : 2.6} />
      <pointLight position={[-6, -3, 5]} intensity={glow ? 30 : 10} color={glow ? CYAN : "#ffffff"} />
      <Ribbon progress={progress} rotY={rotY} rotX={rotX} glow={glow} scale={scale} />
    </ThreeCanvas>
  </div>
);
