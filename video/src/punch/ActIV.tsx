import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { C, COBALT, Callout, DISPLAY, Headline, Highlight, Kicker, Line, S, SERIF, Svg, clamp01, ease, useSpring } from "../bgmi/ui";
import world from "./world_lite.json";
import { AMBER, Calendar, Cut, Hand, Macaque, MapG, PShell, Petals, Plush, SAGE, SLATEB, TERRA, YELLOW, heart, ll, useW } from "./common";

/* ACT IV - The Sudden Goodbye & Lasting Legacy (scenes 14-18) */

/* Scene 14 - December 2026: calendar flips, heartbeat slows, veterinary care icons surround Punch */
export const PunchScene14: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(14);
  const spr = useSpring();
  const tD = w("december");
  const months = ["SEP", "OCT", "NOV", "DEC"];
  const flip = clamp01((f / 60 - (tD - 1.0)) / 1.0);
  const mi = Math.min(3, Math.floor(flip * 3.99));
  const tale = ease(f, S(w("fairy") - 0.3), S(w("fairy") + 0.3)) * (1 - ease(f, S(w("tragedy")), S(w("struck") + 0.4)));
  const slow = ease(f, S(w("weak") - 0.6), S(w("infection") + 1));
  const care = (i: number) => spr(f, S(w("appetite") - 0.2 + i * 0.35));
  const PX = 1180, PY = 650;
  // ECG path: beats get sparser and flatter as slow -> 1
  let ecg = "";
  const period = 160 + slow * 260, amp = 1 - slow * 0.55, ph = (f * 3) % period;
  for (let x = 140; x <= 1780; x += 6) {
    const u = ((x + ph) % period) / period;
    const y = u > 0.42 && u < 0.46 ? -60 * amp : u > 0.46 && u < 0.5 ? 70 * amp : u > 0.5 && u < 0.54 ? -110 * amp : u > 0.54 && u < 0.58 ? 30 * amp : 0;
    ecg += `${x === 140 ? "M" : "L"}${x} ${(960 + y).toFixed(1)}`;
  }
  return (
    <PShell n={14}>
      <Svg>
        <circle cx={PX} cy={PY} r={330} fill="#E2E8F0" opacity={0.45 * ease(f, S(w("suddenly")), S(w("weak")))} />
        {/* storybook sparkle (the fairy tale) that fades */}
        {Array.from({ length: 10 }, (_, i) => { const a = i * 0.63; return <path key={i} d={`M${PX + Math.cos(a) * 280} ${PY - 40 + Math.sin(a) * 220} l6 -18 l6 18 l18 6 l-18 6 l-6 18 l-6 -18 l-18 -6 Z`} fill="#FACC15" opacity={tale * (0.6 + 0.4 * Math.sin(f / 6 + i))} />; })}
        <ellipse cx={PX} cy={PY + 170} rx={240} ry={30} fill={C.ink} opacity={0.07} />
        <g transform={`translate(${PX} ${PY + 60})`}><Macaque s={1.2} hug={0.35} eyes={f / 60 > w("weak") ? "closed" : "open"} tone={f / 60 > w("weak") ? "#A8A29E" : undefined} /></g>
        {/* care icons around him */}
        {[
          [PX - 330, PY - 180, "drip"], [PX + 320, PY - 190, "steth"], [PX + 360, PY + 120, "clock"], [PX - 360, PY + 110, "bowl"],
        ].map(([x, y, k], i) => { const q = care(i); return (
          <g key={i} transform={`translate(${x} ${y}) scale(${q})`} opacity={clamp01(q * 1.5)}>
            <circle r={62} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={14} />
            <circle r={62} fill="#F8FAFC" stroke={SLATEB} strokeWidth={3} />
            {k === "drip" && <g><path d="M-22 -40 H22 V8 C22 22,-22 22,-22 8 Z" fill="#DBEAFE" stroke={C.ink} strokeWidth={3} /><path d="M0 18 V44" stroke={C.ink} strokeWidth={3} /><circle cx={0} cy={50} r={5} fill={COBALT} /></g>}
            {k === "steth" && <g fill="none" stroke={C.ink} strokeWidth={4} strokeLinecap="round"><path d="M-24 -36 V-6 C-24 18,24 18,24 -6 V-36" /><path d="M0 12 V26 C0 46,30 46,30 24" /><circle cx={30} cy={18} r={9} fill="#FFFFFF" /></g>}
            {k === "clock" && <g><circle r={36} fill="#FFFFFF" stroke={C.ink} strokeWidth={4} /><path d={`M0 0 V-24 M0 0 L${Math.sin(f / 15) * 20} ${-Math.cos(f / 15) * 20}`} stroke={C.ink} strokeWidth={4} strokeLinecap="round" /><text x={0} y={56} textAnchor="middle" fontFamily="'BG Oswald', sans-serif" fontWeight={700} fontSize={20} fill={SLATEB}>24/7</text></g>}
            {k === "bowl" && <g><path d="M-38 0 H38 C34 30,-34 30,-38 0 Z" fill="#FDE68A" stroke={C.ink} strokeWidth={3} /><path d="M-22 -30 L22 10 M22 -30 L-22 10" stroke="#DC2626" strokeWidth={5} strokeLinecap="round" /></g>}
          </g>); })}
        {/* heartbeat */}
        <path d={ecg} fill="none" stroke={mixCol(slow)} strokeWidth={4} strokeLinejoin="round" opacity={ease(f, S(w("punch") - 0.4), S(w("punch")))} />
      </Svg>
      <Kicker at={0.3} x={150} y={110} text="Act IV · The Sudden Goodbye" tone="ink" />
      <Headline at={0.4} x={150} y={150} size={66} lines={[[["Tragedy"], ["Struck", "gold"]]]} />
      <Line at={0.7} x={154} y={250} width={500} size={28} text={<i>Just as his story seemed like a fairy tale…</i>} />
      <div style={{ position: "absolute", left: 150, top: 330 }}>
        {months.map((m, i) => i === mi && f / 60 > tD - 1.0 ? <Calendar key={m} x={150} y={240} month={m} day={m === "DEC" ? "2026" : "·"} year={m === "DEC" ? "early December" : ""} p={i === 3 ? spr(f, S(tD - 0.1)) : 1} rot={-4} col={i === 3 ? SLATEB : "#94A3B8"} w={280} /> : null)}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1000, textAlign: "center", fontFamily: SERIF, fontWeight: 800, fontSize: 32, color: C.ink, opacity: ease(f, S(w("parasitic") - 0.4), S(w("parasitic") + 0.2)) }}>
        <Highlight p={ease(f, S(w("parasitic")), S(w("infection") + 0.6))} color={YELLOW}>Sudden Parasitic Infection</Highlight> <span style={{ color: SLATEB }}>• Round-the-Clock Care</span>
      </div>
    </PShell>
  );
};
const mixCol = (t: number) => (t < 0.5 ? COBALT : SLATEB);

