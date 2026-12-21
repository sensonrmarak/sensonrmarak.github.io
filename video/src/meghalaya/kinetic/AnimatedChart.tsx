import React from "react";
import { CARD, EMERALD, INK, OCHRE, RUST, SAGE, SANS, SERIF, WATER, YELLOW, clamp01, lerp, ramp, rnd, useT } from "./motion";
import { HighlighterSweep } from "./HighlighterSweep";

type P = [number, number];
const BOUNCE = { mass: 0.8, damping: 7, stiffness: 160 };

/* ── geometry helpers ── */
export const spline = (pts: P[], per = 24): P[] => {
  const out: P[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < per; k++) {
      const u = k / per, u2 = u * u, u3 = u2 * u;
      out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * u3)) as P);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
};
const lens = (pts: P[]) => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return L; };
export const pointAt = (pts: P[], L: number[], s: number): P => {
  const tot = L[L.length - 1], d = clamp01(s) * tot;
  let i = 1; while (i < L.length - 1 && L[i] < d) i++;
  const k = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]);
  return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)];
};
const dOf = (pts: P[]) => pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");

/** glowing emerald root path: the line grows along a spline and luminous sap dots stream through it */
export const FlowPath: React.FC<{ at: number; pts: P[]; dur?: number; color?: string; width?: number; dots?: number; speed?: number; out?: number; glow?: boolean }> = ({ at, pts, dur = 2.5, color = "#3FCB78", width = 10, dots = 14, speed = 0.22, out, glow = true }) => {
  const { t } = useT();
  if (t < at) return null;
  const sp = spline(pts), L = lens(sp);
  const p = ramp(t, at, dur);
  const o = out !== undefined ? 1 - ramp(t, out, 0.4) : 1;
  const d = dOf(sp);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: o }}>
      <defs><filter id={`glow${Math.round(at * 10)}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
      <path d={d} pathLength={1} fill="none" stroke="#0E3B22" strokeWidth={width + 8} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} opacity={0.35} />
      <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} filter={glow ? `url(#glow${Math.round(at * 10)})` : undefined} />
      {Array.from({ length: dots }, (_, i) => {
        const s = (((t - at) * speed + i / dots) % 1);
        if (s > p) return null;
        const [x, y] = pointAt(sp, L, s);
        return <circle key={i} cx={x} cy={y} r={width * 0.55} fill="#EFFFF3" opacity={0.95} filter={glow ? `url(#glow${Math.round(at * 10)})` : undefined} />;
      })}
      {p > 0.02 && (() => { const [x, y] = pointAt(sp, L, p); return <circle cx={x} cy={y} r={width * 0.9} fill={YELLOW} stroke={CARD} strokeWidth={3} />; })()}
    </svg>
  );
};

/** rolling odometer: each digit column spins into place; optional suffix and highlighter */
export const Odometer: React.FC<{ at: number; value: number; dur?: number; size?: number; color?: string; suffix?: string; hi?: boolean }> = ({ at, value, dur = 2.6, size = 140, color = INK, suffix, hi = true }) => {
  const { t } = useT();
  const p = clamp01((t - at) / dur);
  const e = 1 - Math.pow(1 - p, 3);
  const str = value.toLocaleString("en-US");
  const digits = str.replace(/,/g, "").length;
  let di = 0;
  const body = (
    <span style={{ display: "inline-flex", alignItems: "flex-end", fontFamily: SANS, fontWeight: 900, fontSize: size, color, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
      {str.split("").map((ch, i) => {
        if (ch === ",") return <span key={i}>,</span>;
        const place = digits - 1 - di++;
        const target = Math.floor(value / Math.pow(10, place));
        const cur = target * e; // rolls through all intermediate values
        const frac = cur % 10;
        return (
          <span key={i} style={{ display: "inline-block", height: size * 1.02, overflow: "hidden", position: "relative", width: size * 0.62 }}>
            <span style={{ position: "absolute", left: 0, top: 0, transform: `translateY(${-frac * size * 1.02}px)` }}>
              {Array.from({ length: 11 }, (_, k) => <span key={k} style={{ display: "block", height: size * 1.02, textAlign: "center", width: size * 0.62 }}>{k % 10}</span>)}
            </span>
          </span>
        );
      })}
      {suffix && <span style={{ fontSize: size * 0.32, marginLeft: size * 0.12, marginBottom: size * 0.1, fontWeight: 800 }}>{suffix}</span>}
    </span>
  );
  return hi ? <HighlighterSweep at={at + dur} dur={0.6} thick={0.45}>{body}</HighlighterSweep> : body;
};

/** horizontal comparison bars racing out */
export const RaceBars: React.FC<{ at: number; x: number; y: number; w: number; rows: { label: string; value: number; color: string; note?: string }[]; max: number }> = ({ at, x, y, w, rows, max }) => {
  const { t, sp } = useT();
  if (t < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w }}>
      {rows.map((r, i) => {
        const p = sp(at + i * 0.35, { mass: 0.8, damping: 13, stiffness: 120 });
        return (
          <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 18, height: 74, opacity: clamp01(p * 3) }}>
            <span style={{ width: 210, fontFamily: SANS, fontWeight: 800, fontSize: 30, color: INK, textAlign: "right" }}>{r.label}</span>
            <div style={{ height: 40, width: Math.max(8, (r.value / max) * (w - 420) * p), background: r.color, borderRadius: 20, boxShadow: "0 0 0 4px #FFFFFF, 0 8px 16px rgba(0,0,0,0.2)" }} />
            <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, color: INK, opacity: clamp01(p) }}>{r.note ?? `${Math.round(r.value * Math.min(p, 1)).toLocaleString("en-US")} mm`}</span>
          </div>
        );
      })}
    </div>
  );
};

