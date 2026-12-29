import React from "react";
import { C, Card, Header, Label, MONO, Node, Pane, S, SANS, ease, lin, mix, typed, useSpring } from "./kit";
import { Shell, useScene } from "./Shell";
import { FLAGGED } from "./ActII";

const K3 = "Act III · The Sign Flip";

/* Scene 13 — the Python sandbox */
const CODE = [
  ["import sympy as sp", C.astra],
  ["from astra.checks import *", C.astra],
  ["", C.txt],
  ["E = load_derivation('p27')", C.txt],
  ["verify_dimensional_consistency(E)", C.txt],
  ["check_boundary_limits(E, k=0, r=sp.oo)", C.txt],
  ["for a, b in transitions(E):", C.txt],
  ["    assert sp.simplify(a - b) == 0", C.txt],
] as const;
export const Scene13: React.FC = () => {
  const { f, w } = useScene(13);
  const spr = useSpring();
  const pane = ease(f, S(w("inside") - 0.6), S(w("inside") + 0.3));
  const t0 = w("wrote") - 0.3;
  const trust = spr(f, S(w("trust") - 0.2));
  const checks = [[w("dimensional"), "dimensional consistency"], [w("boundary"), "special boundary limits"], [w("transition"), "every transition"]] as const;
  return (
    <Shell n={13}>
      <Header kicker={K3} title="The Autonomous Python Sandbox" f={f} />
      <div style={{ position: "absolute", left: 0, top: 250, opacity: 1 - pane }}>
        <Card x={510} y={0} w={900} s={trust} col={C.warn} style={{ textAlign: "center" }}>
          <div style={{ fontFamily: SANS, fontSize: 38, fontWeight: 700, color: C.txt }}>Astra didn't trust its own math <span style={{ color: C.warn }}>blindly</span>.</div>
        </Card>
      </div>
      <Pane x={140} y={290} w={1080} h={610} title="sandbox ▸ verify_p27.py" a={pane} dark>
        <div style={{ padding: "26px 34px", fontFamily: MONO, fontSize: 28, lineHeight: "60px" }}>
          {CODE.map(([l, col], i) => {
            const a = t0 + i * 0.85;
            const n = typed(f, a, a + 0.7, l.length);
            const cursor = f >= S(a) && f < S(a + 0.85) && Math.floor(f / 15) % 2 === 0;
            return (
              <div key={i} style={{ color: col, whiteSpace: "pre", height: 60 }}>
                <span style={{ color: C.human, opacity: 0.5, marginRight: 24 }}>{String(i + 1).padStart(2, " ")}</span>
                {l.slice(0, n)}{cursor && <span style={{ background: C.astra, color: C.bg }}> </span>}
              </div>
            );
          })}
        </div>
      </Pane>
      {checks.map(([at, t], i) => (
        <div key={t} style={{ position: "absolute", left: 1280, top: 360 + i * 150 }}>
          <Card x={0} y={0} w={500} s={spr(f, S(at - 0.1))} col={C.astra} origin="left center" style={{ display: "flex", gap: 18, alignItems: "center" }}>
            <div style={{ fontFamily: MONO, color: C.astra, fontSize: 28 }}>▸</div>
            <div style={{ fontFamily: SANS, fontSize: 30, fontWeight: 600, color: C.txt }}>{t}</div>
          </Card>
        </div>
      ))}
    </Shell>
  );
};

