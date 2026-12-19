import React from "react";
import { useCurrentFrame } from "remotion";
import {
  DISPLAY, Highlight, MONO, SERIF, Stamp, C, CORAL, COBALT, Callout, Count, EMERALD, Headline, Kicker, Line, Person, Phone, Ripple, S, SAFFRON, SANS, SLATE, Shell, Svg,
  clamp01, dash, ease, lin, pseudo, useSpring, useWords,
} from "./ui";

/* ACT III - the 2022 shockwave and the 2023 trial comeback (scenes 12-16) */

const Crest: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <circle r={58} fill="#FFFFFF" stroke={C.ink} strokeWidth={4} />
    <path d="M0 -40 L32 -28 V2 C32 24,14 36,0 42 C-14 36,-32 24,-32 2 V-28 Z" fill={SAFFRON} />
    <path d="M-32 -6 H32 V8 H-32 Z" fill="#FFFFFF" />
    <path d="M-30 8 H30 C28 26,12 36,0 42 C-12 36,-28 26,-30 8 Z" fill={EMERALD} />
  </g>
);

/* Scene 12 - July 28, 2022: two 2.5D phones; the BGMI icon dissolves into crimson mist */
export const Scene12: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useWords(12);
  const tP = w("pulled");
  const dis = ease(f, S(tP - 0.1), S(tP + 2));
  const shock = ease(f, S(w("shock") - 0.1), S(w("shock") + 0.4)) * (1 - ease(f, S(w("shock") + 0.4), S(w("shock") + 1.4)));
  const shake = Math.sin(f * 1.7) * 8 * shock;
  const phone = (x: number, rot: number, label: string, i: number) => (
    <g transform={`translate(${x + shake} 560)`}>
      <g style={{ transform: `perspective(1000px) rotateY(${rot + Math.sin(f / 60) * 4}deg)` }}>
        <Phone x={0} y={0} s={1.5} stroke={C.ink}>
          <g opacity={1 - dis}><Crest s={0.9} /></g>
          {Array.from({ length: 34 }, (_, k) => {
            const q = clamp01(dis * 1.3 - pseudo(k + i * 50) * 0.3);
            if (q <= 0 || q >= 1) return null;
            const a = pseudo(k + 7 + i) * Math.PI * 2;
            return <circle key={k} cx={Math.cos(a) * 40 * q + (pseudo(k) - 0.5) * 60} cy={Math.sin(a) * 30 * q - q * 120} r={3 + 4 * pseudo(k + 3)} fill={CORAL} opacity={(1 - q) * 0.8} />;
          })}
          <text y={110} textAnchor="middle" fontFamily={SANS} fontSize={15} fontWeight={700} fill={SLATE}>{label}</text>
        </Phone>
      </g>
    </g>
  );
  return (
    <Shell n={12} warm={[640, 560]} cool={[1400, 560]}>
      <Kicker at={w("july") - 0.2} x={1080} y={240} text="July 28, 2022" tone="coral" />
      <Headline at={0.3} x={1080} y={290} size={82} lines={[[["Shock Struck"]], [["Again", "coral"]]]} />
      <Svg>
        <circle cx={620} cy={560} r={330} fill={`rgba(254,226,226,${0.75 * dis})`} />
        {phone(470, 14, "GOOGLE PLAY", 0)}
        {phone(770, -14, "APP STORE", 1)}
      </Svg>
      <Line at={w("following") - 0.2} x={1084} y={530} width={640} size={30} text={<>Following fresh government directives over <b style={{ color: C.ink }}>data routing</b></>} />
      <Callout at={tP} x={1084} y={680} text="Removed from app stores" tone="coral" size={50} />
      <Stamp at={tP + 0.2} x={620} y={860} rot={-7} top="JULY 28, 2022" big="PULLED FROM APP STORES" size={54} />
      <Line at={w("year") - 0.3} x={1084} y={200} width={600} size={24} color={SLATE} text="Just one year after launch" />
    </Shell>
  );
};