/**
 * 50 vs 500 years: two vertical bars race upward. Concrete climbs, cracks at 50–75 and stops (debris falls);
 * the living-root bar shoots past it with a celebratory spring bounce and a leaf burst.
 */
export const LifespanBars: React.FC<{ x: number; y: number; h: number; concreteAt: number; rootsAt: number; scaleMax?: number }> = ({ x, y, h, concreteAt, rootsAt, scaleMax = 560 }) => {
  const { t, sp } = useT();
  const pc = ramp(t, concreteAt, 2.2);
  const crackAt = concreteAt + 2.2;
  const crack = ramp(t, crackAt, 0.35);
  const shake = t > crackAt && t < crackAt + 0.5 ? Math.sin(t * 90) * 5 * (1 - (t - crackAt) / 0.5) : 0;
  const pr = t < rootsAt ? 0 : sp(rootsAt, BOUNCE);
  const yr = (v: number) => (v / scaleMax) * h;
  const hc = yr(75) * pc, hr = yr(500) * pr;
  const bw = 190, gap = 150;
  const bx1 = x + 120, bx2 = bx1 + bw + gap;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080 }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {[0, 100, 200, 300, 400, 500].map((v) => (
          <g key={v}>
            <line x1={x + 70} y1={y - yr(v)} x2={bx2 + bw + 40} y2={y - yr(v)} stroke={INK} strokeWidth={1.5} strokeDasharray="4 8" opacity={0.3} />
            <text x={x + 56} y={y - yr(v) + 9} textAnchor="end" fontFamily={SANS} fontWeight={700} fontSize={26} fill={INK} opacity={0.6}>{v}</text>
          </g>
        ))}
        <line x1={x + 70} y1={y} x2={bx2 + bw + 40} y2={y} stroke={INK} strokeWidth={4} />
        {/* concrete */}
        <g transform={`translate(${shake} 0)`}>
          <rect x={bx1} y={y - hc} width={bw} height={hc} fill="#9C9A94" stroke={RUST} strokeWidth={5} />
          <clipPath id="concreteClip"><rect x={bx1} y={y - hc} width={bw} height={hc} /></clipPath>
          {/* the crack and falling chips stay inside the bar, clear of the axis and the CONCRETE label */}
          {crack > 0 && <path clipPath="url(#concreteClip)" d={`M${bx1 + 45} ${y - hc} L${bx1 + 85} ${y - hc + hc * 0.3 * crack} L${bx1 + 68} ${y - hc + hc * 0.55 * crack} L${bx1 + 120} ${y - hc + hc * 0.8 * crack} L${bx1 + 108} ${y - hc + (hc - 2) * crack}`} fill="none" stroke={RUST} strokeWidth={5} strokeLinejoin="round" />}
          {crack > 0 && [0, 1, 2, 3, 4].map((i) => {
            const k = clamp01((t - crackAt - i * 0.05) / 0.9);
            return <rect key={i} clipPath="url(#concreteClip)" x={bx1 + 30 + i * 30} y={y - hc + k * (hc - 14)} width={12} height={12} fill="#6F6D68" opacity={1 - k} />;
          })}
        </g>
        {/* living roots */}
        <rect x={bx2} y={y - hr} width={bw} height={Math.max(0, hr)} fill={EMERALD} stroke="#FFFFFF" strokeWidth={5} />
        {pr > 0 && [0, 1, 2].map((i) => <path key={i} d={`M${bx2 + 40 + i * 55} ${y} C${bx2 + 20 + i * 55} ${y - hr * 0.4} ${bx2 + 80 + i * 55} ${y - hr * 0.7} ${bx2 + 50 + i * 55} ${y - hr}`} fill="none" stroke="#7BC48F" strokeWidth={6} opacity={0.8} />)}
        {pr > 0.9 && Array.from({ length: 12 }, (_, i) => {
          const k = clamp01((t - rootsAt - 0.5) / 1.4), a = (i / 12) * Math.PI * 2;
          return <ellipse key={i} cx={bx2 + bw / 2 + Math.cos(a) * 160 * k} cy={y - hr - 10 + Math.sin(a) * 110 * k + k * k * 60} rx={16} ry={7} fill={i % 2 ? "#7BC48F" : YELLOW} opacity={1 - k} transform={`rotate(${a * 57} ${bx2 + bw / 2 + Math.cos(a) * 160 * k} ${y - hr - 10 + Math.sin(a) * 110 * k})`} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: bx1 - 40, width: bw + 80, top: y + 22, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 32, color: RUST }}>CONCRETE</div>
      <div style={{ position: "absolute", left: bx2 - 60, width: bw + 120, top: y + 18, textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontStyle: "italic", fontSize: 34, color: EMERALD }}>Jingkieng Jri</div>
      {pc > 0.98 && <div style={{ position: "absolute", left: bx1 - 30, width: bw + 60, top: y - hc - 62, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 36, color: RUST, transform: `scale(${0.6 + 0.4 * crack})` }}>50–75 YRS</div>}
      {pr > 0.3 && <div style={{ position: "absolute", left: bx2 - 60, width: bw + 120, top: y - hr - 84, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 52, color: INK, transform: `scale(${Math.min(1.15, pr)})` }}><HighlighterSweep at={rootsAt + 0.7}>500+ YRS</HighlighterSweep></div>}
    </div>
  );
};

