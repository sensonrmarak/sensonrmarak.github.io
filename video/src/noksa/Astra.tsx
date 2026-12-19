import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// ---------- design tokens ----------
export const ASTRA_FPS = 60;
export const ASTRA_FRAMES = 65 * ASTRA_FPS;
const BG = "#070B14";
const GRID = "#1E293B";
const TXT = "#F8FAFC";
const CY = "#38BDF8";
const GR = "#94A3B8";
const RED = "#EF4444";
const EM = "#10B981";
const SANS = "Inter, 'Inter Display', sans-serif";
const MONO = "'JetBrains Mono', monospace";

const S = (sec: number) => Math.round(sec * ASTRA_FPS);
const EASE = Easing.bezier(0.22, 1, 0.36, 1);
const ease = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const lin = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const useSpr = () => {
  const { fps } = useVideoConfig();
  return (f: number, start: number) =>
    spring({ frame: f - start, fps, config: { damping: 14, stiffness: 120, mass: 0.8 } });
};
const mix = (a: string, b: string, t: number) => {
  const h = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const [x, y] = [h(a), h(b)];
  const k = Math.max(0, Math.min(1, t));
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(",")})`;
};

// scene window helper: fade in at start, fade out at end (seconds, global)
const sceneOpacity = (f: number, a: number, b: number, fin = 0.4, fout = 0.4) =>
  Math.min(ease(f, S(a), S(a + fin)), 1 - ease(f, S(b - fout), S(b)));

// ---------- background ----------
const SYMBOLS = ["∑", "∫", "∂", "∇", "ħ", "π", "λ", "Ψ", "∞", "μ₀", "ε₀", "Δ", "φ", "∮", "Ω", "√", "≈", "θ", "α", "β"];
const Background: React.FC = () => {
  const f = useCurrentFrame();
  const endFade = 1 - ease(f, S(59), S(60.5)); // still background for end-card hold
  return (
    <AbsoluteFill style={{ background: BG }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="g" width={50} height={50} patternUnits="userSpaceOnUse">
            <path d="M50 0H0V50" fill="none" stroke={GRID} strokeWidth={1.2} />
          </pattern>
          <radialGradient id="vig" cx="50%" cy="50%" r="70%">
            <stop offset="55%" stopColor={BG} stopOpacity={0} />
            <stop offset="100%" stopColor={BG} stopOpacity={0.85} />
          </radialGradient>
        </defs>
        <rect width={1920} height={1080} fill="url(#g)" opacity={0.45} />
        <rect width={1920} height={1080} fill="url(#vig)" />
      </svg>
      {SYMBOLS.map((s, i) => {
        const depth = 0.35 + ((i * 37) % 10) / 15; // parallax layers
        const x0 = (i * 211 + 90) % 1920;
        const y0 = (i * 137 + 60) % 1080;
        const t = f / ASTRA_FPS;
        const x = (((x0 + t * 6 * depth) % 2000) + 2000) % 2000 - 40;
        const y = y0 + Math.sin(t * 0.25 * depth + i) * 30 * depth - t * 3 * depth;
        const yy = ((y % 1160) + 1160) % 1160 - 40;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: yy,
              fontFamily: MONO,
              fontSize: 26 + depth * 34,
              color: CY,
              opacity: (0.035 + depth * 0.04) * endFade,
              filter: `blur(${(1.2 - depth) * 2}px)`,
            }}
          >
            {s}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- shared pieces ----------
const Glass: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div
    style={{
      background: "rgba(148,163,184,0.08)",
      border: "1px solid rgba(248,250,252,0.14)",
      backdropFilter: "blur(14px)",
      borderRadius: 18,
      boxShadow: "0 20px 60px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.06)",
      ...style,
    }}
  >
    {children}
  </div>
);

const Ring: React.FC<{ pct: number; color: string; r: number; glow?: number }> = ({ pct, color, r, glow = 0.6 }) => {
  const c = 2 * Math.PI * r;
  return (
    <svg width={r * 2 + 60} height={r * 2 + 60} style={{ overflow: "visible" }}>
      <g transform={`translate(${r + 30},${r + 30}) rotate(-90)`}>
        <circle r={r} fill="none" stroke={GRID} strokeWidth={22} />
        <circle
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={22}
          strokeLinecap="round"
          strokeDasharray={`${c * pct} ${c}`}
          style={{ filter: `drop-shadow(0 0 ${14 * glow}px ${color})` }}
        />
      </g>
    </svg>
  );
};

// ---------- Scene 1: hook ----------
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const spr = useSpr();
  const lineW = ease(f, 0, S(0.8)) * 1100;
  const up = ease(f, S(0.7), S(1.6));
  const badge = spr(f, S(3.0));
  const push = ease(f, S(6.2), S(7.0), 1, 1.15);
  const out = 1 - ease(f, S(6.2), S(7.0));
  return (
    <AbsoluteFill style={{ opacity: out, transform: `scale(${push})` }}>
      <div
        style={{
          position: "absolute",
          left: 960 - lineW / 2,
          top: 539,
          width: lineW,
          height: 3,
          background: `linear-gradient(90deg, transparent, ${CY} 15%, ${CY} 85%, transparent)`,
          boxShadow: `0 0 24px ${CY}, 0 0 60px ${CY}`,
        }}
      />
      <div style={{ position: "absolute", left: 0, right: 0, top: 410, height: 115, overflow: "hidden", textAlign: "center" }}>
        <div style={{ transform: `translateY(${(1 - up) * 120}px)`, fontFamily: SANS, fontWeight: 800, fontSize: 92, color: TXT, letterSpacing: -2 }}>
          When AI Corrected
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 556, height: 115, overflow: "hidden", textAlign: "center" }}>
        <div style={{ transform: `translateY(${(up - 1) * 120}px)`, fontFamily: SANS, fontWeight: 800, fontSize: 92, color: CY, letterSpacing: -2 }}>
          Top Physicists
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 735, display: "flex", justifyContent: "center" }}>
        <Glass style={{ borderRadius: 999, padding: "16px 38px", transform: `scale(${badge})`, opacity: Math.min(1, badge * 1.5) }}>
          <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, color: TXT }}>
            The <span style={{ color: CY }}>GPT-6 Astra</span> Benchmark Discovery
          </span>
        </Glass>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scene 2: TheoPhysEval ----------
const BADGES = ["50 Unpublished Problems", "Research-Level Theoretical Physics", "Written & Graded by Domain Experts"];
const BADGE_Y = [300, 500, 700];
const Scene2: React.FC = () => {
  const f = useCurrentFrame() - S(7);
  const spr = useSpr();
  const op = sceneOpacity(f + S(7), 7, 15.2, 0.5, 0.6);
  return (
    <AbsoluteFill style={{ opacity: op }}>
      {/* document stack */}
      <div style={{ position: "absolute", left: 180, top: 230, width: 520, height: 560, perspective: 1400 }}>
        {[0, 1, 2, 3, 4].map((i) => {
          const s = spr(f, S(0.3) + i * S(0.12));
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 70 + i * 16,
                top: 40 - i * 18,
                width: 340,
                height: 440,
                borderRadius: 14,
                background: i === 4 ? "linear-gradient(160deg,#1A2436,#111827)" : "#0F172A",
                border: `1px solid ${i === 4 ? "rgba(56,189,248,0.55)" : "rgba(148,163,184,0.25)"}`,
                boxShadow: "0 24px 50px rgba(0,0,0,0.5)",
                transform: `rotateY(24deg) rotateX(10deg) translateY(${(1 - s) * 160}px)`,
                opacity: Math.min(1, s * 1.4),
                padding: 30,
                boxSizing: "border-box",
              }}
            >
              {i === 4 &&
                [0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
                  <div key={k} style={{ height: 8, borderRadius: 4, marginBottom: 26, width: `${[90, 70, 82, 55, 88, 64, 76, 40][k]}%`, background: k % 3 === 0 ? "rgba(56,189,248,0.45)" : "rgba(148,163,184,0.3)" }} />
                ))}
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 36, color: TXT, opacity: ease(f, S(1.0), S(1.6)) }}>
          TheoPhysEval <span style={{ color: GR, fontWeight: 500 }}>Benchmark</span>
        </div>
      </div>
      {/* connectors */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {BADGE_Y.map((y, i) => {
          const t0 = S(1.2 + i * 1.2);
          const draw = ease(f, t0, t0 + S(0.6));
          const d = `M 640 470 C 760 470, 780 ${y + 50}, 900 ${y + 50}`;
          return (
            <path
              key={i}
              d={d}
              fill="none"
              stroke={CY}
              strokeWidth={2}
              pathLength={1}
              strokeDasharray={`${draw} 1`}
              opacity={0.35 + 0.35 * Math.sin((f - t0) / 14 + i) ** 2}
              style={{ filter: `drop-shadow(0 0 6px ${CY})` }}
            />
          );
        })}
        <circle cx={640} cy={470} r={7} fill={CY} opacity={ease(f, S(1.1), S(1.4))} />
      </svg>
      {BADGES.map((b, i) => {
        const s = spr(f, S(1.4 + i * 1.2));
        return (
          <div key={b} style={{ position: "absolute", left: 900, top: BADGE_Y[i], transform: `scale(${s})`, transformOrigin: "left center", opacity: Math.min(1, s * 1.5) }}>
            <Glass style={{ display: "flex", alignItems: "center", gap: 26, padding: "22px 36px", width: 920, boxSizing: "border-box" }}>
              <div style={{ width: 56, height: 56, borderRadius: 28, border: `2px solid ${CY}`, color: CY, fontFamily: MONO, fontSize: 26, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {i + 1}
              </div>
              <div style={{ fontFamily: SANS, fontSize: 38, fontWeight: 600, color: TXT }}>{b}</div>
            </Glass>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Scene 3 & 7: grading ring + nodes ----------
const NODES = ["#12", "#19", "#27", "#34", "#41", "#48"];
const RING_C = { x: 560, y: 450 };
const RING_R = 190;
const ROW_Y = 790;
const nodeX = (i: number) => 260 + i * 120;
export const NODE27 = { x: nodeX(2), y: ROW_Y };

const Scene3: React.FC = () => {
  const g = useCurrentFrame();
  const f = g - S(15);
  const spr = useSpr();
  const wipe = ease(f, 0, S(0.7));
  const pct = ease(f, S(0.9), S(3.2)) * 0.88;
  const zoom = ease(g, S(22.2), S(23.1));
  const sc = 1 + zoom * 7;
  const out = 1 - ease(g, S(22.6), S(23.1));
  const flagged = NODES.filter((_, i) => f > S(3.8 + i * 0.18) + S(0.6)).length;
  return (
    <AbsoluteFill
      style={{
        clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)`,
        transform: `scale(${sc})`,
        transformOrigin: `${NODE27.x}px ${NODE27.y}px`,
        opacity: out,
      }}
    >
      <div style={{ position: "absolute", left: 0, right: 0, top: 110, textAlign: "center", fontFamily: SANS, fontSize: 52, fontWeight: 700, color: TXT }}>
        Initial Automated Grading
      </div>
      <div style={{ position: "absolute", left: 960, top: 230, width: 2, height: 700, background: "rgba(148,163,184,0.18)" }} />
      <div style={{ position: "absolute", left: RING_C.x - RING_R - 30, top: RING_C.y - RING_R - 30 }}>
        <Ring pct={pct} color={CY} r={RING_R} />
      </div>
      <div style={{ position: "absolute", left: RING_C.x - 150, width: 300, top: RING_C.y - 62, textAlign: "center" }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 84, color: TXT, lineHeight: 1 }}>{Math.round(pct * 100)}%</div>
        <div style={{ fontFamily: MONO, fontSize: 30, color: GR, marginTop: 10 }}>{Math.round(pct * 50)}/50</div>
      </div>
      {NODES.map((n, i) => {
        const t0 = S(3.8 + i * 0.18);
        const ang = (-90 + 360 * (0.885 + i * 0.019)) * (Math.PI / 180);
        const sx = RING_C.x + Math.cos(ang) * RING_R;
        const sy = RING_C.y + Math.sin(ang) * RING_R;
        const pop = spr(f, t0 - S(0.35));
        const k = ease(f, t0, t0 + S(0.9));
        const x = sx + (nodeX(i) - sx) * k;
        const y = sy + (ROW_Y - sy) * k - Math.sin(k * Math.PI) * 60;
        const col = mix(CY, RED, ease(f, t0 + S(0.3), t0 + S(0.8)));
        return (
          <div
            key={n}
            style={{
              position: "absolute",
              left: x - 46,
              top: y - 46,
              width: 92,
              height: 92,
              borderRadius: 46,
              background: BG,
              border: `3px solid ${col}`,
              boxShadow: `0 0 20px ${col}`,
              color: col,
              fontFamily: MONO,
              fontWeight: 700,
              fontSize: 26,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${pop})`,
            }}
          >
            {n}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: nodeX(0) - 60, width: nodeX(5) - nodeX(0) + 120, top: ROW_Y + 72, textAlign: "center", fontFamily: SANS, fontSize: 34, fontWeight: 600, color: RED, opacity: ease(f, S(5.4), S(6.0)) }}>
        6 “Failed” Solutions Flagged
      </div>
      {/* right half: stats */}
      {[
        ["Problems", "50", TXT, 1.0],
        ["Auto-graded correct", String(Math.round(pct * 50)), CY, 1.3],
        ["Flagged as wrong", String(flagged), RED, 1.6],
      ].map(([label, val, col, t], i) => {
        const s = spr(f, S(t as number));
        return (
          <div key={label as string} style={{ position: "absolute", left: 1080, top: 290 + i * 190, transform: `translateX(${(1 - s) * 80}px)`, opacity: Math.min(1, s * 1.4) }}>
            <Glass style={{ width: 700, height: 150, boxSizing: "border-box", padding: "0 44px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ fontFamily: SANS, fontSize: 36, fontWeight: 500, color: GR }}>{label}</div>
              <div style={{ fontFamily: MONO, fontSize: 64, fontWeight: 700, color: col as string }}>{val}</div>
            </Glass>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Scenes 4 + 5: verification workspace ----------
const sup = (s: string) => <sup style={{ fontSize: "0.62em" }}>{s}</sup>;
const sub = (s: string) => <sub style={{ fontSize: "0.62em" }}>{s}</sub>;
const EQ: React.ReactNode[] = [
  <>∇ × B = μ₀J + μ₀ε₀ ∂E/∂t</>,
  <>∂{sub("μ")}F{sup("μν")} = μ₀ J{sup("ν")}</>,
  <>T{sup("μν")} = F{sup("μα")}F{sup("ν")}{sub("α")} − ¼ g{sup("μν")}F{sub("αβ")}F{sup("αβ")}</>,
  <>∫ T{sup("00")} d³x = ∫ [ <span data-term>+½ ∂²φ/∂t²</span> · φ + ½(∇φ)² ] d³x</>,
  <>∮ T{sup("μν")} n{sub("ν")} dS = 0 ⇒ E conserved</>,
];
type Tok = [string, string];
const CODE: Tok[][] = [
  [["import ", CY], ["sympy ", TXT], ["as ", CY], ["sp", TXT]],
  [["from ", CY], ["astra.physics ", TXT], ["import ", CY], ["verify_tensor_sign", EM]],
  [],
  [["phi, t, x ", TXT], ["= ", GR], ["sp.symbols(", TXT], ["'phi t x'", "#FBBF24"], [")", TXT]],
  [["deriv ", TXT], ["= ", GR], ["derive(", TXT], ["problem", TXT], ["=", GR], ["27", "#FBBF24"], [")", TXT]],
  [["# check every sign, line by line", GR]],
  [["residual ", TXT], ["= ", GR], ["verify_tensor_sign(", EM], ["deriv", TXT], [")", EM]],
  [["assert ", CY], ["residual == ", TXT], ["0", "#FBBF24"]],
  [],
  [["$ python verify_27.py", GR]],
];
const CODE_LEN = CODE.reduce((a, l) => a + l.reduce((b, t) => b + t[0].length, 0) + 1, 0);

const Workspace: React.FC = () => {
  const g = useCurrentFrame();
  const f = g - S(23);
  const spr = useSpr();
  // entrance: expand out of node #27
  const open = ease(g, S(23.0), S(23.9));
  const inOp = ease(g, S(23.0), S(23.4));
  // scene 5 morph (33s): python pane slides off, derivation centres + scales 1.3
  const m = ease(g, S(33.0), S(34.0));
  // scene 6 transition: zoom-out
  const exit = ease(g, S(42.6), S(43.4));
  const pane = (title: string, extra: React.CSSProperties, children: React.ReactNode) => (
    <div
      style={{
        position: "absolute",
        borderRadius: 18,
        background: "rgba(15,23,42,0.82)",
        border: "1px solid rgba(148,163,184,0.22)",
        boxShadow: "0 30px 80px rgba(0,0,0,0.45)",
        overflow: "hidden",
        ...extra,
      }}
    >
      <div style={{ height: 58, display: "flex", alignItems: "center", gap: 12, padding: "0 26px", borderBottom: "1px solid rgba(148,163,184,0.16)", fontFamily: SANS, fontWeight: 600, fontSize: 24, color: GR }}>
        {["#EF4444", "#FBBF24", "#10B981"].map((c) => (
          <div key={c} style={{ width: 13, height: 13, borderRadius: 7, background: c, opacity: 0.75 }} />
        ))}
        <span style={{ marginLeft: 12 }}>{title}</span>
      </div>
      {children}
    </div>
  );

  // equations typing
  const eqLine = (i: number) => ease(f, S(1.0 + i * 1.2), S(1.0 + i * 1.2 + 1.0));
  // code typing
  const typed = Math.floor(lin(f, S(1.4), S(7.2)) * CODE_LEN);
  let budget = typed;
  const pass = spr(f, S(8.0));

  // scene 5 elements
  const g5 = g - S(33);
  const laserY = interpolate(g5, [S(1.2), S(2.6)], [0, 3], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const laserOn = lin(g5, S(1.1), S(1.3)) * (1 - lin(g5, S(3.4), S(3.9)));
  const hit = lin(g5, S(2.6), S(2.75));
  const boxA = spr(g5, S(3.3));
  const boxB = spr(g5, S(3.8));
  const arrow = ease(g5, S(4.5), S(5.3));
  const label = ease(g5, S(5.1), S(5.7));

  const LINE_H = 62;
  const EQ_TOP = 92;
  // left pane geometry: scene4 box -> scene5 box
  const L4 = { left: 100, top: 150, w: 860, h: 440 };
  const L5 = { left: 960 - (860 * 1.3) / 2, top: 110, w: 860, h: 440 };
  const lp = {
    left: L4.left + (L5.left - L4.left) * m,
    top: L4.top + (L5.top - L4.top) * m,
  };
  const lsc = 1 + 0.3 * m;
  // scene 5: the pane gets shorter so callouts fit underneath
  const ph = L4.h;

  return (
    <AbsoluteFill
      style={{
        opacity: inOp * (1 - exit),
        transform: `scale(${(0.15 + 0.85 * open) * (1 - 0.35 * exit)})`,
        transformOrigin: `${NODE27.x + (960 - NODE27.x) * open}px ${NODE27.y + (540 - NODE27.y) * open}px`,
      }}
    >
      <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 40, color: TXT, opacity: 1 - m }}>
        Problem <span style={{ color: RED, fontFamily: MONO }}>#27</span> · Astra’s Verification Engine
      </div>
      {/* LEFT pane */}
      <div style={{ position: "absolute", left: lp.left, top: lp.top, transform: `scale(${lsc})`, transformOrigin: "0 0" }}>
        {pane(
          "Literature & Symbolic Math",
          { left: 0, top: 0, width: L4.w, height: ph },
          <div style={{ position: "absolute", left: 34, top: EQ_TOP - 12 }}>
            {EQ.map((e, i) => (
              <div
                key={i}
                style={{
                  height: LINE_H,
                  display: "flex",
                  alignItems: "center",
                  fontFamily: MONO,
                  fontSize: 25,
                  color: TXT,
                  whiteSpace: "nowrap",
                  clipPath: `inset(0 ${(1 - eqLine(i)) * 100}% 0 0)`,
                  position: "relative",
                }}
              >
                <span style={{ color: GR, width: 36, fontSize: 18 }}>{i + 1}</span>
                {i === 3 ? (
                  <span style={{ position: "relative" }}>
                    {e}
                  </span>
                ) : (
                  e
                )}
              </div>
            ))}
          </div>
        )}
        {/* highlight band on line 4 */}
        <div style={{ position: "absolute", left: 10, top: EQ_TOP - 12 + 3 * LINE_H + 4, width: L4.w - 20, height: LINE_H - 8, borderRadius: 8, background: `rgba(239,68,68,${0.16 * hit})`, border: `1.5px solid rgba(239,68,68,${0.8 * hit})` }} />
        {/* laser */}
        <div
          style={{
            position: "absolute",
            left: 0,
            width: L4.w,
            top: EQ_TOP - 12 + laserY * LINE_H + LINE_H / 2,
            height: 3,
            opacity: laserOn,
            background: `linear-gradient(90deg, transparent, ${CY}, transparent)`,
            boxShadow: `0 0 18px ${CY}, 0 0 40px ${CY}`,
          }}
        />
      </div>
      {/* RIGHT pane: python sandbox */}
      <div style={{ position: "absolute", left: 1000 + m * 1000, top: 150, opacity: 1 - m }}>
        {pane(
          "Autonomous Python Sandbox",
          { left: 0, top: 0, width: 820, height: 760, background: "rgba(2,6,15,0.92)" },
          <div style={{ padding: "26px 30px", fontFamily: MONO, fontSize: 23, lineHeight: "44px" }}>
            {CODE.map((line, li) => {
              const out: React.ReactNode[] = [];
              line.forEach(([txt, col], ti) => {
                const n = Math.max(0, Math.min(txt.length, budget));
                budget -= txt.length;
                if (n > 0) out.push(<span key={ti} style={{ color: col }}>{txt.slice(0, n)}</span>);
              });
              budget -= 1;
              return (
                <div key={li} style={{ height: 44, whiteSpace: "pre" }}>
                  <span style={{ color: "#334155", display: "inline-block", width: 40 }}>{li + 1}</span>
                  {out}
                </div>
              );
            })}
            <div
              style={{
                marginTop: 18,
                display: "inline-block",
                padding: "10px 22px",
                borderRadius: 10,
                border: `2px solid ${EM}`,
                color: EM,
                fontWeight: 800,
                fontSize: 30,
                background: "rgba(16,185,129,0.12)",
                boxShadow: `0 0 ${30 * pass}px ${EM}`,
                transform: `scale(${pass})`,
                transformOrigin: "left center",
                opacity: Math.min(1, pass * 1.5),
              }}
            >
              [PASS: CONSISTENT]
            </div>
          </div>
        )}
      </div>
      {/* scene 5 callouts */}
      <div style={{ position: "absolute", left: 110, top: 720, width: 600, transform: `scale(${boxA})`, transformOrigin: "50% 0", opacity: Math.min(1, boxA * 1.5) }}>
        <Glass style={{ padding: "22px 30px", border: `1.5px solid ${RED}`, height: 190, boxSizing: "border-box" }}>
          <div style={{ fontFamily: SANS, fontSize: 26, fontWeight: 600, color: GR }}>Box A · Human Answer Key</div>
          <div style={{ marginTop: 22, fontFamily: MONO, fontSize: 52, fontWeight: 700, color: RED, background: "rgba(239,68,68,0.14)", borderRadius: 10, display: "inline-block", padding: "4px 18px" }}>− ½ ∂²φ/∂t²</div>
        </Glass>
      </div>
      <div style={{ position: "absolute", left: 1210, top: 720, width: 600, transform: `scale(${boxB})`, transformOrigin: "50% 0", opacity: Math.min(1, boxB * 1.5) }}>
        <Glass style={{ padding: "22px 30px", border: `1.5px solid ${EM}`, height: 190, boxSizing: "border-box" }}>
          <div style={{ fontFamily: SANS, fontSize: 26, fontWeight: 600, color: CY }}>Box B · Astra Derivation</div>
          <div style={{ marginTop: 22, fontFamily: MONO, fontSize: 52, fontWeight: 700, color: EM, background: "rgba(16,185,129,0.14)", borderRadius: 10, display: "inline-block", padding: "4px 18px" }}>+ ½ ∂²φ/∂t²</div>
        </Glass>
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <marker id="ah" markerWidth="10" markerHeight="10" refX="7" refY="5" orient="auto">
            <path d="M0 0 L10 5 L0 10 z" fill={TXT} />
          </marker>
        </defs>
        <path d="M 730 865 L 1188 865" stroke={TXT} strokeWidth={3} fill="none" pathLength={1} strokeDasharray={`${arrow} 1`} markerEnd={arrow > 0.97 ? "url(#ah)" : undefined} />
      </svg>
      <div style={{ position: "absolute", left: 730, width: 460, top: 775, textAlign: "center", fontFamily: SANS, fontSize: 28, fontWeight: 700, color: TXT, lineHeight: 1.2, opacity: label }}>
        Subtle Sign Flip
        <br />
        <span style={{ color: GR, fontWeight: 500, fontSize: 24 }}>in Original Key</span>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scene 6: peer review ----------
const STEPS = ["Physicists Re-Check Original Proofs", "5 Key Errors Confirmed", "Benchmark Answer Key Updated"];
const STEP_X = [380, 960, 1540];
const Scene6: React.FC = () => {
  const g = useCurrentFrame();
  const f = g - S(43);
  const spr = useSpr();
  const zin = ease(g, S(43.0), S(43.8));
  const out = 1 - ease(g, S(50.6), S(51.2));
  const lightT = [0.5, 3.0, 5.5].map(S);
  return (
    <AbsoluteFill style={{ opacity: zin * out, transform: `scale(${1.25 - 0.25 * zin})` }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 110, textAlign: "center", fontFamily: SANS, fontSize: 50, fontWeight: 700, color: TXT }}>
        Human Peer Review
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <line x1={STEP_X[0]} y1={330} x2={STEP_X[2]} y2={330} stroke={GRID} strokeWidth={6} strokeLinecap="round" />
        <line
          x1={STEP_X[0]}
          y1={330}
          x2={STEP_X[0] + (STEP_X[2] - STEP_X[0]) * ease(f, lightT[0], lightT[2])}
          y2={330}
          stroke={EM}
          strokeWidth={6}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 8px ${EM})` }}
        />
      </svg>
      {STEPS.map((s, i) => {
        const on = ease(f, lightT[i], lightT[i] + S(0.5));
        const pop = spr(f, lightT[i]);
        const col = mix("#334155", EM, on);
        return (
          <React.Fragment key={s}>
            <div
              style={{
                position: "absolute",
                left: STEP_X[i] - 50,
                top: 280,
                width: 100,
                height: 100,
                borderRadius: 50,
                background: BG,
                border: `4px solid ${col}`,
                boxShadow: `0 0 ${30 * on}px ${EM}`,
                transform: `scale(${0.85 + 0.15 * pop})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: MONO,
                fontSize: 38,
                fontWeight: 800,
                color: mix(GR, EM, on),
              }}
            >
              {i + 1}
            </div>
            <div style={{ position: "absolute", left: STEP_X[i] - 210, width: 420, top: 410, textAlign: "center", fontFamily: SANS, fontSize: 32, fontWeight: 600, lineHeight: 1.25, color: mix(GR, TXT, on), opacity: 0.4 + 0.6 * on }}>
              {s}
            </div>
          </React.Fragment>
        );
      })}
      {/* six nodes: five flip green */}
      {NODES.map((n, i) => {
        const stay = n === "#41";
        const t0 = S(3.2) + (i > 4 ? 4 : i) * S(0.3);
        const flip = stay ? 0 : ease(f, t0, t0 + S(0.8));
        const deg = flip * 180;
        const face = deg > 90;
        const col = face ? EM : RED;
        const x = 960 + (i - 2.5) * 190;
        return (
          <div key={n} style={{ position: "absolute", left: x - 60, top: 680, width: 120, height: 120, perspective: 800 }}>
            <div
              style={{
                width: 120,
                height: 120,
                borderRadius: 60,
                border: `4px solid ${col}`,
                background: BG,
                boxShadow: `0 0 22px ${col}`,
                transform: `rotateY(${face ? deg - 180 : deg}deg)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "column",
                fontFamily: MONO,
                fontWeight: 700,
                color: col,
                fontSize: 28,
              }}
            >
              {n}
              <span style={{ fontSize: 26, marginTop: 2 }}>{face ? "✓" : "✕"}</span>
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 850, textAlign: "center", fontFamily: SANS, fontSize: 30, fontWeight: 500, color: GR, opacity: ease(f, S(5.0), S(5.6)) }}>
        <span style={{ color: EM, fontWeight: 700 }}>5 of 6</span> were key errors, not Astra’s
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scene 7: revised score ----------
const Scene7: React.FC = () => {
  const g = useCurrentFrame();
  const f = g - S(51);
  const spr = useSpr();
  const zin = ease(g, S(51.0), S(51.7));
  const retract = ease(g, S(59.0), S(59.8));
  const k = ease(f, S(1.0), S(3.6));
  const pct = 0.88 + 0.1 * k;
  const col = mix(CY, EM, ease(f, S(1.5), S(3.6)));
  const shock = lin(f, S(3.6), S(5.0));
  const sub = spr(f, S(4.4));
  const R = 210;
  return (
    <AbsoluteFill style={{ opacity: zin * (1 - retract), transform: `scale(${(0.9 + 0.1 * zin) * (1 - 0.6 * retract)})` }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 110, textAlign: "center", fontFamily: SANS, fontSize: 50, fontWeight: 700, color: TXT }}>
        Revised Score
      </div>
      <div
        style={{
          position: "absolute",
          left: 960 - R * (1 + shock * 0.9),
          top: 500 - R * (1 + shock * 0.9),
          width: R * 2 * (1 + shock * 0.9),
          height: R * 2 * (1 + shock * 0.9),
          borderRadius: "50%",
          border: `3px solid ${EM}`,
          opacity: shock > 0 ? (1 - shock) * 0.7 : 0,
        }}
      />
      <div style={{ position: "absolute", left: 960 - R - 30, top: 500 - R - 30 }}>
        <Ring pct={pct} color={col} r={R} glow={0.6 + ease(f, S(3.3), S(3.8)) * 0.8} />
      </div>
      <div style={{ position: "absolute", left: 760, width: 400, top: 500 - 70, textAlign: "center" }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 96, color: TXT, lineHeight: 1 }}>{Math.round(pct * 100)}%</div>
        <div style={{ fontFamily: MONO, fontSize: 32, color: col, marginTop: 10 }}>{Math.round(pct * 50)}/50</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 830, textAlign: "center", opacity: Math.min(1, sub * 1.4), transform: `translateY(${(1 - sub) * 30}px)` }}>
        <span style={{ fontFamily: SANS, fontSize: 44, fontWeight: 600, color: TXT }}>
          From Grading Failure to <span style={{ color: EM }}>Near-Perfect Accuracy</span>
        </span>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scene 8: end card ----------
const Scene8: React.FC = () => {
  const g = useCurrentFrame();
  const a = ease(g, S(59.6), S(60.6));
  const b = ease(g, S(60.0), S(61.0));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 64, color: TXT, opacity: a, transform: `translateY(${(1 - a) * 24}px)`, letterSpacing: -1 }}>
        AI Isn’t Just Solving Problems—
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 64, color: CY, opacity: b, transform: `translateY(${(1 - b) * 24}px)`, marginTop: 18, letterSpacing: -1 }}>
        It’s Auditing Human Science.
      </div>
    </AbsoluteFill>
  );
};

