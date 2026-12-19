import React from "react";
import { useCurrentFrame } from "remotion";
import {
  C, CITY, CORAL, COBALT, Callout, Count, EMERALD, Headline, IndiaMap, Kicker, Line, Phone, Ripple, S, SAFFRON, SANS, SLATE, Shell, Svg,
  arcD, clamp01, dash, ease, geo, lin, pseudo, qPoint, useSpring, useWords,
} from "./ui";

/* ACT II - cutting ties and rebuilding for India (scenes 8-11) */

/* Scene 8 - interlocking 2.5D rings (Krafton cobalt, Tencent slate) uncouple; cobalt expands into a saffron horizon */
export const Scene08: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useWords(8);
  const tCut = w("severed"), tSub = w("subsidiary");
  const apart = ease(f, S(tCut - 0.1), S(tCut + 1.6));
  const grow = ease(f, S(w("set") - 0.3), S(tSub + 0.6));
  const ring = (x: number, col: string, tilt: number, op: number, s: number, label: string, lop: number) => (
    <g opacity={op} transform={`translate(${x} 560) scale(${s})`}>
      <ellipse rx={190} ry={190 * tilt} fill="none" stroke={col} strokeWidth={34} opacity={0.18} />
      <ellipse rx={190} ry={190 * tilt} fill="none" stroke={col} strokeWidth={14} />
      <text y={190 * tilt + 70} textAnchor="middle" fontFamily={SANS} fontSize={34} fontWeight={800} fill={col} opacity={lop}>{label}</text>
    </g>
  );
  const tilt = 0.42 + 0.06 * Math.sin(f / 50);
  const k = ease(f, S(0.3), S(1.4));
  return (
    <Shell n={8} warm={[960, 900]} cool={[960, 460]}>
      <Kicker at={0.2} align="center" x={0} y={110} text="Act II · Rebuilding for India" tone="blue" />
      <Headline at={0.5} align="center" x={0} y={160} size={84} lines={[[["Cutting"], ["Ties", "coral"]]]} />
      <Svg>
        <defs>
          <radialGradient id="s8h" cx="50%" cy="100%" r="70%"><stop offset="0" stopColor="#FDE68A" stopOpacity={0.95} /><stop offset="0.5" stopColor="#FEF3C7" stopOpacity={0.6} /><stop offset="1" stopColor="#FFFFFF" stopOpacity={0} /></radialGradient>
        </defs>
        {/* saffron horizon */}
        <g opacity={grow}>
          <ellipse cx={960} cy={1040} rx={1100 * grow} ry={420 * grow} fill="url(#s8h)" />
          <path d={`M ${960 - 760 * grow} 900 Q 960 ${900 - 260 * grow} ${960 + 760 * grow} 900`} fill="none" stroke={SAFFRON} strokeWidth={5} strokeLinecap="round" />
        </g>
        {ring(860 - apart * 360 + 0 * k, SLATE, tilt, k * (1 - apart * 0.75), 1 - apart * 0.25, "Tencent Games", k)}
        {ring(1060 + apart * 80 - grow * 100, COBALT, tilt, k, 1 + grow * 0.5, "Krafton", k * (1 - grow))}
        {/* cut mark */}
        <g opacity={ease(f, S(tCut - 0.1), S(tCut + 0.2)) * (1 - ease(f, S(tCut + 1.4), S(tCut + 2)))} transform="translate(960 560)">
          <path d="M-30 -90 L30 90" stroke={CORAL} strokeWidth={6} strokeLinecap="round" />
        </g>
      </Svg>
      <Line at={w("rescue") - 0.2} x={150} y={360} width={480} size={28} text={<>To rescue its <b style={{ color: C.ink }}>most important market</b>…</>} />
      <Callout at={tCut + 0.4} x={150} y={460} text="Publishing ties with Tencent cut" tone="coral" size={34} />
      <Callout at={tSub} x={1430} y={400} text="Krafton India" sub="its own dedicated subsidiary" tone="blue" size={52} />
    </Shell>
  );
};

