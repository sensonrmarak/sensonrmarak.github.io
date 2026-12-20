import React from "react";
import { useCurrentFrame } from "remotion";
import { C, DISPLAY, Headline, Highlight, Kicker, Line, Callout, S, SERIF, Svg, clamp01, ease, useSpring } from "../bgmi/ui";
import { AMBER, Adult, Cut, InkArrow, Macaque, PShell, Petals, Plush, SAGE, SLATEB, TERRA, YELLOW, heart, useW } from "./common";

/* ACT III - Struggle, Growth & Triumph (scenes 10-13) */

const HAND = "'BG Marker', cursive";
const step = (f: number, fps = 12) => Math.floor(f / (60 / fps)) * (60 / fps); // stop-motion frame hold

/* Scene 10 - the difficult troop introduction: Punch approaches a circle of older macaques, is chased back to his plush */
export const PunchScene10: React.FC = () => {
  const f = useCurrentFrame();
  const fs = step(f);
  const { w } = useW(10);
  const tIn = w("introduced"), tCh = w("chased"), tRun = w("running");
  const walk = ease(fs, S(tIn - 0.3), S(w("troop") + 0.3));
  const run = ease(f, S(tRun - 0.4), S(w("companion") + 0.2));
  const lunge = ease(f, S(tCh - 0.2), S(tCh + 0.3)) * (1 - 0.6 * ease(f, S(tCh + 1.2), S(tCh + 2.2)));
  const px = 560 + walk * 480 - run * 480;
  const troop: [number, number, number][] = [[1360, 500, 1.35], [1580, 520, 1.35], [1250, 680, 1.6], [1700, 690, 1.6], [1470, 740, 1.75]];
  return (
    <PShell n={10}>
      <Svg>
        <ellipse cx={1470} cy={760} rx={360} ry={70} fill={SLATEB} opacity={0.08} />
        {troop.map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x - lunge * (80 + i * 10)} ${y}) rotate(${-lunge * 6})`} opacity={ease(f, S(0.4 + i * 0.12), S(0.9 + i * 0.12))}>
            <Adult s={s} dir={-1} tone={i % 2 ? "#7C6A5C" : "#8B796B"} />
          </g>
        ))}
        {/* motion lines when chased */}
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${1150 - i * 10} ${560 + i * 50} h-${120 * lunge}`} stroke={C.ink} strokeWidth={4} strokeLinecap="round" opacity={lunge} />)}
        {/* plush waiting where he left it, then Punch hugs it */}
        <g transform={`translate(380 ${660}) rotate(${-10 + run * 10})`}><Plush s={0.8} /></g>
        <g transform={`translate(${px} 760) scale(${run > 0.5 ? 1 : -1} 1)`}><Macaque s={0.95} hug={run > 0.9 ? 1 : 0.2} eyes={run > 0.9 ? "closed" : "open"} /></g>
        {/* fright marks */}
        <g opacity={ease(f, S(tCh), S(tCh + 0.2)) * (1 - ease(f, S(tRun + 1), S(tRun + 1.6)))}>
          <path d={`M${px - 10} 600 l-8 -40 M${px + 20} 596 l4 -44 M${px + 46} 606 l18 -36`} stroke="#DC2626" strokeWidth={5} strokeLinecap="round" />
        </g>
        <InkArrow at={tRun} d="M1000 900 C 860 940, 700 940, 560 900" head={[560, 900, 3.4]} col={TERRA} />
        <InkArrow at={tIn} d="M640 610 C 760 560, 880 560, 1000 600" head={[1000, 600, 0.3]} col={C.ink} />
      </Svg>
      <Kicker at={0.3} x={150} y={110} text="Act III · Struggle, Growth & Triumph" tone="gold" />
      <Headline at={0.4} x={150} y={150} size={68} lines={[[["The"], ["Hardest Test", "gold"]]]} />
      <Line at={w("learning") - 0.3} x={154} y={250} width={560} size={28} text={<i>Learning to live with other monkeys.</i>} />
      <div style={{ position: "absolute", left: 1150, top: 250, transform: "rotate(-2deg)", opacity: ease(f, S(w("older") - 0.2), S(w("older") + 0.4)) }}>
        <div style={{ fontFamily: HAND, fontSize: 42, color: C.ink }}>Facing Rejection</div>
        <div style={{ fontFamily: HAND, fontSize: 42, color: C.ink }}>From Older Monkeys</div>
      </div>
      <Callout at={tRun + 0.4} x={780} y={960} align="center" text="straight back to his stuffed companion" tone="gold" size={30} />
    </PShell>
  );
};

