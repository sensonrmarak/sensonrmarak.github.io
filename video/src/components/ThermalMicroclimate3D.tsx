import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { SANS, clamp01, ease, rnd } from "../stepwell/theme";

/* Shaded shaft cross-section: hot desert air sinks, loses heat to stone and groundwater, and pools as a cool gallery. */
const W = 820, HT = 560, G = 128, B = 520;
const mix = (u: number) => { const a = [234, 88, 12], b = [8, 145, 178]; return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * clamp01(u))).join(",")})`; };
export const ThermalMicroclimate3D: React.FC<{ at?: { air?: number; stone?: number; water?: number; gallery?: number } }> = ({ at = {} }) => {
  const frame = useCurrentFrame(), t = frame / useVideoConfig().fps, on = (a = 0, l = 0.8) => ease(clamp01((t - a) / l));
  const air = on(at.air), stone = on(at.stone), water = on(at.water), gal = on(at.gallery), wy = 462 + 2 * Math.sin(t * 1.6);
  const L = (k: number) => 210 + k * 22, floors = [0, 1, 2, 3, 4, 5].map((k) => ({ k, y: G + k * 58 }));
  return (
    <div style={{ width: W, height: HT, transform: `perspective(1800px) rotateY(${Math.sin(t / 2.6) * 2.4}deg) rotateX(1.5deg)`, filter: "drop-shadow(0 26px 26px rgba(60,40,20,0.28))" }}>
      <svg viewBox={`0 0 ${W} ${HT}`} width="100%" height="100%" style={{ display: "block" }}>
        <defs><linearGradient id="thA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FDBA74" /><stop offset="0.45" stopColor="#FDE9C9" /><stop offset="1" stopColor="#A5E3EE" /></linearGradient><clipPath id="thC"><rect width={W} height={HT} rx={14} /></clipPath></defs>
        <g clipPath="url(#thC)">
          <rect width={W} height={HT} fill="#FEF3C7" />
          {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M0 ${40 + i * 18} ${Array.from({ length: 28 }, (_, j) => `L${j * 31} ${40 + i * 18 + Math.sin(j * 0.8 + t * 3 + i) * 5}`).join("")}`} fill="none" stroke="#F59E0B" strokeOpacity={0.4} strokeWidth={3} />)}
          <circle cx={724} cy={54} r={32} fill="#F59E0B" /><circle cx={724} cy={54} r={42 + 3 * Math.sin(t * 4)} fill="none" stroke="#F59E0B" strokeWidth={4} strokeDasharray="6 10" />
          <rect y={G} width={W} height={HT - G} fill="#B86B43" /><rect y={G} width={W} height={12} fill="#E2B47D" />
          {Array.from({ length: 90 }, (_, i) => <rect key={i} x={rnd(i, 1) * W} y={G + 20 + rnd(i, 2) * 400} width={12 + rnd(i, 3) * 26} height={4} rx={2} fill={i % 2 ? "#8C4A27" : "#D99B66"} opacity={0.45} />)}
          {/* stone slowly absorbing heat: a thin warm skin only */}
          <path d={`M${L(0)} ${G} ${floors.map((f) => `L${L(f.k)} ${f.y + 58} L${L(f.k + 1)} ${f.y + 58}`).join(" ")} L${L(6)} ${B} L${W - L(6)} ${B} ${[...floors].reverse().map((f) => `L${W - L(f.k + 1)} ${f.y + 58} L${W - L(f.k)} ${f.y + 58}`).join(" ")} L${W - L(0)} ${G} Z`} fill="url(#thA)" stroke="#6B3A1E" strokeWidth={5} strokeLinejoin="round" />
          {/* shaded galleries opening off each story */}
          {floors.slice(1, 6).map((f) => [-1, 1].map((s) => { const x0 = s < 0 ? L(f.k) - 92 : W - L(f.k); return <g key={`${f.k}${s}`}>
            <rect x={x0} y={f.y + 10} width={92} height={44} fill={f.k === 5 && gal > 0 ? `rgba(34,182,206,${0.45 + 0.5 * gal})` : "#5B3420"} />{[0, 1, 2].map((i) => <rect key={i} x={x0 + 10 + i * 32} y={f.y + 10} width={9} height={44} fill="#E6BA8A" />)}<rect x={x0 - 4} y={f.y + 4} width={100} height={8} fill="#F0D5AE" /><rect x={x0 - 4} y={f.y + 52} width={100} height={6} fill="#E6BA8A" /></g>; }))}
          {stone > 0 && [-1, 1].map((s) => floors.slice(0, 5).map((f) => <path key={`${s}${f.k}`} d={`M${s < 0 ? L(f.k) : W - L(f.k)} ${f.y + 3} v52`} stroke="#EA580C" strokeWidth={7} opacity={stone * (0.9 - f.k * 0.17)} />))}
          <rect x={L(6)} y={wy} width={W - 2 * L(6)} height={B - wy} fill="#0E7490" opacity={0.95} /><rect x={L(6)} y={wy} width={W - 2 * L(6)} height={5} fill="#67E8F9" />
          {water > 0 && [0, 1, 2].map((i) => { const u = (t * 0.6 + i / 3) % 1; return <ellipse key={i} cx={W / 2} cy={wy + 14} rx={8 + u * 60} ry={2 + u * 9} fill="none" stroke="#A5F3FC" strokeWidth={2.5} opacity={(1 - u) * water} />; })}
          {/* sinking air */}
          {air > 0 && Array.from({ length: 24 }, (_, i) => { const u = (t * 0.17 + rnd(i, 5)) % 1, y = 60 + u * 385, x = W / 2 + (rnd(i, 6) - 0.5) * 2 * Math.max(26, 175 - u * 125), c = mix((y - G) / 300); return <g key={i} transform={`translate(${x} ${y})`} opacity={air * Math.min(1, u * 8, (1 - u) * 8)}><path d="M0 -26 V6" stroke="#FFF" strokeWidth={11} strokeLinecap="round" /><path d="M0 17 L-14 0 H14 Z" fill="#FFF" stroke="#FFF" strokeWidth={4} strokeLinejoin="round" /><path d="M0 -26 V4" stroke={c} strokeWidth={6.5} strokeLinecap="round" /><path d="M0 14 L-11 0 H11 Z" fill={c} /></g>; })}
          {gal > 0 && [-1, 1].map((s) => [0, 1].map((i) => { const u = (t * 0.6 + i / 2) % 1, x = W / 2 + s * (90 + u * 90); return <path key={`${s}${i}`} d={`M${x} 440 l${s * 24} 0 m${-s * 10} -9 l${s * 12} 9 l${-s * 12} 9`} fill="none" stroke="#0891B2" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={gal * Math.sin(u * Math.PI)} />; }))}
          {([["45°C", "SURFACE", 78, "#EA580C"], ["39°C", "BOTTOM GALLERY", 500, "#0E7490"]] as const).map(([a, b, y, c], i) => <g key={a} opacity={i ? gal : 1}><rect x={20} y={y - 40} width={i ? 206 : 150} height={66} rx={8} fill="#FBF9F3" stroke={c} strokeWidth={4} /><text x={34} y={y - 10} fontFamily={SANS} fontWeight={900} fontSize={29} fill={c}>{a}</text><text x={34} y={y + 14} fontFamily={SANS} fontWeight={800} fontSize={17} letterSpacing={1.2} fill="#18222F">{b}</text></g>)}
        </g>
        <rect x={2} y={2} width={W - 4} height={HT - 4} rx={14} fill="none" stroke="#FFF" strokeWidth={5} />
      </svg>
    </div>
  );
};
