import React from "react";
import { C, Card, Header, Label, MONO, Node, Pane, Ring, S, SANS, ease, lin, mix, typed, useSpring } from "./kit";
import { Shell, useScene } from "./Shell";

const K2 = "Act II · Inside the Machine";
export const FLAGGED = [12, 19, 27, 34, 41, 48];

/* 50-problem grid used by scenes 7, 8, 19 */
export const ProblemGrid: React.FC<{ f: number; appear: number; flagAt: number; colFor?: (n: number) => string; x?: number; y?: number; cell?: number; dim?: number }> =
  ({ f, appear, flagAt, colFor, x = 1010, y = 300, cell = 74, dim = 1 }) => (
    <>
      {Array.from({ length: 50 }, (_, i) => {
        const n = i + 1, r = Math.floor(i / 10), c = i % 10;
        const flagged = FLAGGED.includes(n);
        const a = lin(f, appear + i * 2, appear + i * 2 + 12);
        const fl = flagged ? lin(f, flagAt + FLAGGED.indexOf(n) * 9, flagAt + FLAGGED.indexOf(n) * 9 + 14) : 0;
        const col = colFor ? colFor(n) : flagged && fl > 0 ? mix(C.ok, C.err, fl) : C.ok;
        const drop = flagged ? Math.sin(fl * Math.PI) * 10 : 0;
        return (
          <div key={n} style={{ position: "absolute", left: x + c * cell, top: y + r * cell + drop, width: cell - 12, height: cell - 12, borderRadius: 10,
            border: `2px solid ${col}`, background: `${col}1f`, color: col, fontFamily: MONO, fontSize: 20, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center",
            opacity: a * (flagged ? 1 : dim), transform: `scale(${0.6 + 0.4 * a})`, boxShadow: flagged && fl > 0.5 ? `0 0 18px ${col}88` : undefined }}>{n}</div>
        );
      })}
    </>
  );

/* Scene 7 — the automated grade: 88% */
export const Scene07: React.FC = () => {
  const { f, w } = useScene(7);
  const spr = useSpring();
  const run = S(w("grading") - 0.3);
  const gauge = ease(f, S(w("score") - 0.2), S(w("eighty-eight") + 0.9));
  const pct = 0.88 * gauge;
  const flagAt = S(w("six") - 0.2);
  const match = spr(f, S(w("forty-four") - 0.1));
  const bad = spr(f, S(w("flagged") - 0.1));
  return (
    <Shell n={7}>
      <Header kicker={K2} title="Initial Automated Grading" f={f} />
      <Ring cx={500} cy={560} r={210} pct={pct} color={C.astra} />
      <div style={{ position: "absolute", left: 290, top: 470, width: 420, textAlign: "center" }}>
        <div style={{ fontFamily: MONO, fontSize: 110, fontWeight: 800, color: C.txt, lineHeight: 1 }}>{Math.round(pct * 100)}%</div>
        <div style={{ fontFamily: SANS, fontSize: 26, color: C.human, marginTop: 12 }}>initial score</div>
      </div>
      <Label x={290} y={830} w={420} a={lin(f, run, run + S(0.5))} col={C.human} size={22} weight={500}>grade_submission.py  ▸  running</Label>
      <ProblemGrid f={f} appear={run} flagAt={flagAt} />
      <Card x={1010} y={700} w={330} s={match} col={C.ok} origin="left center"><div style={{ fontFamily: SANS, fontSize: 30, fontWeight: 700, color: C.ok }}>44 / 50 matched</div></Card>
      <Card x={1370} y={700} w={350} s={bad} col={C.err} origin="left center"><div style={{ fontFamily: SANS, fontSize: 30, fontWeight: 700, color: C.err }}>6 flagged incorrect</div></Card>
    </Shell>
  );
};

