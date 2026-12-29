import React from "react";
import { Img, staticFile } from "remotion";
import { WATER, rnd, useT } from "./motion";

/* ── Live plate effects, drawn in plate coordinates (1920x1080) inside a KineticCard ── */

type Rect = [number, number, number, number]; // fractions x0,y0,x1,y1

const feather = (e = 0.12) => {
  const g = (dir: string) => `linear-gradient(${dir}, transparent 0%, #000 ${e * 100}%, #000 ${100 - e * 100}%, transparent 100%)`;
  return { WebkitMaskImage: `${g("to right")}, ${g("to bottom")}`, WebkitMaskComposite: "source-in", maskComposite: "intersect" } as React.CSSProperties;
};

/**
 * Animated displacement of one region of the still: a fractal-noise field scrolls through the region
 * (flow) or breathes in place (rustle), pushing the paper pixels around so water runs and leaves stir.
 */
export const LiveRegion: React.FC<{
  src: string; rect: Rect; id: string; kind?: "flow" | "rustle"; freq?: [number, number]; scale?: number; speed?: number; dirY?: boolean; octaves?: number; edge?: number;
}> = ({ src, rect, id, kind = "flow", freq = [0.006, 0.035], scale = 14, speed = 45, dirY = false, octaves = 2, edge = 0.1 }) => {
  const { t } = useT();
  const [x0, y0, x1, y1] = rect;
  const W = (x1 - x0) * 1920, H = (y1 - y0) * 1080;
  let dx = 0, dy = 0, sc = scale;
  if (kind === "flow") {
    if (dirY) dy = (t * speed) % H;
    else dx = (t * speed) % W;
  } else {
    dx = 30 + Math.sin(t * 0.9) * 26 + Math.sin(t * 2.1) * 6;
    dy = 30 + Math.cos(t * 0.7) * 24;
    sc = scale * (0.75 + 0.25 * Math.sin(t * 1.3));
  }
  const fx = { x: dx > 0 || kind === "rustle" ? "-1" : "0", w: dx > 0 || kind === "rustle" ? "2" : "1", y: dy > 0 || kind === "rustle" ? "-1" : "0", h: dy > 0 || kind === "rustle" ? "2" : "1" };
  return (
    <div style={{ position: "absolute", left: x0 * 1920, top: y0 * 1080, width: W, height: H, ...feather(edge) }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <filter id={id} x={fx.x} y={fx.y} width={fx.w} height={fx.h} colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency={`${freq[0]} ${freq[1]}`} numOctaves={octaves} seed={7} result="n" />
            <feOffset in="n" dx={dx} dy={dy} result="m" />
            <feDisplacementMap in="SourceGraphic" in2="m" scale={sc} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", filter: `url(#${id})` }}>
        <Img src={staticFile(src)} style={{ position: "absolute", left: -x0 * 1920, top: -y0 * 1080, width: 1920, height: 1080 }} />
      </div>
    </div>
  );
};

/** specular glints riding on moving water */
export const WaterSheen: React.FC<{ rect: Rect; n?: number; seed?: number; color?: string }> = ({ rect, n = 26, seed = 1, color = "#FFFFFF" }) => {
  const { t } = useT();
  const [x0, y0, x1, y1] = rect;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: n }, (_, i) => {
        const a = rnd(i + seed * 17), b = rnd(i * 2.7 + seed), c = rnd(i * 5.3 + 4);
        const span = (x1 - x0) * 1920;
        const x = x0 * 1920 + ((a * span + t * (60 + c * 80)) % span);
        const y = (y0 + b * (y1 - y0)) * 1080;
        const o = Math.max(0, Math.sin(t * (1.5 + c * 2) + i)) * 0.7;
        return <ellipse key={i} cx={x} cy={y} rx={14 + c * 26} ry={2.2} fill={color} opacity={o} />;
      })}
    </svg>
  );
};

/** translucent vellum mist bands drifting sideways */
export const Mist: React.FC<{ y: number; h?: number; opacity?: number; speed?: number; n?: number; seed?: number }> = ({ y, h = 0.12, opacity = 0.55, speed = 30, n = 5, seed = 2 }) => {
  const { t } = useT();
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: n }, (_, i) => {
        const a = rnd(i + seed * 9), c = rnd(i * 3.3 + seed);
        const w = 520 + c * 520;
        const x = ((a * 2600 + t * speed * (0.6 + c)) % 2600) - 600;
        const yy = (y + (rnd(i * 7 + seed) - 0.5) * h) * 1080;
        return <div key={i} style={{ position: "absolute", left: x, top: yy - 60, width: w, height: 120 + c * 80, borderRadius: "50%", background: "radial-gradient(ellipse at center, rgba(255,255,255,0.95), rgba(255,255,255,0) 68%)", opacity: opacity * (0.6 + 0.4 * Math.sin(t * 0.4 + i)) }} />;
      })}
    </div>
  );
};