const Wordmark: React.FC = () => {
  const g = useCurrentFrame();
  const op = ease(g, S(1.0), S(2.0)) * 0.85;
  return (
    <div style={{ position: "absolute", right: 100, bottom: 60, display: "flex", alignItems: "center", gap: 12, opacity: op }}>
      <div style={{ width: 30, height: 30, borderRadius: 8, border: `2px solid ${CY}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 18, color: CY }}>N</div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 20, letterSpacing: 3, color: TXT }}>
        NOKSA <span style={{ color: GR, fontWeight: 500 }}>EXPLAINS</span>
      </div>
    </div>
  );
};

const Show: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const g = useCurrentFrame();
  if (g < S(from) || g >= S(to)) return null;
  return <>{children}</>;
};

export const AstraExplainer: React.FC = () => {
  const g = useCurrentFrame();
  const black = ease(g, S(64.0), S(65.0) - 1);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Background />
      <Show from={0} to={7.05}><Scene1 /></Show>
      <Show from={7} to={15.3}><Scene2 /></Show>
      <Show from={14.6} to={23.2}><Scene3 /></Show>
      <Show from={23} to={43.5}><Workspace /></Show>
      <Show from={42.9} to={51.3}><Scene6 /></Show>
      <Show from={51} to={60}><Scene7 /></Show>
      <Show from={59.4} to={65}><Scene8 /></Show>
      <Wordmark />
      <AbsoluteFill style={{ background: "#000", opacity: black }} />
      <Audio src={staticFile("noksa/astra_mix.wav")} />
    </AbsoluteFill>
  );
};