/* Scene 14 — residual 0, yet a mismatch */
export const Scene14: React.FC = () => {
  const { f, w } = useScene(14);
  const spr = useSpring();
  const pane = ease(f, S(0.3), S(1.0));
  const run = w("ran");
  const lines = ["$ python verify_p27.py", "  dimensional consistency ....... PASS", "  boundary limits k→0, r→∞ ...... PASS", "  transitions (41/41) ........... PASS"];
  const zero = spr(f, S(w("zero") - 0.15));
  const grader = ease(f, S(w("compared") - 0.3), S(w("compared") + 0.5));
  const mism = f >= S(w("mismatch") - 0.1);
  const flash = mism ? 0.55 + 0.45 * Math.abs(Math.sin((f - S(w("mismatch"))) / 7)) : 0;
  const q = spr(f, S(w("didn") - 0.1));
  return (
    <Shell n={14}>
      <Header kicker={K3} title="Zero-Residual Verification" f={f} />
      <Pane x={140} y={290} w={820} h={520} title="sandbox output" a={pane} dark>
        <div style={{ padding: "26px 30px", fontFamily: MONO, fontSize: 24, lineHeight: "54px", whiteSpace: "pre" }}>
          {lines.map((l, i) => <div key={i} style={{ color: i === 0 ? C.txt : C.ok, opacity: lin(f, S(run - 0.3 + i * 0.6), S(run + i * 0.6)) }}>{l}</div>)}
        </div>
        <div style={{ margin: "10px 30px", padding: "18px 24px", borderRadius: 12, border: `2px solid ${C.ok}`, background: "rgba(16,185,129,0.1)", fontFamily: MONO, fontSize: 32, fontWeight: 800,
          color: C.ok, opacity: Math.min(1, zero * 1.5), transform: `scale(${0.7 + 0.3 * zero})`, boxShadow: `0 0 30px ${C.ok}55`, textAlign: "center" }}>[ALGEBRAIC RESIDUAL: 0]</div>
      </Pane>
      <Pane x={1020} y={290} w={760} h={520} title="official benchmark rubric" a={grader}>
        <div style={{ padding: "34px 40px", fontFamily: MONO, fontSize: 26, color: C.human, lineHeight: "56px" }}>
          <div>problem ............. #27</div>
          <div>submission hash ..... 9f3a…c1</div>
          <div>expected key ........ E_ref(k)</div>
          <div>comparison .......... {mism ? "≠" : "…"}</div>
        </div>
        <div style={{ margin: "0 40px", padding: "18px 24px", borderRadius: 12, border: `2px solid ${C.err}`, background: `rgba(239,68,68,${0.06 + 0.14 * flash})`, fontFamily: MONO, fontSize: 32, fontWeight: 800,
          color: C.err, opacity: mism ? flash : 0, textAlign: "center", boxShadow: `0 0 ${40 * flash}px ${C.err}88` }}>[KEY MISMATCH]</div>
      </Pane>
      <Label x={140} y={860} w={1640} a={q} col={C.warn} size={40} weight={700}>Something didn't add up.</Label>
    </Shell>
  );
};

/* Scene 15 — auditing line by line: laser sweep stops on line 4 */
const AUDIT = ["(1)  S = ∫ d⁴x ℒ", "(2)  δS = 0  ⇒  field equation", "(3)  expand φ to second order in k", "(4)  E(k) = ±½ ∂²φ/∂t² + ω²(k) φ", "(5)  impose boundary conditions", "(6)  final expression"];
export const Scene15: React.FC = () => {
  const { f, w } = useScene(15);
  const spr = useSpring();
  const humans = spr(f, S(w("physicists") - 0.3));
  const pane = ease(f, S(w("pulled") - 0.4), S(w("pulled") + 0.4));
  const sweepStart = S(w("audited") - 0.3), sweepEnd = S(w("notes") + 0.4);
  const sweep = lin(f, sweepStart, sweepEnd);
  const pos = Math.min(sweep * 4.4, 3); // halts on the 4th line (index 3)
  const halted = sweep * 4.4 >= 3;
  const ret = ease(f, sweepStart + (sweepEnd - sweepStart) * (3 / 4.4), sweepStart + (sweepEnd - sweepStart) * (3 / 4.4) + S(0.6));
  return (
    <Shell n={15}>
      <Header kicker={K3} title="Auditing the Discrepancy" f={f} col={C.warn} />
      <Pane x={160} y={290} w={1040} h={600} title="raw logs ▸ p27 derivation vs. handwritten key" a={pane}>
        <div style={{ padding: "30px 40px" }}>
          {AUDIT.map((l, i) => (
            <div key={i} style={{ fontFamily: MONO, fontSize: 30, height: 82, display: "flex", alignItems: "center", color: halted && i === 3 ? C.warn : C.txt, opacity: halted && i !== 3 ? 0.45 : 1 }}>{l}</div>
          ))}
          <div style={{ position: "absolute", left: 20, right: 20, top: 30 + pos * 82 + 38, height: 3, background: C.astra, boxShadow: `0 0 22px ${C.astra}, 0 0 4px #fff`, opacity: sweep > 0 ? 1 : 0 }} />
          {/* amber reticle */}
          <div style={{ position: "absolute", left: 30, top: 30 + 3 * 82 - 6, width: 900, height: 94, opacity: ret, transform: `scale(${1.25 - 0.25 * ret})` }}>
            {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y], k) => (
              <div key={k} style={{ position: "absolute", left: x ? undefined : 0, right: x ? 0 : undefined, top: y ? undefined : 0, bottom: y ? 0 : undefined, width: 40, height: 30,
                borderLeft: !x ? `4px solid ${C.warn}` : undefined, borderRight: x ? `4px solid ${C.warn}` : undefined, borderTop: !y ? `4px solid ${C.warn}` : undefined, borderBottom: y ? `4px solid ${C.warn}` : undefined }} />
            ))}
          </div>
        </div>
      </Pane>
      <div style={{ position: "absolute", left: 1260, top: 330 }}>
        <Card x={0} y={0} w={520} s={humans} col={C.human} origin="left center">
          <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 3, color: C.human }}>AUDIT TEAM</div>
          <div style={{ fontFamily: SANS, fontSize: 32, fontWeight: 700, color: C.txt, marginTop: 8 }}>The benchmark's own authors</div>
        </Card>
      </div>
      <Label x={1260} y={560} w={520} a={ret} col={C.warn} size={34} weight={700} align="left">Line 4.</Label>
      <Label x={1260} y={612} w={520} a={ret} col={C.human} size={26} weight={500} align="left">internally consistent proof, failing the rubric</Label>
    </Shell>
  );
};

