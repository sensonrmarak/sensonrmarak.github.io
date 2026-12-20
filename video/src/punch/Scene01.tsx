import React from "react";
import { useCurrentFrame } from "remotion";
import { C, COBALT, Callout, Headline, Kicker, Line, S, SERIF, Stamp, Svg, clamp01, ease, useSpring } from "../bgmi/ui";
import { AMBER, InkArrow, Macaque, PShell, Petals, Plush, SLATEB, heart, useW } from "./common";

/* Scene 1 - cold open: paper-cutout baby macaque hugging his orange plush settles onto the page */
export const PunchScene01: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(1);
  const spr = useSpring();
  const drop = spr(f, S(0.2));
  const PX = 1300, PY = 540;
  const tH = w("heart"), tM = w("millions"), tP = w("passing");
  const glow = ease(f, S(tH - 0.3), S(tH + 0.9)) * (1 - 0.45 * ease(f, S(tP), S(tP + 1.2)));
  const dusk = ease(f, S(tP), S(tP + 1.2));
  const breathe = 1 + 0.012 * Math.sin(f / 22);
  return (
    <PShell n={1}>
      <Svg>
        <Petals n={14} seed={1} op={0.75} />
        {/* warm golden glow that cools slightly at "passing" */}
        <defs>
          <radialGradient id="p1glow"><stop offset="0" stopColor={AMBER} stopOpacity={0.5} /><stop offset="0.6" stopColor="#FDE68A" stopOpacity={0.25} /><stop offset="1" stopColor="#FFFFFF" stopOpacity={0} /></radialGradient>
          <radialGradient id="p1dusk"><stop offset="0" stopColor={SLATEB} stopOpacity={0.18} /><stop offset="1" stopColor="#FFFFFF" stopOpacity={0} /></radialGradient>
        </defs>
        <circle cx={PX} cy={PY} r={420 * (0.7 + 0.3 * glow)} fill="url(#p1glow)" opacity={glow} />
        <circle cx={PX} cy={PY + 40} r={460} fill="url(#p1dusk)" opacity={dusk} />
        {/* hearts rippling out to "millions of strangers" */}
        {Array.from({ length: 46 }, (_, i) => {
          const a = i * 2.39996, st = tM - 0.2 + (i % 12) * 0.06;
          const p = clamp01((f / 60 - st) / 2.6);
          if (p <= 0) return null;
          const r = 260 + p * (520 + (i % 5) * 60);
          return <path key={i} d={heart(PX + Math.cos(a) * r, PY + Math.sin(a) * r * 0.75, 1 + (i % 3) * 0.35)} fill={i % 4 ? COBALT : "#F59E0B"} opacity={(1 - p) * 0.8} />;
        })}
        {/* ground shadow */}
        <ellipse cx={PX} cy={PY + 290} rx={290 * drop} ry={26 * drop} fill={C.ink} opacity={0.1} />
        <g transform={`translate(${PX} ${PY - (1 - drop) * 700}) rotate(${-7 * (1 - drop) - 2}) scale(${breathe})`}>
          <g transform="translate(60 -20)"><Plush s={1.25} /></g>
          <g transform="translate(-110 110)"><Macaque s={1.35} hug={1} /></g>
        </g>
        <InkArrow at={w("toy") - 0.1} d="M1640 300 C 1620 250, 1560 240, 1490 270" head={[1490, 270, 2.7]} col={C.ink} />
      </Svg>
      <Kicker at={0.4} x={150} y={170} text="A Senson R. Marak documentary" tone="gold" />
      <Headline at={0.5} x={150} y={210} size={84} stagger={0.12} lines={[[["How a Baby Monkey"]], [["and a Stuffed Toy"]], [["Touched the World", "gold"]]]} />
      <Line at={w("smallest") - 0.2} x={154} y={560} width={640} size={32} text={<i>Sometimes the smallest creatures leave the deepest mark.</i>} />
      <Callout at={w("toy")} x={1560} y={180} text="his worn stuffed toy" tone="gold" size={34} />
      <Stamp at={w("japan")} x={360} y={800} top="ICHIKAWA CITY ZOO" big="JAPAN" col={COBALT} rot={-7} size={56} />
      <div style={{ position: "absolute", left: 620, top: 772, opacity: ease(f, S(tP - 0.2), S(tP + 0.8)), fontFamily: SERIF, color: SLATEB }}>
        <div style={{ fontSize: 46, fontWeight: 800, letterSpacing: 1 }}>Punch · 2025 – 2026</div>
        <div style={{ fontSize: 26, fontStyle: "italic" }}>a life that united millions of strangers</div>
      </div>
    </PShell>
  );
};
