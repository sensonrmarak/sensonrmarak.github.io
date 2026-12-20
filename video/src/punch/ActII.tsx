import React from "react";
import { useCurrentFrame } from "remotion";
import { C, COBALT, Callout, Count, DISPLAY, Headline, Highlight, Kicker, Line, Person, Phone, S, SERIF, Stamp, Svg, clamp01, ease, useSpring } from "../bgmi/ui";
import world from "./world_lite.json";
import { AMBER, Cut, InkArrow, Macaque, MapG, PShell, Petals, Plush, SAGE, SLATEB, TERRA, YELLOW, fuzz, heart, ll, useW } from "./common";

/* ACT II - The Science of Attachment & Viral Empathy (scenes 5-9) */

/* Scene 5 - Harlow: cold wire mother (crossed out) vs warm cloth mother (highlighted); baby clings to cloth */
export const PunchScene05: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(5);
  const spr = useSpring();
  const tH = w("harlow"), tS = w("soft"), tF = w("food");
  const wire = spr(f, S(tH - 0.2)), cloth = spr(f, S(tS - 0.3));
  const move = ease(f, S(w("comforting") - 0.2), S(w("contact") + 0.6));
  const cross = ease(f, S(tF), S(tF + 0.6));
  const WX = 620, CX = 1300, Y = 620;
  return (
    <PShell n={5}>
      <Svg>
        {/* wire mother */}
        <g transform={`translate(${WX} ${Y}) scale(${wire})`} opacity={clamp01(wire * 1.5) * (1 - 0.35 * cross)}>
          <ellipse cx={0} cy={-170} rx={58} ry={50} fill="#FFFFFF" stroke={SLATEB} strokeWidth={4} />
          <circle cx={-18} cy={-176} r={7} fill={SLATEB} /><circle cx={18} cy={-176} r={7} fill={SLATEB} />
          {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${-70 + i * 23} -110 V200`} stroke={SLATEB} strokeWidth={3} />)}
          {Array.from({ length: 8 }, (_, i) => <ellipse key={i} cx={0} cy={-110 + i * 44} rx={72} ry={10} fill="none" stroke={SLATEB} strokeWidth={3} />)}
          <path d="M-90 200 H90" stroke={SLATEB} strokeWidth={6} strokeLinecap="round" />
          {/* milk bottle */}
          <g transform="translate(70 -30) rotate(-30)"><rect x={-14} y={-40} width={28} height={70} rx={8} fill="#FFFFFF" stroke={C.ink} strokeWidth={3} /><rect x={-14} y={-6} width={28} height={36} rx={6} fill="#E0F2FE" /><path d="M-6 -40 L-4 -56 H4 L6 -40" fill="#F59E0B" stroke={C.ink} strokeWidth={2} /></g>
        </g>
        <g opacity={cross}>
          <path d={`M${WX - 140} ${Y - 260} L${WX + 140} ${Y + 230} M${WX + 140} ${Y - 260} L${WX - 140} ${Y + 230}`} stroke={SLATEB} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cross} />
        </g>
        {/* cloth mother */}
        <defs><radialGradient id="p5g"><stop offset="0" stopColor="#FDE68A" stopOpacity={0.7} /><stop offset="1" stopColor="#FFFFFF" stopOpacity={0} /></radialGradient></defs>
        <circle cx={CX} cy={Y - 20} r={330} fill="url(#p5g)" opacity={ease(f, S(tS), S(tS + 1))} />
        <g transform={`translate(${CX} ${Y}) scale(${cloth})`} opacity={clamp01(cloth * 1.5)}>
          <Cut d={fuzz(0, -170, 64, 56, 26, 5, 7)} fill={AMBER} />
          <circle cx={-20} cy={-176} r={7} fill={C.ink} /><circle cx={20} cy={-176} r={7} fill={C.ink} />
          <path d="M-14 -150 Q0 -140 14 -150" fill="none" stroke={C.ink} strokeWidth={3} strokeLinecap="round" />
          <Cut d={fuzz(0, 50, 96, 150, 34, 7, 8)} fill={TERRA} />
          <path d="M-90 200 H90" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        </g>
        {/* baby moves from between the two to the cloth mother */}
        <g transform={`translate(${960 + move * (CX - 120 - 960)} ${Y + 90 - move * 20})`} opacity={ease(f, S(w("infant") - 0.4), S(w("infant")))}>
          <Macaque s={1.05} hug={move} eyes={move > 0.6 ? "closed" : "open"} />
        </g>
      </Svg>
      <Kicker at={0.3} x={960} y={110} align="center" text="Act II · The Science of Attachment" tone="gold" />
      <Headline at={0.4} align="center" x={0} y={150} size={66} lines={[[["1950s Attachment Science:"], ["Comfort Beats Fear", "gold"]]]} />
      <Callout at={tH} x={WX} y={870} align="center" text="Wire mother + milk" tone="ink" size={32} sub="COLD · FUNCTIONAL" />
      <div style={{ position: "absolute", left: CX - 240, width: 480, top: 862, textAlign: "center", fontFamily: SERIF, fontWeight: 800, fontSize: 36, color: C.ink, opacity: ease(f, S(tS - 0.2), S(tS + 0.3)) }}>
        <Highlight p={ease(f, S(tS + 0.2), S(tS + 1))} color={YELLOW}>Soft cloth mother</Highlight>
        <div style={{ fontFamily: "'BG Courier', monospace", fontSize: 18, letterSpacing: 2, color: TERRA, fontWeight: 400 }}>WARM · COMFORTING</div>
      </div>
      <Line at={tH - 0.4} align="center" x={0} y={270} size={28} text={<i>Researcher Harry Harlow, studying infant primates</i>} />
      <Line at={w("regulate") - 0.2} align="center" x={0} y={985} size={26} text={<>Soft contact helps infants <b style={{ color: C.ink }}>regulate stress</b> and <b style={{ color: C.ink }}>feel safe</b>.</>} />
    </PShell>
  );
};

/* Scene 6 - secure base: dashed ink loops; baby buries face in the plush, then ventures out to climb a branch */
export const PunchScene06: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(6);
  const tF = w("frightened"), tC = w("calmed"), tL = w("climb");
  const out = ease(f, S(tC), S(tL));
  const up = ease(f, S(tL - 0.2), S(w("explore") + 0.8));
  const PX = 470, PY = 640;
  const bx = PX + 150 + out * 780 + up * 120, by = PY + 130 - out * 40 - up * 190 + Math.abs(Math.sin(out * Math.PI * 4)) * -18 * (1 - up);
  const startle = ease(f, S(tF - 0.1), S(tF + 0.2)) * (1 - ease(f, S(tF + 1.4), S(tF + 1.9)));
  return (
    <PShell n={6}>
      <Svg>
        {/* branch */}
        <g opacity={ease(f, S(0.6), S(1.4))}>
          <Cut d="M1900 420 C1700 450,1520 520,1360 600 C1350 606,1356 620,1368 616 C1520 556,1700 500,1900 470 Z" fill="#92400E" />
          {[[1500, 540, -30], [1620, 500, 20], [1760, 460, -10], [1430, 585, 30]].map(([x, y, r], i) => <Cut key={i} d={`M${x} ${y} c-10 -40 30 -70 50 -60 c10 30 -20 60 -50 60 Z`} fill={i % 2 ? "#34D399" : SAGE} margin={8} sw={2} />)}
        </g>
        {/* dashed loops: out to explore, back to comfort */}
        <path d={`M${PX + 180} ${PY + 140} C 800 900, 1200 860, 1420 600`} fill="none" stroke={C.ink} strokeWidth={3} strokeDasharray="12 12" pathLength={1} opacity={0.7} strokeDashoffset={0} style={{ clipPath: `inset(0 ${100 - 100 * ease(f, S(w("whenever") - 0.2), S(w("whenever") + 1.2))}% 0 0)` }} />
        <path d={`M1380 560 C 1200 380, 820 380, ${PX + 160} ${PY - 60}`} fill="none" stroke={TERRA} strokeWidth={3} strokeDasharray="12 12" opacity={0.7 * ease(f, S(w("whenever") + 0.6), S(w("whenever") + 1.6))} />
        <InkArrow at={w("whenever") + 1.2} d={`M${PX + 240} ${PY - 40} l -40 -8`} head={[PX + 200, PY - 48, 3.3]} col={TERRA} width={3} />
        <InkArrow at={w("whenever") + 0.8} d="M1380 640 l 30 -36" head={[1410, 604, -0.9]} col={C.ink} width={3} />
        {/* plush (secure base) */}
        <g transform={`translate(${PX} ${PY})`}><Plush s={1.0} /></g>
        {/* baby */}
        <g transform={`translate(${bx} ${by}) rotate(${up * -18})`}><Macaque s={1.0} hug={1 - out} eyes={out > 0.2 ? "open" : "closed"} /></g>
        {/* startle mark */}
        <g transform={`translate(${PX + 260} ${PY - 40}) scale(${startle})`} opacity={startle}>
          <path d="M0 -60 L-8 0 H8 Z" fill="#DC2626" /><circle cx={0} cy={18} r={8} fill="#DC2626" />
          <path d="M30 -50 l20 -14 M34 -20 l26 0 M-30 -50 l-20 -14" stroke="#DC2626" strokeWidth={4} strokeLinecap="round" />
        </g>
      </Svg>
      <Headline at={0.3} x={150} y={110} size={70} lines={[[["A"], ["Secure Base", "gold"]]]} />
      <Line at={0.6} x={154} y={210} width={600} size={28} text={<i>Psychologists call it secure base behavior.</i>} />
      <Callout at={w("buried")} x={PX} y={920} align="center" text="Comfort" tone="gold" size={36} sub="BURY · CALM DOWN" />
      <Callout at={w("explore") - 0.4} x={1600} y={720} align="center" text="Explore" tone="emerald" size={36} sub="STEP OUT · CLIMB" />
      <div style={{ position: "absolute", left: 900, top: 300, fontFamily: SERIF, fontStyle: "italic", fontWeight: 800, fontSize: 40, color: C.ink, opacity: ease(f, S(w("borrowed") - 0.3), S(w("borrowed") + 0.3)) }}>
        <Highlight p={ease(f, S(w("borrowed")), S(w("courage") + 0.5))} color={YELLOW}>“borrowed courage”</Highlight>
      </div>
    </PShell>
  );
};

/* Scene 7 - going viral: phone cutouts at Tokyo, heart waves ripple across a world map to Mumbai and New York */
export const PunchScene07: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(7);
  const spr = useSpring();
  const k = 0.58, ox = 960 - 25 * 10 * k, oy = 610 + 20 * 10 * k;
  const TK = ll(ox, oy, k, 139.7, 35.7), MB = ll(ox, oy, k, 72.9, 19.1), NY = ll(ox, oy, k, -74, 40.7);
  const tI = w("internet");
  const arc = (a: number[], b: number[], bow: number) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - Math.abs(a[0] - b[0]) * bow; return `M${a[0]} ${a[1]} Q${mx} ${my} ${b[0]} ${b[1]}`; };
  const city = (p: number[], t: number, label: string, dx: number, dy: number) => {
    const q = spr(f, S(t));
    return (
      <g key={label} opacity={clamp01(q * 1.5)}>
        <path d={heart(p[0], p[1], 1.6 * q)} fill={COBALT} stroke="#FFFFFF" strokeWidth={2} />
        <text x={p[0] + dx} y={p[1] + dy} fontFamily={SERIF} fontWeight={800} fontSize={26} fill={C.ink} textAnchor="middle">{label}</text>
      </g>
    );
  };
  return (
    <PShell n={7}>
      <Svg>
        <MapG paths={world as string[]} ox={ox} oy={oy} k={k} fill="#F3F4F6" stroke="#9CA3AF" op={ease(f, S(0.2), S(1))} />
        {/* heart waves from Tokyo */}
        {[0, 1, 2, 3].map((i) => { const q = ((f / 60 - tI - i * 0.7) % 2.8) / 2.8; return f / 60 > tI ? <circle key={i} cx={TK[0]} cy={TK[1]} r={20 + q * 520} fill="none" stroke={COBALT} strokeWidth={3} strokeDasharray="4 10" opacity={(1 - q) * 0.6} /> : null; })}
        {Array.from({ length: 30 }, (_, i) => { const st = tI + 0.2 + i * 0.25, q = clamp01((f / 60 - st) / 2.2); if (q <= 0 || q >= 1) return null; const a = -Math.PI / 2 + (i * 2.4) % 3.2 - 1.6; return <path key={i} d={heart(TK[0] + Math.cos(a) * q * 260, TK[1] - 30 + Math.sin(a) * q * 200, 1.1)} fill={i % 3 ? "#F43F5E" : AMBER} opacity={1 - q} />; })}
        {[[MB, w("mumbai"), 0.25], [NY, w("new"), 0.32]].map(([p, t, bow], i) => (
          <path key={i} d={arc(TK, p as number[], bow as number)} fill="none" stroke={COBALT} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, S((t as number) - 0.8), S((t as number) + 0.1))} />
        ))}
        {city(TK, w("tokyo"), "Tokyo", 0, 48)}
        {city(MB, w("mumbai"), "Mumbai", 0, 48)}
        {city(NY, w("new"), "New York", 0, 48)}
        {/* phone cutouts with tiny Punch */}
        {[0, 1, 2].map((i) => { const q = spr(f, S(w("posted") + i * 0.2)); return (
          <g key={i} transform={`translate(${1380 + i * 150} ${260 + (i % 2) * 40}) rotate(${-8 + i * 8}) scale(${q})`} opacity={clamp01(q * 1.5)}>
            <rect x={-60} y={-110} width={120} height={220} rx={18} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={14} />
            <rect x={-60} y={-110} width={120} height={220} rx={18} fill="#FFFFFF" stroke={C.ink} strokeWidth={4} />
            <rect x={-48} y={-90} width={96} height={150} rx={6} fill="#FEF3C7" />
            <g transform="translate(6 -10)"><Plush s={0.22} /></g><g transform="translate(-16 6)"><Macaque s={0.24} /></g>
            <path d={heart(30, 86, 0.9)} fill="#F43F5E" />
            <path d="M-40 82 H8" stroke="#D1D5DB" strokeWidth={6} strokeLinecap="round" />
          </g>); })}
      </Svg>
      <Headline at={0.3} x={150} y={110} size={68} lines={[[["Going Viral"], ["Worldwide", "gold"]]]} />
      <Line at={w("dragging") - 0.3} x={154} y={200} width={640} size={28} text={<i>Clips of Punch dragging his oversized toy everywhere…</i>} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 880, textAlign: "center", opacity: ease(f, S(w("hashtag") - 0.3), S(w("hashtag") + 0.3)) }}>
        <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 64, color: C.ink }}>
          <Highlight p={ease(f, S(w("hang")), S(w("trended") + 0.3))} color={YELLOW}>#HangInTherePunch</Highlight>
        </span>
        <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 36, color: COBALT, marginLeft: 26 }}>• Millions Watching</span>
      </div>
    </PShell>
  );
};

/* Scene 8 - why humans felt his pain: editorial pull-quote with soundwave ripples; a human mirrors Punch */
export const PunchScene08: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(8);
  const spr = useSpring();
  const noisy = ease(f, S(w("noisy") - 0.3), S(w("noisy") + 0.3)) * (1 - ease(f, S(w("isolated")), S(w("digital") + 0.4)));
  const q = ease(f, S(w("because") - 0.3), S(w("because") + 0.6));
  const tM = w("mirrored");
  const mir = spr(f, S(tM - 0.3));
  const wave = (y: number, amp: number, k: number, ph: number) => { let d = ""; for (let x = 120; x <= 1800; x += 12) { const env = Math.sin(((x - 120) / 1680) * Math.PI); d += `${x === 120 ? "M" : "L"}${x} ${(y + env * amp * Math.sin(x / k + ph)).toFixed(1)}`; } return d; };
  return (
    <PShell n={8}>
      <Svg>
        {[0, 1, 2].map((i) => <path key={i} d={wave(200 + i * 22, 10 + noisy * (60 + i * 25) * (0.6 + 0.4 * Math.sin(f / 3 + i)), 18 + i * 6 + (1 - noisy) * 60, f / 8 + i)} fill="none" stroke={i === 1 ? COBALT : "#93C5FD"} strokeWidth={i === 1 ? 3.5 : 2} opacity={0.75} />)}
        {[0, 1, 2].map((i) => <path key={`b${i}`} d={wave(880 + i * 20, 12 + 8 * Math.sin(f / 30 + i), 70 + i * 10, f / 40 + i * 2)} fill="none" stroke={i === 1 ? AMBER : "#FDE68A"} strokeWidth={i === 1 ? 3 : 2} opacity={0.7 * q} />)}
        {/* the mirror: Punch + plush on the left, a lonely human on the right */}
        <g opacity={clamp01(mir * 1.5)}>
          <path d="M960 640 V900" stroke={C.ink} strokeWidth={3} strokeDasharray="8 10" opacity={0.5} />
          <g transform={`translate(${860 - (1 - mir) * 60} 800)`}><g transform="translate(20 -10)"><Plush s={0.42} /></g><g transform="translate(-30 20)"><Macaque s={0.48} /></g></g>
          <g transform={`translate(${1070 + (1 - mir) * 60} 780)`}><Person x={0} y={0} s={2.1} col={COBALT} /></g>
        </g>
      </Svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 110, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 38, color: SLATEB, opacity: ease(f, S(0.5), S(1.1)) }}>Why did a baby monkey strike such a raw nerve?</div>
      <div style={{ position: "absolute", left: 230, right: 230, top: 300, textAlign: "center", fontFamily: SERIF, fontWeight: 800, fontSize: 66, lineHeight: 1.18, color: C.ink, opacity: q, transform: `translateY(${(1 - q) * 18}px)` }}>
        <span style={{ fontSize: 130, color: "#FACC15", lineHeight: 0, verticalAlign: "-0.38em", marginRight: 6 }}>“</span>
        In a lonely digital age, Punch became a <Highlight p={ease(f, S(tM), S(tM + 1.1))} color={YELLOW}>mirror for human vulnerability</Highlight>
      </div>
      <Line at={w("belong") - 0.4} align="center" x={0} y={950} size={30} text={<>…our own universal <b style={{ color: SAGE }}>need to belong</b></>} />
    </PShell>
  );
};

/* Scene 9 - global outpouring: collage of 2,500+ cards, gifts and a SOLD OUT plush tag */
export const PunchScene09: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(9);
  const spr = useSpring();
  const tC = w("handwritten"), tG = w("gifts"), tS = w("sold");
  return (
    <PShell n={9}>
      <Svg>
        <Petals n={10} seed={9} op={0.6} />
        {/* cards fly in and pile up */}
        {Array.from({ length: 22 }, (_, i) => {
          const q = spr(f, S(tC - 0.6 + i * 0.09));
          if (q <= 0.001) return null;
          const tx = 260 + (i % 6) * 70 + Math.sin(i * 3.1) * 30, ty = 760 - Math.floor(i / 6) * 70 + Math.cos(i * 2.3) * 20;
          const sx = tx + (1 - q) * (600 + i * 20), sy = ty - (1 - q) * 500;
          const col = ["#FEF3C7", "#FFE4E6", "#DBEAFE", "#DCFCE7"][i % 4];
          return (
            <g key={i} transform={`translate(${sx} ${sy}) rotate(${Math.sin(i * 7.7) * 18})`}>
              <rect x={-60} y={-40} width={120} height={80} fill={col} stroke="#FFFFFF" strokeWidth={10} />
              <rect x={-60} y={-40} width={120} height={80} fill={col} stroke={C.ink} strokeWidth={2.5} />
              <path d="M-60 -40 L0 6 L60 -40" fill="none" stroke={C.ink} strokeWidth={2} />
              <path d={heart(0, 14, 0.9)} fill={i % 3 ? "#F43F5E" : TERRA} />
            </g>
          );
        })}
        {/* gifts: stacked little plush toys and wrapped boxes */}
        {Array.from({ length: 7 }, (_, i) => {
          const q = spr(f, S(tG - 0.3 + i * 0.12));
          const x = 880 + (i % 4) * 95 + (i > 3 ? 48 : 0), y = 820 - (i > 3 ? 110 : 0);
          return (
            <g key={i} transform={`translate(${x} ${y - (1 - q) * 300}) scale(${q})`} opacity={clamp01(q * 1.5)}>
              {i % 2 ? <Cut d={fuzz(0, 0, 44, 50, 18, 3, i)} fill={["#A16207", "#F59E0B", "#FCA5A5"][i % 3]} /> :
                <g><rect x={-46} y={-46} width={92} height={92} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={12} /><rect x={-46} y={-46} width={92} height={92} fill={["#BFDBFE", "#BBF7D0", "#FDE68A"][i % 3]} stroke={C.ink} strokeWidth={3} /><path d="M0 -46 V46 M-46 0 H46" stroke="#DC2626" strokeWidth={8} /></g>}
              {i % 2 ? <><circle cx={-14} cy={-10} r={4} fill={C.ink} /><circle cx={14} cy={-10} r={4} fill={C.ink} /></> : null}
            </g>
          );
        })}
        {/* the plush tag */}
        <g transform={`translate(1500 640) rotate(${-6 + Math.sin(f / 40) * 3})`} opacity={ease(f, S(w("ikea") - 0.3), S(w("ikea") + 0.2))}>
          <g transform="translate(0 -40)"><Plush s={0.95} /></g>
          <path d="M120 -40 C 160 -60, 190 -40, 200 0" fill="none" stroke={C.ink} strokeWidth={2} />
          <g transform="translate(200 30) rotate(12)">
            <path d="M-70 -40 H70 L90 0 L70 40 H-70 Z" fill="#FDE047" stroke="#FFFFFF" strokeWidth={12} strokeLinejoin="round" />
            <path d="M-70 -40 H70 L90 0 L70 40 H-70 Z" fill="#FDE047" stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
            <circle cx={66} cy={0} r={7} fill="#FFFFFF" stroke={C.ink} strokeWidth={2} />
            <text x={-4} y={-6} textAnchor="middle" fontFamily="'BG Oswald', sans-serif" fontWeight={700} fontSize={22} fill={C.ink}>ORANGUTAN</text>
            <text x={-4} y={20} textAnchor="middle" fontFamily="'BG Courier', monospace" fontSize={15} fill={C.ink}>SOFT TOY</text>
          </g>
        </g>
      </Svg>
      <Headline at={0.3} x={150} y={110} size={68} lines={[[["A Global"], ["Outpouring of Love", "gold"]]]} />
      <Count at={w("two") - 0.2} dur={1.3} to={2500} suffix="+" x={160} y={300} tone="gold" size={92} label="handwritten birthday cards" />
      <Callout at={tG} x={1040} y={520} align="center" text="gifts & stuffed toys" tone="ink" size={30} />
      <Stamp at={tS} x={1560} y={300} top="STORES AROUND THE GLOBE" big="SOLD OUT" col="#DC2626" rot={-10} size={66} />
      <Line at={w("exact") - 0.3} align="center" x={0} y={975} size={28} text={<>…the exact orangutan Punch <b style={{ color: TERRA }}>carried every day</b>.</>} />
    </PShell>
  );
};

export const _a2 = [Phone, InkArrow];