/* Scene 13 - players refuse to switch: neon drone (New State) fades; camera glides to golden Erangel & Livik */
export const Scene13: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useWords(13);
  const tR = w("refused"), tE = w("eh-ran"), tL = w("lee-vik");
  const fade = ease(f, S(tR - 0.2), S(tR + 1.4));
  const glide = ease(f, S(tR), S(tE + 1.2));
  const isl = (d: string, at: number) => ease(f, S(at - 0.4), S(at + 1));
  return (
    <Shell n={13} warm={[1250, 600]} cool={[500, 420]}>
      <Headline at={0.3} x={150} y={130} size={76} lines={[[["Players Refused"]], [["to Switch", "gold"]]]} />
      <Svg>
        {/* futuristic drone (wireframe) */}
        <g transform={`translate(${520 - glide * 200} ${560 + Math.sin(f / 18) * 10})`} opacity={(1 - fade * 0.75) * ease(f, S(0.4), S(1.2))} style={{ filter: `grayscale(${fade}) contrast(${1 - 0.5 * fade})` }}>
          {[-1, 1].map((sd) => (
            <g key={sd}>
              <line x1={0} y1={0} x2={sd * 150} y2={-40} stroke={C.ink} strokeWidth={4} />
              <ellipse cx={sd * 150} cy={-48} rx={70} ry={12} fill="none" stroke={C.ink} strokeWidth={3} opacity={0.5 + 0.5 * Math.sin(f / 2 + sd)} />
            </g>
          ))}
          <path d="M-60 0 L0 -30 L60 0 L0 34 Z" fill="#E5E7EB" stroke={C.ink} strokeWidth={4} />
          <circle cy={2} r={10} fill={COBALT} />
          <text y={110} textAnchor="middle" fontFamily={MONO} fontSize={22} fontWeight={700} fill={C.ink} letterSpacing={3}>NEW STATE MOBILE</text>
        </g>
        {/* golden island silhouettes */}
        <g transform={`translate(${1500 - glide * 200} 560)`}>
          <g opacity={isl("e", tE)} transform={`translate(-170 0) scale(${0.85 + 0.15 * isl("e", tE)})`}>
            <path d="M-150 -40 C-140 -120,-40 -150,30 -120 C90 -150,170 -90,150 -10 C190 40,120 120,40 100 C-10 150,-110 120,-130 60 C-190 40,-170 -10,-150 -40 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={22} />
            <path d="M-150 -40 C-140 -120,-40 -150,30 -120 C90 -150,170 -90,150 -10 C190 40,120 120,40 100 C-10 150,-110 120,-130 60 C-190 40,-170 -10,-150 -40 Z" fill="#FEF3C7" stroke={C.ink} strokeWidth={4} />
            {[0.75, 0.5, 0.28].map((k) => <path key={k} d="M-150 -40 C-140 -120,-40 -150,30 -120 C90 -150,170 -90,150 -10 C190 40,120 120,40 100 C-10 150,-110 120,-130 60 C-190 40,-170 -10,-150 -40 Z" fill="none" stroke={C.gold} strokeWidth={2} opacity={0.6} transform={`scale(${k})`} />)}
            <path d="M-100 -20 C-40 -60,40 0,110 -40 M-60 50 C0 20,50 60,100 30" fill="none" stroke={SAFFRON} strokeWidth={3} strokeDasharray="4 8" />
            
          </g>
          <g opacity={isl("l", tL)} transform={`translate(210 40) scale(${0.85 + 0.15 * isl("l", tL)})`}>
            <path d="M-80 -30 C-70 -90,10 -100,50 -70 C100 -60,110 0,80 30 C70 80,0 90,-40 70 C-100 60,-110 10,-80 -30 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={22} />
            <path d="M-80 -30 C-70 -90,10 -100,50 -70 C100 -60,110 0,80 30 C70 80,0 90,-40 70 C-100 60,-110 10,-80 -30 Z" fill="#D1FAE5" stroke={C.ink} strokeWidth={4} />
            {[0.65, 0.35].map((k) => <path key={k} d="M-80 -30 C-70 -90,10 -100,50 -70 C100 -60,110 0,80 30 C70 80,0 90,-40 70 C-100 60,-110 10,-80 -30 Z" fill="none" stroke={EMERALD} strokeWidth={2} opacity={0.6} transform={`scale(${k})`} />)}
            
          </g>
        </g>
      </Svg>
      {/* ink arrow from the spin-off to the classic maps */}
      <Svg style={{ filter: "none" }}>
        <path d={`M${700 - glide * 200} 560 C ${880 - glide * 200} 470, ${1020 - glide * 200} 470, ${1150 - glide * 200} 540`} fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, S(tR), S(tR + 0.8))} />
        <path d={`M${1150 - glide * 200} 540 l-30 -4 m30 4 l-14 -26`} fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" opacity={ease(f, S(tR + 0.7), S(tR + 0.9))} />
      </Svg>
      {[["Erangel", tE, 1330, 720], ["Livik", tL, 1710, 720]].map(([t, at, x, y]) => (
        <div key={t as string} style={{ position: "absolute", left: (x as number) - glide * 200, top: y as number, transform: "translateX(-50%)", opacity: ease(f, S((at as number) - 0.2), S((at as number) + 0.4)), fontFamily: SERIF, fontStyle: "italic", fontWeight: 800, fontSize: 48, color: C.ink }}>
          <Highlight p={ease(f, S((at as number) + 0.1), S((at as number) + 0.7))} color="rgba(250,204,21,0.92)">{t}</Highlight>
        </div>
      ))}
      <Line at={w("futuristic") - 0.2} x={154} y={330} width={620} size={28} text="Krafton had already released a futuristic spin-off…" />
      <Count at={w("ten") - 0.2} dur={1.2} to={10} x={150} y={720} tone="blue" size={110} label="Months auditing servers with regulators" />
    </Shell>
  );
};

