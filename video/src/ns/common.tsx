import React from "react";
import { useCurrentFrame } from "remotion";
import { C, COBALT, CORAL, EMERALD, DISPLAY, Highlight, MONO, S, SERIF, Shell, clamp01, ease, jitter } from "../bgmi/ui";
import { wordFinder } from "../bgmi/kit";
import { WORDS } from "./words";

/* shared pieces for the Navier-Stokes documentary (white Vox canvas with fluid streamlines) */
export const NShell: React.FC<{ n: number; children: React.ReactNode }> = ({ n, children }) => <Shell n={n} dir="ns" flow>{children}</Shell>;

export const useW = (n: number) => {
  const ws = WORDS[n];
  const w = wordFinder(ws);
  const exact = (tok: string, k = 0, fb = 5) => { const m = ws.filter((x) => x.w === tok); return m[k] ? m[k].s : fb; };
  return { w, exact };
};

export const YELLOW = "rgba(250,204,21,0.92)";

/* hand-drawn ink arrow that draws itself, with a two-stroke head */
export const InkArrow: React.FC<{ d: string; at: number; dur?: number; col?: string; width?: number; head?: [number, number, number] }> = ({ d, at, dur = 0.7, col = C.ink, width = 4, head }) => {
  const f = useCurrentFrame();
  const p = ease(f, S(at), S(at + dur));
  if (p <= 0) return null;
  return (
    <g>
      <path d={d} fill="none" stroke={col} strokeWidth={width} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {head && p > 0.92 && (
        <path d={`M${head[0]} ${head[1]} l${Math.cos(head[2] + 2.6) * 22} ${Math.sin(head[2] + 2.6) * 22} M${head[0]} ${head[1]} l${Math.cos(head[2] - 2.6) * 22} ${Math.sin(head[2] - 2.6) * 22}`}
          stroke={col} strokeWidth={width} strokeLinecap="round" fill="none" />
      )}
    </g>
  );
};

/* hand-drawn ink ring around a point */
export const InkRing: React.FC<{ x: number; y: number; rx: number; ry: number; at: number; col?: string; width?: number }> = ({ x, y, rx, ry, at, col = CORAL, width = 5 }) => {
  const f = useCurrentFrame();
  const p = ease(f, S(at), S(at + 0.6));
  if (p <= 0) return null;
  const d = `M${x - rx * 0.7} ${y - ry * 0.95} C ${x + rx * 0.5} ${y - ry * 1.3}, ${x + rx * 1.15} ${y - ry * 0.2}, ${x + rx * 0.92} ${y + ry * 0.55} S ${x - rx * 0.3} ${y + ry * 1.2}, ${x - rx * 0.98} ${y + ry * 0.3} S ${x - rx * 0.7} ${y - ry * 1.05}, ${x + rx * 0.15} ${y - ry * 1.12}`;
  return <path d={d} fill="none" stroke={col} strokeWidth={width} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
};

