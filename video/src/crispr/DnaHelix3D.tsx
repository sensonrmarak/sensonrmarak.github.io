import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";

/*
 * Real WebGL DNA double helix (@remotion/three). Two metallic tubes (teal + gold) twist around the y axis and are
 * joined by glowing A–T / C–G base-pair rungs. Every motion is a pure function of useCurrentFrame() (no useFrame):
 *   rotation.y = interpolate(frame, [0, 300], [0, 2π])  (one turn every 10 s, extended forever)
 * Options: cutAt (Cas9 double-strand break: the helix splits at its middle with a coral flash),
 *          editAt (base editing: the middle rung converts coral → green without any break),
 *          rise (finale: the helix rises up from below).
 */
const H = 6.4, R = 1.15, TURNS = 2.2, RUNGS = 18;
const BASE: Record<string, string> = { A: "#F5C518", T: "#14B8A6", C: "#F87171", G: "#60A5FA" };
const PAIRS = ["AT", "CG", "TA", "GC", "AT", "AT", "GC", "CG", "TA", "CG", "AT", "GC", "TA", "CG", "GC", "AT", "TA", "CG"];
const EDIT_I = 9; // the rung base editing rewrites

const angleAt = (y: number) => ((y + H / 2) / H) * TURNS * Math.PI * 2;
const strandCurve = (y0: number, y1: number, off: number) => {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 80; i++) {
    const y = y0 + ((y1 - y0) * i) / 80, a = angleAt(y) + off;
    pts.push(new THREE.Vector3(R * Math.cos(a), y, R * Math.sin(a)));
  }
  return new THREE.CatmullRomCurve3(pts);
};

const Helix: React.FC<{ t: number; frame: number; at: number; cutAt?: number; editAt?: number; rise?: boolean }> = ({ t, frame, at, cutAt, editAt, rise }) => {
  const geo = useMemo(() => ({
    tealTop: new THREE.TubeGeometry(strandCurve(0, H / 2, 0), 120, 0.1, 14, false),
    tealBot: new THREE.TubeGeometry(strandCurve(-H / 2, 0, 0), 120, 0.1, 14, false),
    goldTop: new THREE.TubeGeometry(strandCurve(0, H / 2, Math.PI), 120, 0.1, 14, false),
    goldBot: new THREE.TubeGeometry(strandCurve(-H / 2, 0, Math.PI), 120, 0.1, 14, false),
    half: new THREE.CylinderGeometry(0.055, 0.055, R, 10),
    ball: new THREE.SphereGeometry(0.13, 16, 16),
  }), []);
  const rungs = useMemo(() => Array.from({ length: RUNGS }, (_, i) => {
    const y = -H / 2 + ((i + 0.5) / RUNGS) * H, a = angleAt(y);
    const dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    return { y, a, q, top: y > 0, pair: PAIRS[i % PAIRS.length] };
  }), []);

  const grow = interpolate(t - at, [0, 1.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) });
  const rotY = interpolate(frame, [0, 300], [0, Math.PI * 2]); // extends past 300 → keeps turning
  const cut = cutAt !== undefined ? interpolate(t - cutAt, [0, 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const sep = cut * 0.55;
  const flash = cutAt !== undefined && t >= cutAt ? Math.max(0, 1 - (t - cutAt) / 1.2) : 0;
  const edit = editAt !== undefined ? interpolate(t - editAt, [0, 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const riseY = rise ? (1 - grow) * -5 : 0;
  const pulse = 0.6 + 0.4 * Math.sin(frame / 8);

  const metal = (c: string) => <meshStandardMaterial color={c} metalness={0.55} roughness={0.28} />;
  const glow = (c: string, k = 1) => <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.55 * k} metalness={0.1} roughness={0.4} />;

  return (
    <group rotation={[0.18, 0, -0.22]} position={[0, riseY, 0]} scale={0.25 + 0.75 * grow}>
      <group rotation={[0, rotY, 0]}>
        {[["tealTop", "#0F766E", 1], ["goldTop", "#C99A06", 1], ["tealBot", "#0F766E", -1], ["goldBot", "#C99A06", -1]].map(([k, c, s]) => (
          <mesh key={k as string} geometry={geo[k as keyof typeof geo]} position={[0, (s as number) * sep, 0]}>{metal(c as string)}</mesh>
        ))}
        {rungs.map((r, i) => {
          const off = (r.top ? 1 : -1) * sep;
          const isEdit = editAt !== undefined && i === EDIT_I;
          const cA = isEdit ? (edit > 0.5 ? "#22C55E" : "#DC2626") : BASE[r.pair[0]];
          const cB = isEdit ? (edit > 0.5 ? "#22C55E" : "#DC2626") : BASE[r.pair[1]];
          const k = isEdit ? 1.6 + 1.4 * pulse : 1;
          const pA = new THREE.Vector3(Math.cos(r.a) * R * 0.5, r.y + off, Math.sin(r.a) * R * 0.5);
          const pB = new THREE.Vector3(-Math.cos(r.a) * R * 0.5, r.y + off, -Math.sin(r.a) * R * 0.5);
          return (
            <group key={i}>
              <mesh geometry={geo.half} position={pA} quaternion={r.q}>{glow(cA, k)}</mesh>
              <mesh geometry={geo.half} position={pB} quaternion={r.q}>{glow(cB, k)}</mesh>
              <mesh geometry={geo.ball} position={[Math.cos(r.a) * R, r.y + off, Math.sin(r.a) * R]}>{metal("#0F766E")}</mesh>
              <mesh geometry={geo.ball} position={[-Math.cos(r.a) * R, r.y + off, -Math.sin(r.a) * R]}>{metal("#C99A06")}</mesh>
            </group>
          );
        })}
      </group>
      {flash > 0 && (
        <mesh rotation={[Math.PI / 2, 0, 0]} scale={1 + (1 - flash) * 0.8}>
          <torusGeometry args={[R * 1.5, 0.06, 12, 64]} />
          <meshStandardMaterial color="#DC2626" emissive="#DC2626" emissiveIntensity={2 * flash} transparent opacity={flash} />
        </mesh>
      )}
    </group>
  );
};

export const DnaHelix3D: React.FC<{ width: number; height: number; at?: number; cutAt?: number; editAt?: number; rise?: boolean }> = ({ width, height, at = 0, cutAt, editAt, rise }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <ThreeCanvas width={width} height={height} camera={{ position: [0, 0, 11.5], fov: 36 }} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} style={{ background: "transparent" }}>
      <ambientLight intensity={0.75} />
      <hemisphereLight args={["#FFF8E7", "#B7AE9A", 0.9]} />
      <directionalLight position={[5, 6, 8]} intensity={2.2} />
      <pointLight position={[-4, -2, 5]} intensity={18} color="#5EEAD4" />
      <pointLight position={[4, 3, 4]} intensity={14} color="#FDE68A" />
      <Helix t={t} frame={frame} at={at} cutAt={cutAt} editAt={editAt} rise={rise} />
    </ThreeCanvas>
  );
};