/** semicircular corrosion gauge whose needle sweeps to 100% */
export const CorrosionMeter: React.FC<{ at: number; x: number; y: number; r?: number; dur?: number; label?: string }> = ({ at, x, y, r = 210, dur = 4.5, label = "CORROSION" }) => {
  const { t, sp } = useT();
  if (t < at) return null;
  const pin = sp(at);
  const p = ramp(t, at + 0.4, dur);
  const jitter = p > 0.97 ? Math.sin(t * 40) * 1.5 : 0;
  const ang = Math.PI * (1 - p) ;
  const arc = (a0: number, a1: number) => `M${x + Math.cos(a0) * r} ${y - Math.sin(a0) * r} A${r} ${r} 0 0 1 ${x + Math.cos(a1) * r} ${y - Math.sin(a1) * r}`;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `scale(${pin})`, transformOrigin: `${x}px ${y}px` }}>
      <div style={{ position: "absolute", left: x - r - 50, top: y - r - 50, width: 2 * r + 100, height: r + 170, background: CARD, boxShadow: "0 0 0 6px #FFFFFF, 0 18px 36px rgba(0,0,0,0.25)", borderRadius: 18 }} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={arc(Math.PI, 0)} fill="none" stroke="#E2DCCB" strokeWidth={42} />
        <path d={arc(Math.PI, Math.PI * (1 - p))} fill="none" stroke={RUST} strokeWidth={42} />
        {Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (1 - i / 10); return <line key={i} x1={x + Math.cos(a) * (r - 34)} y1={y - Math.sin(a) * (r - 34)} x2={x + Math.cos(a) * (r - 54)} y2={y - Math.sin(a) * (r - 54)} stroke={INK} strokeWidth={i % 5 ? 2 : 4} />; })}
        <line x1={x} y1={y} x2={x + Math.cos(ang) * (r - 30)} y2={y - Math.sin(ang) * (r - 30) + jitter} stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <circle cx={x} cy={y} r={20} fill={INK} />
      </svg>
      <div style={{ position: "absolute", left: x - r, width: 2 * r, top: y + 26, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 64, color: RUST }}>{Math.round(p * 100)}%</div>
      <div style={{ position: "absolute", left: x - r, width: 2 * r, top: y - r - 36, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 24, letterSpacing: 6, color: INK }}>{label}</div>
    </div>
  );
};