/* Scene 8 — the surface conclusion: a reasoning wall? */
export const Scene08: React.FC = () => {
  const { f, w } = useScene(8);
  const spr = useSpring();
  const zoom = ease(f, S(w("six") - 0.6), S(w("six") + 1.2));
  const banner = spr(f, S(w("limit") - 0.3));
  const wall = ease(f, S(w("boundary") - 0.2), S(w("boundary") + 0.8));
  const big = spr(f, S(0.6));
  return (
    <Shell n={8}>
      <Header kicker={K2} title="The Surface Conclusion" f={f} col={C.human} />
      <div style={{ position: "absolute", left: 140, top: 300, opacity: 1 - zoom, transform: `scale(${0.7 + 0.3 * big})`, transformOrigin: "left top" }}>
        <div style={{ fontFamily: MONO, fontSize: 180, fontWeight: 800, color: C.astra, lineHeight: 1 }}>88%</div>
        <div style={{ fontFamily: SANS, fontSize: 36, color: C.txt, marginTop: 10 }}>on unpublished theoretical physics</div>
      </div>
      {/* the six red nodes rise and gather */}
      {FLAGGED.map((n, i) => {
        const s = spr(f, S(w("six") - 0.4) + i * 6);
        const x = 420 + i * 216, y = 560 - 40 * wall;
        return <Node key={n} x={x} y={y} label={`#${n}`} col={C.err} s={s} size={130} />;
      })}
      {/* the "wall" — a grey barrier the six press against */}
      <div style={{ position: "absolute", left: 300, top: 680, width: 1320, height: 10, borderRadius: 5, background: C.human, opacity: 0.6 * wall, boxShadow: `0 0 20px ${C.human}` }} />
      <Label x={300} y={700} w={1320} a={wall} col={C.human} size={24} weight={500}>human intuition vs. silicon</Label>
      <div style={{ position: "absolute", left: 0, top: 800 }}>
        <Card x={430} y={0} w={1060} s={banner} col={C.human} style={{ textAlign: "center" }}>
          <div style={{ fontFamily: SANS, fontSize: 42, fontWeight: 700, color: C.txt }}>Did GPT-6 Astra Hit a Reasoning Wall?</div>
        </Card>
      </div>
    </Shell>
  );
};

/* Scene 9 — single pass vs agentic loop */
export const Scene09: React.FC = () => {
  const { f, w } = useScene(9);
  const spr = useSpring();
  const L = spr(f, S(0.5));
  const arrow = lin(f, S(w("predicts") - 0.3), S(w("fragile") + 0.2));
  const hit = lin(f, S(w("fragile")), S(w("fragile") + 0.4));
  const R = spr(f, S(w("instead") - 0.2));
  const loopA = lin(f, S(w("loop") - 0.5), S(21)) * Math.PI * 2 * 2.2;
  const steps = ["Plan", "Test", "Verify"];
  const st = [w("plan"), w("test"), w("verify")];
  return (
    <Shell n={9}>
      <Header kicker={K2} title="Old Chatbots vs. GPT-6 Astra" f={f} />
      <Card x={130} y={280} w={800} h={620} s={L} col={mix(C.human, C.err, hit)}>
        <div style={{ fontFamily: SANS, fontSize: 36, fontWeight: 700, color: C.human }}>Single-Pass Token Prediction</div>
        <svg width={740} height={480} style={{ marginTop: 20 }}>
          {["The", "field", "obeys", "the", "…"].map((t, i) => (
            <g key={i} opacity={lin(f, S(w("predicts") - 0.3) + i * 14, S(w("predicts") - 0.3) + i * 14 + 10)}>
              <rect x={20 + i * 112} y={110} width={96} height={56} rx={10} fill="none" stroke={C.human} strokeWidth={2} />
              <text x={68 + i * 112} y={146} textAnchor="middle" fontFamily={MONO} fontSize={20} fill={C.txt}>{t}</text>
            </g>
          ))}
          <line x1={20} y1={290} x2={20 + 560 * arrow} y2={290} stroke={mix(C.astra, C.err, hit)} strokeWidth={8} strokeLinecap="round" />
          <path d={`M${20 + 560 * arrow} 272 l26 18 l-26 18 z`} fill={mix(C.astra, C.err, hit)} opacity={arrow > 0 ? 1 : 0} />
          <rect x={612} y={200} width={26} height={180} rx={6} fill={C.human} opacity={0.75} />
          {hit > 0 && [0, 1, 2, 3, 4].map((k) => <line key={k} x1={600} y1={290} x2={600 - 50 * hit * Math.cos((k - 2) * 0.5)} y2={290 + 50 * hit * Math.sin((k - 2) * 0.5)} stroke={C.err} strokeWidth={4} opacity={1 - hit * 0.5} />)}
          <text x={370} y={430} textAnchor="middle" fontFamily={SANS} fontSize={28} fill={C.err} opacity={hit}>one fragile pass</text>
        </svg>
      </Card>
      <Card x={990} y={280} w={800} h={620} s={R} col={C.astra}>
        <div style={{ fontFamily: SANS, fontSize: 36, fontWeight: 700, color: C.astra }}>Agentic Research Loop</div>
        <svg width={740} height={500} style={{ marginTop: 10 }}>
          <circle cx={370} cy={250} r={170} fill="none" stroke={C.astra} strokeOpacity={0.35} strokeWidth={4} strokeDasharray="8 12" />
          <circle cx={370 + 170 * Math.cos(loopA - Math.PI / 2)} cy={250 + 170 * Math.sin(loopA - Math.PI / 2)} r={14} fill={C.astra} style={{ filter: `drop-shadow(0 0 12px ${C.astra})` }} />
          {steps.map((s, i) => {
            const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
            const on = ease(f, S(st[i] - 0.2), S(st[i] + 0.4));
            return (
              <g key={s} transform={`translate(${370 + 170 * Math.cos(a)} ${250 + 170 * Math.sin(a)}) scale(${0.6 + 0.4 * on})`} opacity={0.25 + 0.75 * on}>
                <circle r={62} fill={C.bg} stroke={i === 2 ? C.ok : C.astra} strokeWidth={4} />
                <text y={10} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={28} fill={C.txt}>{s}</text>
              </g>
            );
          })}
          <text x={370} y={262} textAnchor="middle" fontFamily={MONO} fontSize={24} fill={C.astra}>autonomous</text>
        </svg>
      </Card>
    </Shell>
  );
};

