import React from "react";
import { useCurrentFrame } from "remotion";
import { C, COBALT, Callout, Headline, Highlight, Kicker, Line, S, SERIF, DISPLAY, Svg, clamp01, ease, useSpring } from "../bgmi/ui";
import japan from "./japan.json";
import { AMBER, Adult, Calendar, Cut, Hand, InkArrow, Macaque, MapG, PShell, Petals, Plush, SLATEB, TERRA, YELLOW, heart, ll, useW } from "./common";

/* ACT I - A Lonely Beginning (scenes 2-4) */

/* Scene 2 - July 2025 at Ichikawa City Zoo: Japan map zooms to Ichikawa; calendar stamp; heatwave thermometer */
export const PunchScene02: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(2);
  const spr = useSpring();
  const zoom = ease(f, S(w("ichikawa") - 1.2), S(w("tokyo") + 0.4));
  // view: whole Japan -> Kanto close-up
  const k0 = 3.6, k1 = 11, k = k0 + (k1 - k0) * zoom;
  const IC: [number, number] = [139.93, 35.72];
  const cx = 540, cy = 620;
  const ox = cx - IC[0] * 10 * k + (1 - zoom) * 120, oy = cy + IC[1] * 10 * k + (1 - zoom) * 80;
  const [px, py] = ll(ox, oy, k, IC[0], IC[1]);
  const pin = spr(f, S(w("ichikawa") - 0.2));
  const tStart = w("born") - 0.2, tEnd = w("record") + 0.3;
  const heat = ease(f, S(tStart), S(tEnd));
  const tm = ease(f, S(w("summer") - 0.4), S(w("record") + 0.6));
  return (
    <PShell n={2}>
      <Svg>
        <defs><clipPath id="p2clip"><path d="M120 270 L930 255 L945 1000 L130 1015 Z" /></clipPath></defs>
        <g clipPath="url(#p2clip)" opacity={ease(f, S(0.2), S(0.9))}>
          <rect x={100} y={240} width={860} height={800} fill="#EFF6FF" opacity={0.6} />
          <MapG paths={japan as string[]} ox={ox} oy={oy} k={k} fill="#F5F0E6" stroke="#57534E" />
        </g>
        <path d="M120 270 L930 255 L945 1000 L130 1015 Z" fill="none" stroke={C.ink} strokeWidth={2} opacity={0.35} />
        {/* pin + ripples at Ichikawa */}
        {[0, 1, 2].map((i) => { const q = ((f / 60 - w("ichikawa") - i * 0.6) % 1.8) / 1.8; return f / 60 > w("ichikawa") ? <circle key={i} cx={px} cy={py} r={14 + q * 70} fill="none" stroke={TERRA} strokeWidth={3} opacity={(1 - q) * 0.7} /> : null; })}
        <g transform={`translate(${px} ${py - 6}) scale(${pin})`}>
          <path d="M0 0 C-22 -30,-26 -52,0 -62 C26 -52,22 -30,0 0 Z" fill={TERRA} stroke={C.ink} strokeWidth={3} />
          <circle cx={0} cy={-42} r={9} fill="#FFFFFF" />
        </g>
        <InkArrow at={w("tokyo")} d={`M${px + 150} ${py + 150} C ${px + 110} ${py + 120}, ${px + 60} ${py + 70}, ${px + 22} ${py + 20}`} head={[px + 22, py + 20, -2.3]} col={C.ink} />
        {/* thermometer */}
        <g transform="translate(1640 600)" opacity={ease(f, S(w("born") - 0.4), S(w("born")))}>
          <rect x={-26} y={-300} width={52} height={330} rx={26} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={16} />
          <rect x={-26} y={-300} width={52} height={330} rx={26} fill="#FFFFFF" stroke={C.ink} strokeWidth={4} />
          <rect x={-12} y={-280 + 280 * (1 - (0.25 + 0.75 * tm))} width={24} height={280 * (0.25 + 0.75 * tm) + 20} rx={12} fill="#DC2626" />
          <circle cx={0} cy={50} r={46} fill="#DC2626" stroke={C.ink} strokeWidth={4} />
          {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M30 ${-260 + i * 48} h18`} stroke={C.ink} strokeWidth={3} />)}
          {/* heat shimmer */}
          {[0, 1, 2].map((i) => <path key={i} d={`M${70 + i * 26} ${-200 + Math.sin(f / 9 + i) * 6} q10 -20 0 -40 q-10 -20 0 -40`} fill="none" stroke="#F59E0B" strokeWidth={4} strokeLinecap="round" opacity={heat * 0.8} />)}
        </g>
      </Svg>
      <Kicker at={0.3} x={150} y={120} text="Act I · A Lonely Beginning" tone="gold" />
      <Headline at={0.4} x={150} y={160} size={68} lines={[[["His Name Was"], ["Punch", "gold"]]]} />
      <Callout at={w("ichikawa")} x={px + 160} y={py + 150} text="Ichikawa City Zoo" tone="gold" size={32} sub="CHIBA · NEAR TOKYO" />
      <div style={{ position: "absolute", left: 1000, top: 150, opacity: ease(f, S(w("koon") - 0.2), S(w("koon") + 0.4)) }}>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 34, color: SLATEB }}>affectionately known as</div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 70, color: C.ink, lineHeight: 1 }}><Highlight p={ease(f, S(w("koon")), S(w("koon") + 0.7))} color={YELLOW}>“Punch-kun”</Highlight></div>
      </div>
      <Calendar x={1210} y={600} month="JULY" day="26" year="2025" p={spr(f, S(w("july") - 0.2))} rot={-5} col={TERRA} w={300} />
      <div style={{ position: "absolute", left: 1000, top: 800, width: 820, opacity: ease(f, S(w("punishing") - 0.3), S(w("punishing") + 0.3)) }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 54, color: C.ink }}>Born During a <Highlight p={ease(f, S(w("punishing")), S(w("record") + 0.3))} color={YELLOW}>Record Heatwave</Highlight></div>
      </div>
    </PShell>
  );
};

/* Scene 3 - rejected at birth: mother and baby cutouts separate; baby left alone in a cool slate shadow */
export const PunchScene03: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(3);
  const spr = useSpring();
  const tR = w("rejected");
  const sep = ease(f, S(tR - 0.1), S(tR + 1.6));
  const cool = ease(f, S(w("alone") - 0.3), S(w("alone") + 1));
  const shiver = cool * Math.sin(f * 1.3) * 2.2;
  const hands = spr(f, S(w("zookeepers") - 0.3));
  const BX = 860, BY = 640;
  return (
    <PShell n={3}>
      <Svg>
        {/* heat sun that fades */}
        <g transform="translate(1600 210)" opacity={ease(f, S(0.4), S(1.2)) * (1 - 0.7 * sep)}>
          <circle r={56} fill="#FDE68A" stroke={C.ink} strokeWidth={3} />
          {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2 + f / 200; return <path key={i} d={`M${Math.cos(a) * 72} ${Math.sin(a) * 72} L${Math.cos(a) * 96} ${Math.sin(a) * 96}`} stroke={AMBER} strokeWidth={5} strokeLinecap="round" />; })}
        </g>
        {/* cool slate shadow pool */}
        <ellipse cx={BX} cy={BY + 150} rx={260} ry={60} fill={SLATEB} opacity={0.08 + 0.14 * cool} />
        <circle cx={BX} cy={BY} r={300} fill="#CBD5E1" opacity={0.25 * cool} />
        {/* dashed outline where a mother should be */}
        <path d={`M${BX + 70} ${BY - 220} C ${BX + 230} ${BY - 240}, ${BX + 260} ${BY + 100}, ${BX + 180} ${BY + 150} L ${BX + 40} ${BY + 150}`} fill="none" stroke={SLATEB} strokeWidth={3} strokeDasharray="10 10" opacity={ease(f, S(w("warm") - 0.2), S(w("warm") + 0.5))} />
        {/* mother: walks away to the right, fading to slate */}
        <g transform={`translate(${BX + 150 + sep * 620} ${BY - 40}) rotate(${sep * 4})`} opacity={1 - 0.55 * sep}>
          <Adult s={2.1} dir={-1} tone={sep > 0.5 ? "#94A3B8" : "#857263"} />
        </g>
        {/* baby */}
        <g transform={`translate(${BX - 10 + shiver} ${BY + 40})`}><Macaque s={1.25} hug={0.25} eyes="closed" /></g>
        {/* shiver marks */}
        {[0, 1, 2].map((i) => <path key={i} d={`M${BX - 110 - i * 14} ${BY - 30 + i * 40} q-10 10 0 20 q10 10 0 20`} fill="none" stroke={SLATEB} strokeWidth={3} strokeLinecap="round" opacity={cool * (0.5 + 0.5 * Math.sin(f / 4 + i))} />)}
        {/* keeper hands reaching in */}
        <g transform={`translate(${BX - 330} ${BY + 420 - hands * 210}) rotate(-148)`} opacity={clamp01(hands * 1.5)}><Hand s={1.1} /></g>
        <g transform={`translate(${BX + 290} ${BY + 420 - hands * 210}) rotate(148)`} opacity={clamp01(hands * 1.5)}><Hand s={1.1} flip /></g>
        <InkArrow at={tR + 0.6} d={`M${BX + 380} ${BY - 300} C ${BX + 520} ${BY - 330}, ${BX + 640} ${BY - 300}, ${BX + 720} ${BY - 240}`} head={[BX + 720, BY - 240, 0.6]} col={SLATEB} />
      </Svg>
      <Headline at={0.3} x={150} y={130} size={74} lines={[[["Rejected"], ["at Birth", "gold"]]]} />
      <Line at={w("exhausted") - 0.2} x={154} y={250} width={560} size={30} text={<i>Exhausted by the extreme heat, his first-time mother…</i>} />
      <div style={{ position: "absolute", left: 150, top: 420, opacity: ease(f, S(tR), S(tR + 0.5)), transform: `rotate(-2deg)` }}>
        <div style={{ fontFamily: "'BG Marker', cursive", fontSize: 46, color: C.ink }}>Abandoned by His Mother</div>
        <svg width={460} height={20}><path d={`M4 12 Q120 2 230 10 T456 8`} fill="none" stroke={C.ink} strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, S(tR + 0.3), S(tR + 1))} /></svg>
      </div>
      <Callout at={w("warm")} x={BX + 160} y={BY - 300} text="no warm fur to cling to" tone="ink" size={30} />
      <div style={{ position: "absolute", left: 150, top: 880, opacity: ease(f, S(w("hand-raise") - 0.3), S(w("hand-raise") + 0.3)), transform: "rotate(-1.5deg)" }}>
        <span style={{ fontFamily: "'BG Marker', cursive", fontSize: 46, color: C.ink }}>• <Highlight p={ease(f, S(w("hand-raise")), S(w("hand-raise") + 0.6))} color={YELLOW}>Hand-Raised by Keepers</Highlight></span>
      </div>
    </PShell>
  );
};

/* Scene 4 - the plush arrives: towel fails, keeper hands lower the orangutan, baby clings, golden glow */
export const PunchScene04: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(4);
  const spr = useSpring();
  const tT = w("towels"), tO = w("offering"), tI = w("instantly");
  const towel = spr(f, S(tT - 0.2)) * (1 - ease(f, S(tO - 0.6), S(tO)));
  const lower = ease(f, S(tO - 0.2), S(tO + 1.6));
  const hug = ease(f, S(tI - 0.1), S(tI + 0.8));
  const glow = ease(f, S(tI), S(tI + 1.5));
  const shiver = (1 - hug) * Math.sin(f * 1.3) * 2;
  const PX = 1180, PY = 600;
  return (
    <PShell n={4}>
      <Svg>
        <defs><radialGradient id="p4g"><stop offset="0" stopColor={AMBER} stopOpacity={0.55} /><stop offset="0.6" stopColor="#FDE68A" stopOpacity={0.2} /><stop offset="1" stopColor="#FFFFFF" stopOpacity={0} /></radialGradient></defs>
        <circle cx={PX - 40} cy={PY} r={480 * (0.5 + 0.5 * glow)} fill="url(#p4g)" opacity={glow} />
        {[0, 1, 2].map((i) => { const q = ((f / 60 - tI - i * 0.7) % 2.1) / 2.1; return f / 60 > tI ? <circle key={i} cx={PX - 40} cy={PY} r={200 + q * 300} fill="none" stroke={AMBER} strokeWidth={4} opacity={(1 - q) * 0.6} /> : null; })}
        <ellipse cx={PX - 40} cy={PY + 290} rx={300} ry={26} fill={C.ink} opacity={0.08} />
        {/* rolled towel attempt */}
        <g transform={`translate(${PX - 470} ${PY + 190}) rotate(-8)`} opacity={clamp01(towel * 1.5)}>
          <Cut d="M-90 -34 H90 C110 -34,110 34,90 34 H-90 C-110 34,-110 -34,-90 -34 Z" fill="#DBEAFE" />
          <ellipse cx={90} cy={0} rx={18} ry={34} fill="#BFDBFE" stroke={C.ink} strokeWidth={3} />
          <path d="M90 -14 a10 14 0 1 0 1 0" fill="none" stroke={C.ink} strokeWidth={2} />
        </g>
        <g opacity={ease(f, S(tT + 0.4), S(tT + 0.8)) * (1 - ease(f, S(tO - 0.6), S(tO)))}>
          <path d={`M${PX - 560} ${PY + 140} l 180 100 M${PX - 380} ${PY + 140} l -180 100`} stroke="#DC2626" strokeWidth={7} strokeLinecap="round" />
        </g>
        {/* plush lowered by keeper hands */}
        <g transform={`translate(${PX + 60} ${PY - 20 - (1 - lower) * 640})`} opacity={ease(f, S(tO - 0.3), S(tO))}>
          <Plush s={1.15} />
          <g transform="translate(-150 -60) rotate(165)" opacity={1 - ease(f, S(tO + 1.6), S(tO + 2.4))}><Hand s={1} /></g>
          <g transform="translate(160 -60) rotate(-165)" opacity={1 - ease(f, S(tO + 1.6), S(tO + 2.4))}><Hand s={1} flip /></g>
        </g>
        {/* baby slides toward the plush and hugs */}
        <g transform={`translate(${PX - 330 + hug * 150 + shiver} ${PY + 110})`}><Macaque s={1.3} hug={hug} eyes={hug > 0.5 ? "closed" : "open"} /></g>
        {Array.from({ length: 8 }, (_, i) => { const q = clamp01((f / 60 - tI - 0.4 - i * 0.12) / 2); return q > 0 && q < 1 ? <path key={i} d={heart(PX - 40 + Math.cos(i * 0.8 - 2.2) * (220 + q * 160), PY - 60 + Math.sin(i * 0.8 - 2.2) * (220 + q * 160), 1.4)} fill={i % 2 ? TERRA : AMBER} opacity={1 - q} /> : null; })}
      </Svg>
      <Headline at={0.3} x={150} y={130} size={70} lines={[[["Enter the"]], [["Plush Orangutan", "gold"]]]} />
      <Line at={w("instinctively") - 0.3} x={154} y={330} width={520} size={30} text={<>Baby monkeys <b style={{ color: C.ink }}>instinctively grip</b> their mothers to survive.</>} />
      <Callout at={tT} x={170} y={560} text="Rolled-up towels" tone="ink" size={30} sub="NOT ENOUGH" />
      <Callout at={w("ikea")} x={1820} y={220} align="right" text="a soft, orange orangutan plushie" tone="gold" size={32} sub="FROM IKEA" />
      <div style={{ position: "absolute", left: 150, top: 880, fontFamily: SERIF, fontSize: 42, fontWeight: 800, color: C.ink, opacity: ease(f, S(w("wrapped") - 0.3), S(w("wrapped") + 0.3)) }}>
        He wrapped his tiny arms around it — <Highlight p={ease(f, S(w("refused")), S(w("go") + 0.4))} color={YELLOW}>and refused to let go.</Highlight>
      </div>
    </PShell>
  );
};

export const _a1 = [COBALT];
