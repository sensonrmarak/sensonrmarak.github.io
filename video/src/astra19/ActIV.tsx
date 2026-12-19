import React from "react";
import { C, Card, Header, Label, MONO, Ring, S, SANS, ease, lin, mix, useSpring } from "./lkit";
import { Shell, useScene } from "./Shell";
import { LikeSubscribe } from "./Brand";
import { FLAGGED, ProblemGrid } from "./ActII";

const K4 = "Act IV · A New Kind of Peer Review";

/* Scene 19 — corrections sweep the grid; five flags flip to green */
export const Scene19: React.FC = () => {
  const { f, w } = useScene(19);
  const spr = useSpring();
  const wave0 = S(w("five") - 0.6), wave1 = S(w("green") + 0.3);
  const wave = lin(f, wave0, wave1);
  const colFor = (n: number) => {
    if (!FLAGGED.includes(n)) return C.ok;
    if (n === 41) return C.err;
    const col = ((n - 1) % 10) / 9;
    return mix(C.err, C.ok, lin(wave, col * 0.85, col * 0.85 + 0.15));
  };
  const X = 520, CELL = 88;
  const note = spr(f, S(w("because") - 0.2));
  const pen = ease(f, S(w("corrected") - 0.3), S(w("solutions") + 0.3));
  return (
    <Shell n={19}>
      <Header kicker={K4} title="Updating the Benchmark" f={f} col={C.ok} />
      <ProblemGrid f={f} appear={S(0.3)} flagAt={-999} colFor={colFor} x={X} y={300} cell={CELL} />
      {/* light wave */}
      <div style={{ position: "absolute", left: X - 60 + wave * (10 * CELL + 60), top: 270, width: 60, height: 5 * CELL + 40, opacity: wave > 0 && wave < 1 ? 1 : 0,
        background: `linear-gradient(90deg, transparent, ${C.ok}aa, transparent)`, filter: "blur(4px)" }} />
      <Label x={X} y={300 + 5 * CELL + 20} w={10 * CELL} a={pen * (1 - wave)} col={C.human} size={26} weight={500}>authors correct sign slips & algebraic oversights</Label>
      <Label x={X} y={300 + 5 * CELL + 20} w={10 * CELL} a={lin(f, wave1, wave1 + S(0.5))} col={C.ok} size={30}>5 red flags → green  ·  #41 stays red</Label>
      <div style={{ position: "absolute", left: 0, top: 840 }}>
        <Card x={340} y={0} w={1240} s={note} col={C.ok} style={{ textAlign: "center" }}>
          <div style={{ fontFamily: SANS, fontSize: 34, fontWeight: 700, color: C.txt }}>The AI didn't change its answer. <span style={{ color: C.ok }}>The key caught up.</span></div>
        </Card>
      </div>
    </Shell>
  );
};

/* Scene 20 — the true score: 88 → 98 */
export const Scene20: React.FC = () => {
  const { f, w } = useScene(20);
  const spr = useSpring();
  const surge0 = S(w("surged") - 0.1), surge1 = S(w("forty-nine") + 0.6);
  const p = 0.88 + 0.1 * ease(f, surge0, surge1);
  const col = mix(C.astra, C.ok, lin(f, surge0, surge1));
  const shock = lin(f, surge1 - S(0.2), surge1 + S(1.4));
  const frac = spr(f, S(w("forty-nine") - 0.1));
  const tag = spr(f, S(w("unpublished") - 0.2));
  return (
    <Shell n={20}>
      <Header kicker={K4} title="The True Score" f={f} col={C.ok} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {[0, 0.25].map((d) => { const t = Math.max(0, Math.min(1, shock - d)); return <circle key={d} cx={960} cy={560} r={240 + 520 * t} fill="none" stroke={C.ok} strokeWidth={6 * (1 - t)} opacity={(1 - t) * (t > 0 ? 1 : 0)} />; })}
      </svg>
      <Ring cx={960} cy={560} r={240} pct={p} color={col} glow={0.6 + shock} />
      <div style={{ position: "absolute", left: 660, top: 470, width: 600, textAlign: "center" }}>
        <div style={{ fontFamily: MONO, fontSize: 132, fontWeight: 800, color: C.txt, lineHeight: 1 }}>{Math.round(p * 100)}%</div>
        <div style={{ fontFamily: MONO, fontSize: 34, color: col, marginTop: 12, opacity: frac }}>49 / 50</div>
      </div>
      <Label x={160} y={540} w={360} a={ease(f, S(0.5), S(1.2))} col={C.human} size={30} weight={500}>before the fix<br /><span style={{ fontFamily: MONO, fontSize: 54, color: C.astra }}>88%</span></Label>
      <Label x={1400} y={540} w={360} a={frac} col={C.human} size={30} weight={500}>after the fix<br /><span style={{ fontFamily: MONO, fontSize: 54, color: C.ok }}>98%</span></Label>
      <Label x={360} y={880} w={1200} a={tag} col={C.txt} size={32}>on unpublished, frontier-level theoretical physics</Label>
    </Shell>
  );
};

