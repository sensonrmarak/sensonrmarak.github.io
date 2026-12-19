import React from "react";
import { C, Card, Glass, Header, Label, MONO, S, SANS, ease, lin, mix, useSpring } from "./lkit";
import { Shell, useScene } from "./Shell";
import { LikeSubscribe } from "./Brand";

const K1 = "Act I · The Benchmark Crisis";

/* Scene 2 — leaderboards saturate, then shatter */
const BARS = [["Knowledge", 0.99], ["Math", 0.98], ["Code", 0.97], ["Reasoning", 0.99], ["Science", 0.98]] as const;
export const Scene02: React.FC = () => {
  const { f, w } = useScene(2);
  const spr = useSpring();
  const grow = ease(f, S(w("leaderboards") - 0.2), S(w("ninety-nine") + 0.4));
  const crack = S(w("leaked") - 0.2);
  const shatter = lin(f, crack + S(0.5), crack + S(2.6));
  const label = spr(f, S(w("memorizing") - 0.1));
  const X0 = 360, BW = 150, GAP = 110, BASE = 820, H = 520;
  return (
    <Shell n={2}>
      <Header kicker={K1} title="The Benchmark Contamination Problem" f={f} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <line x1={X0 - 40} y1={BASE} x2={X0 + 5 * (BW + GAP)} y2={BASE} stroke={C.human} strokeOpacity={0.5} strokeWidth={2} />
        <line x1={X0 - 40} y1={BASE - H * 0.99} x2={X0 + 5 * (BW + GAP)} y2={BASE - H * 0.99} stroke={C.warn} strokeDasharray="10 10" strokeWidth={2} opacity={grow} />
        {BARS.map(([name, v], i) => {
          const h = H * v * ease(f, S(w("leaderboards") - 0.2) + i * 6, S(w("ninety-nine") + 0.4) + i * 6);
          const x = X0 + i * (BW + GAP);
          // glass shards: the bar splits into 12 pieces that fall and spin
          return (
            <g key={name}>
              {Array.from({ length: 12 }, (_, k) => {
                const col = k % 3, row = Math.floor(k / 3);
                const pw = BW / 3, ph = h / 4;
                const px = x + col * pw, py = BASE - h + row * ph;
                const seed = (i * 13 + k * 7) % 11;
                const t = Math.max(0, shatter - seed * 0.015);
                const dx = (col - 1) * 120 * t + (seed - 5) * 14 * t, dy = 420 * t * t - 60 * t, rot = (seed - 5) * 40 * t;
                return <rect key={k} x={px + 1} y={py + 1} width={pw - 2} height={Math.max(0, ph - 2)} rx={3}
                  fill={mix(C.astra, C.err, lin(f, crack, crack + S(0.6)))} opacity={(0.85 - 0.25 * (row / 3)) * (1 - t)}
                  transform={`translate(${dx} ${dy}) rotate(${rot} ${px + pw / 2} ${py + ph / 2})`} />;
              })}
              {/* crack lines */}
              <path d={`M${x + BW * 0.3} ${BASE - h} L${x + BW * 0.55} ${BASE - h * 0.6} L${x + BW * 0.35} ${BASE - h * 0.3} L${x + BW * 0.6} ${BASE}`}
                stroke={C.txt} strokeWidth={2} fill="none" opacity={lin(f, crack, crack + S(0.3)) * (1 - shatter)} />
              <text x={x + BW / 2} y={BASE - h - 18} textAnchor="middle" fontFamily={MONO} fontSize={28} fontWeight={700} fill={C.txt} opacity={grow * (1 - shatter)}>
                {Math.round(v * 100 * grow)}%</text>
              <text x={x + BW / 2} y={BASE + 42} textAnchor="middle" fontFamily={SANS} fontSize={26} fill={C.human}>{name}</text>
            </g>
          );
        })}
      </svg>
      <Label x={X0} y={BASE - H * 0.99 - 96} w={5 * (BW + GAP) - GAP} a={grow * (1 - shatter)} col={C.warn} size={24} align="right">leaderboards near the ceiling</Label>
      <div style={{ position: "absolute", left: 0, top: 470 }}>
        <Card x={470} y={0} w={980} s={label} col={C.err} style={{ textAlign: "center" }}>
          <div style={{ fontFamily: SANS, fontSize: 40, fontWeight: 700, color: C.txt }}>Models Were <span style={{ color: C.err }}>Memorizing</span> Public Training Data</div>
        </Card>
      </div>
    </Shell>
  );
};