/* Scene 10 — problem #27 expands into a three-phase pipeline */
export const Scene10: React.FC = () => {
  const { f, w } = useScene(10);
  const spr = useSpring();
  const node = spr(f, S(0.8));
  const move = ease(f, S(w("rather") - 0.3), S(w("rather") + 1.0));
  const phases = [["1", "Literature Search", w("searching")], ["2", "Symbolic Math", w("deriving")], ["3", "Code Verification", w("validating")]] as const;
  return (
    <Shell n={10}>
      <Header kicker={K2} title="Zooming Into Problem #27" f={f} />
      <div style={{ position: "absolute", left: 0, top: 0 }}>
        <Node x={960 - 760 * move} y={560} label="#27" col={C.err} s={node} size={180 - 50 * move} />
      </div>
      <Label x={560} y={700} w={800} a={(1 - move) * lin(f, S(1), S(1.6))} col={C.human} size={28} weight={500}>one of the six flagged questions</Label>
      {phases.map(([n, t, at], i) => {
        const s = spr(f, S(at - 0.25));
        const x = 400 + i * 480;
        const link = lin(f, S(at - 0.6), S(at - 0.1));
        return (
          <React.Fragment key={n}>
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
              <line x1={i === 0 ? 290 : x - 70} y1={560} x2={(i === 0 ? 290 : x - 70) + (i === 0 ? 100 : 60) * link} y2={560} stroke={C.astra} strokeWidth={4} strokeDasharray="10 8" />
            </svg>
            <Card x={x} y={450} w={400} h={220} s={s} col={C.astra}>
              <div style={{ fontFamily: MONO, fontSize: 54, fontWeight: 800, color: C.astra }}>{n}</div>
              <div style={{ fontFamily: SANS, fontSize: 34, fontWeight: 700, color: C.txt, marginTop: 6 }}>{t}</div>
            </Card>
          </React.Fragment>
        );
      })}
      <Label x={400} y={760} w={1360} a={ease(f, S(w("code") + 0.3), S(w("code") + 1.0))} col={C.txt} size={30}>Astra never jumped straight to an answer.</Label>
    </Shell>
  );
};

/* Scene 11 — literature scan + lemma decomposition */
export const Scene11: React.FC = () => {
  const { f, w } = useScene(11);
  const spr = useSpring();
  const pane = ease(f, S(0.3), S(1.2));
  const scan = lin(f, S(w("scanned") - 0.2), S(w("next") - 0.2));
  const split = ease(f, S(w("decomposed") - 0.1), S(w("decomposed") + 1.2));
  const big = spr(f, S(w("decomposed") - 0.8));
  const lem = [w("four"), w("smaller"), w("manageable"), w("tackling")];
  return (
    <Shell n={11}>
      <Header kicker={K2} title="Literature & Lemma Decomposition" f={f} />
      <Pane x={130} y={290} w={700} h={600} title="arxiv · conventions & limits" a={pane}>
        <div style={{ padding: "30px 36px" }}>
          {Array.from({ length: 12 }, (_, k) => <div key={k} style={{ height: 10, borderRadius: 5, marginBottom: 26, width: `${[90, 76, 84, 62, 88, 70, 80, 58, 86, 66, 74, 52][k]}%`,
            background: Math.abs(k / 12 - scan) < 0.06 ? C.astra : "rgba(148,163,184,0.28)" }} />)}
          <div style={{ position: "absolute", left: 0, right: 0, top: 20 + scan * 430, height: 4, background: C.astra, boxShadow: `0 0 18px ${C.astra}`, opacity: scan > 0 && scan < 1 ? 1 : 0 }} />
          {["metric signature (−,+,+,+)", "ℏ = c = 1", "k → 0 limit"].map((t, i) => (
            <div key={t} style={{ position: "absolute", right: 30, top: 60 + i * 150, padding: "8px 16px", borderRadius: 10, border: `1.5px solid ${C.ok}`, color: C.ok, fontFamily: MONO, fontSize: 20,
              background: C.bg, opacity: ease(f, S(w("scanned") + 0.8 + i * 0.9), S(w("scanned") + 1.3 + i * 0.9)) }}>✓ {t}</div>
          ))}
        </div>
      </Pane>
      {/* the massive problem block, then four lemmas */}
      <div style={{ position: "absolute", left: 1010, top: 470, width: 640, height: 180, borderRadius: 18, border: `2px solid ${C.warn}`, background: "rgba(245,158,11,0.08)",
        display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontSize: 38, fontWeight: 700, color: C.warn,
        opacity: Math.min(1, big * 1.5) * (1 - split), transform: `scale(${(0.7 + 0.3 * big) * (1 + 0.15 * split)})` }}>Problem #27 · full derivation</div>
      {lem.map((t, i) => {
        const s = spr(f, S(t - 0.1));
        const y = 300 + i * 150;
        return (
          <React.Fragment key={i}>
            <Card x={1060} y={y} w={540} h={110} s={s * split} col={C.astra} style={{ display: "flex", alignItems: "center", gap: 22 }}>
              <div style={{ fontFamily: MONO, fontSize: 26, color: C.astra, fontWeight: 700 }}>L{i + 1}</div>
              <div style={{ fontFamily: SANS, fontSize: 32, fontWeight: 600, color: C.txt }}>Lemma {i + 1}</div>
              <div style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 26, color: C.ok, opacity: ease(f, S(w("snowball") - 0.6 + i * 0.35), S(w("snowball") - 0.2 + i * 0.35)) }}>✓</div>
            </Card>
            {i < 3 && <div style={{ position: "absolute", left: 1328, top: y + 112, width: 4, height: 36 * split, background: C.astra, opacity: 0.6 * s }} />}
          </React.Fragment>
        );
      })}
    </Shell>
  );
};