/* Scene 21 — beyond benchmarks: Navier–Stokes */
export const Scene21: React.FC = () => {
  const { f, w } = useScene(21);
  const spr = useSpring();
  const chap = spr(f, S(0.4));
  const lift = ease(f, S(w("around") - 0.3), S(w("around") + 0.8));
  const swarm = lin(f, S(w("swarm") - 0.3), S(w("swarm") + 1.5));
  const eq = ease(f, S(w("navier-stokes") - 0.6), S(w("navier-stokes") + 0.6));
  const note = ease(f, S(w("navier-stokes") + 0.4), S(w("navier-stokes") + 1.2));
  return (
    <Shell n={21}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 400 - 250 * lift, textAlign: "center", opacity: Math.min(1, chap * 1.5), transform: `scale(${(0.8 + 0.2 * chap) * (1 - 0.3 * lift)})` }}>
        <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: 5, color: C.astra }}>CHAPTER</div>
        <div style={{ fontFamily: SANS, fontSize: 64, fontWeight: 800, color: C.txt, marginTop: 14 }}>From Physics Exams to</div>
        <div style={{ fontFamily: SANS, fontSize: 64, fontWeight: 800, color: C.warn }}>Millennium Prize Problems</div>
      </div>
      {/* agent swarm converging */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 60 }, (_, i) => {
          const a = (i / 60) * Math.PI * 2 + i * 0.37, r0 = 700 + (i % 7) * 40, r1 = 300 + (i % 5) * 14;
          const r = r0 + (r1 - r0) * swarm;
          const p = (i * 0.11 + f / 90) % 1;
          return <circle key={i} cx={960 + Math.cos(a + p * 0.3) * r} cy={660 + Math.sin(a + p * 0.3) * r * 0.42} r={4} fill={C.astra} opacity={swarm * (1 - eq * 0.5) * 0.85} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: 360, top: 540, width: 1200, textAlign: "center", opacity: eq, transform: `translateY(${(1 - eq) * 20}px)` }}>
        <div style={{ fontFamily: MONO, fontSize: 46, color: C.txt }}>∂u/∂t + (u·∇)u = −∇p + νΔu</div>
        <div style={{ fontFamily: MONO, fontSize: 46, color: C.txt, marginTop: 18 }}>∇·u = 0</div>
        <div style={{ fontFamily: SANS, fontSize: 30, color: C.astra, marginTop: 26 }}>Navier–Stokes · fluid dynamics</div>
      </div>
      <Label x={360} y={900} w={1200} a={note * 0.9} col={C.human} size={22} weight={500}>Claimed resolution announced by OpenAI, Sept 2026 · awaiting independent peer review</Label>
    </Shell>
  );
};