/* Scene 3 — three institutions lock into the TheoPhysEval vault */
const INST = [["Harvard", "University"], ["ICTS Bengaluru", "TIFR"], ["Google DeepMind", "AI research"]];
export const Scene03: React.FC = () => {
  const { f, w } = useScene(3);
  const spr = useSpring();
  const t0 = S(w("harvard") - 0.3);
  const merge = ease(f, S(w("goal") - 0.2), S(w("goal") + 1.4));
  const vault = spr(f, S(w("goal") + 0.9));
  const name = ease(f, S(w("theo") - 0.2), S(w("theo") + 0.6));
  const lock = ease(f, S(w("theo")), S(w("theo") + 0.8));
  return (
    <Shell n={3}>
      <Header kicker={K1} title="Assembling the Research Team" f={f} />
      {INST.map(([a, b], i) => {
        const s = spr(f, t0 + i * S(0.15));
        const x0 = 260 + i * 480, y0 = 360;
        const x = x0 + (960 - 200 - x0) * merge, y = y0 + (560 - y0) * merge;
        return (
          <div key={a} style={{ position: "absolute", left: x, top: y, width: 400, opacity: Math.min(1, s * 1.5) * (1 - merge * 0.95), transform: `scale(${(0.6 + 0.4 * s) * (1 - 0.6 * merge)})` }}>
            <Glass style={{ padding: "34px 30px", textAlign: "center", border: `1.5px solid ${C.human}66` }}>
              <div style={{ fontFamily: SANS, fontSize: 40, fontWeight: 700, color: C.txt }}>{a}</div>
              <div style={{ fontFamily: MONO, fontSize: 20, color: C.human, marginTop: 10, letterSpacing: 2 }}>{b.toUpperCase()}</div>
            </Glass>
          </div>
        );
      })}
      {/* vault */}
      <div style={{ position: "absolute", left: 960 - 150, top: 470, width: 300, height: 300, transform: `scale(${vault})`, opacity: Math.min(1, vault * 1.5) }}>
        <div style={{ width: 300, height: 300, borderRadius: 40, border: `4px solid ${C.astra}`, background: "rgba(37,99,235,0.07)", boxShadow: `0 0 ${40 + 40 * lock}px ${C.astra}66` }}>
          <svg width={300} height={300}>
            <circle cx={150} cy={150} r={78} fill="none" stroke={C.astra} strokeWidth={5} />
            {Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * Math.PI * 2 + lock * Math.PI; return <line key={k} x1={150 + Math.cos(a) * 62} y1={150 + Math.sin(a) * 62} x2={150 + Math.cos(a) * 74} y2={150 + Math.sin(a) * 74} stroke={C.astra} strokeWidth={4} />; })}
            <circle cx={150} cy={150} r={22} fill={C.astra} opacity={0.3 + 0.7 * lock} />
            <rect x={262} y={110} width={18} height={80} rx={6} fill={C.astra} opacity={0.6} />
          </svg>
        </div>
      </div>
      <Label x={560} y={800} w={800} a={name} col={C.astra} size={52} weight={800}>TheoPhysEval</Label>
      <Label x={560} y={872} w={800} a={name} col={C.human} size={26} weight={500}>an exam no model could have seen</Label>
      <LikeSubscribe at={1.4} x={1000} y={96} />
    </Shell>
  );
};