/* Scene 12 — the symbolic proof writes itself in */
const PROOF = [
  "ℒ = −¼ F_μν F^μν + ½ ∂_μφ ∂^μφ − V(φ)",
  "∂_μ ( ∂ℒ / ∂(∂_μφ) ) − ∂ℒ/∂φ = 0",
  "∇_μ T^μν = ∂_μ T^μν + Γ^μ_μλ T^λν + Γ^ν_μλ T^μλ",
  "g_μν = η_μν + h_μν ,   |h_μν| ≪ 1",
  "E(k) = ½ ∂²φ/∂t² + ω²(k) φ + O(k⁴)",
  "φ(r) ~ A r^(−Δ) [ 1 + c₁ r^(−2) + … ]",
];
export const Scene12: React.FC = () => {
  const { f, w } = useScene(12);
  const spr = useSpring();
  const pane = ease(f, S(0.3), S(1.0));
  const t0 = w("line") - 0.2;
  const tags = [[w("tensor"), "tensor indices", 2], [w("covariant"), "covariant derivatives", 2], [w("asymptotic"), "asymptotic expansions", 5]] as const;
  const ok = spr(f, S(w("coherent") - 0.3));
  return (
    <Shell n={12}>
      <Header kicker={K2} title="Writing the Symbolic Proof" f={f} />
      <Pane x={160} y={280} w={1100} h={620} title="derivation_p27.tex" a={pane}>
        <div style={{ padding: "34px 44px" }}>
          {PROOF.map((l, i) => {
            const a = t0 + i * 1.55;
            const n = typed(f, a, a + 1.3, l.length);
            const hl = tags.find((t) => t[2] === i && f >= S(t[0] - 0.2));
            return (
              <div key={i} style={{ fontFamily: MONO, fontSize: 30, color: C.txt, height: 82, display: "flex", alignItems: "center", gap: 22 }}>
                <span style={{ color: C.human, fontSize: 20, width: 34 }}>{n > 0 ? `(${i + 1})` : ""}</span>
                <span style={{ background: hl ? "rgba(56,189,248,0.14)" : undefined, borderRadius: 8, padding: "2px 8px" }}>{l.slice(0, n)}</span>
              </div>
            );
          })}
        </div>
      </Pane>
      {tags.map(([at, t], i) => (
        <div key={t} style={{ position: "absolute", left: 1320, top: 340 + i * 120 }}>
          <Card x={0} y={0} w={440} s={spr(f, S(at - 0.15))} col={C.astra} origin="left center">
            <div style={{ fontFamily: SANS, fontSize: 30, fontWeight: 600, color: C.astra }}>{t}</div>
          </Card>
        </div>
      ))}
      <div style={{ position: "absolute", left: 1320, top: 760 }}>
        <Card x={0} y={0} w={440} s={ok} col={C.ok} origin="left center">
          <div style={{ fontFamily: SANS, fontSize: 30, fontWeight: 700, color: C.ok }}>✓ Coherent start to finish</div>
        </Card>
      </div>
    </Shell>
  );
};