/* Scene 15 - December 11, 2026: a peaceful farewell in twilight slate; keepers place his plushie beside him */
export const PunchScene15: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(15);
  const dusk = ease(f, S(w("passed") - 0.6), S(w("peacefully") + 1));
  const tP = w("placed");
  const lower = ease(f, S(tP - 0.8), S(w("beside") + 0.2));
  const hands = 1 - ease(f, S(w("beside") + 0.4), S(w("final") + 0.6));
  const PX = 1100, PY = 690;
  return (
    <PShell n={15}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(71,85,105,0.22), rgba(148,163,184,0.10) 55%, rgba(255,251,235,0.35))", opacity: dusk }} />
      <Svg>
        {Array.from({ length: 18 }, (_, i) => { const x = 150 + ((i * 137) % 1620), y = 80 + ((i * 89) % 300); return <circle key={i} cx={x} cy={y} r={2 + (i % 3)} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1} opacity={dusk * (0.5 + 0.5 * Math.sin(f / 30 + i))} />; })}
        {/* soft blanket */}
        <Cut d={`M${PX - 360} ${PY + 120} C ${PX - 300} ${PY + 40}, ${PX + 300} ${PY + 40}, ${PX + 380} ${PY + 120} C ${PX + 330} ${PY + 190}, ${PX - 320} ${PY + 190}, ${PX - 360} ${PY + 120} Z`} fill="#FEF3C7" />
        <path d={`M${PX - 300} ${PY + 120} C ${PX - 100} ${PY + 100}, ${PX + 100} ${PY + 140}, ${PX + 320} ${PY + 118}`} stroke="#FDE68A" strokeWidth={6} fill="none" />
        {/* Punch resting on his side */}
        <g transform={`translate(${PX - 60} ${PY + 30}) rotate(-6)`}><Macaque s={1.05} hug={0.25} eyes="closed" tone="#A8988A" /></g>
        {/* plush lowered beside him by keeper hands */}
        <g transform={`translate(${PX + 150} ${PY - 10 - (1 - lower) * 560}) rotate(4)`} opacity={ease(f, S(tP - 0.9), S(tP - 0.5))}>
          <Plush s={0.7} />
        </g>
        <g opacity={hands * ease(f, S(tP - 0.9), S(tP - 0.5))}>
          <g transform={`translate(${PX + 40} ${PY - 60 - (1 - lower) * 560}) rotate(160)`}><Hand s={0.9} /></g>
          <g transform={`translate(${PX + 300} ${PY - 60 - (1 - lower) * 560}) rotate(-160)`}><Hand s={0.9} flip /></g>
        </g>
      </Svg>
      <div style={{ position: "absolute", left: 150, top: 150, opacity: ease(f, S(w("december") - 0.3), S(w("december") + 0.6)) }}>
        <div style={{ fontFamily: "'BG Courier', monospace", fontSize: 22, letterSpacing: 4, color: SLATEB }}>A PEACEFUL FAREWELL</div>
        <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 96, color: C.ink, lineHeight: 1.05 }}>DEC 11, 2026</div>
      </div>
      <div style={{ position: "absolute", left: 154, top: 320, fontFamily: SERIF, fontStyle: "italic", fontSize: 40, color: SLATEB, opacity: ease(f, S(w("sixteen") - 0.3), S(w("sixteen") + 0.5)) }}>Age 16 Months</div>
      <Line at={w("despite") - 0.3} x={154} y={420} width={520} size={26} text={<>After intensive, <b style={{ color: C.ink }}>round-the-clock</b> veterinary treatment.</>} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 32, color: C.ink, opacity: ease(f, S(w("beloved") - 0.2), S(w("beloved") + 0.6)) }}>
        His beloved orange plushie, <span style={{ color: TERRA, fontWeight: 700 }}>beside him one final time</span>.
      </div>
    </PShell>
  );
};