/* paper-cutout manuscript page with folded corner and grey text bars */
export const Page: React.FC<{ x: number; y: number; rot?: number; s?: number; op?: number; title?: boolean; seed?: number }> = ({ x, y, rot = 0, s = 1, op = 1, title, seed = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={op}>
    <path d="M-80 -104 H58 L80 -82 V104 H-80 Z" fill="#FFFFFF" stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />
    <path d="M58 -104 V-82 H80" fill="#E5E7EB" stroke={C.ink} strokeWidth={2} strokeLinejoin="round" />
    {title && <rect x={-60} y={-84} width={90} height={8} rx={2} fill={C.ink} />}
    {Array.from({ length: 11 }, (_, i) => <rect key={i} x={-60} y={-64 + i * 14} width={(96 + ((i * 37 + seed * 13) % 34)) * (i % 4 === 3 ? 0.6 : 1)} height={4} rx={2} fill="#9CA3AF" />)}
  </g>
);

/* the incompressible Navier-Stokes system, typeset in journalistic serif */
export const Equation: React.FC<{ size?: number; hi?: number; color?: string; force?: boolean }> = ({ size = 56, hi = 0, color = C.ink, force = true }) => (
  <div style={{ fontFamily: SERIF, fontSize: size, color, fontWeight: 600, textAlign: "center", lineHeight: 1.3, whiteSpace: "nowrap" }}>
    <Highlight p={hi} color={YELLOW}>
      <span><i>∂</i><b style={{ fontWeight: 800 }}>u</b>/<i>∂t</i> + (<b style={{ fontWeight: 800 }}>u</b>·∇)<b style={{ fontWeight: 800 }}>u</b> = −∇<i>p</i> + <i>ν</i>Δ<b style={{ fontWeight: 800 }}>u</b>{force ? <> + <b style={{ fontWeight: 800 }}>f</b></> : null}</span>
    </Highlight>
    <div style={{ fontSize: size * 0.62, marginTop: 6 }}>∇·<b style={{ fontWeight: 800 }}>u</b> = 0</div>
  </div>
);

/* paper-cutout gold coin */
export const Coin: React.FC<{ x: number; y: number; s?: number; label?: string; sub?: string; flip?: number }> = ({ x, y, s = 1, label = "$1M", sub = "Millennium Prize", flip = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g transform={`scale(${Math.max(0.08, Math.abs(flip))} 1)`}>
      <circle r={104} fill="#FFFFFF" />
      <circle r={92} fill="#FACC15" stroke={C.ink} strokeWidth={4} />
      <circle r={74} fill="none" stroke={C.ink} strokeWidth={2} strokeDasharray="3 6" />
      <text y={22} textAnchor="middle" fontFamily={DISPLAY} fontSize={66} fontWeight={700} fill={C.ink}>{label}</text>
      <text y={52} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={15} fontWeight={700} fill={C.ink}>{sub}</text>
    </g>
  </g>
);

/* a smooth flowing streamline band (for cutout scenes) */
export const stream = (x0: number, x1: number, y: number, amp: number, k: number, ph: number) => {
  let d = "";
  for (let x = x0; x <= x1; x += 10) d += `${x === x0 ? "M" : "L"}${x} ${(y + amp * Math.sin(x / k + ph)).toFixed(1)}`;
  return d;
};

/* stop-motion wiggle wrapper for a cut-out group */
export const Wiggle: React.FC<{ seed: number; amp?: number; children: React.ReactNode }> = ({ seed, amp = 1.2, children }) => {
  const f = useCurrentFrame();
  const [jx, jy, jr] = jitter(f, seed, amp, 5);
  return <g transform={`translate(${jx} ${jy}) rotate(${jr * 0.4})`}>{children}</g>;
};

/* emerald tick */
export const Tick: React.FC<{ x: number; y: number; p: number; s?: number; col?: string }> = ({ x, y, p, s = 1, col = EMERALD }) => (
  <path d={`M${x - 30 * s} ${y} L${x - 8 * s} ${y + 24 * s} L${x + 34 * s} ${y - 26 * s}`} fill="none" stroke={col} strokeWidth={10 * s} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
);

/* mono Lean code snippet with optional amber highlight rows */
export const LEAN = [
  "theorem ns_blowup (ν : ℝ) (hν : 0 < ν) :",
  "  ∃ u₀ f, Smooth u₀ ∧ Smooth f ∧",
  "    ¬ GlobalRegular (navierStokes ν u₀ f) := by",
  "  refine ⟨vortexTube, pulseForce, ?_, ?_, ?_⟩",
  "  · exact smooth_vortexTube",
  "  · exact smooth_pulseForce",
  "  · exact blowup_at_finite_time",
];
export const Code: React.FC<{ x: number; y: number; at: number; size?: number; col?: string; amber?: number[]; amberAt?: number }> = ({ x, y, at, size = 24, col = C.ink, amber = [], amberAt = 99 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: x, top: y, fontFamily: MONO, fontSize: size, color: col, lineHeight: 1.55, whiteSpace: "pre" }}>
      {LEAN.map((l, i) => {
        const p = ease(f, S(at + i * 0.18), S(at + i * 0.18 + 0.3));
        const a = amber.includes(i) ? ease(f, S(amberAt), S(amberAt + 0.6)) : 0;
        return (
          <div key={i} style={{ opacity: p, position: "relative" }}>
            <span style={{ position: "absolute", left: -6, right: -6, top: 4, bottom: 2, background: "rgba(245,158,11,0.35)", transformOrigin: "0 50%", transform: `scaleX(${a})` }} />
            <span style={{ position: "relative" }}>{l}</span>
          </div>
        );
      })}
    </div>
  );
};

export const _c = [COBALT, clamp01];
