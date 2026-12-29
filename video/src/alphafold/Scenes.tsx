import React from "react";
import { Img, staticFile } from "remotion";
import { AttentionGraph, Card, CaspChart, Counter, DialGauge, Pill, PowerCounter } from "./AnimatedChart";
import { HighlighterSweep } from "./HighlighterSweep";
import { ProteinRibbon3D } from "./ProteinRibbon3D";
import { PLANS } from "./plan";
import { Stage } from "./Stage";
import { CORAL, CYAN, EMERALD, GOLD, INK, SANS, SERIF, SNAP, TEAL, clamp01, ramp, useT } from "./theme";

/*
 * 13 scenes on the shared 4-phase Stage (see Stage.tsx / plan.ts). Each scene only supplies its right-column
 * builder: the chart, live counter or step diagram that assembles itself during phases 2–3, every item landing on
 * the word that names it (times come from PLANS[n].t).
 */
type S = React.FC<{ dur: number }>;
const COLW = 813;
const T = (n: number) => PLANS[n - 1].t;
const label = (text: string, color = "#6B7280") => <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 20, letterSpacing: 4, color }}>{text}</div>;
const big = (node: React.ReactNode, color = INK, size = 44) => <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, lineHeight: 1.06 }}>{node}</div>;
const Wrap: React.FC<{ children: React.ReactNode; gap?: number }> = ({ children, gap = 18 }) => <div style={{ display: "flex", flexWrap: "wrap", gap, alignItems: "center" }}>{children}</div>;

/* 1 · proteins: the machines of life */
export const Scene1: S = ({ dur }) => {
  const { t } = useT(), k = T(1);
  return <Stage n={1} dur={dur} builder={<>
    <ProteinRibbon3D width={COLW} height={330} progress={ramp(t, k.fold, 9.5)} rotY={t * 0.45} glow />
    <Wrap>
      <Pill at={k.carry} text="CARRY OXYGEN" color={TEAL} size={32} />
      <Pill at={k.digest} text="DIGEST FOOD" color={CORAL} size={32} />
      <Pill at={k.fight} text="FIGHT VIRUSES" color="#6366F1" size={32} />
      <Pill at={k.fire} text="FIRE BRAIN SIGNALS" color={GOLD} size={32} />
    </Wrap>
  </>} />;
};