/* Scene 16 - the world mourns together: candles and messages across a map; flowers at Ichikawa City Zoo */
export const PunchScene16: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(16);
  const spr = useSpring();
  const k = 0.56, ox = 960 - 30 * 10 * k, oy = 560 + 25 * 10 * k;
  const cities: [string, number, number, string, number, number][] = [
    ["Tokyo", 139.7, 35.7, "“Thank you, Punch.”", 40, -70], ["Delhi", 77.2, 28.6, "“Rest easy, little one.”", 0, 70], ["London", -0.1, 51.5, "“We’ll never forget you.”", 0, -80], ["New York", -74, 40.7, "“Hang in there, forever.”", 0, 70],
  ];
  const tO = w("outpouring");
  const flowers = ease(f, S(w("thousands") - 0.3), S(w("flowers") + 1.2));
  const IC = ll(ox, oy, k, 139.9, 35.7);
  return (
    <PShell n={16}>
      <Svg>
        <MapG paths={world as string[]} ox={ox} oy={oy} k={k} fill="#F1F5F9" stroke="#CBD5E1" op={ease(f, S(0.2), S(1))} />
        {cities.map(([name, lo, la, msg, dx, dy], i) => {
          const [x, y] = ll(ox, oy, k, lo, la), q = spr(f, S(tO - 0.3 + i * 0.6));
          const flick = 1 + 0.12 * Math.sin(f / 4 + i * 2);
          return (
            <g key={name} opacity={clamp01(q * 1.5)}>
              <circle cx={x} cy={y - 26} r={34} fill={AMBER} opacity={0.2 * flick} />
              <rect x={x - 9} y={y - 18} width={18} height={30} rx={3} fill="#FFFBEB" stroke={C.ink} strokeWidth={2.5} />
              <path d={`M${x} ${y - 46 * flick} C${x + 9} ${y - 32},${x + 7} ${y - 22},${x} ${y - 20} C${x - 7} ${y - 22},${x - 9} ${y - 32},${x} ${y - 46 * flick} Z`} fill={AMBER} stroke={TERRA} strokeWidth={1.5} />
              <text x={x + dx} y={y + dy} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={24} fill={SLATEB} opacity={ease(f, S(tO + 0.3 + i * 0.6), S(tO + 0.9 + i * 0.6))}>{msg}</text>
              <text x={x + dx} y={y + dy + (dy > 0 ? 30 : -30)} textAnchor="middle" fontFamily="'BG Courier', monospace" fontSize={16} letterSpacing={2} fill={C.ink}>{name.toUpperCase()}</text>
            </g>
          );
        })}
        {/* flowers accumulating at the zoo */}
        {Array.from({ length: 26 }, (_, i) => {
          const q = clamp01(flowers * 26 - i);
          if (q <= 0) return null;
          const a = (i / 26) * Math.PI * 2, r = 70 + (i % 3) * 18;
          const x = IC[0] + Math.cos(a) * r * 0.9, y = IC[1] + 150 + Math.sin(a) * r * 0.45;
          return <g key={i} transform={`translate(${x} ${y}) scale(${q})`}>{[0, 72, 144, 216, 288].map((d) => <ellipse key={d} cx={0} cy={-8} rx={6} ry={9} fill={["#FFFFFF", "#FDE68A", "#FBCFE8", "#FCA5A5"][i % 4]} stroke="#9CA3AF" strokeWidth={0.8} transform={`rotate(${d})`} />)}<circle r={3} fill={AMBER} /></g>;
        })}
        <path d={`M${IC[0]} ${IC[1]} V${IC[1] + 110}`} stroke={C.ink} strokeWidth={2} strokeDasharray="4 6" opacity={flowers} />
      </Svg>
      <Headline at={0.3} x={150} y={110} size={66} lines={[[["The World"], ["Mourns Together", "blue"]]]} />
      <Callout at={w("thousands")} x={IC[0] - 40} y={IC[1] + 260} align="center" text="thousands of flowers" tone="gold" size={30} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 985, textAlign: "center", fontFamily: SERIF, fontWeight: 800, fontSize: 34, color: C.ink, opacity: ease(f, S(w("memorial") - 0.4), S(w("memorial") + 0.2)) }}>
        <Highlight p={ease(f, S(w("memorial")), S(w("2027") + 0.4))} color={YELLOW}>Ichikawa City Zoo’s Public Memorial</Highlight> <span style={{ color: SLATEB, fontStyle: "italic" }}>· early 2027</span>
      </div>
    </PShell>
  );
};

