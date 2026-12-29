import React from "react";
import { useCurrentFrame } from "remotion";
import { C, COBALT, CORAL, Callout, Count, DISPLAY, Headline, Kicker, Line, S, SERIF, Shell, Stamp, Svg, clamp01, ease, jitter, pseudo, useSpring } from "../bgmi/ui";
import { wordFinder } from "../bgmi/kit";
import { WORDS } from "./words";

/* Navier-Stokes doc - Scene 1, cold open: cobalt ink streamlines swirl into a vortex, a paper-cutout $1M coin
   drops into its eye, ten thousand agent dots stream inward; headline "Did AI Just Solve a $1M Math Problem?" */
const VX = 1350, VY = 500;
const spiral = (k: number, f: number) => {
  // logarithmic spiral arm k (of 8): outer radius ~400 -> inner ~26 over 2.1 turns, slow global rotation
  const a0 = (k / 8) * Math.PI * 2 + f / 300;
  const R0 = 380 + (k % 3) * 22, turns = 2.1, b = Math.log(R0 / 26) / (turns * Math.PI * 2);
  let d = "";
  for (let i = 0; i <= 120; i++) {
    const th = (i / 120) * turns * Math.PI * 2;
    const r = R0 * Math.exp(-b * th);
    const wob = 1 + 0.03 * Math.sin(th * 3 + k + f / 40);
    const x = VX + Math.cos(a0 + th) * r * wob * 1.12, y = VY + Math.sin(a0 + th) * r * wob * 0.86;
    d += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
};
const spiralPt = (k: number, u: number, f: number): [number, number] => {
  const a0 = (k / 8) * Math.PI * 2 + f / 300;
  const R0 = 380 + (k % 3) * 22, turns = 2.1, b = Math.log(R0 / 26) / (turns * Math.PI * 2);
  const th = u * turns * Math.PI * 2, r = R0 * Math.exp(-b * th);
  return [VX + Math.cos(a0 + th) * r * 1.12, VY + Math.sin(a0 + th) * r * 0.86];
};

export const NsScene01: React.FC = () => {
  const f = useCurrentFrame();
  const w = wordFinder(WORDS[1]);
  const spr = useSpring();
  const tPrize = w("one-million"), tTen = w("ten"), tClaim = w("claimed");
  const coin = spr(f, S(tPrize - 0.3));
  const flip = Math.cos(Math.min(1, ease(f, S(tPrize - 0.3), S(tPrize + 0.9))) * Math.PI * 4);
  const agents = ease(f, S(tTen - 0.2), S(tTen + 1.6));
  const [jx, jy, jr] = jitter(f, 5, 1.2, 5);
  const ring = ease(f, S(tClaim), S(tClaim + 0.7));
  return (
    <Shell n={1} dir="ns" flow>
      <Kicker at={0.2} x={150} y={150} text="The Navier–Stokes story" tone="blue" />
      <Headline at={0.5} x={150} y={200} size={100} stagger={0.12} lines={[[["Did AI Just Solve"]], [["a"], ["$1M Math", "gold"]], [["Problem?", "gold"]]]} />
      <Svg>
        <defs>
          <filter id="ns1ink"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves={2} seed={7} /><feDisplacementMap in="SourceGraphic" scale={5} /></filter>
        </defs>
        {/* cobalt ink streamlines swirling into a vortex */}
        <g filter="url(#ns1ink)">
          {Array.from({ length: 8 }, (_, k) => {
            const p = ease(f, S(0.2 + k * 0.18), S(2.6 + k * 0.18));
            return (
              <g key={k}>
                <path d={spiral(k, f)} fill="none" stroke={k % 3 === 1 ? C.ink : COBALT} strokeWidth={k % 2 ? 3 : 6} strokeLinecap="round" opacity={0.85} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
                <path d={spiral(k, f)} fill="none" stroke="#FFFFFF" strokeWidth={k % 2 ? 3 : 6} strokeLinecap="round" pathLength={60} strokeDasharray="0.15 2.2" strokeDashoffset={-f * 0.05 - k} opacity={p > 0.95 ? 0.9 : 0} />
              </g>
            );
          })}
        </g>
        {/* ten thousand agents streaming inward */}
        {Array.from({ length: 380 }, (_, i) => {
          const k = i % 8, u = (pseudo(i) + f / 420) % 1;
          const vis = agents * clamp01((pseudo(i + 3) - (1 - agents)) * 4);
          if (vis <= 0.01) return null;
          const [x, y] = spiralPt(k, u, f);
          return <circle key={i} cx={x + (pseudo(i + 5) - 0.5) * 30 * (1 - u)} cy={y + (pseudo(i + 9) - 0.5) * 24 * (1 - u)} r={1.6 + 2.2 * pseudo(i + 2)} fill={i % 7 === 0 ? C.ink : COBALT} opacity={vis * (0.35 + 0.65 * Math.sin(u * Math.PI))} />;
        })}
        {/* paper-cutout $1M coin dropping into the eye of the vortex */}
        <g transform={`translate(${VX + jx} ${VY - (1 - coin) * 420 + jy}) rotate(${jr * 2})`} opacity={clamp01(coin * 2)}>
          <g transform={`scale(${Math.max(0.08, Math.abs(flip))} 1)`}>
            <circle r={104} fill="#FFFFFF" />
            <circle r={92} fill="#FACC15" stroke={C.ink} strokeWidth={4} />
            <circle r={74} fill="none" stroke={C.ink} strokeWidth={2} strokeDasharray="3 6" />
            <text y={22} textAnchor="middle" fontFamily={DISPLAY} fontSize={70} fontWeight={700} fill={C.ink}>$1M</text>
            <text y={52} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={15} fontWeight={700} fill={C.ink}>Millennium Prize</text>
          </g>
        </g>
        {/* crimson hand-drawn ring: claimed, not yet proven */}
        <path d={`M${VX - 150} ${VY - 120} C ${VX + 40} ${VY - 190}, ${VX + 200} ${VY - 90}, ${VX + 160} ${VY + 60} S ${VX - 60} ${VY + 190}, ${VX - 170} ${VY + 60} S ${VX - 120} ${VY - 150}, ${VX + 10} ${VY - 160}`}
          fill="none" stroke={CORAL} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} />
      </Svg>
      <Line at={w("stumped") - 0.3} x={154} y={580} width={640} size={30} text={<>For over a century, it stumped the world’s <b style={{ color: C.ink }}>brightest minds</b>.</>} />
      <Callout at={tClaim} x={1370} y={905} text="…claimed" sub="not yet peer-reviewed" tone="coral" size={40} />
      <Stamp at={w("september")} x={300} y={850} rot={-6} top="SEPTEMBER" big="2026" size={60} col={COBALT} />
      <Count at={tTen - 0.1} dur={1.2} to={10000} x={520} y={770} tone="blue" size={78} label="AI agents" />
      <Count at={w("eighty-eight") - 0.1} dur={0.9} to={88} x={900} y={770} tone="ink" size={78} label="straight hours" />
    </Shell>
  );
};