/* Scene 9 - liquid-metal morph: crosshair emblem becomes a tricolour BGMI crest with light petals */
export const Scene09: React.FC = () => {
  const f = useCurrentFrame();
  const { w, exact } = useWords(9);
  const tM = w("unveiled") - 0.2, tB = exact("B", 0, 12);
  const m = ease(f, S(tM), S(tM + 1.4));
  const petals = ease(f, S(tM + 0.8), S(tM + 2.4));
  const glow = 1 + 0.03 * Math.sin(f / 14);
  const spin = (1 - m) * f * 0.6;
  return (
    <Shell n={9} warm={[960, 470]} cool={[960, 800]}>
      <Kicker at={0.2} align="center" x={0} y={110} text="May 2021" tone="gold" />
      <Svg>
        <defs>
          <clipPath id="s9c"><path d="M0 -190 L150 -140 V10 C150 120,70 180,0 210 C-70 180,-150 120,-150 10 V-140 Z" /></clipPath>
          <linearGradient id="s9m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F8FAFC" /><stop offset="0.5" stopColor="#CBD5E1" /><stop offset="1" stopColor="#F1F5F9" /></linearGradient>
        </defs>
        <g transform={`translate(960 470) scale(${glow})`}>
          {/* light petals */}
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d="M0 -230 C30 -300,0 -360,0 -380 C0 -360,-30 -300,0 -230 Z" fill={i % 2 ? SAFFRON : EMERALD} opacity={0.35 * petals}
              transform={`rotate(${i * 30 + f * 0.15}) scale(${0.6 + 0.4 * petals})`} />
          ))}
          {/* crosshair (fades / contracts) */}
          <g opacity={1 - m} transform={`rotate(${spin}) scale(${1 - 0.3 * m})`}>
            <circle r={170} fill="none" stroke={C.ink} strokeWidth={8} />
            <circle r={90} fill="none" stroke={C.ink} strokeWidth={4} opacity={0.5} />
            <path d="M0 -230 V-120 M0 230 V120 M-230 0 H-120 M230 0 H120" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
            <circle r={12} fill={CORAL} />
          </g>
          {/* crest */}
          <g opacity={m} transform={`scale(${0.75 + 0.25 * m})`}>
            <g clipPath="url(#s9c)">
              <rect x={-160} y={-200} width={320} height={140} fill={SAFFRON} />
              <rect x={-160} y={-60} width={320} height={130} fill="#FFFFFF" />
              <rect x={-160} y={70} width={320} height={150} fill={EMERALD} />
              <rect x={-160 + (m * 1.6 - 0.3) * 320} y={-200} width={60} height={420} fill="white" opacity={0.5} transform="skewX(-20)" />
            </g>
            <path d="M0 -190 L150 -140 V10 C150 120,70 180,0 210 C-70 180,-150 120,-150 10 V-140 Z" fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
            <circle r={36} fill="none" stroke={COBALT} strokeWidth={5} />
            {Array.from({ length: 24 }, (_, i) => <line key={i} x1={0} y1={0} x2={Math.cos((i * Math.PI) / 12) * 34} y2={Math.sin((i * Math.PI) / 12) * 34} stroke={COBALT} strokeWidth={1.5} />)}
          </g>
        </g>
      </Svg>
      <Headline at={w("battlegrounds") - 0.2} align="center" x={0} y={730} size={72} stagger={0.12} lines={[[["Battlegrounds Mobile India"]]]} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 830, textAlign: "center", opacity: ease(f, S(tB - 0.2), S(tB + 0.5)), transform: `scale(${0.8 + 0.2 * ease(f, S(tB - 0.2), S(tB + 0.5))})` }}>
        <span style={{ fontFamily: SANS, fontSize: 96, fontWeight: 900, letterSpacing: 4, backgroundImage: "linear-gradient(90deg,#F59E0B,#D97706 45%,#059669)", WebkitBackgroundClip: "text", color: "transparent" }}>BGMI</span>
      </div>
      <Callout at={w("compliance")} x={1440} y={380} text="Built for Indian compliance" tone="emerald" size={32} />
      <Callout at={w("brand-new") - 0.1} x={150} y={380} text="A brand-new identity" tone="gold" size={34} />
    </Shell>
  );
};