/* Scene 14 - May 2023: a 90-day astrolabe dial unlocks in emerald; a ribbon of 10M+ silhouettes */
export const Scene14: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useWords(14);
  const tG = w("granted"), tT = w("ten");
  const cx = 620, cy = 500, R = 250;
  const sweep = ease(f, S(tG - 0.2), S(tG + 2.4));
  const unlock = useSpring()(f, S(tG + 0.4));
  const crowd = ease(f, S(tT - 0.4), S(tT + 2.5));
  return (
    <Shell n={14} warm={[1400, 520]} cool={[620, 500]}>
      <Kicker at={w("may") - 0.3} x={1080} y={200} text="May 2023" tone="emerald" />
      <Headline at={0.3} x={1080} y={250} size={80} lines={[[["Persistence"]], [["Paid Off", "emerald"]]]} />
      <Svg>
        <g transform={`translate(${cx} ${cy})`}>
          <g style={{ transform: `rotate(${f * 0.05}deg)` }}>
            {Array.from({ length: 90 }, (_, i) => {
              const a = (i / 90) * Math.PI * 2 - Math.PI / 2, long = i % 10 === 0;
              const lit = i / 90 < sweep;
              return <line key={i} x1={Math.cos(a) * (R - (long ? 34 : 18))} y1={Math.sin(a) * (R - (long ? 34 : 18))} x2={Math.cos(a) * R} y2={Math.sin(a) * R} stroke={lit ? EMERALD : C.glyph} strokeWidth={long ? 5 : 3} />;
            })}
          </g>
          <circle r={R + 22} fill="none" stroke={C.grid} strokeWidth={2} />
          <circle r={R + 22} fill="none" stroke={EMERALD} strokeWidth={8} strokeLinecap="round" transform="rotate(-90)" style={dash(2 * Math.PI * (R + 22), sweep)} />
          <circle r={R - 70} fill="none" stroke={C.grid} strokeWidth={2} strokeDasharray="4 10" />
          {/* padlock */}
          <g transform="translate(0 -10)">
            <path d={`M-34 -10 V-44 C-34 -84,34 -84,34 -44 V${-10 - unlock * 34}`} fill="none" stroke={unlock > 0.5 ? EMERALD : C.ink} strokeWidth={10} strokeLinecap="round" transform={`translate(${unlock * 0} ${-unlock * 26})`} />
            <path d="M-56 -10 H56 V60 C56 74,46 82,32 82 H-32 C-46 82,-56 74,-56 60 Z" fill={unlock > 0.5 ? EMERALD : C.ink} />
            <circle cy={28} r={9} fill="#FFFFFF" />
          </g>
        </g>
        {/* ribbon of silhouettes */}
        {Array.from({ length: 34 }, (_, i) => {
          const x = 140 + ((i * 46 + f * 1.2) % 1520);
          const y = 930 + Math.sin(x / 120 + f / 40) * 22;
          const op = crowd * clamp01((i / 34) < crowd ? 1 : 0) * (0.4 + 0.6 * pseudo(i)) * clamp01((x - 140) / 120) * clamp01((1660 - x) / 120);
          return <Person key={i} x={x} y={y} s={0.55 + 0.25 * pseudo(i + 2)} col={i % 4 === 0 ? EMERALD : i % 3 === 0 ? COBALT : C.ink} op={op} />;
        })}
      </Svg>
      <Count at={tG} dur={2.4} to={90} x={cx} y={cy + 110} align="center" tone="emerald" size={72} label="Day trial" />
      <Callout at={tG + 0.6} x={1084} y={500} text="Trial relaunch granted" tone="emerald" size={42} />
      <Count at={tT - 0.2} dur={1.6} to={10} suffix="M+" x={1080} y={590} tone="gold" size={120} label="Downloads on launch day" />
    </Shell>
  );
};