/* Scene 4 — the dossier opens to its domains */
const DOMAINS = [["Quantum Field Theory", "ψ"], ["General Relativity", "g\u03BC\u03BD"], ["Condensed Matter Physics", "ℏ"]];
export const Scene04: React.FC = () => {
  const { f, w } = useScene(4);
  const spr = useSpring();
  const inS = spr(f, S(0.4));
  const open = ease(f, S(w("fifty") - 0.5), S(w("fifty") + 1.0));
  const stat = spr(f, S(w("fifty")));
  const tq = [w("quantum"), w("relativity", 0, w("condensed") + 1), w("condensed")].sort((a, b) => a - b);
  return (
    <Shell n={4}>
      <Header kicker={K1} title="Inside TheoPhysEval" f={f} />
      <div style={{ position: "absolute", left: 170, top: 300, width: 520, height: 600, perspective: 1600, transform: `scale(${0.7 + 0.3 * inS})`, opacity: Math.min(1, inS * 1.5) }}>
        <div style={{ position: "absolute", inset: 0, transform: "rotateY(18deg) rotateX(8deg)", transformStyle: "preserve-3d" }}>
          {/* inner page */}
          <div style={{ position: "absolute", left: 40, top: 30, width: 420, height: 540, borderRadius: 12, background: "#FFFFFF", border: "1px solid rgba(71,85,105,0.2)", padding: 34, boxSizing: "border-box" }}>
            <div style={{ fontFamily: MONO, fontSize: 20, color: C.astra, letterSpacing: 3 }}>PROBLEM SET · 50</div>
            {Array.from({ length: 9 }, (_, k) => <div key={k} style={{ height: 8, borderRadius: 4, marginTop: 30, width: `${[92, 70, 84, 60, 88, 66, 78, 52, 74][k]}%`, background: k % 3 === 0 ? "rgba(37,99,235,0.45)" : "rgba(71,85,105,0.2)" }} />)}
          </div>
          {/* cover */}
          <div style={{ position: "absolute", left: 40, top: 30, width: 420, height: 540, borderRadius: 12, transformOrigin: "left center", transform: `rotateY(${-150 * open}deg)`,
            background: "linear-gradient(160deg,#EFF6FF,#DBEAFE)", border: `2px solid ${C.astra}88`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", backfaceVisibility: "hidden" }}>
            <div style={{ fontFamily: MONO, fontSize: 18, letterSpacing: 4, color: C.human }}>CONFIDENTIAL</div>
            <div style={{ fontFamily: SANS, fontSize: 44, fontWeight: 800, color: C.txt, marginTop: 18 }}>TheoPhysEval</div>
            <div style={{ fontFamily: SANS, fontSize: 22, color: C.astra, marginTop: 10 }}>exam dossier</div>
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 790, top: 330 }}>
        <Card x={0} y={0} w={420} s={stat} col={C.astra} origin="left center">
          <div style={{ fontFamily: MONO, fontSize: 60, fontWeight: 800, color: C.astra }}>50</div>
          <div style={{ fontFamily: SANS, fontSize: 28, color: C.txt }}>unpublished research problems</div>
        </Card>
      </div>
      {DOMAINS.map(([d, g], i) => {
        const s = spr(f, S(tq[i] - 0.1));
        return (
          <div key={d} style={{ position: "absolute", left: 790 + (i % 2) * 0, top: 560 + i * 120 }}>
            <Card x={0} y={0} w={940} s={s} origin="left center" style={{ display: "flex", alignItems: "center", gap: 26, padding: "18px 30px" }}>
              <div style={{ width: 64, height: 64, borderRadius: 32, border: `2px solid ${C.astra}`, color: C.astra, fontFamily: MONO, fontSize: 26, display: "flex", alignItems: "center", justifyContent: "center" }}>{g}</div>
              <div style={{ fontFamily: SANS, fontSize: 38, fontWeight: 600, color: C.txt }}>{d}</div>
            </Card>
          </div>
        );
      })}
    </Shell>
  );
};

/* Scene 5 — multiple choice crossed out vs multi-page derivations */
export const Scene05: React.FC = () => {
  const { f, w } = useScene(5);
  const spr = useSpring();
  const left = spr(f, S(0.5));
  const cross = ease(f, S(w("guesses") - 0.2), S(w("guesses") + 0.5));
  const right = spr(f, S(w("derivations") - 0.6));
  const scroll = lin(f, S(w("derivations")), S(17.6));
  const tag = spr(f, S(w("weeks") - 0.2));
  return (
    <Shell n={5}>
      <Header kicker={K1} title="Why This Exam Was Different" f={f} />
      <Card x={140} y={290} w={640} h={460} s={left} col={mix(C.human, C.err, cross)}>
        <div style={{ fontFamily: SANS, fontSize: 38, fontWeight: 700, color: C.human }}>Multiple Choice</div>
        {["A", "B", "C", "D"].map((o, i) => (
          <div key={o} style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 26 }}>
            <div style={{ width: 44, height: 44, borderRadius: 22, border: `2px solid ${C.human}`, color: C.human, fontFamily: MONO, fontSize: 22, display: "flex", alignItems: "center", justifyContent: "center" }}>{o}</div>
            <div style={{ height: 10, width: [300, 240, 330, 200][i], borderRadius: 5, background: "rgba(71,85,105,0.2)" }} />
          </div>
        ))}
        <svg width={640} height={460} style={{ position: "absolute", left: 0, top: 0 }}>
          <line x1={60} y1={60} x2={60 + 520 * cross} y2={60 + 340 * cross} stroke={C.err} strokeWidth={10} strokeLinecap="round" />
          <line x1={580} y1={60} x2={580 - 520 * cross} y2={60 + 340 * cross} stroke={C.err} strokeWidth={10} strokeLinecap="round" />
        </svg>
      </Card>
      <Card x={860} y={290} w={920} h={460} s={right} col={C.astra} style={{ overflow: "hidden" }}>
        <div style={{ fontFamily: SANS, fontSize: 38, fontWeight: 700, color: C.astra }}>Multi-Page Analytical Derivations</div>
        <div style={{ position: "relative", height: 330, overflow: "hidden", marginTop: 20 }}>
          <div style={{ transform: `translateY(${-scroll * 150}px)`, fontFamily: MONO, fontSize: 24, color: C.txt, lineHeight: "52px" }}>
            {["S = ∫ d⁴x √−g ( R/16πG − ¼ F_μν F^μν )", "δS/δg^μν = 0  ⇒  G_μν = 8πG T_μν", "T_μν = F_μα F_ν^α − ¼ g_μν F²", "∇_μ T^μν = 0", "ds² = −f(r)dt² + dr²/f(r) + r²dΩ²", "f(r) = 1 − 2GM/r + GQ²/r²", "Z = ∫ Dφ e^{iS[φ]/ℏ}", "⟨φ(x)φ(0)⟩ ~ 1/|x|^{2Δ}", "β(g) = μ dg/dμ = −b₀g³/16π²", "… page 4 of 9"].map((l, k) => (
              <div key={k} style={{ opacity: lin(f, S(w("derivations") + k * 0.5), S(w("derivations") + k * 0.5 + 0.4)) }}>{l}</div>
            ))}
          </div>
        </div>
      </Card>
      <div style={{ position: "absolute", left: 0, top: 800 }}>
        <Card x={510} y={0} w={900} s={tag} col={C.astra} style={{ textAlign: "center" }}>
          <div style={{ fontFamily: SANS, fontSize: 36, fontWeight: 700, color: C.txt }}>50 Brand-New Unpublished Problems</div>
        </Card>
      </div>
    </Shell>
  );
};