/** cross-section flood diagram: water surges, eddies undercut a concrete abutment until it cracks */
export const FloodWave: React.FC<{ at: number; x: number; y: number; w?: number; h?: number }> = ({ at, x, y, w = 760, h = 520 }) => {
  const { t, sp } = useT();
  if (t < at) return null;
  const pin = sp(at);
  const lvl = ramp(t, at + 0.8, 3.5);
  const scour = ramp(t, at + 3.5, 4);
  const crack = ramp(t, at + 7.2, 0.6);
  const bedY = h - 60, waterY = bedY - 50 - lvl * 170;
  const wave = Array.from({ length: 41 }, (_, i) => { const xx = (i / 40) * w; return `${i ? "L" : "M"}${xx} ${waterY + Math.sin(i * 0.6 - t * 5) * 10 * (0.4 + lvl)}`; }).join(" ") + ` L${w} ${bedY} L0 ${bedY} Z`;
  const abX = w * 0.58, abW = 150, abTop = 150;
  const holeW = 70 * scour;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `scale(${pin}) rotate(${(1 - pin) * 6 + 1}deg)`, transformOrigin: "50% 50%", background: CARD, boxShadow: "0 0 0 6px #FFFFFF, 0 18px 36px rgba(0,0,0,0.25)" }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        <defs><pattern id="hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="10" stroke="#8D8B85" strokeWidth="3" /></pattern></defs>
        <rect x={0} y={bedY} width={w} height={h - bedY} fill="#B99A72" />
        <path d={wave} fill={WATER} opacity={0.85} />
        {[0, 1, 2, 3].map((i) => { const k = ((t * 0.8 + i / 4) % 1); return <path key={i} d={`M${k * w * 0.9} ${waterY + 40 + i * 30} q 30 -18 60 0`} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.8 * lvl} />; })}
        <g transform={crack > 0 ? `rotate(${crack * 4} ${abX + abW} ${bedY})` : undefined}>
          <path d={`M${abX} ${abTop} L${abX + abW} ${abTop} L${abX + abW} ${bedY} L${abX + abW * 0.5 + holeW} ${bedY} L${abX + abW * 0.5} ${bedY - holeW * 0.8} L${abX + abW * 0.5 - holeW} ${bedY} L${abX} ${bedY} Z`} fill="#C9C6BE" stroke={INK} strokeWidth={4} />
          <rect x={abX} y={abTop} width={abW} height={30} fill="url(#hatch)" />
          {crack > 0 && <path d={`M${abX + 40} ${abTop + 10} L${abX + 75} ${abTop + 90 * crack} L${abX + 55} ${abTop + 160 * crack} L${abX + 95} ${abTop + 240 * crack}`} fill="none" stroke={RUST} strokeWidth={6} />}
          <rect x={abX - 260} y={abTop - 22} width={abW + 260} height={24} fill="#7A7870" />
        </g>
        {scour > 0 && [0, 1].map((i) => <path key={i} d={`M${abX - 120 + i * 30} ${bedY - 30 - i * 20} C${abX - 40} ${bedY - 10} ${abX + 10} ${bedY + 6} ${abX + abW * 0.5} ${bedY - 12}`} fill="none" stroke={RUST} strokeWidth={6} strokeDasharray="14 10" strokeDashoffset={-t * 60} markerEnd="" opacity={scour} />)}
      </svg>
      <div style={{ position: "absolute", left: 24, top: 18, fontFamily: SANS, fontWeight: 800, fontSize: 22, letterSpacing: 4, color: WATER }}>CROSS-SECTION · MONSOON FLOOD</div>
      <div style={{ position: "absolute", left: 24, top: 52 + (1 - lvl) * 0, fontFamily: SANS, fontWeight: 900, fontSize: 34, color: INK, opacity: lvl }}>Water level +{Math.round(lvl * 6)} m in minutes</div>
    </div>
  );
};