/* Scene 15 - the downside: amber reward orbs spiral around a clock passing 2 AM; a crimson shadow over a textbook */
export const Scene15: React.FC = () => {
  const f = useCurrentFrame();
  const { w } = useWords(15);
  const cx = 560, cy = 470;
  const hours = lin(f, S(1), S(w("sleep") + 0.5), 22, 26);
  const hA = ((hours % 12) / 12) * 360, mA = ((hours % 1) * 360);
  const orbs = ease(f, S(w("near") - 0.4), S(w("near") + 1));
  const book = ease(f, S(w("exam") - 0.4), S(w("exam") + 0.8));
  const dark = ease(f, S(w("sleep") - 0.3), S(w("sleep") + 1));
  const rows: [string, number, "coral" | "gold" | "ink"][] = [
    ["25-minute survival loops", w("twenty"), "gold"], ["Near-miss rewards", w("near"), "gold"],
    ["Late-night sleep disruption", w("sleep"), "coral"], ["Exam stress", w("exam"), "coral"], ["Compulsive screen habits", w("compulsive"), "coral"],
  ];
  return (
    <Shell n={15} warm={[560, 470]} cool={[1300, 700]}>
      <Headline at={0.3} x={1020} y={120} size={78} lines={[[["A Very Real"]], [["Downside", "coral"]]]} />
      <Svg>
        <circle cx={cx} cy={cy} r={300} fill={`rgba(15,23,42,${0.05 * dark})`} />
        {/* reward orb spiral */}
        {Array.from({ length: 22 }, (_, i) => {
          const a = f / 30 + i * 0.55, r = 230 + i * 6 + Math.sin(f / 20 + i) * 8;
          return <circle key={i} cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r * 0.9} r={5 + (i % 4) * 2} fill={SAFFRON} opacity={orbs * (0.35 + 0.5 * ((i % 5) / 5))} />;
        })}
        {[-1, 1].map((sd) => <g key={sd} transform={`rotate(${sd * 38 + Math.sin(f * 1.3) * 4 * dark} ${cx} ${cy})`}><path d={`M${cx - 60} ${cy - 196} A60 60 0 0 1 ${cx + 60} ${cy - 196} Z`} fill={C.ink} /><path d={`M${cx} ${cy - 256} V${cy - 280}`} stroke={C.ink} strokeWidth={8} strokeLinecap="round" /></g>)}
        <path d={`M${cx - 120} ${cy + 140} L${cx - 160} ${cy + 200} M${cx + 120} ${cy + 140} L${cx + 160} ${cy + 200}`} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={180} fill="#FFFFFF" stroke={C.ink} strokeWidth={8} style={{ filter: "drop-shadow(0 20px 40px rgba(15,23,42,0.10))" }} />
        {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={cx + Math.cos(a) * 150} y1={cy + Math.sin(a) * 150} x2={cx + Math.cos(a) * 168} y2={cy + Math.sin(a) * 168} stroke={C.ink} strokeWidth={i % 3 ? 3 : 6} />; })}
        <line x1={cx} y1={cy} x2={cx + Math.sin((hA * Math.PI) / 180) * 95} y2={cy - Math.cos((hA * Math.PI) / 180) * 95} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        <line x1={cx} y1={cy} x2={cx + Math.sin((mA * Math.PI) / 180) * 140} y2={cy - Math.cos((mA * Math.PI) / 180) * 140} stroke={CORAL} strokeWidth={5} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={10} fill={C.ink} />
        <text x={cx} y={cy + 80} textAnchor="middle" fontFamily={MONO} fontSize={26} fontWeight={700} fill={hours >= 25.9 ? CORAL : SLATE}>{`${String(Math.floor(hours % 12) || 12).padStart(2, "0")}:${String(Math.floor((hours % 1) * 60)).padStart(2, "0")} ${hours % 24 >= 12 ? "PM" : "AM"}`}</text>
        {/* textbook with crimson shadow */}
        <g transform={`translate(${cx} ${cy + 330})`} opacity={book}>
          <ellipse cx={20} cy={40} rx={180 * book} ry={26} fill="rgba(220,38,38,0.25)" />
          <path d="M-150 0 C-90 -30,-30 -24,0 0 C30 -24,90 -30,150 0 V40 C90 14,30 18,0 40 C-30 18,-90 14,-150 40 Z" fill="#FFFFFF" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
          <path d="M0 0 V40" stroke={C.ink} strokeWidth={4} />
        </g>
      </Svg>
      <Line at={w("psychologists") - 0.2} x={1024} y={330} width={760} size={28} text="Psychologists and parents pointed to the costs:" />
      {rows.map(([t, at, tone], i) => <Callout key={t} at={at} x={1024} y={410 + i * 92} text={t} tone={tone} size={40} />)}
    </Shell>
  );
};

