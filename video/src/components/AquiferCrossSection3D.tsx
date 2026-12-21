import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { CORAL, CYAN, INK, SANS, clamp01, ease, rnd } from "../stepwell/theme";

/* Cut-away block of earth with a symmetric 7-story stepped well (oblique 3D: treads, risers and back wall recede by DX/DY).
 * Water is clipped to the well, and the same water table is drawn through the surrounding soil. */
const W = 900, HT = 580, X0 = 46, X1 = 806, CX = 426, Y0 = 122, YB = 552, DX = 46, DY = 34, STORY = 50, SUB = 3, N = 7 * SUB;
export const LOW = 385, HIGH = 235; // water table: end of the dry season ↔ after the monsoon
type P = [number, number];
const d = (p: P[]) => "M" + p.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join("L") + "Z";
const sh = (p: P): P => [p[0] + DX, p[1] - DY];

const Person: React.FC<{ x: number; y: number; c: string; walk: number; flip?: boolean; pot?: boolean; s?: number }> = ({ x, y, c, walk, flip, pot, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <line x1={0} y1={-12} x2={Math.sin(walk) * 5} y2={0} stroke="#4A2C1A" strokeWidth={3.4} strokeLinecap="round" /><line x1={0} y1={-12} x2={-Math.sin(walk) * 5} y2={0} stroke="#4A2C1A" strokeWidth={3.4} strokeLinecap="round" />
    <path d="M-6 -8 L-4 -27 Q0 -30 4 -27 L6 -8 Z" fill={c} stroke="#FFF" strokeWidth={1} /><circle cy={-33} r={5.4} fill="#5B3420" />
    {pot && <path d="M-6 -41 Q-8 -50 0 -51 Q8 -50 6 -41 Q0 -37 -6 -41Z" fill="#B45309" stroke="#FFF" strokeWidth={1} />}
  </g>
);

export const AquiferCrossSection3D: React.FC<{
  showSeismicForces?: boolean; showCatchmentRecharge?: boolean; waterSwing?: boolean; showVillagers?: boolean; showTiers?: boolean;
  /** explicit water-table height (svg y); overrides the swing */ waterTopY?: number; rain?: number;
  /** scene-time cues (s) for the force / recharge layers */ at?: { soil?: number; lattice?: number; out?: number; quake?: number; channel?: number; basin?: number; well?: number; perc?: number; village?: number };
}> = ({ showSeismicForces = false, showCatchmentRecharge = false, waterSwing = true, showVillagers, showTiers, waterTopY, rain = 0, at = {} }) => {
  const frame = useCurrentFrame(), t = frame / useVideoConfig().fps;
  const on = (a = 0, len = 0.8) => ease(clamp01((t - a) / len));
  const top = showCatchmentRecharge ? 178 : 262, bot = showCatchmentRecharge ? 52 : 74, dw = (top - bot) / N, dh = STORY / SUB;
  const quake = showSeismicForces ? on(at.quake ?? 1e9) * Math.sin(t * 38) * 3.2 : 0;
  const wy = waterTopY ?? (waterSwing ? (LOW + HIGH) / 2 + ((LOW - HIGH) / 2) * Math.sin(frame / 32) : 330);
  const hwAt = (y: number) => (y <= Y0 ? top : top - dw * Math.min(N, Math.ceil((y - Y0) / dh - 1e-6)));
  const yN = Y0 + 7 * STORY, yS = yN + 48; // sump under the last story
  const prof: P[] = []; // left profile, top → bottom
  for (let i = 0; i <= N; i++) { if (i) prof.push([CX - top + dw * (i - 1), Y0 + dh * i]); prof.push([CX - top + dw * i, Y0 + dh * i]); }
  prof.push([CX - bot, yS]);
  const mir = (p: P): P => [2 * CX - p[0], p[1]];
  prof[0] = [CX - top, Y0];
  const hole: P[] = [...prof, ...[...prof].reverse().map(mir)];
  const slope = (s: number, side: number): P => [CX + side * (top - dw * SUB * s), Y0 + STORY * s]; // walking line: s = stories down
  const uid = `aq${showSeismicForces ? 1 : 0}${showCatchmentRecharge ? 1 : 0}`;
  const arrow = (x: number, y: number, len: number, c: string, o: number, key: string, w = 9) => {
    const s = Math.sign(len), e = x + len;
    return <g key={key} opacity={o}><line x1={x} y1={y} x2={e - s * 14} y2={y} stroke="#FFF" strokeWidth={w + 5} strokeLinecap="round" /><path d={`M${e + s * 3} ${y} l${-s * 24} -15 v30 Z`} fill="#FFF" stroke="#FFF" strokeWidth={5} strokeLinejoin="round" /><line x1={x} y1={y} x2={e - s * 14} y2={y} stroke={c} strokeWidth={w} strokeLinecap="round" /><path d={`M${e} ${y} l${-s * 20} -12 v24 Z`} fill={c} /></g>;
  };
  const wh = hwAt(wy);
  const lat = on(at.lattice ?? 0, 2.2);
  const label = (x: number, y: number, s: string, c = "#FFF8EA", anchor: "start" | "end" | "middle" = "start", size = 17) => <text x={x} y={y} textAnchor={anchor} fontFamily={SANS} fontWeight={800} fontSize={size} letterSpacing={1.4} fill={c}>{s}</text>;
  return (
    <div style={{ width: W, height: HT, position: "relative", transform: `perspective(1800px) rotateY(${Math.sin(t / 2.6) * 2.4}deg) rotateX(${1.5 + Math.cos(t / 3.3)}deg)`, filter: "drop-shadow(0 26px 26px rgba(60,40,20,0.28))" }}>
      <svg viewBox={`0 0 ${W} ${HT}`} width="100%" height="100%" style={{ display: "block", overflow: "visible" }}>
        <defs>
          <clipPath id={`${uid}w`}><path d={d(hole)} /></clipPath>
          <clipPath id={`${uid}b`}><path d={d(hole.map(sh))} /></clipPath>
          {[[0, 250], [250, 400], [400, 560]].map(([a, b], i) => <clipPath key={i} id={`${uid}s${i}`}><rect x={0} y={a} width={W} height={b - a} /></clipPath>)}
          <clipPath id={`${uid}a`}><rect x={0} y={wy} width={W} height={HT} /></clipPath>
          <linearGradient id={`${uid}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1593B3" /><stop offset="1" stopColor="#0A5468" /></linearGradient>
        </defs>
        <g transform={`translate(${quake} ${Math.abs(quake) * 0.4})`}>
          {/* ground surface + right face of the block */}
          <path d={d([[X0, Y0], [X1, Y0], sh([X1, Y0]), sh([X0, Y0])])} fill="#EBCF9F" stroke="#B98A5E" strokeWidth={1.5} />
          <path d={d([[X1, Y0], [X1, YB], sh([X1, YB]), sh([X1, Y0])])} fill="#6B4428" />
          {/* interior: back wall, crisscross flights, receding treads */}
          <path d={d(hole.map(sh))} fill="#B86B43" />
          <g clipPath={`url(#${uid}b)`}>
            {Array.from({ length: 8 }, (_, k) => { const y = Y0 - DY + k * STORY; return <g key={k}>
              <rect x={0} y={y} width={W} height={STORY} fill={k % 2 ? "#C87D55" : "#D99B66"} /><rect x={0} y={y} width={W} height={5} fill="#F0D5AE" />
              {Array.from({ length: 15 }, (_, i) => { const x = CX + DX + (i - 7) * 62; return <path key={i} d={`M${x - 28} ${y + STORY} l7 0 v-11 h7 v-11 h7 v-11 h14 v11 h7 v11 h7 v11 Z`} fill="#F0D5AE" stroke="#A9623C" strokeWidth={1.4} />; })}
            </g>; })}
          </g>
          {Array.from({ length: N }, (_, i) => { const y = Y0 + dh * (i + 1), a = CX - top + dw * i, b = a + dw; return <g key={i}>
            <path d={d([[a, y], [b, y], sh([b, y]), sh([a, y])])} fill={i % 3 === 2 ? "#F6E3C4" : "#E6BA8A"} />
            <path d={d([mir([a, y]), mir([b, y]), sh(mir([b, y])), sh(mir([a, y]))])} fill={i % 3 === 2 ? "#F6E3C4" : "#E6BA8A"} />
            <path d={d([[a, y - dh], [a, y], sh([a, y]), sh([a, y - dh])])} fill="#C87D55" stroke="#A9623C" strokeWidth={0.8} />
          </g>; })}
          {/* stone lattice: pillars, cross-beams */}
          {showSeismicForces && lat > 0 && Array.from({ length: 7 }, (_, j) => { const k = 6 - j, y = Y0 + STORY * (k + 1), w = hwAt(y - 1) + 2, p = clamp01(lat * 7 - j); if (p <= 0) return null; return <g key={k} opacity={p}>
            {[-0.66, -0.22, 0.22, 0.66].map((u) => <rect key={u} x={CX + u * w - 6} y={y - STORY + 8 + (1 - p) * 40} width={12} height={(STORY - 8) * p} fill="#8C4A27" stroke="#F6E3C4" strokeWidth={1.2} />)}
            <rect x={CX - w * p} y={y - STORY} width={2 * w * p} height={10} fill="#F0D5AE" stroke="#8C4A27" strokeWidth={1.6} />
          </g>; })}
          {/* water */}
          <path d={d([[CX - wh, wy], [CX + wh, wy], [CX + wh + DX, wy - DY], [CX - wh + DX, wy - DY]])} fill="#2BB3CF" opacity={0.92} clipPath={`url(#${uid}b)`} />
          <g clipPath={`url(#${uid}w)`}>
            <rect x={0} y={wy} width={W} height={HT} fill={`url(#${uid}g)`} opacity={0.93} />
            {[0, 1, 2, 3].map((i) => <path key={i} d={`M0 ${wy + 14 + i * 26} ${Array.from({ length: 31 }, (_, j) => `L${j * 30} ${wy + 14 + i * 26 + Math.sin(j * 0.9 + t * 2 + i) * 3}`).join("")}`} fill="none" stroke="#7DE3F4" strokeOpacity={0.3 - i * 0.05} strokeWidth={2} />)}
          </g>
          {/* front face of the earth with the well cut out */}
          <g>
            <path fillRule="evenodd" d={d([[X0, Y0], [X1, Y0], [X1, YB], [X0, YB]]) + d(hole)} fill="#D4A373" clipPath={`url(#${uid}s0)`} />
            <path fillRule="evenodd" d={d([[X0, Y0], [X1, Y0], [X1, YB], [X0, YB]]) + d(hole)} fill="#9C6644" clipPath={`url(#${uid}s1)`} />
            <path fillRule="evenodd" d={d([[X0, Y0], [X1, Y0], [X1, YB], [X0, YB]]) + d(hole)} fill="#7F5539" clipPath={`url(#${uid}s2)`} />
            <path fillRule="evenodd" d={d([[X0, Y0], [X1, Y0], [X1, YB], [X0, YB]]) + d(hole)} fill="#0E7490" opacity={0.42} clipPath={`url(#${uid}a)`} />
            {Array.from({ length: 150 }, (_, i) => { const x = X0 + 8 + rnd(i, 1) * (X1 - X0 - 16), y = Y0 + 12 + rnd(i, 2) * (YB - Y0 - 20); return Math.abs(x - CX) < hwAt(Math.min(y, yN)) + 12 && y < yS + 12 ? null : <ellipse key={i} cx={x} cy={y} rx={1.5 + rnd(i, 3) * 4} ry={1.2 + rnd(i, 4) * 2.4} fill={i % 2 ? "#5B3A22" : "#F0D5AE"} opacity={0.32} />; })}
            <path d={d(hole)} fill="none" stroke="#5B3420" strokeWidth={2.5} strokeLinejoin="round" />
          </g>
          {/* water-table marker through the soil */}
          <line x1={X0} x2={CX - wh} y1={wy} y2={wy} stroke={CYAN} strokeWidth={3.5} strokeDasharray="12 8" strokeDashoffset={-t * 14} /><line x1={CX + wh} x2={X1} y1={wy} y2={wy} stroke={CYAN} strokeWidth={3.5} strokeDasharray="12 8" strokeDashoffset={t * 14} />
          <line x1={CX - wh} x2={CX + wh} y1={wy} y2={wy} stroke="#CFFAFE" strokeWidth={3} />
          {!showSeismicForces && !showCatchmentRecharge && label(X0 + 14, YB - 20, "WATER-BEARING LAYER")}
          {/* story markers */}
          {showTiers && Array.from({ length: 7 }, (_, k) => { const p = on(1 + k * 0.25, 0.4), act = Math.min(6, Math.max(0, Math.floor((wy - Y0) / STORY))) === k, y = Y0 + STORY * (k + 0.5), x = X1 - 34; return <g key={k} opacity={p}>
            <line x1={CX + hwAt(y) + 6} x2={x - 22} y1={y} y2={y} stroke={act ? "#F5C518" : "#FFF"} strokeOpacity={act ? 1 : 0.4} strokeWidth={act ? 4 : 1.5} strokeDasharray={act ? undefined : "4 6"} />
            <circle cx={x} cy={y} r={act ? 21 : 16} fill={act ? "#F5C518" : "#FBF9F3"} stroke="#5B3420" strokeWidth={2} /><text x={x} y={y + 7} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={act ? 22 : 18} fill={INK}>{k + 1}</text>
          </g>; })}
          {/* villagers follow the waterline down the terraces */}
          {showVillagers && Array.from({ length: 10 }, (_, i) => { const side = i % 2 ? 1 : -1, edge = (wy - Y0) / STORY, s = Math.max(0.02, Math.min(edge - 0.06, edge - 0.06 - Math.floor(i / 2) * 0.52)), [x, y] = slope(s, side); if (edge - 0.06 - Math.floor(i / 2) * 0.52 < -0.2) return null;
            return <Person key={i} x={x - side * 5} y={y + 1} c={["#C2410C", "#0E7490", "#B91C1C", "#D97706", "#7C3AED", "#15803D"][i % 6]} walk={t * 7 + i * 1.7} flip={side < 0} pot={i % 3 !== 1} s={0.98} />; })}
          {/* lateral earth pressure vs stone lattice */}
          {showSeismicForces && [150, 215, 290, 370, 450].map((y, i) => { const hw = hwAt(Math.min(y, yN)), pulse = 5 * Math.sin(t * 5 + i), o = on((at.soil ?? 0) + i * 0.15, 0.4), len = 46 + i * 11; return <React.Fragment key={i}>
            {arrow(CX - hw - len - 14 + pulse, y, len, CORAL, o, `l${i}`)}{arrow(CX + hw + len + 14 - pulse, y, -len, CORAL, o, `r${i}`)}
          </React.Fragment>; })}
          {showSeismicForces && [175, 250, 330, 410].map((y, i) => { const hw = hwAt(y), o = on((at.out ?? 1e9) + i * 0.15, 0.4), len = hw * 0.48 + 4 * Math.sin(t * 5 + i); return o > 0 ? <React.Fragment key={i}>{arrow(CX - hw * 0.36, y, -len, "#0F766E", o, `ol${i}`)}{arrow(CX + hw * 0.36, y, len, "#0F766E", o, `or${i}`)}</React.Fragment> : null; })}
          {/* watershed: channels → silt basins → well → percolation → village wells */}
          {showCatchmentRecharge && [-1, 1].map((sd) => { const mx = (x: number) => CX + sd * x, ch = on(at.channel ?? 0, 1.2), ba = on(at.basin ?? 0), wl = on(at.well ?? 0), pc = on(at.perc ?? 0), vi = on(at.village ?? 0); return <g key={sd}>
            <path d={`M${mx(372)} ${Y0 - 17} L${mx(372 - (372 - top + 6) * ch)} ${Y0 - 17}`} stroke="#9C6644" strokeWidth={17} /><path d={`M${mx(372)} ${Y0 - 17} L${mx(372 - (372 - top + 6) * ch)} ${Y0 - 17}`} stroke="#0284C7" strokeWidth={10} strokeDasharray="20 10" strokeDashoffset={-t * 70} />
            {ba > 0 && <g opacity={ba}><rect x={mx(246) - 36} y={Y0 - 26} width={72} height={52} rx={4} fill="#5B3420" /><rect x={mx(246) - 30} y={Y0 - 18} width={60} height={24} fill="#38BDF8" /><rect x={mx(246) - 30} y={Y0 + 6} width={60} height={14} fill="#78553A" />
              {[0, 1, 2, 3, 4, 5].map((i) => { const u = (t * 0.6 + i / 6) % 1; return <circle key={i} cx={mx(246) - 24 + i * 9.5} cy={Y0 - 14 + u * 24} r={2.6} fill="#5B3420" />; })}</g>}
            {wl > 0 && <path d={`M${mx(top + 4)} ${Y0 - 12} Q${mx(top - 26)} ${Y0 - 6} ${mx(top - 40)} ${wy}`} fill="none" stroke="#38BDF8" strokeWidth={9} strokeDasharray="16 8" strokeDashoffset={-t * 110} opacity={wl} />}
            {pc > 0 && [0, 1, 2].map((i) => { const y = wy + 30 + i * 42, u = (t * 0.5 + i * 0.3) % 1, h0 = hwAt(Math.min(y, yN)) + 10; return <g key={i}>{arrow(mx(h0 + u * 50), y, sd * 46, "#22D3EE", pc * Math.sin(u * Math.PI), `p${i}`, 7)}</g>; })}
            {vi > 0 && <g opacity={vi}><rect x={mx(330) - 13} y={Y0} width={26} height={YB - Y0 - 60} fill="#3B2414" /><rect x={mx(330) - 13} y={wy} width={26} height={YB - 60 - wy} fill="#1593B3" /><rect x={mx(330) - 20} y={Y0 - 16} width={40} height={18} fill="#A9623C" stroke="#F0D5AE" strokeWidth={2} />
              <g transform={`translate(${mx(330)} ${Y0 - 34})`}><path d="M-34 0 v-26 h68 v26Z" fill="#E6BA8A" stroke="#8C4A27" strokeWidth={2} /><path d="M-42 -26 L0 -54 L42 -26Z" fill="#C2410C" /><rect x={-8} y={-18} width={16} height={18} fill="#5B3420" /></g></g>}
          </g>; })}
          {/* quake waves */}
          {showSeismicForces && t > (at.quake ?? 1e9) && [0, 1, 2].map((i) => { const u = ((t - at.quake!) * 0.7 + i / 3) % 1; return <path key={i} d={`M${CX - 380 * u} ${YB + 6 - 40 * u} Q${CX} ${YB - 30 - 190 * u} ${CX + 380 * u} ${YB + 6 - 40 * u}`} fill="none" stroke="#F5C518" strokeWidth={5} opacity={(1 - u) * 0.9} />; })}
        </g>
        {/* sky: sun or rain */}
        {!showCatchmentRecharge && rain < 0.95 && <g transform={`translate(${W - 74} 52)`} opacity={1 - rain}><circle r={24} fill="#F59E0B" />{Array.from({ length: 10 }, (_, i) => <line key={i} x1={0} x2={0} y1={-31} y2={-41 - 3 * Math.sin(t * 5 + i)} stroke="#F59E0B" strokeWidth={5} strokeLinecap="round" transform={`rotate(${i * 36 + t * 14})`} />)}</g>}
        {rain > 0 && <g opacity={rain}>{[130, 330, 540, 730].map((x, i) => <path key={i} d={`M${x + 10 * Math.sin(t + i)} 34 m-46 0 a20 20 0 0 1 22 -20 a28 28 0 0 1 50 4 a17 17 0 0 1 18 16 Z`} fill="#64748B" />)}
          {Array.from({ length: 60 }, (_, i) => { const u = (t * 1.9 + rnd(i, 7)) % 1, x = 70 + rnd(i, 8) * 740; return <line key={i} x1={x} x2={x - 5} y1={42 + u * 60} y2={58 + u * 60} stroke="#0284C7" strokeWidth={3} strokeLinecap="round" />; })}</g>}
      </svg>
    </div>
  );
};