/** two separate vascular lines converge and fuse into one thick living line, with sap flowing through */
export const VascularMerge: React.FC<{ at: number; x: number; y: number; w?: number; h?: number }> = ({ at, x, y, w = 760, h = 420 }) => {
  const { t, sp } = useT();
  if (t < at) return null;
  const pin = sp(at);
  const p = ramp(t, at + 0.4, 2.2);
  const fuse = ramp(t, at + 2.6, 1.2);
  const midX = w * 0.55;
  const a: P[] = [[40, h * 0.25], [w * 0.3, h * 0.27], [midX, h * 0.5 - 18 * (1 - fuse)], [w - 40, h * 0.5]];
  const b: P[] = [[40, h * 0.75], [w * 0.3, h * 0.73], [midX, h * 0.5 + 18 * (1 - fuse)], [w - 40, h * 0.5]];
  const sa = spline(a), sb = spline(b), La = lens(sa), Lb = lens(sb);
  const thick = 12 + fuse * 22;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `scale(${pin}) rotate(${(1 - pin) * -6 - 1}deg)`, background: CARD, boxShadow: "0 0 0 6px #FFFFFF, 0 18px 36px rgba(0,0,0,0.25)" }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        {[sa, sb].map((s, i) => <path key={i} d={dOf(s.filter((pp) => pp[0] < midX + 10))} pathLength={1} fill="none" stroke={i ? SAGE : EMERALD} strokeWidth={14} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />)}
        <path d={`M${midX} ${h * 0.5} L${w - 40} ${h * 0.5}`} stroke={EMERALD} strokeWidth={thick} strokeLinecap="round" opacity={fuse} />
        {fuse > 0 && <ellipse cx={midX} cy={h * 0.5} rx={30 + 30 * fuse} ry={26 + 20 * fuse} fill="none" stroke={YELLOW} strokeWidth={5} opacity={fuse} />}
        {[[sa, La], [sb, Lb]].map(([s, L], i) => Array.from({ length: 6 }, (_, k) => {
          const u = (((t - at) * 0.35 + k / 6) % 1);
          if (u > p) return null;
          const [px, py] = pointAt(s as P[], L as number[], u);
          return <circle key={`${i}${k}`} cx={px} cy={py} r={6} fill="#EFFFF3" />;
        }))}
      </svg>
      <div style={{ position: "absolute", left: 26, top: 14, fontFamily: SANS, fontWeight: 800, fontSize: 22, letterSpacing: 4, color: EMERALD }}>VASCULAR FUSION</div>
      <div style={{ position: "absolute", left: 40, top: h * 0.25 - 58, fontFamily: SERIF, fontWeight: 600, fontSize: 26, color: INK, opacity: p }}>Root A</div>
      <div style={{ position: "absolute", left: 40, top: h * 0.75 + 18, fontFamily: SERIF, fontWeight: 600, fontSize: 26, color: INK, opacity: p }}>Root B</div>
      <div style={{ position: "absolute", right: 30, top: h * 0.5 + 34, fontFamily: SANS, fontWeight: 900, fontSize: 28, color: EMERALD, opacity: fuse }}>ONE ORGANISM</div>
    </div>
  );
};

/** progress timeline bar with milestones; head position driven by `head` (0..1 along stops) */
export const TimelineBar: React.FC<{ x0: number; x1: number; y: number; stops: { at: number; label: string; year: string }[]; start: number }> = ({ x0, x1, y, stops, start }) => {
  const { t, sp } = useT();
  const n = stops.length;
  const xs = stops.map((_, i) => lerp(x0, x1, n === 1 ? 0 : i / (n - 1)));
  let head = x0 - 60;
  const pts = [{ x: x0 - 60, at: start }, ...stops.map((s, i) => ({ x: xs[i], at: s.at }))];
  for (let i = 0; i < pts.length - 1; i++) if (t >= pts[i].at) head = lerp(pts[i].x, pts[i + 1].x, clamp01((t - pts[i].at) / Math.max(0.01, pts[i + 1].at - pts[i].at)));
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <rect x={x0 - 80} y={y - 46} width={x1 - x0 + 160} height={92} rx={46} fill={CARD} opacity={0.94} />
        <line x1={x0 - 60} y1={y} x2={x1} y2={y} stroke={SAGE} strokeWidth={12} strokeLinecap="round" opacity={0.35} />
        <line x1={x0 - 60} y1={y} x2={head} y2={y} stroke={EMERALD} strokeWidth={12} strokeLinecap="round" />
        {xs.map((x, i) => <circle key={i} cx={x} cy={y} r={t >= stops[i].at ? 18 : 11} fill={t >= stops[i].at ? YELLOW : CARD} stroke={EMERALD} strokeWidth={5} />)}
        <circle cx={head} cy={y} r={10} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
      </svg>
      {stops.map((s, i) => {
        const p = sp(s.at);
        if (p <= 0) return null;
        return (
          <div key={i} style={{ position: "absolute", left: xs[i], top: y - 120, transform: `translate(-50%, ${(1 - p) * 30}px) scale(${0.6 + 0.4 * p})`, opacity: clamp01(p * 2), textAlign: "center", background: INK, color: CARD, padding: "6px 18px 8px", boxShadow: "0 10px 20px rgba(0,0,0,0.25)", whiteSpace: "nowrap" }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 26, color: YELLOW, letterSpacing: 1 }}>{s.year}</div>
            <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 28 }}>{s.label}</div>
          </div>
        );
      })}
    </div>
  );
};