/* Scene 16 — the sign flip revealed */
export const Scene16: React.FC = () => {
  const { f, w } = useScene(16);
  const spr = useSpring();
  const zoom = ease(f, S(0.2), S(w("culprit") + 0.3));
  const human = spr(f, S(w("minus") - 0.4));
  const astra = spr(f, S(w("plus") - 0.4));
  const err = spr(f, S(w("subtle") - 0.2));
  const sign = (col: string, s: string, glow: number) => <span style={{ color: col, textShadow: `0 0 ${24 * glow}px ${col}`, fontWeight: 800 }}>{s}</span>;
  return (
    <Shell n={16}>
      <Header kicker={K3} title="The Sign Flip Revealed" f={f} col={C.warn} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 260, height: 520, transform: `scale(${0.88 + 0.12 * zoom})`, transformOrigin: "center center" }}>
        <Card x={180} y={40} w={740} h={420} s={human} col={C.err}>
          <div style={{ fontFamily: MONO, fontSize: 22, letterSpacing: 3, color: C.human }}>OFFICIAL HUMAN KEY</div>
          <div style={{ fontFamily: MONO, fontSize: 62, color: C.txt, marginTop: 70, textAlign: "center" }}>{sign(C.err, "−", human)}½ ∂²φ/∂t²</div>
          <div style={{ fontFamily: SANS, fontSize: 28, color: C.err, marginTop: 70, textAlign: "center" }}>minus sign</div>
        </Card>
        <Card x={1000} y={40} w={740} h={420} s={astra} col={C.ok}>
          <div style={{ fontFamily: MONO, fontSize: 22, letterSpacing: 3, color: C.astra }}>GPT-6 ASTRA</div>
          <div style={{ fontFamily: MONO, fontSize: 62, color: C.txt, marginTop: 70, textAlign: "center" }}>{sign(C.ok, "+", astra)}½ ∂²φ/∂t²</div>
          <div style={{ fontFamily: SANS, fontSize: 28, color: C.ok, marginTop: 70, textAlign: "center" }}>plus sign</div>
        </Card>
      </div>
      <div style={{ position: "absolute", left: 0, top: 840 }}>
        <Card x={410} y={0} w={1100} s={err} col={C.warn} style={{ textAlign: "center" }}>
          <div style={{ fontFamily: SANS, fontSize: 38, fontWeight: 700, color: C.txt }}>The <span style={{ color: C.warn }}>human key</span> had a subtle sign error</div>
        </Card>
      </div>
    </Shell>
  );
};