/* Scene 6 — the official answer key is written and stamped */
const RUBRIC = ["Problem 27 · Official Solution", "Step 1  set up the action", "Step 2  vary the field", "Step 3  expand to second order", "Step 4  collect ∂²φ/∂t² terms", "Final expression  E(k) = …"];
export const Scene06: React.FC = () => {
  const { f, w } = useScene(6);
  const spr = useSpring();
  const paper = spr(f, S(0.4));
  const stamp = spr(f, S(w("locked") - 0.1));
  const doubt = ease(f, S(w("thought") - 0.3), S(w("thought") + 0.5));
  const writeStart = w("wrote") - 0.6;
  const lineT = (i: number) => writeStart + i * 1.05;
  const curLine = Math.max(0, Math.min(RUBRIC.length - 1, Math.floor((f / 60 - writeStart) / 1.05)));
  const curP = lin(f, S(lineT(curLine)), S(lineT(curLine) + 0.95));
  return (
    <Shell n={6}>
      <Header kicker={K1} title="The Human Answer Key" f={f} col={C.human} />
      <div style={{ position: "absolute", left: 420, top: 270, width: 1080, height: 620, transform: `scale(${0.8 + 0.2 * paper})`, opacity: Math.min(1, paper * 1.5) }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 16, background: "#FFFFFF", border: `1.5px solid ${C.human}55`, padding: "40px 56px", boxSizing: "border-box" }}>
          {RUBRIC.map((r, i) => {
            const p = lin(f, S(lineT(i)), S(lineT(i) + 0.95));
            return <div key={i} style={{ fontFamily: i === 0 ? SANS : MONO, fontSize: i === 0 ? 36 : 28, fontWeight: i === 0 ? 700 : 400, color: i === 0 ? C.txt : i === 4 ? mix(C.human, C.warn, doubt) : C.human,
              marginBottom: 28, clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`, whiteSpace: "nowrap" }}>{r}</div>;
          })}
        </div>
        {/* fountain pen */}
        <svg width={1080} height={620} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: 1 - stamp }}>
          <g transform={`translate(${70 + curP * 720} ${92 + curLine * 64}) rotate(-35)`}>
            <path d="M0 0 L-8 -26 L8 -26 Z" fill={C.warn} />
            <rect x={-10} y={-120} width={20} height={96} rx={8} fill="#1E3A8A" stroke={C.human} strokeWidth={2} />
            <rect x={-10} y={-70} width={20} height={6} fill={C.warn} />
          </g>
        </svg>
        {/* stamp */}
        <div style={{ position: "absolute", right: 40, bottom: 40, transform: `rotate(-8deg) scale(${2.2 - 1.2 * stamp})`, opacity: Math.min(1, stamp * 1.4), padding: "18px 30px",
          border: `5px solid ${C.ok}`, borderRadius: 14, color: C.ok, fontFamily: SANS, fontWeight: 800, fontSize: 32, textAlign: "center", lineHeight: 1.2, letterSpacing: 1, background: "rgba(5,150,105,0.06)" }}>
          WRITTEN &amp; VERIFIED<br />by Senior Physicists
        </div>
      </div>
      <Label x={420} y={910} w={1080} a={doubt} col={C.warn} size={28} weight={600}>…or so everyone thought</Label>
    </Shell>
  );
};