/** distributed load arrows pressing down onto a deck line */
export const WeightArrows: React.FC<{ at: number; pts: P[]; color?: string; len?: number }> = ({ at, pts, color = EMERALD, len = 80 }) => {
  const { t } = useT();
  if (t < at) return null;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {pts.map(([x, y], i) => {
        const k = (((t - at) / 1.1 + i * 0.13) % 1);
        const press = Math.sin(k * Math.PI);
        const o = clamp01((t - at - i * 0.08) * 4);
        const yy = y - len + press * 16;
        return (
          <g key={i} opacity={o}>
            <line x1={x} y1={yy - 10} x2={x} y2={yy + len - 24} stroke="#FFFFFF" strokeWidth={15} strokeLinecap="round" />
            <line x1={x} y1={yy - 10} x2={x} y2={yy + len - 24} stroke={color} strokeWidth={9} strokeLinecap="round" />
            <path d={`M${x - 18} ${yy + len - 30} L${x} ${yy + len} L${x + 18} ${yy + len - 30} Z`} fill={color} stroke="#FFFFFF" strokeWidth={3} />
          </g>
        );
      })}
    </svg>
  );
};

/** footstep icons stamping down with flexing tension arrows and compression rings */
export const FootPress: React.FC<{ at: number; pts: P[]; period?: number; prints?: boolean }> = ({ at, pts, period = 1.3, prints = false }) => {
  const { t } = useT();
  if (t < at) return null;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {pts.map(([x, y], i) => {
        const k = (((t - at) / period + i / pts.length) % 1);
        const down = k < 0.35 ? k / 0.35 : k < 0.55 ? 1 : 1 - (k - 0.55) / 0.45;
        const hit = k > 0.33 && k < 0.8 ? (k - 0.33) / 0.47 : -1;
        const fy = y - 120 + down * 70;
        return (
          <g key={i} opacity={clamp01((t - at - i * 0.15) * 3)}>
            {prints && <g transform={`translate(${x} ${fy}) rotate(${-12 + i * 8}) scale(${1 + (1 - down) * 0.1})`}>
              <path d="M-22 -10 C-26 -46 -10 -62 4 -60 C20 -58 26 -40 22 -16 C20 4 16 22 4 26 C-10 30 -20 14 -22 -10 Z" fill={INK} opacity={0.88} />
              {[0, 1, 2, 3, 4].map((j) => <circle key={j} cx={-16 + j * 9} cy={-74 + Math.abs(j - 1.5) * 4} r={5 - j * 0.5} fill={INK} opacity={0.88} />)}
            </g>}
            {hit >= 0 && <ellipse cx={x} cy={y} rx={30 + 90 * hit} ry={10 + 30 * hit} fill="none" stroke={YELLOW} strokeWidth={6 * (1 - hit)} opacity={1 - hit} />}
            <g opacity={down}>
              {[-1, 1].map((s) => <path key={s} d={`M${x + s * 46} ${y - 30} q ${s * 14} 30 0 ${54 + down * 8}`} fill="none" stroke={EMERALD} strokeWidth={6} strokeLinecap="round" markerEnd="" />)}
              {[-1, 1].map((s) => <path key={`h${s}`} d={`M${x + s * 46 - 9} ${y + 16 + down * 8} L${x + s * 46} ${y + 30 + down * 8} L${x + s * 46 + 9} ${y + 16 + down * 8}`} fill="none" stroke={EMERALD} strokeWidth={6} strokeLinecap="round" />)}
            </g>
          </g>
        );
      })}
    </svg>
  );
};