/* Scene 22 — formal verification in Lean */
export const Scene22: React.FC = () => {
  const { f, w } = useScene(22);
  const spr = useSpring();
  const a = spr(f, S(0.5));
  const flow = lin(f, S(w("translated") - 0.3), S(w("lean") + 1.6));
  const shield = spr(f, S(w("lean") - 0.2));
  const out = spr(f, S(w("mechanically") - 0.2));
  const human = ease(f, S(w("human") - 0.2), S(w("human") + 0.6));
  return (
    <Shell n={22}>
      <Header kicker={K4} title="Formal Verification with Lean" f={f} />
      <Card x={130} y={430} w={460} h={240} s={a} col={C.astra}>
        <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 3, color: C.astra }}>INPUT</div>
        <div style={{ fontFamily: SANS, fontSize: 36, fontWeight: 700, color: C.txt, marginTop: 10 }}>Candidate Proof</div>
        <div style={{ fontFamily: SANS, fontSize: 24, color: C.human, marginTop: 8 }}>translated by GPT-6 Astra</div>
      </Card>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 14 }, (_, i) => {
          const t = (flow * 2.2 - i * 0.08) % 1; if (flow <= 0 || t < 0) return null;
          const x = 600 + t * 1080, y = 550 + Math.sin(t * Math.PI * 2 + i) * 18;
          const passed = x > 1000;
          return <rect key={i} x={x} y={y - 8} width={26} height={16} rx={4} fill={passed ? C.ok : C.astra} opacity={0.9} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: 820, top: 360, width: 300, height: 380, transform: `scale(${shield})`, opacity: Math.min(1, shield * 1.5) }}>
        <svg width={300} height={380} viewBox="0 0 300 380">
          <path d="M150 10 L280 60 L280 180 C280 280 210 340 150 370 C90 340 20 280 20 180 L20 60 Z" fill="rgba(37,99,235,0.10)" stroke={C.astra} strokeWidth={6} />
          <text x={150} y={190} textAnchor="middle" fontFamily={MONO} fontSize={54} fontWeight={800} fill={C.txt}>⊢</text>
          <text x={150} y={250} textAnchor="middle" fontFamily={SANS} fontSize={30} fontWeight={700} fill={C.astra}>Lean</text>
        </svg>
        <div style={{ textAlign: "center", fontFamily: SANS, fontSize: 24, color: C.human, marginTop: 6 }}>formal proof assistant</div>
      </div>
      <Card x={1330} y={430} w={460} h={240} s={out} col={C.ok}>
        <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 3, color: C.ok }}>OUTPUT</div>
        <div style={{ fontFamily: SANS, fontSize: 36, fontWeight: 700, color: C.txt, marginTop: 10 }}>100% Machine-Verified Logic</div>
      </Card>
      <Label x={330} y={850} w={1260} a={human} col={C.txt} size={32}>…before a human ever reads it.</Label>
    </Shell>
  );
};

/* Scene 23 — the paradigm shift */
export const Scene23: React.FC = () => {
  const { f, w } = useScene(23);
  const spr = useSpring();
  const line = ease(f, S(0.4), S(2.0));
  const past = spr(f, S(w("decade") - 0.3));
  const now = spr(f, S(w("now") - 0.2));
  const arrow = ease(f, S(w("now") - 0.6), S(w("now") + 0.2));
  const peer = spr(f, S(w("peer") - 0.2));
  return (
    <Shell n={23}>
      <Header kicker={K4} title="The Paradigm Shift" f={f} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <line x1={160} y1={560} x2={160 + 1600 * line} y2={560} stroke={C.human} strokeOpacity={0.5} strokeWidth={3} />
        {[2020, 2022, 2024, 2026, 2028].map((y, i) => (
          <g key={y} opacity={lin(f, S(0.6 + i * 0.2), S(0.9 + i * 0.2))}>
            <line x1={260 + i * 350} y1={548} x2={260 + i * 350} y2={572} stroke={y >= 2026 ? C.astra : C.human} strokeWidth={3} />
            <text x={260 + i * 350} y={606} textAnchor="middle" fontFamily={MONO} fontSize={22} fill={y >= 2026 ? C.astra : C.human}>{y}</text>
          </g>
        ))}
        <path d={`M ${880} 470 L ${880 + 160 * arrow} 470`} stroke={C.astra} strokeWidth={6} strokeLinecap="round" />
        <path d={`M ${880 + 160 * arrow} 452 l 24 18 l -24 18 z`} fill={C.astra} opacity={arrow} />
      </svg>
      <Card x={180} y={300} w={660} h={210} s={past} col={C.human}>
        <div style={{ fontFamily: MONO, fontSize: 24, color: C.human }}>2020 – 2025</div>
        <div style={{ fontFamily: SANS, fontSize: 46, fontWeight: 800, color: C.txt, marginTop: 10 }}>Humans Grade AI</div>
      </Card>
      <Card x={1100} y={300} w={660} h={210} s={now} col={C.astra}>
        <div style={{ fontFamily: MONO, fontSize: 24, color: C.astra }}>2026 +</div>
        <div style={{ fontFamily: SANS, fontSize: 46, fontWeight: 800, color: C.txt, marginTop: 10 }}>AI Audits Human Science</div>
      </Card>
      <div style={{ position: "absolute", left: 0, top: 700 }}>
        <Card x={460} y={0} w={1000} s={peer} col={C.ok} style={{ textAlign: "center" }}>
          <div style={{ fontFamily: SANS, fontSize: 38, fontWeight: 700, color: C.txt }}>AI as an <span style={{ color: C.ok }}>automated peer reviewer</span></div>
          <div style={{ fontFamily: SANS, fontSize: 26, color: C.human, marginTop: 10 }}>auditing human calculations for blind spots</div>
        </Card>
      </div>
    </Shell>
  );
};