/* Scene 11 - learning to let go: stop-motion weeks; plush time shrinks; Punch steps into an emerald circle of acceptance */
export const PunchScene11: React.FC = () => {
  const f = useCurrentFrame();
  const fs = step(f, 8);
  const { w } = useW(11);
  const spr = useSpring();
  const wk = Math.min(6, Math.floor(lin01(fs, S(w("week") - 0.2), S(w("gradually"))) * 6.99));
  const bar = 1 - 0.75 * Math.floor(lin01(fs, S(w("needed") - 0.2), S(w("day") + 0.4)) * 4) / 4;
  const ring = ease(f, S(w("confidence") - 0.4), S(w("confidence") + 0.8));
  const go = ease(fs, S(w("sit") - 0.5), S(w("adult") + 0.4));
  const RX = 1330, RY = 700;
  return (
    <PShell n={11}>
      <Svg>
        {/* emerald circle of acceptance */}
        <circle cx={RX} cy={RY} r={300 * ring} fill="#D1FAE5" opacity={0.55 * ring} />
        <circle cx={RX} cy={RY} r={300} fill="none" stroke={SAGE} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} />
        {[[RX + 150, RY - 40, 1.25], [RX - 30, RY - 130, 1.15], [RX + 60, RY + 120, 1.3]].map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x} ${y})`} opacity={ease(f, S(0.6 + i * 0.15), S(1.1 + i * 0.15))}><Adult s={s} dir={-1} tone="#8B796B" eyes={i === 1 ? "closed" : "open"} /></g>
        ))}
        {/* plush stays behind */}
        <g transform="translate(470 700)"><Plush s={0.85} /></g>
        {/* Punch: hand resting near the plush, then steps into the circle */}
        <g transform={`translate(${640 + go * 520} ${790 - Math.abs(Math.sin(go * Math.PI * 3)) * 16})`}><Macaque s={0.95} hug={0.3 * (1 - go)} eyes="open" /></g>
        <path d={`M${720} 900 C 900 960, 1050 960, 1160 900`} fill="none" stroke={C.ink} strokeWidth={3} strokeDasharray="10 12" opacity={0.6 * ease(f, S(w("sit") - 0.6), S(w("sit")))} />
      </Svg>
      <Headline at={0.3} x={150} y={110} size={68} lines={[[["Learning to"], ["Let Go", "emerald"]]]} />
      {/* week strip */}
      <div style={{ position: "absolute", left: 980, top: 130, display: "flex", gap: 22, alignItems: "flex-end" }}>
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} style={{ textAlign: "center", opacity: i <= wk ? 1 : 0.25 }}>
            <div style={{ fontFamily: "'BG Courier', monospace", fontSize: 16, letterSpacing: 2, color: SLATEB }}>WEEK</div>
            <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 46, color: i === wk ? SAGE : C.ink, lineHeight: 1 }}>{i + 1}</div>
            <svg width={40} height={10}><path d="M2 6 Q20 0 38 6" stroke={i <= wk ? SAGE : "#D1D5DB"} strokeWidth={4} fill="none" strokeLinecap="round" /></svg>
          </div>
        ))}
      </div>
      {/* plush-time bar */}
      <div style={{ position: "absolute", left: 154, top: 300, opacity: ease(f, S(w("needed") - 0.4), S(w("needed"))) }}>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 28, color: SLATEB }}>time spent clinging to the plushie</div>
        <svg width={560} height={50}>
          <path d="M4 25 H556" stroke="#E5E7EB" strokeWidth={22} strokeLinecap="round" />
          <path d={`M4 25 H${4 + 552 * bar}`} stroke={TERRA} strokeWidth={22} strokeLinecap="round" />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 985, textAlign: "center", fontFamily: SERIF, fontWeight: 800, fontSize: 34, color: C.ink, opacity: ease(f, S(w("beside") - 0.3), S(w("beside") + 0.3)) }}>
        Sitting beside adult monkeys <Highlight p={ease(f, S(w("without")), S(w("flinching") + 0.6))} color={YELLOW}>without flinching</Highlight>
      </div>
    </PShell>
  );
};
const lin01 = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));

/* Scene 12 - grooming & friendship under cherry blossoms: an older troop member grooms Punch */
export const PunchScene12: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(12);
  const tG = w("grooming");
  const groom = ease(f, S(tG - 0.4), S(tG + 0.2));
  const gx = Math.sin(f / 9) * 14 * groom, gy = Math.cos(f / 9) * 6 * groom;
  return (
    <PShell n={12}>
      <Svg>
        {/* blossom branch */}
        <g opacity={ease(f, S(0.3), S(1.1))}>
          <path d="M1920 150 C1700 170,1500 230,1300 330 M1560 210 C1520 150,1460 120,1400 110" fill="none" stroke="#78350F" strokeWidth={10} strokeLinecap="round" />
          {[[1320, 320], [1420, 280], [1520, 240], [1640, 200], [1760, 175], [1400, 112], [1470, 140], [1860, 160]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${i * 30 + Math.sin(f / 40 + i) * 5}) scale(${ease(f, S(0.5 + i * 0.1), S(1 + i * 0.1))})`}>
              {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-16} rx={11} ry={16} fill="#FBCFE8" stroke="#F472B6" strokeWidth={1.5} transform={`rotate(${a})`} />)}
              <circle r={5} fill={AMBER} />
            </g>
          ))}
        </g>
        <Petals n={22} seed={12} op={0.9} />
        <ellipse cx={1150} cy={860} rx={330} ry={40} fill={C.ink} opacity={0.07} />
        {/* Punch (left, facing right, content) and the groomer (right, facing left) */}
        <g transform="translate(1290 690)"><Adult s={1.7} dir={-1} tone="#857263" eyes={groom > 0.5 ? "closed" : "open"} /></g>
        <g transform="translate(1040 760)"><Macaque s={1.15} hug={0} eyes={groom > 0.5 ? "closed" : "open"} rest /></g>
        {/* grooming hand */}
        <g transform={`translate(${1130 + gx} ${700 + gy})`} opacity={groom}>
          <Cut d="M60 -30 C30 -20,0 -4,-18 8 C-28 14,-22 28,-10 24 C10 14,40 6,70 0 Z" fill="#6F5F53" margin={8} sw={2.5} />
        </g>
        {Array.from({ length: 8 }, (_, i) => { const q = clamp01((f / 60 - w("trust") - i * 0.3) / 2.4); return q > 0 && q < 1 ? <path key={i} d={heart(1100 + Math.sin(i * 2.7) * 120, 560 - q * 220, 1.2)} fill={i % 2 ? "#F472B6" : AMBER} opacity={1 - q} /> : null; })}
      </Svg>
      <Kicker at={w("spring") - 0.3} x={150} y={130} text="Spring 2026" tone="emerald" />
      <Headline at={0.4} x={150} y={170} size={68} lines={[[["Grooming &"]], [["Friendship", "emerald"]]]} />
      <Line at={w("millions") - 0.2} x={154} y={350} width={540} size={28} text={<i>Millions cheered as the videos spread…</i>} />
      <div style={{ position: "absolute", left: 150, top: 560, opacity: ease(f, S(tG - 0.2), S(tG + 0.4)) }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 52, color: C.ink, lineHeight: 1.15 }}><Highlight p={ease(f, S(tG), S(w("fur") + 0.4))} color={YELLOW}>Accepted Into the Troop</Highlight></div>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 32, color: SAGE, fontWeight: 700 }}>• Spring 2026</div>
      </div>
      <Callout at={w("trust")} x={160} y={800} text="the ultimate sign of trust" tone="emerald" size={32} />
      <Callout at={w("acceptance")} x={160} y={890} text="social acceptance in macaque society" tone="ink" size={30} />
    </PShell>
  );
};