/** pulsing concentric rings */
export const Rings: React.FC<{ at: number; x: number; y: number; r?: number; color?: string; period?: number; rx?: number; out?: number }> = ({ at, x, y, r = 180, color = "#3FCB78", period = 1.6, rx = 1, out }) => {
  const { t } = useT();
  if (t < at) return null;
  const o = clamp01((t - at) * 3) * (out !== undefined ? 1 - ramp(t, out, 0.4) : 1);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: o }}>
      {[0, 1, 2, 3].map((i) => { const k = (((t - at) / period + i / 4) % 1); return <ellipse key={i} cx={x} cy={y} rx={r * k * rx} ry={r * k} fill="none" stroke={color} strokeWidth={8 - 6 * k} opacity={1 - k} />; })}
      <circle cx={x} cy={y} r={11} fill={YELLOW} stroke="#FFFFFF" strokeWidth={4} />
    </svg>
  );
};

/** white magnifier circle that locks onto a point (overshoot, then a tight pulse) */
export const Magnifier: React.FC<{ at: number; x: number; y: number; r?: number; color?: string; out?: number; handle?: boolean }> = ({ at, x, y, r = 100, color = "#FFFFFF", out, handle = true }) => {
  const { t, sp } = useT();
  if (t < at) return null;
  const p = sp(at, { mass: 0.7, damping: 10, stiffness: 160 });
  const rr = r * lerp(2.6, 1, p);
  const o = clamp01(p * 2) * (out !== undefined ? 1 - ramp(t, out, 0.3) : 1);
  const k = ((t - at) % 1.8) / 1.8;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: o }}>
      <circle cx={x} cy={y} r={rr} fill="rgba(255,255,255,0.1)" stroke={INK} strokeWidth={12} opacity={0.3} />
      <circle cx={x} cy={y} r={rr} fill="none" stroke={color} strokeWidth={7} />
      {[0, 90, 180, 270].map((a) => <line key={a} x1={x + Math.cos((a * Math.PI) / 180) * (rr - 16)} y1={y + Math.sin((a * Math.PI) / 180) * (rr - 16)} x2={x + Math.cos((a * Math.PI) / 180) * (rr + 16)} y2={y + Math.sin((a * Math.PI) / 180) * (rr + 16)} stroke={color} strokeWidth={5} />)}
      <circle cx={x} cy={y} r={rr + 26 * k} fill="none" stroke={color} strokeWidth={3} opacity={1 - k} />
      {handle && <line x1={x + rr * 0.71} y1={y + rr * 0.71} x2={x + rr * 0.71 + 70} y2={y + rr * 0.71 + 70} stroke={color} strokeWidth={16} strokeLinecap="round" />}
    </svg>
  );
};

/** yellow architectural tape measure stretching between two points */
export const TapeMeasure: React.FC<{ at: number; a: P; b: P; label: string; dur?: number; out?: number }> = ({ at, a, b, label, dur = 1.4, out }) => {
  const { t } = useT();
  if (t < at) return null;
  const p = ramp(t, at, dur);
  const o = out !== undefined ? 1 - ramp(t, out, 0.3) : 1;
  const ex = lerp(a[0], b[0], p), ey = lerp(a[1], b[1], p);
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const len = Math.hypot(ex - a[0], ey - a[1]);
  const ticks = Math.floor(len / 22);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <g transform={`translate(${a[0]} ${a[1]}) rotate(${(ang * 180) / Math.PI})`}>
          <rect x={0} y={-22} width={len} height={44} fill={YELLOW} stroke={INK} strokeWidth={3} />
          {Array.from({ length: ticks }, (_, i) => <line key={i} x1={i * 22} y1={-22} x2={i * 22} y2={i % 5 ? -10 : 2} stroke={INK} strokeWidth={2} />)}
          <rect x={-46} y={-38} width={52} height={76} rx={10} fill={INK} />
          <rect x={len - 6} y={-30} width={14} height={60} fill="#6F6F6F" />
          <path d={`M30 10 L10 10 L22 2 M10 10 L22 18`} stroke={INK} strokeWidth={3} fill="none" />
          <path d={`M${len - 30} 10 L${len - 10} 10 L${len - 22} 2 M${len - 10} 10 L${len - 22} 18`} stroke={INK} strokeWidth={3} fill="none" opacity={p > 0.95 ? 1 : 0} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: (a[0] + b[0]) / 2, top: (a[1] + b[1]) / 2 - 100, transform: `translateX(-50%) scale(${clamp01((p - 0.5) * 2)})`, background: INK, color: CARD, fontFamily: SANS, fontWeight: 900, fontSize: 46, letterSpacing: 1, padding: "8px 26px", whiteSpace: "nowrap", boxShadow: "0 12px 24px rgba(0,0,0,0.3)" }}>{label}</div>
    </div>
  );
};