/* Scene 16 - the dinner-table debate: crimson & cobalt waves harmonise into emerald; 3-hour hourglass + OTP shield lock */
export const Scene16: React.FC = () => {
  const f = useCurrentFrame();
  const { w, exact } = useWords(16);
  const tH = w("pressure"), tCap = w("three"), tOtp = exact("O", 0, 15.5);
  const harm = ease(f, S(tH - 0.3), S(tH + 1.6));
  const on = ease(f, S(0.4), S(1.8));
  const wave = (ph: number, amp: number, freq: number, yy: number) => {
    let d = "";
    for (let x = 140; x <= 1780; x += 6) {
      const y = yy + Math.sin(x / freq + ph) * amp;
      d += `${x === 140 ? "M" : "L"}${x} ${y.toFixed(1)}`;
    }
    return d;
  };
  const y0 = 470;
  const ampR = 90 * (1 - harm) + 40 * harm, ampB = 70 * (1 - harm) + 40 * harm;
  const glass = ease(f, S(tCap - 0.4), S(tCap + 0.8));
  const sand = clamp01((f - S(tCap)) / S(4));
  const lock = useSpring()(f, S(tOtp - 0.2));
  return (
    <Shell n={16} warm={[960, 470]} cool={[1300, 800]}>
      <Headline at={0.3} align="center" x={0} y={110} size={74} lines={[[["Debates at the"], ["Dinner Table", "gold"]]]} />
      <Svg>
        <path d={wave(f / 9, ampR, 70, y0 - 20 * (1 - harm))} fill="none" stroke={harm > 0.6 ? EMERALD : CORAL} strokeWidth={5} opacity={on * (1 - harm * 0.3)} style={dash(3000, on)} />
        <path d={wave(-f / 7 + 2 * (1 - harm), ampB, 70 + 40 * (1 - harm), y0 + 20 * (1 - harm))} fill="none" stroke={harm > 0.6 ? EMERALD : COBALT} strokeWidth={5} opacity={on * (1 - harm * 0.3)} style={dash(3000, on)} />
        {/* hourglass */}
        <g transform="translate(640 790)" opacity={glass}>
          <path d="M-60 -90 H60 M-60 90 H60" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          <path d="M-48 -90 C-48 -30,-8 -10,-8 0 C-8 10,-48 30,-48 90 H48 C48 30,8 10,8 0 C8 -10,48 -30,48 -90 Z" fill="rgba(254,243,199,0.6)" stroke={C.ink} strokeWidth={5} />
          <path d={`M${-40 * (1 - sand)} ${-80 + 70 * sand} Q0 ${-30 + 30 * sand} ${40 * (1 - sand)} ${-80 + 70 * sand} L0 -6 Z`} fill={SAFFRON} />
          <path d={`M-42 84 Q0 ${84 - 60 * sand} 42 84 Z`} fill={SAFFRON} />
          {sand > 0 && sand < 1 && <line x1={0} y1={0} x2={0} y2={80} stroke={SAFFRON} strokeWidth={3} />}
        </g>
        {/* shield lock */}
        <g transform={`translate(1200 ${790 + (1 - lock) * 60})`} opacity={clamp01(lock * 1.4)}>
          <path d="M0 -96 L76 -68 V4 C76 56,36 86,0 100 C-36 86,-76 56,-76 4 V-68 Z" fill="rgba(209,250,229,0.95)" stroke={EMERALD} strokeWidth={6} strokeLinejoin="round" />
          <path d="M-20 -8 V-28 C-20 -54,20 -54,20 -28 V-8" fill="none" stroke={EMERALD} strokeWidth={8} strokeLinecap="round" />
          <path d="M-32 -8 H32 V40 H-32 Z" fill={EMERALD} />
        </g>
      </Svg>
      <Callout at={w("parental")} x={150} y={300} text="Parental worry" sub="over grades" tone="coral" size={40} />
      <Callout at={w("relief")} x={1770} y={300} align="right" text="Youth stress relief" sub="after school & college" tone="blue" size={40} />
      <Callout at={tCap} x={740} y={760} text="3-hour daily cap" sub="for minors" tone="gold" size={40} />
      <Callout at={tOtp} x={1310} y={760} text="Parental OTP lock" tone="emerald" size={40} />
    </Shell>
  );
};

export const _u3 = [Ripple];