/* Scene 10 - the changes inside a match: blood -> leaves, killed -> finished, clothed characters, audio reminder */
export const Scene10: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useWords(10);
  const t = [w("blood"), w("killed"), w("clothed"), w("audio")];
  const cols = [290, 720, 1170, 1600];
  const ap = (i: number) => ease(f, S(t[i] - 0.4), S(t[i] + 0.6));
  const leaf = ease(f, S(w("leaves") - 0.3), S(w("leaves") + 0.8));
  const fin = ease(f, S(w("finished") - 0.3), S(w("finished") + 0.5));
  const spr = useSpring();
  return (
    <Shell n={10} warm={[700, 520]} cool={[1400, 560]}>
      <Headline at={0.3} align="center" x={0} y={130} size={80} lines={[[["Far Beyond the"], ["Emblem", "gold"]]]} />
      <Svg>
        {/* flowing hairline linking the four changes */}
        <path d="M150 560 C 400 500, 560 640, 720 560 S 1000 480, 1170 560 S 1460 640, 1760 560" fill="none" stroke={C.grid} strokeWidth={3} style={dash(1800, ease(f, S(0.6), S(3)))} />
        {/* 1 splash -> leaves */}
        <g transform={`translate(${cols[0]} 520) scale(${spr(f, S(t[0] - 0.4))})`}>
          <g opacity={1 - leaf}>
            <path d="M0 -70 C30 -60,24 -26,60 -30 C90 -32,70 10,58 24 C44 44,70 70,30 70 C0 70,-10 50,-36 60 C-70 70,-70 30,-56 10 C-44 -8,-80 -30,-46 -50 C-20 -66,-20 -76,0 -70 Z" fill={CORAL} />
            {[[80, -60, 10], [-80, 64, 8], [90, 60, 7]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={CORAL} />)}
          </g>
          <g opacity={leaf}>
            {[[-30, -10, -30], [30, -20, 30], [0, 30, 0]].map(([x, y, r], i) => (
              <g key={i} transform={`translate(${x + Math.sin(f / 20 + i) * 6} ${y + Math.cos(f / 25 + i) * 6}) rotate(${r + Math.sin(f / 30 + i) * 10})`}>
                <path d="M0 -50 C34 -30,34 26,0 50 C-34 26,-34 -30,0 -50 Z" fill={EMERALD} />
                <path d="M0 -42 V44" stroke="#D1FAE5" strokeWidth={3} />
              </g>
            ))}
          </g>
        </g>
        {/* 3 clothed character */}
        <g transform={`translate(${cols[2]} 520)`} opacity={ap(2)}>
          <circle cy={-82} r={30} fill={C.ink} />
          <path d="M-70 -30 L-30 -48 H30 L70 -30 L56 10 L36 2 V80 H-36 V2 L-56 10 Z" fill={COBALT} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" style={dash(700, ap(2) * 1.2)} fillOpacity={clamp01(ap(2) * 2 - 1)} />
        </g>
        {/* 4 audio reminder */}
        <g transform={`translate(${cols[3]} 520)`} opacity={ap(3)}>
          {Array.from({ length: 11 }, (_, i) => { const h = 20 + 70 * Math.abs(Math.sin(f / 8 + i * 0.7)) * Math.sin(((i + 1) / 12) * Math.PI); return <line key={i} x1={-100 + i * 20} y1={-h / 2} x2={-100 + i * 20} y2={h / 2} stroke={SAFFRON} strokeWidth={9} strokeLinecap="round" />; })}
        </g>
      </Svg>
      {/* 2 killed -> finished */}
      <div style={{ position: "absolute", left: cols[1], top: 470, transform: "translateX(-50%)", textAlign: "center", opacity: ap(1) }}>
        <div style={{ position: "relative", fontFamily: SANS, fontSize: 54, fontWeight: 900, color: CORAL, letterSpacing: 2, opacity: 1 - 0.6 * fin }}>
          KILLED
          <div style={{ position: "absolute", left: 0, top: "52%", height: 6, width: `${fin * 100}%`, background: C.ink, borderRadius: 3 }} />
        </div>
        <div style={{ fontFamily: SANS, fontSize: 54, fontWeight: 900, color: EMERALD, letterSpacing: 2, opacity: fin, transform: `translateY(${(1 - fin) * 20}px)` }}>FINISHED</div>
      </div>
      {[["Green leaves", "emerald"], ["Softer words", "gold"], ["Fully clothed", "blue"], ["Virtual-world reminder", "gold"]].map(([txt, tone], i) => (
        <Callout key={txt} at={t[i] + 0.3} x={cols[i]} y={700} align="center" text={txt} tone={tone as "gold"} size={34} />
      ))}
    </Shell>
  );
};