/** translucent water-level overlay that rises to a level (plate coords) with a wavy surface */
export const WaterLevel: React.FC<{ at: number; from: number; to: number; dur?: number; label?: string; x0?: number; x1?: number; labelX?: number }> = ({ at, from, to, dur = 4, label, x0 = 0, x1 = 1920, labelX }) => {
  const { t } = useT();
  if (t < at) return null;
  const p = ramp(t, at, dur);
  const yl = lerp(from, to, p);
  const surf = Array.from({ length: 49 }, (_, i) => { const xx = lerp(x0, x1, i / 48); return `${i ? "L" : "M"}${xx} ${yl + Math.sin(i * 0.7 - t * 4) * 9}`; }).join(" ");
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <path d={`${surf} L${x1} 1080 L${x0} 1080 Z`} fill={WATER} opacity={0.42} />
      <path d={surf} fill="none" stroke="#DDF2FF" strokeWidth={6} opacity={0.9} />
      <line x1={x0} y1={to} x2={x1} y2={to} stroke={YELLOW} strokeWidth={5} strokeDasharray="22 12" opacity={p} />
      {label && <g opacity={p}><rect x={(labelX ?? x0 + 40)} y={to - 62} width={label.length * 17 + 40} height={46} fill={YELLOW} /><text x={(labelX ?? x0 + 40) + 20} y={to - 30} fontFamily={SANS} fontWeight={900} fontSize={26} fill={INK} letterSpacing={3}>{label}</text></g>}
    </svg>
  );
};

/** numbered step list that pops item by item */
export const StepList: React.FC<{ x: number; y: number; items: { at: number; text: string }[]; title?: string; titleAt?: number; w?: number }> = ({ x, y, items, title, titleAt = 0, w = 680 }) => {
  const { t, sp } = useT();
  const pt = sp(titleAt);
  if (t < titleAt) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `scale(${0.7 + 0.3 * pt}) rotate(${1 - pt}deg)`, opacity: clamp01(pt * 2), background: CARD, boxShadow: "0 0 0 6px #FFFFFF, 0 18px 36px rgba(0,0,0,0.25)", padding: "30px 36px" }}>
      {title && <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 24, letterSpacing: 5, color: EMERALD, marginBottom: 14 }}>{title}</div>}
      {items.map((it, i) => {
        const p = sp(it.at);
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, margin: "12px 0", opacity: clamp01(p * 2), transform: `translateX(${(1 - p) * 60}px)` }}>
            <span style={{ minWidth: 54, height: 54, borderRadius: "50%", background: EMERALD, color: CARD, fontFamily: SANS, fontWeight: 900, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})` }}>{i + 1}</span>
            <span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 36, color: INK, lineHeight: 1.15 }}>{it.text}</span>
          </div>
        );
      })}
    </div>
  );
};

/** monsoon wind arrows sweeping in from the bay */
export const WindArrows: React.FC<{ at: number; paths: P[][]; color?: string; out?: number }> = ({ at, paths, color = "#FFFFFF", out }) => {
  const { t } = useT();
  if (t < at) return null;
  const o = clamp01((t - at) * 2) * (out !== undefined ? 1 - ramp(t, out, 0.4) : 1);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: o }}>
      {paths.map((pts, i) => {
        const s = spline(pts), L = lens(s), d = dOf(s);
        const k = (((t - at) * 0.6 + i * 0.27) % 1);
        const [hx, hy] = pointAt(s, L, k), [px, py] = pointAt(s, L, Math.max(0, k - 0.02));
        const a = (Math.atan2(hy - py, hx - px) * 180) / Math.PI;
        return (
          <g key={i}>
            <path d={d} fill="none" stroke={color} strokeWidth={7} strokeDasharray="26 18" strokeDashoffset={-(t - at) * 120} strokeLinecap="round" opacity={0.85} />
            <path d="M-20 -14 L6 0 L-20 14 Z" transform={`translate(${hx} ${hy}) rotate(${a})`} fill={color} />
          </g>
        );
      })}
    </svg>
  );
};

export { OCHRE, rnd };