/* Scene 17 - what Punch taught us: three hand-drawn takeaways light up with yellow marker */
export const PunchScene17: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(17);
  const items: [string, number, string][] = [["Emotional Care Saves Lives", w("emotional"), TERRA], ["Vulnerability Connects Us", w("fragile"), COBALT], ["Resilience Takes Time", w("heal"), SAGE]];
  return (
    <PShell n={17}>
      <Svg>
        <defs><radialGradient id="p17"><stop offset="0" stopColor="#FDE68A" stopOpacity={0.55} /><stop offset="1" stopColor="#FFFFFF" stopOpacity={0} /></radialGradient></defs>
        <circle cx={1450} cy={600} r={340} fill="url(#p17)" opacity={ease(f, S(w("truth") - 0.4), S(w("truth") + 1))} />
        <ellipse cx={1450} cy={850} rx={230} ry={26} fill={C.ink} opacity={0.07} />
        <g transform="translate(1490 620)"><Plush s={0.95} /></g>
        <g transform="translate(1390 700)"><Macaque s={1.05} hug={1} /></g>
        <Petals n={10} seed={17} op={0.6} />
      </Svg>
      <Headline at={0.3} x={150} y={110} size={68} lines={[[["What Punch"]], [["Taught Us", "gold"]]]} />
      <Line at={w("sixteen") - 0.3} x={154} y={300} width={620} size={30} text={<i>In just sixteen short months, a quiet, unforgettable truth:</i>} />
      {items.map(([t, at, col], i) => (
        <div key={t} style={{ position: "absolute", left: 150, top: 470 + i * 150, display: "flex", alignItems: "baseline", gap: 22, opacity: ease(f, S(at - 0.3), S(at + 0.2)), transform: `translateX(${(1 - ease(f, S(at - 0.3), S(at + 0.4))) * -30}px)` }}>
          <span style={{ fontFamily: "'BG Marker', cursive", fontSize: 64, color: col }}>{i + 1}.</span>
          <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 58, color: C.ink }}><Highlight p={ease(f, S(at + 0.1), S(at + 0.9))} color={YELLOW}>{t}</Highlight></span>
        </div>
      ))}
      <div style={{ position: "absolute", left: 1150, top: 250, width: 600, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 32, color: TERRA, opacity: ease(f, S(w("luxury") - 0.4), S(w("luxury") + 0.3)) }}>
        Emotional comfort isn’t a luxury.
      </div>
    </PShell>
  );
};