/* Scene 11 - data comes home: golden particles stream from the cloud into a server monument on India; 50M fountain */
export const Scene11: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useWords(11);
  const g = geo(240, 130, 22);
  const mapP = ease(f, S(0.2), S(2.2));
  const srv = g(CITY.mumbai[0] + 2.5, CITY.mumbai[1] + 1.2);
  const cloud: [number, number] = [1080, 200];
  const tS = w("servers"), tF = w("fifty");
  const stream = ease(f, S(w("moved") - 0.2), S(tS + 0.6));
  const tower = ease(f, S(tS - 0.4), S(tS + 0.9));
  const fount = ease(f, S(tF - 0.3), S(tF + 1));
  return (
    <Shell n={11} warm={[600, 560]} cool={[1100, 260]}>
      <Svg>
        <IndiaMap g={g} p={mapP} />
        {/* cloud */}
        <g transform={`translate(${cloud[0]} ${cloud[1] + Math.sin(f / 40) * 6})`} opacity={ease(f, S(0.4), S(1.2)) * (1 - 0.5 * stream)}>
          <path d="M-90 30 C-130 30,-130 -24,-86 -24 C-80 -70,-10 -78,6 -36 C30 -60,80 -44,76 -6 C120 -4,116 30,84 30 Z" fill="#FFFFFF" stroke={COBALT} strokeWidth={5} strokeLinejoin="round" />
          <text y={88} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize={18} fontWeight={700} fill={SLATE} letterSpacing={3}>OVERSEAS</text>
        </g>
        {/* golden particles along the arc */}
        {Array.from({ length: 28 }, (_, i) => {
          const q = ((f / 70 + i / 28) % 1);
          const p = qPoint(cloud, srv, 0.2, q);
          return <circle key={i} cx={p[0]} cy={p[1]} r={4 + 3 * Math.sin(q * Math.PI)} fill={SAFFRON} opacity={stream * Math.sin(q * Math.PI) * 0.9} />;
        })}
        <path d={arcD(cloud, srv, 0.2)} fill="none" stroke={SAFFRON} strokeWidth={2} strokeDasharray="2 9" opacity={0.6 * stream} />
        {/* server monument */}
        <g transform={`translate(${srv[0]} ${srv[1]})`} opacity={tower}>
          {[0, 1, 2, 3].map((i) => {
            const on = ease(f, S(tS - 0.4 + i * 0.15), S(tS + 0.3 + i * 0.15));
            return (
              <g key={i} transform={`translate(0 ${-i * 46 - (1 - on) * 40})`} opacity={on}>
                <path d="M-62 0 L0 22 L62 0 L0 -22 Z" fill="#FEF3C7" stroke={C.gold} strokeWidth={3} />
                <path d="M-62 0 V-26 L0 -48 L62 -26 V0 L0 22 Z" fill="none" stroke={C.gold} strokeWidth={3} />
                <path d="M-62 0 L0 22 V-4 L-62 -26 Z" fill={SAFFRON} opacity={0.75} />
                <circle cx={28} cy={-6} r={4} fill={EMERALD} opacity={0.5 + 0.5 * Math.sin(f / 6 + i)} />
              </g>
            );
          })}
        </g>
        {/* 50M particle fountain */}
        {Array.from({ length: 60 }, (_, i) => {
          const q = ((f / 60 + pseudo(i)) % 1);
          const vx = (pseudo(i + 4) - 0.5) * 280, vy = -260 - pseudo(i + 8) * 160;
          const x = 1440 + vx * q, y = 700 + vy * q + 400 * q * q;
          return <circle key={i} cx={x} cy={y} r={3 + 3 * pseudo(i + 2)} fill={i % 3 ? SAFFRON : EMERALD} opacity={fount * (1 - q) * 0.85} />;
        })}
        <Ripple x={srv[0]} y={srv[1] - 200} col={EMERALD} at={tS + 0.8} r={60} />
      </Svg>
      <Callout at={tS} x={700} y={520} text="Local Indian servers" tone="gold" size={36} />
      <Callout at={w("transfer")} x={1100} y={330} text="Transfer portal" sub="rescuing old player outfits" tone="blue" size={40} />
      <Count at={tF - 0.2} to={50} suffix="M+" x={1440} y={520} align="center" tone="emerald" size={150} label="downloads within weeks" />
      <Kicker at={w("july") - 0.2} x={1310} y={760} text="Debut · July 2021" tone="emerald" />
    </Shell>
  );
};

export const _unused = [Phone, lin, CORAL, Line, Headline, Kicker];