/** falling rain streaks (diagonal) */
export const RainStreaks: React.FC<{ rect?: Rect; n?: number; color?: string; opacity?: number; slant?: number; len?: number; at?: number }> = ({ rect = [0, 0, 1, 1], n = 90, color = "#A9BFCC", opacity = 0.5, slant = 14, len = 46, at = 0 }) => {
  const { t } = useT();
  if (t < at) return null;
  const [x0, y0, x1, y1] = rect;
  const W = (x1 - x0) * 1920, H = (y1 - y0) * 1080;
  const o = Math.min(1, (t - at) * 2) * opacity;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: o }}>
      {Array.from({ length: n }, (_, i) => {
        const a = rnd(i * 1.3 + 2), c = rnd(i * 4.1 + 9);
        const sp = 1100 + c * 700;
        const yy = y0 * 1080 + ((t * sp + a * 5000) % (H + len)) - len;
        const xx = x0 * 1920 + ((i * 97.3 + a * 400) % W) - ((yy - y0 * 1080) / H) * slant * 3;
        return <line key={i} x1={xx} y1={yy} x2={xx - slant} y2={yy + len} stroke={color} strokeWidth={2 + c * 1.5} strokeLinecap="round" />;
      })}
    </svg>
  );
};

/** expanding ripple rings where drops land */
export const Ripples: React.FC<{ points: [number, number][]; at?: number; color?: string; period?: number; r?: number }> = ({ points, at = 0, color = WATER, period = 1.6, r = 46 }) => {
  const { t } = useT();
  if (t < at) return null;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      {points.map(([fx, fy], i) =>
        [0, 0.5].map((ph, j) => {
          const k = (((t - at) / period + ph + rnd(i) ) % 1);
          return <ellipse key={`${i}${j}`} cx={fx * 1920} cy={fy * 1080} rx={r * k * 1.6} ry={r * k * 0.6} fill="none" stroke={color} strokeWidth={3.5 * (1 - k)} opacity={1 - k} />;
        }),
      )}
    </svg>
  );
};

/** twinkling moisture droplets */
export const Glints: React.FC<{ rect: Rect; n?: number; seed?: number }> = ({ rect, n = 18, seed = 3 }) => {
  const { t } = useT();
  const [x0, y0, x1, y1] = rect;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: n }, (_, i) => {
        const x = (x0 + rnd(i + seed) * (x1 - x0)) * 1920, y = (y0 + rnd(i * 3.7 + seed) * (y1 - y0)) * 1080;
        const k = Math.max(0, Math.sin(t * (1.2 + rnd(i * 9)) * 2 + i * 1.7));
        const s = 4 + 8 * k;
        return (
          <g key={i} opacity={k}>
            <circle cx={x} cy={y} r={3.2} fill="#FFFFFF" />
            <path d={`M${x - s * 2} ${y} L${x + s * 2} ${y} M${x} ${y - s * 2} L${x} ${y + s * 2}`} stroke="#FFFFFF" strokeWidth={1.4} opacity={0.8} />
          </g>
        );
      })}
    </svg>
  );
};

/** warm dappled light drifting over the plate */
export const Dapple: React.FC<{ opacity?: number }> = ({ opacity = 0.35 }) => {
  const { t } = useT();
  const spots = [0, 1, 2, 3, 4].map((i) => `radial-gradient(circle at ${30 + i * 12 + Math.sin(t * 0.3 + i) * 10}% ${30 + Math.cos(t * 0.25 + i * 2) * 25}%, rgba(255,226,150,0.9) 0%, rgba(255,226,150,0) ${10 + i * 2}%)`).join(",");
  return <div style={{ position: "absolute", inset: 0, background: spots, mixBlendMode: "soft-light", opacity }} />;
};

/** sun shafts from a corner */
export const SunRays: React.FC<{ x?: number; y?: number; opacity?: number }> = ({ x = 0.72, y = 0.02, opacity = 0.35 }) => {
  const { t } = useT();
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
      <defs>
        <linearGradient id="sunray" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE7A8" stopOpacity={0.9} />
          <stop offset="1" stopColor="#FFE7A8" stopOpacity={0} />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3, 4].map((i) => {
        const ang = -40 + i * 14 + Math.sin(t * 0.3 + i) * 3;
        const o = opacity * (0.55 + 0.45 * Math.sin(t * 0.7 + i * 1.3));
        return <rect key={i} x={x * 1920 - 30 - i * 6} y={y * 1080} width={60 + i * 14} height={1300} fill="url(#sunray)" opacity={o} transform={`rotate(${ang} ${x * 1920} ${y * 1080})`} />;
      })}
    </svg>
  );
};

/** bright storm flash */
export const Lightning: React.FC<{ times: number[] }> = ({ times }) => {
  const { t } = useT();
  const o = times.reduce((m, a) => Math.max(m, t >= a && t < a + 0.5 ? (t - a < 0.06 ? 1 : t - a < 0.12 ? 0.25 : t - a < 0.2 ? 0.75 : Math.max(0, 1 - (t - a) / 0.5)) : 0), 0);
  return <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", opacity: o * 0.4, mixBlendMode: "screen" }} />;
};

/** warm pollen motes drifting upward through the plate */
export const Pollen: React.FC<{ n?: number; seed?: number; opacity?: number }> = ({ n = 30, seed = 5, opacity = 0.75 }) => {
  const { t } = useT();
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: n }, (_, i) => {
        const a = rnd(i + seed * 11), c = rnd(i * 6.1 + seed);
        const y = 1120 - ((t * (14 + c * 22) + rnd(i * 2.9) * 1160) % 1160);
        const x = a * 1920 + Math.sin(t * (0.5 + c) + i) * 40;
        const r = 2 + c * 3;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: "50%", background: "#FFF3C4", opacity: opacity * (0.5 + 0.5 * Math.sin(t * 1.7 + i)), boxShadow: "0 0 10px rgba(255,236,170,0.9)" }} />;
      })}
    </div>
  );
};