/* Scene 18 - closing tribute + end screen: memorial card, then lift for end cards with Like & Subscribe and the logo */
export const PunchScene18: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(18);
  const spr = useSpring();
  const lift = ease(f, S(11), S(12.6), 0, -200);
  const hp = spr(f, S(0.3));
  const beat = 1 + 0.05 * Math.max(0, Math.sin(f / 9)) * hp;
  const ls = spr(f, S(11.6));
  const tT = w("thanks"), tS = w("share");
  return (
    <PShell n={18}>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${lift}px)` }}>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <defs><radialGradient id="p18"><stop offset="0" stopColor="#FDE68A" stopOpacity={0.55} /><stop offset="1" stopColor="#FFFFFF" stopOpacity={0} /></radialGradient></defs>
          <circle cx={960} cy={260} r={180 * hp} fill="url(#p18)" />
          <g transform={`translate(960 270) scale(${3.4 * hp * beat})`}>
            <path d={heart(0, 0, 1)} fill="#FACC15" stroke="#B45309" strokeWidth={0.9} />
          </g>
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", opacity: ease(f, S(w("rest") - 0.3), S(w("rest") + 0.4)) }}>
          <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 84, color: C.ink, lineHeight: 1.1 }}>Rest in Peace, <Highlight p={ease(f, S(w("sweet")), S(w("punch") + 0.6))} color={YELLOW}>Sweet Punch</Highlight></div>
          <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 44, letterSpacing: 6, color: SLATEB, marginTop: 8 }}>2025 – 2026</div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 610, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 42, color: C.ink, opacity: ease(f, S(tT - 0.2), S(tT + 0.5)) * (1 - ease(f, S(10.8), S(11.4))) }}>Thanks for watching</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 680, textAlign: "center", fontFamily: SERIF, fontSize: 32, color: SLATEB, opacity: ease(f, S(tS - 0.3), S(tS + 0.4)) * (1 - ease(f, S(10.8), S(11.4))) }}>
          Share a tribute or a <span style={{ color: "#F43F5E" }}>♥</span> for Punch in the comments below
        </div>
        {/* end screen: logo + Like & Subscribe (appears after the lift) */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", alignItems: "center", gap: 34, opacity: clamp01(ls * 1.4), transform: `scale(${0.8 + 0.2 * ls})` }}>
          <Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 150, height: 150 }} />
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <svg width={56} height={56} viewBox="0 0 44 44"><path d="M6 20 H13 V38 H6 Z M13 20 L20 6 C24 5,27 8,25 13 L23 18 H35 C38 18,40 21,39 24 L36 35 C35 37,33 38,31 38 H13" fill="#FDE68A" stroke={TERRA} strokeWidth={2.6} strokeLinejoin="round" /></svg>
              <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 64, color: C.ink, letterSpacing: 1 }}>LIKE <span style={{ color: SLATEB, fontSize: 48 }}>&</span> <span style={{ background: "#DC2626", color: "#FFF", padding: "0 18px", borderRadius: 10 }}>SUBSCRIBE</span></span>
            </div>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 28, color: SLATEB, marginTop: 6 }}>for more stories that move the world</div>
          </div>
        </div>
      </div>
    </PShell>
  );
};

export const _a4 = [Callout, Kicker, Cut];