/* 2 · 1D string → 3D shape */
const AA = "ACDEFGHIKLMNPQRSTVWY".split("");
export const Scene2: S = ({ dur }) => {
  const { t, sp } = useT(), k = T(2);
  return <Stage n={2} dur={dur} builder={<>
    <ProteinRibbon3D width={COLW} height={250} progress={ramp(t, k.fold, 2.2)} rotY={0.4 + t * 0.35} />
    <Card at={k.letters}>
      {label("THE ALPHABET OF LIFE")}
      {big(<><HighlighterSweep at={k.letters + 0.2}>20</HighlighterSweep> AMINO ACIDS</>, INK, 42)}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
        {AA.map((c, i) => { const p = sp(k.letters + 0.3 + i * 0.05, SNAP); return <div key={c} style={{ width: 52, height: 52, borderRadius: "50%", background: ["#14B8A6", "#38BDF8", "#F5C518", "#F43F5E", "#A78BFA"][i % 5], color: "#FFFFFF", fontFamily: SANS, fontWeight: 900, fontSize: 26, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})`, boxShadow: "0 0 0 3px #FFFFFF" }}>{c}</div>; })}
      </div>
    </Card>
    <Wrap><Pill at={k.useless} text="FLAT RIBBON = NO FUNCTION" color={CORAL} size={30} /></Wrap>
  </>} />;
};

/* 3 · Levinthal's paradox */
const SEQ = "MKTAYIAKQRQISFVKSHFSRQLEERLG";
export const Scene3: S = ({ dur }) => {
  const { t } = useT(), k = T(3);
  const typed = SEQ.slice(0, Math.floor(clamp01((t - k.seq - 0.2) / 1.5) * SEQ.length));
  return <Stage n={3} dur={dur} builder={<>
    <Card at={k.seq} accent={TEAL}>
      {label("1D SEQUENCE · KNOWN ✓", TEAL)}
      <div style={{ fontFamily: "monospace", fontWeight: 700, fontSize: 32, color: INK, letterSpacing: 3, marginTop: 6, minHeight: 40 }}>{typed}<span style={{ opacity: Math.floor(t * 3) % 2 ? 1 : 0, color: TEAL }}>▌</span></div>
    </Card>
    <Card at={k.shape} accent={CORAL}>{label("3D SHAPE", CORAL)}{big("UNKNOWN  ?", INK, 44)}</Card>
    <Card at={k.levinthal} accent={GOLD}>{label("1969 · CYRUS LEVINTHAL", "#A16207")}{big("Levinthal’s paradox", INK, 40)}</Card>
    <Card at={k.power} accent={GOLD}>
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <PowerCounter at={k.tick} to={300} size={104} />
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 36, color: INK, lineHeight: 1.05 }}>POSSIBLE<br />SHAPES</div>
      </div>
    </Card>
  </>} />;
};

/* 4 · the lab bottleneck */
export const Scene4: S = ({ dur }) => {
  const k = T(4);
  return <Stage n={4} dur={dur} builder={<>
    {label("HOW PROTEINS WERE MAPPED")}
    <Wrap>
      <Pill at={k.xray} text="X-RAY CRYSTALLOGRAPHY" color="#0E7490" size={30} />
      <Pill at={k.cryo} text="CRYO-ELECTRON MICROSCOPY" color="#6366F1" size={30} />
    </Wrap>
    <Card at={k.time} accent={CORAL}>
      <DialGauge at={k.time} label="TIME PER PROTEIN" value="YEARS" />
      <div style={{ height: 18 }} />
      <DialGauge at={k.cost} label="COST PER PROTEIN" value={<Counter at={k.cost} from={0} to={100000} prefix="$" suffix="+" size={50} color={CORAL} />} />
    </Card>
  </>} />;
};

/* 5 · CASP */
export const Scene5: S = ({ dur }) => {
  const k = T(5);
  return <Stage n={5} dur={dur} builder={<>
    <Card at={k.bars - 0.2}><CaspChart at={k.bars} markAt={999} lineAt={k.line40} width={750} height={400} /></Card>
    <Wrap><Pill at={k.predict} text="PREDICT FROM SEQUENCE ALONE" color="#0E7490" size={30} /></Wrap>
  </>} />;
};

/* 6 · AlphaFold 2 */
export const Scene6: S = ({ dur }) => {
  const { t } = useT(), k = T(6);
  return <Stage n={6} dur={dur} builder={<>
    <div style={{ position: "relative", width: COLW, height: 380 }}>
      <ProteinRibbon3D width={COLW} height={380} progress={ramp(t, k.fold, k.graph - k.fold)} rotY={t * 0.4} glow />
      <div style={{ position: "absolute", inset: 0 }}><AttentionGraph at={k.attention} width={COLW} height={380} /></div>
    </div>
    <Wrap gap={14}>
      <Pill at={k.spatial} text="SPATIAL TRANSFORMER" color="#6366F1" size={28} />
      <Pill at={k.attention} text="ATTENTION" color={CYAN} size={28} />
      <Pill at={k.text} text="NOT A LINE OF TEXT" color={CORAL} size={28} />
      <Pill at={k.graph} text="3D GEOMETRIC GRAPH" color={TEAL} size={28} />
    </Wrap>
  </>} />;
};

/* 7 · 200 million structures, open to all */
export const Scene7: S = ({ dur }) => {
  const k = T(7);
  return <Stage n={7} dur={dur} builder={<>
    <Wrap gap={14}>
      <Pill at={k.partner} text="DEEPMIND + EMBL-EBI" color="#6366F1" size={30} />
      <Pill at={k.free} text="FREE & OPEN" color={EMERALD} size={30} />
      <Pill at={k.everyone} text="EVERY RESEARCHER ON EARTH" color={TEAL} size={30} />
    </Wrap>
    <Card at={k.counterCard} accent={GOLD} style={{ textAlign: "center", padding: "30px 28px" }}>
      {label("PROTEIN STRUCTURES PREDICTED", "#CFE3F0")}
      <Counter at={k.tick} from={170000} to={200000000} log size={92} color={GOLD} suffix="+" />
      {label("WAS 170,000 MAPPED BY HAND", "#5B6670")}
    </Card>
  </>} />;
};

/* 8 · the 2024 Nobel Prize — a newspaper clipping that sets itself */
export const Scene8: S = ({ dur }) => {
  const { t, sp } = useT(), k = T(8);
  const clip = sp(k.paper, SNAP);
  const row = (at: number, who: string, why: string) => (
    <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid #CFC5AE", opacity: clamp01((t - at) * 4), transform: `translateY(${(1 - clamp01((t - at) * 3)) * 16}px)` }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 34 }}>{who}</div>
      <div style={{ fontStyle: "italic", fontSize: 26, color: "#4B5563" }}>{why}</div>
    </div>
  );
  return <Stage n={8} dur={dur} builder={
    <div style={{ boxSizing: "border-box", background: "#F7F1DE", padding: "26px 34px 30px", boxShadow: "0 0 0 6px #FFFFFF, 0 18px 36px rgba(0,0,0,0.25)", transform: `translateX(${(1 - Math.min(1, clip)) * 800}px) rotate(${1.5 + (1 - Math.min(1, clip)) * 8}deg)`, fontFamily: SERIF, color: INK }}>
      <div style={{ display: "flex", justifyContent: "space-between", borderBottom: `3px double ${INK}`, paddingBottom: 8, fontFamily: SANS, fontWeight: 800, fontSize: 18, letterSpacing: 4 }}><span>STOCKHOLM</span><span>OCTOBER 2024</span></div>
      <div style={{ fontWeight: 700, fontSize: 54, lineHeight: 1.1, margin: "16px 0 8px", opacity: clamp01((t - k.prize + 0.3) * 3) }}><HighlighterSweep at={k.prize}>Nobel Prize</HighlighterSweep> in Chemistry</div>
      {t >= k.row1 && row(k.row1, "Demis Hassabis & John Jumper", "for AlphaFold: protein structure prediction")}
      {t >= k.row2 && row(k.row2, "David Baker", "for computational protein design")}
    </div>
  } />;
};

/* 9 · AlphaFold 3 */
export const Scene9: S = ({ dur }) => {
  const { t } = useT(), k = T(9);
  return <Stage n={9} dur={dur} builder={<>
    <ProteinRibbon3D width={COLW} height={280} progress={1} rotY={t * 0.5} glow />
    <Wrap gap={14}>
      <Pill at={k.dna} text="BINDS DNA" color={CYAN} size={30} />
      <Pill at={k.rna} text="RNA" color={TEAL} size={30} />
      <Pill at={k.enzymes} text="ENZYMES" color="#6366F1" size={30} />
      <Pill at={k.drug} text="DRUG MOLECULES" color={GOLD} size={30} />
    </Wrap>
    <Card at={k.af3} accent={CYAN}>{label("2024 · DEEPMIND + ISOMORPHIC LABS", CYAN)}{big("AlphaFold 3: molecules together", INK, 38)}</Card>
  </>} />;
};

/* 10 · de novo design — a 3-step pipeline that draws itself */
export const Scene10: S = ({ dur }) => {
  const { t } = useT(), k = T(10);
  const step = (at: number, n: string, title: string, sub: string, color: string) => (
    <Card at={at} accent={color} style={{ padding: "16px 24px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ flex: "0 0 auto", width: 56, height: 56, borderRadius: "50%", background: color, color: "#FFF", fontFamily: SANS, fontWeight: 900, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center" }}>{n}</div>
        <div>{big(title, INK, 34)}<div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 22, color: "#4B5563", marginTop: 2 }}>{sub}</div></div>
      </div>
    </Card>
  );
  const link = (at: number) => <div style={{ marginLeft: 50, width: 6, height: 22 * ramp(t, at, 0.4), background: "#9C9381", borderRadius: 3 }} />;
  return <Stage n={10} dur={dur} builder={<>
    <Wrap gap={14}>
      <Pill at={k.rules} text="LEARNED THE RULES OF FOLDING" color="#0E7490" size={26} />
      <Pill at={k.evolution} text="NEVER MADE BY EVOLUTION" color={CORAL} size={26} />
    </Wrap>
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {step(k.step1, "1", "RFdiffusion", "sculpts a brand-new 3D backbone", "#6366F1")}
      {link(k.step2 - 0.3)}
      {step(k.step2, "2", "ProteinMPNN", "writes the amino-acid sequence for it", TEAL)}
      {link(k.step3 - 0.3)}
      {step(k.step3, "3", "A custom de novo protein", "designed from scratch", GOLD)}
    </div>
  </>} />;
};

/* 11 · AI-designed medicines — the old pipeline's numbers tick up */
export const Scene11: S = ({ dur }) => {
  const k = T(11);
  const stat = (at: number, node: React.ReactNode, cap: string) => <Card at={at} accent={CORAL} style={{ padding: "16px 26px" }}>{label(cap, CORAL)}{node}</Card>;
  return <Stage n={11} dur={dur} builder={<>
    {label("TRADITIONAL DRUG DISCOVERY", "#5B6670")}
    {stat(k.years, <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 62, color: INK }}>10–<Counter at={k.years} from={10} to={15} size={62} color={INK} suffix=" YEARS" /></div>, "PER NEW DRUG")}
    {stat(k.cost, <Counter at={k.cost} from={0} to={2000000000} prefix="$" suffix="+" size={62} color={INK} />, "COST")}
    {stat(k.fail, <Counter at={k.fail} from={0} to={90} suffix="%" size={62} color={INK} />, "FAIL IN CLINICAL TRIALS")}
    <Wrap><Pill at={k.blind} text="SEARCHING BLINDLY" color={CORAL} size={30} /></Wrap>
  </>} />;
};

/* 12 · biology is still messy — a pass/fail checklist */
export const Scene12: S = ({ dur }) => {
  const { t } = useT(), k = T(12);
  const row = (at: number, ok: boolean, where: string, what: string) => {
    const d = ramp(t, at + 0.2, 0.5), c = ok ? TEAL : CORAL;
    return (
      <Card at={at} accent={c} style={{ padding: "18px 26px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <svg width={64} height={64} style={{ flex: "0 0 auto" }}>
            <circle cx={32} cy={32} r={28} fill="none" stroke={c} strokeWidth={5} />
            {ok ? <path d="M18 33 L28 43 L47 22" fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={45} strokeDashoffset={45 * (1 - d)} />
              : <path d="M21 21 L43 43 M43 21 L21 43" fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" strokeDasharray={62} strokeDashoffset={62 * (1 - d)} />}
          </svg>
          <div>{label(where, c)}{big(what, INK, 34)}</div>
        </div>
      </Card>
    );
  };
  return <Stage n={12} dur={dur} builder={<>
    {label("A DRUG CANDIDATE STILL HAS TO PASS…")}
    {row(k.binds, true, "ON A COMPUTER", "Binds cleanly to its target")}
    {row(k.side, false, "IN THE LIVER", "Unexpected side effects")}
    {row(k.bbb, false, "IN THE BRAIN", "Can’t cross the blood-brain barrier")}
  </>} />;
};

/* 13 · finale: from reading the code of life to writing it */
export const Scene13: S = ({ dur }) => {
  const { t } = useT(), k = T(13);
  const fadeAt = dur - 3.5; // all UI fades 3.5 s before the end
  const end = fadeAt + 0.8;
  const black = ramp(t, dur - 0.7, 0.67); // fade to black inside the final 1-second buffer
  return (
    <Stage n={13} dur={dur} uiOut={fadeAt} hideLogo={end - 0.3} builder={<>
      <ProteinRibbon3D width={COLW} height={320} progress={ramp(t, k.ribbon, 12)} rotY={t * 0.35} glow />
      <Wrap gap={14}>
        <Pill at={k.observe} text="OBSERVATIONAL SCIENCE" color="#64748B" size={28} />
        <Pill at={k.cracked} text="FOLDING CODE: CRACKED" color={GOLD} size={28} />
        <Pill at={k.engineer} text="→ ENGINEERING DISCIPLINE" color={TEAL} size={28} />
      </Wrap>
    </>}>
      {t >= fadeAt && (
        <div style={{ position: "absolute", left: 120, right: 120, top: 250, textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontSize: 86, lineHeight: 1.18, color: INK, opacity: ramp(t, fadeAt, 0.6), transform: `translateY(${(1 - ramp(t, fadeAt, 0.6)) * 30}px)`, zIndex: 30 }}>
          From Reading the Code of Life —<br /><span style={{ color: TEAL, backgroundImage: `linear-gradient(transparent 60%, ${GOLD} 60%, ${GOLD} 92%, transparent 92%)`, backgroundRepeat: "no-repeat", backgroundSize: `${ramp(t, fadeAt + 0.4, 0.7) * 100}% 100%`, padding: "0 10px" }}>to Writing It.</span>
        </div>
      )}
      {t >= end && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 600, display: "flex", justifyContent: "center", alignItems: "center", gap: 30, opacity: ramp(t, end, 0.4), transform: `scale(${0.8 + 0.2 * ramp(t, end, 0.4)})`, zIndex: 30 }}>
          <div style={{ width: 150, height: 150, borderRadius: "50%", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 5px #FFFFFF, 0 14px 30px rgba(0,0,0,0.4)" }}>
            <Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 138, height: 138 }} />
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: INK }}>
            LIKE <span style={{ color: GOLD, fontSize: 42 }}>&amp;</span> <span style={{ background: "#DC2626", color: "#FFF", padding: "0 18px", borderRadius: 10 }}>SUBSCRIBE</span>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 400, fontSize: 28, color: "#5B6670", marginTop: 4 }}>for more stories that move the world</div>
          </div>
        </div>
      )}
      {black > 0 && <div style={{ position: "absolute", inset: 0, background: "#000", opacity: black, zIndex: 60 }} />}
    </Stage>
  );
};

export const SCENES = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene7, Scene8, Scene9, Scene10, Scene11, Scene12, Scene13];