/* Scene 17 — why one sign changes physics */
export const Scene17: React.FC = () => {
  const { f, w } = useScene(17);
  const spr = useSpring();
  const axes = ease(f, S(0.3), S(1.2));
  const stable = lin(f, S(w("stable") - 0.5), S(w("stable") + 1.8));
  const run = lin(f, S(w("runaway") - 0.5), S(w("runaway") + 1.5));
  const card = spr(f, S(w("explosion") + 0.2));
  const X0 = 160, Y0 = 560, W = 1600;
  const pts = (fn: (t: number) => number, p: number) => Array.from({ length: Math.max(2, Math.floor(200 * p)) }, (_, i) => { const t = i / 199; return `${X0 + t * W},${Y0 - fn(t)}`; }).join(" ");
  const osc = (t: number) => 110 * Math.sin(t * 26);
  const boom = (t: number) => 14 * Math.exp(t * 3) * Math.sin(t * 26 + 0.6);
  return (
    <Shell n={17}>
      <Header kicker={K3} title="Why One Sign Changes Physics" f={f} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <line x1={X0} y1={Y0} x2={X0 + W * axes} y2={Y0} stroke={C.human} strokeOpacity={0.6} strokeWidth={2} />
        <line x1={X0} y1={Y0 - 320} x2={X0} y2={Y0 + 160} stroke={C.human} strokeOpacity={0.6 * axes} strokeWidth={2} />
        <text x={X0 + W} y={Y0 + 36} textAnchor="end" fontFamily={MONO} fontSize={22} fill={C.human} opacity={axes}>time →</text>
        <polyline points={pts(osc, stable)} fill="none" stroke={C.ok} strokeWidth={6} style={{ filter: `drop-shadow(0 0 10px ${C.ok})` }} />
        <polyline points={pts(boom, run)} fill="none" stroke={C.err} strokeWidth={6} style={{ filter: `drop-shadow(0 0 10px ${C.err})` }} opacity={run > 0 ? 1 : 0} />
      </svg>
      <Label x={X0 + 20} y={Y0 + 150} w={600} a={ease(f, S(w("stable")), S(w("stable") + 0.6))} col={C.ok} size={30} align="left">+  stable, oscillating wave</Label>
      <Label x={X0 + 20} y={250} w={600} a={ease(f, S(w("runaway")), S(w("runaway") + 0.6))} col={C.err} size={30} align="left">−  unphysical runaway</Label>
      <div style={{ position: "absolute", left: 0, top: 820 }}>
        <Card x={470} y={0} w={980} s={card} col={C.err} style={{ textAlign: "center" }}>
          <div style={{ fontFamily: SANS, fontSize: 40, fontWeight: 700, color: C.txt }}>Flipped Sign = <span style={{ color: C.err }}>Unphysical Result</span></div>
        </Card>
      </div>
    </Shell>
  );
};

/* Scene 18 — all six re-checked: 5 human key errors, 1 AI error */
export const Scene18: React.FC = () => {
  const { f, w } = useScene(18);
  const spr = useSpring();
  const appear = S(w("re-checked") - 0.4);
  const sort = ease(f, S(w("only") - 0.3), S(w("only") + 1.4));
  const one = spr(f, S(w("actual") - 0.1));
  const five = spr(f, S(w("five") - 0.1));
  return (
    <Shell n={18}>
      <Header kicker={K3} title="Auditing All Six Flagged Problems" f={f} />
      {FLAGGED.map((n, i) => {
        const s = spr(f, appear + i * 7);
        const isAI = n === 41;
        const x0 = 420 + i * 216, y0 = 430;
        const k = isAI ? 0 : FLAGGED.filter((m) => m !== 41).indexOf(n);
        const x1 = isAI ? 1450 : 270 + k * 150, y1 = 640;
        const col = isAI ? C.err : mix(C.err, C.warn, sort);
        return <Node key={n} x={x0 + (x1 - x0) * sort} y={y0 + (y1 - y0) * sort} label={`#${n}`} col={col} s={s} size={isAI ? 140 : 124 - 10 * sort} />;
      })}
      <Card x={170} y={760} w={900} s={five} col={C.warn} origin="left center">
        <div style={{ fontFamily: MONO, fontSize: 60, fontWeight: 800, color: C.warn }}>5</div>
        <div style={{ fontFamily: SANS, fontSize: 32, fontWeight: 700, color: C.txt }}>Human Answer-Key Errors Found</div>
      </Card>
      <Card x={1220} y={760} w={480} s={one} col={C.err} origin="left center">
        <div style={{ fontFamily: MONO, fontSize: 60, fontWeight: 800, color: C.err }}>1</div>
        <div style={{ fontFamily: SANS, fontSize: 32, fontWeight: 700, color: C.txt }}>Genuine AI Error</div>
      </Card>
    </Shell>
  );
};