/* Scene 24 — closing takeaway + end-screen space */
export const Scene24: React.FC = () => {
  const { f, w } = useScene(24);
  const spr = useSpring();
  const a = spr(f, S(w("they") - 0.3));
  const intu = spr(f, S(w("intuition") - 0.2));
  const verif = spr(f, S(w("verification") - 0.2));
  const up = ease(f, S(11), S(12.2));
  const end = ease(f, S(w("thanks") - 0.2), S(w("thanks") + 0.8));
  const pre = ease(f, S(0.4), S(1.4)) * (1 - ease(f, S(w("they") - 0.8), S(w("they") - 0.2)));
  return (
    <Shell n={24} fadeWhite>
      <Label x={260} y={440} w={1400} a={pre} col={C.human} size={40} weight={600}>Not humans alone. Not AI guessing in the dark.</Label>
      <div style={{ position: "absolute", left: 0, right: 0, top: 330 - 200 * up, textAlign: "center", opacity: Math.min(1, a * 1.5), transform: `scale(${(0.85 + 0.15 * a) * (1 - 0.18 * up)})` }}>
        <div style={{ fontFamily: SANS, fontSize: 60, fontWeight: 800, color: C.txt }}>The Future of Discovery Is</div>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 40, marginTop: 40 }}>
          <div style={{ padding: "22px 40px", borderRadius: 18, border: `2px solid ${C.human}`, fontFamily: SANS, fontSize: 50, fontWeight: 700, color: C.txt, opacity: intu, transform: `scale(${0.7 + 0.3 * intu})` }}>Human Intuition</div>
          <div style={{ fontFamily: SANS, fontSize: 64, fontWeight: 800, color: C.astra, opacity: verif }}>+</div>
          <div style={{ padding: "22px 40px", borderRadius: 18, border: `2px solid ${C.ok}`, fontFamily: SANS, fontSize: 50, fontWeight: 700, color: C.ok, opacity: verif, transform: `scale(${0.7 + 0.3 * verif})`, boxShadow: `0 0 30px ${C.ok}44` }}>Machine Verification</div>
        </div>
      </div>
      {/* end-screen zone: room for YouTube end-screen elements */}
      <div style={{ position: "absolute", left: 360, top: 560, width: 640, height: 360, borderRadius: 18, border: `2px dashed ${C.astra}66`, opacity: end, display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: SANS, fontSize: 30, color: C.astra }}>▶  Watch next</div>
      <div style={{ position: "absolute", left: 1140, top: 600, width: 280, height: 280, borderRadius: 140, border: `2px dashed ${C.human}66`, opacity: end, display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: SANS, fontSize: 28, color: C.human }}>Subscribe</div>
      <Label x={360} y={950} w={1060} a={end} col={C.human} size={26} weight={500}>Thanks for watching</Label>
      <LikeSubscribe at={2.4} x={560} y={760} />
    </Shell>
  );
};