/* Scene 13 - becoming a protector: a stronger Punch watches over two little babies inside a sage arc */
export const PunchScene13: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useW(13);
  const spr = useSpring();
  const grow = ease(f, S(w("stronger") - 0.4), S(w("stronger") + 1));
  const b1 = spr(f, S(w("younger") - 0.3)), b2 = spr(f, S(w("baby") - 0.1));
  const arc = ease(f, S(w("watching") - 0.2), S(w("watching") + 1));
  const play = Math.sin(f / 14);
  return (
    <PShell n={13}>
      <Svg>
        <defs><radialGradient id="p13"><stop offset="0" stopColor="#FDE68A" stopOpacity={0.5} /><stop offset="1" stopColor="#FFFFFF" stopOpacity={0} /></radialGradient></defs>
        <circle cx={1200} cy={660} r={420} fill="url(#p13)" opacity={ease(f, S(w("warmth") - 0.4), S(w("warmth") + 1))} />
        <path d="M800 860 C 800 420, 1600 420, 1600 860" fill="none" stroke={SAGE} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arc} opacity={0.8} />
        <ellipse cx={1200} cy={870} rx={360} ry={36} fill={C.ink} opacity={0.07} />
        {/* old plush resting nearby, a little faded */}
        <g transform="translate(790 790) rotate(-10)" opacity={0.8}><Plush s={0.5} /></g>
        {/* adolescent Punch */}
        <g transform={`translate(1040 ${720 - grow * 20}) scale(${1.15 + grow * 0.35})`}><Macaque s={1} hug={0} eyes="open" rest /></g>
        {/* two little babies playing */}
        <g transform={`translate(${1290 + play * 14} ${800 - Math.abs(play) * 18}) scale(${b1})`} opacity={clamp01(b1 * 1.5)}><Macaque s={0.55} hug={0.1} eyes="open" tone="#A8988A" /></g>
        <g transform={`translate(1440 ${810 - Math.abs(Math.cos(f / 14)) * 14}) scale(${-b2} ${b2})`} opacity={clamp01(b2 * 1.5)}><Macaque s={0.5} hug={0.1} eyes="closed" tone="#B0A090" /></g>
        {Array.from({ length: 6 }, (_, i) => { const q = clamp01((f / 60 - w("playing") - i * 0.35) / 2); return q > 0 && q < 1 ? <path key={i} d={heart(1360 + Math.sin(i * 2) * 90, 690 - q * 180, 1)} fill={i % 2 ? TERRA : AMBER} opacity={1 - q} /> : null; })}
      </Svg>
      <Headline at={0.3} x={150} y={110} size={68} lines={[[["Becoming a"], ["Protector", "emerald"]]]} />
      <Line at={w("gently") - 0.3} x={154} y={210} width={600} size={28} text={<i>Gently watching over the younger babies of the troop.</i>} />
      <div style={{ position: "absolute", left: 150, top: 380, width: 620, opacity: ease(f, S(w("passing") - 0.4), S(w("passing") + 0.2)) }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 54, lineHeight: 1.15, color: C.ink }}>From Abandoned Infant to <Highlight p={ease(f, S(w("passing")), S(w("warmth")))} color={YELLOW}>Gentle Big Brother</Highlight></div>
      </div>
      <Callout at={w("warmth")} x={160} y={700} text="the exact warmth…" tone="gold" size={32} />
      <Callout at={w("protection")} x={160} y={790} text="…and protection he had once missed" tone="emerald" size={32} />
    </PShell>
  );
};

export const _a3 = [InkArrow];
