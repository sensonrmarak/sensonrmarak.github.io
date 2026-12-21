import React from "react";
import { Img, staticFile } from "remotion";
import { Card, Counter, Pill } from "../alphafold/AnimatedChart";
import { DnaHelix3D } from "./DnaHelix3D";
import { HighlighterSweep } from "./HighlighterSweep";
import { PureSvgDnaHelix } from "./PureSvgDnaHelix";
import { PLANS, phases } from "./plan";
import { Stage, camera } from "./Stage";
import { StickerPop, overshoot } from "./StickerPop";
import { CORAL, EMERALD, GOLD, INK, MUTED, SANS, SERIF, TEAL, clamp01, ramp, useT } from "./theme";

/*
 * 13 scenes on the shared diorama Stage. Each scene supplies its right-column builder (counters, step diagrams,
 * comparison charts, the WebGL helix) and its P4 side stamps; every item lands on the word that names it
 * (times from PLANS[n].t / .side).
 */
type S = React.FC<{ dur: number }>;
const COLW = 718;
const T = (n: number) => PLANS[n - 1].t;
const SD = (n: number) => PLANS[n - 1].side ?? {};
const label = (text: string, color = MUTED, size = 20) => <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, letterSpacing: 4, color }}>{text}</div>;
const big = (node: React.ReactNode, color = INK, size = 44) => <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, lineHeight: 1.06 }}>{node}</div>;
const Wrap: React.FC<{ children: React.ReactNode; gap?: number; justify?: React.CSSProperties["justifyContent"] }> = ({ children, gap = 16, justify = "flex-start" }) => <div style={{ display: "flex", flexWrap: "wrap", gap, alignItems: "center", justifyContent: justify }}>{children}</div>;

/** overshoot pop; keeps its layout box before it appears so nothing reflows */
const Pop: React.FC<{ at: number; children: React.ReactNode; out?: number; style?: React.CSSProperties }> = ({ at, children, out, style }) => {
  const { t } = useT();
  const o = out !== undefined ? 1 - ramp(t, out, 0.3) : 1;
  return <div style={{ visibility: t < at ? "hidden" : "visible", transform: `scale(${overshoot(t, at)})`, opacity: o, ...style }}>{children}</div>;
};
/** side / column stamp: paper card with a coloured spine */
const Stamp: React.FC<{ at: number; color: string; title: React.ReactNode; sub?: string; size?: number; out?: number }> = ({ at, color, title, sub, size = 34, out }) => (
  <Pop at={at} out={out}>
    <div style={{ background: "#FBF9F3", borderLeft: `10px solid ${color}`, borderRadius: 10, padding: "16px 22px", boxShadow: "0 0 0 6px #FFFFFF, 0 16px 30px rgba(24,34,47,0.2)" }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, lineHeight: 1.08 }}>{title}</div>
      {sub && <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 21, color: MUTED, marginTop: 6, lineHeight: 1.2 }}>{sub}</div>}
    </div>
  </Pop>
);
/** numbered step row; `link` draws a short connector down to the next step */
const Step: React.FC<{ at: number; n: string; title: string; sub?: string; color: string; link?: boolean }> = ({ at, n, title, sub, color, link }) => {
  const { t } = useT();
  const d = ramp(t, at + 0.35, 0.5);
  return (
    <Pop at={at}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, position: "relative" }}>
        <div style={{ flex: "0 0 58px", height: 58, borderRadius: "50%", background: color, color: "#FFFFFF", fontFamily: SANS, fontWeight: 900, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", boxShadow: "0 0 0 5px #FFFFFF, 0 8px 16px rgba(24,34,47,0.25)" }}>{n}{link && <svg width={20} height={34} style={{ position: "absolute", left: 19, top: 62, overflow: "visible" }}><path d="M10 0 L10 26" stroke={INK} strokeWidth={4} strokeLinecap="round" strokeDasharray={26} strokeDashoffset={26 * (1 - d)} />{d >= 1 && <path d="M3 20 L10 28 L17 20" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />}</svg>}</div>
        <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 31, color: INK, lineHeight: 1.08 }}>{title}</div>{sub && <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 21, color: MUTED, marginTop: 3 }}>{sub}</div>}</div>
      </div>
    </Pop>
  );
};
const Gap: React.FC<{ h: number }> = ({ h }) => <div style={{ height: h }} />;

/* 1 · the 3-billion-letter instruction manual — WebGL helix in the right column */
export const Scene1: S = ({ dur }) => {
  const k = T(1), s = SD(1);
  const chip = (at: number, ch: string, c: string) => <Pop at={at}><div style={{ width: 84, height: 84, borderRadius: 14, background: c, color: "#FFFFFF", fontFamily: SANS, fontWeight: 900, fontSize: 52, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 5px #FFFFFF, 0 10px 20px rgba(24,34,47,0.25)" }}>{ch}</div></Pop>;
  return <Stage n={1} dur={dur} builder={<>
    <div style={{ height: 340, display: "flex", justifyContent: "center" }}><DnaHelix3D width={COLW - 40} height={340} at={k.helix} /></div>
    <Card at={k.count} accent={TEAL} style={{ padding: "16px 26px" }}>
      <Counter at={k.count} from={0} to={3000000000} size={60} color={INK} />
      {label("DNA LETTERS  (A • T • C • G)", TEAL, 22)}
    </Card>
    <Wrap gap={22} justify="center">{chip(k.a, "A", "#C99A06")}{chip(k.t, "T", TEAL)}{chip(k.c, "C", CORAL)}{chip(k.g, "G", "#2563EB")}</Wrap>
  </>} side={<>
    <Stamp at={s.cure} color={CORAL} title="NO PERMANENT CURE" sub="one typo = a lifetime of suffering" />
    <Stamp at={s.bacteria} color={TEAL} title="A WEAPON BORROWED FROM BACTERIA" size={30} />
  </>} />;
};

/* 2 · one letter can break it: a glowing base-pair strip where A → T flips coral */
const BaseStrip: React.FC<{ at: number; typo: number }> = ({ at, typo }) => {
  const { t, f } = useT();
  const top = "ATGCGTACCTAG".split(""), comp: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };
  const MUT = 6, m = ramp(t, typo, 0.35), w = 54;
  return (
    <svg width={12 * w} height={230} style={{ overflow: "visible" }}>
      <line x1={0} x2={12 * w} y1={40} y2={40} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <line x1={0} x2={12 * w} y1={190} y2={190} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      {top.map((b, i) => {
        const vis = ramp(t, at + i * 0.08, 0.25);
        const mut = i === MUT && m > 0;
        const tb = mut && m > 0.5 ? "T" : b, bb = comp[tb === "T" && mut ? "T" : b];
        const c = mut ? CORAL : i % 2 ? TEAL : "#C99A06";
        const glow = mut ? 0.6 + 0.4 * Math.sin(f / 4) : 0;
        const x = i * w + w / 2;
        return (
          <g key={i} opacity={vis}>
            {mut && <rect x={x - 27} y={12} width={54} height={206} rx={12} fill={CORAL} opacity={0.18 * glow + 0.08} />}
            <line x1={x} x2={x} y1={64} y2={166} stroke={c} strokeWidth={10} strokeLinecap="round" strokeDasharray={mut ? "40 16" : undefined} />
            <text x={x} y={33} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={30} fill={mut ? CORAL : INK}>{tb}</text>
            <text x={x} y={224} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={30} fill={mut ? CORAL : INK}>{mut ? (m > 0.5 ? "A" : "T") : bb}</text>
          </g>
        );
      })}
      {m > 0 && <text x={MUT * w + w / 2} y={-14} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={24} fill={CORAL} opacity={m}>A → T</text>}
    </svg>
  );
};
export const Scene2: S = ({ dur }) => {
  const k = T(2), s = SD(2);
  return <Stage n={2} dur={dur} builder={<>
    <Card at={k.strip} style={{ padding: "34px 26px 18px", display: "flex", justifyContent: "center" }}><BaseStrip at={k.strip} typo={k.typo} /></Card>
    <Pop at={k.label}><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: INK }}><HighlighterSweep at={k.label + 0.2} color="#FCA5A5">1 SINGLE TYPO</HighlighterSweep> = GENETIC DISEASE</div></Pop>
    <Wrap gap={14}>
      <Pill at={k.sickle} text="SICKLE CELL" color={CORAL} size={26} />
      <Pill at={k.cf} text="CYSTIC FIBROSIS" color={CORAL} size={26} />
      <Pill at={k.blind} text="GENETIC BLINDNESS" color={CORAL} size={26} />
    </Wrap>
  </>} side={<>
    <Stamp at={s.symptoms} color={MUTED} title="TREAT THE SYMPTOMS…" size={30} />
    <Stamp at={s.meds} color={CORAL} title="LIFELONG MEDICATION" size={30} />
    <Stamp at={s.blood} color={CORAL} title="BLOOD TRANSFUSIONS" size={30} />
    <Stamp at={s.fix} color={INK} title="✗ NO WAY TO FIX THE GENE" size={30} />
  </>} />;
};

/* 3 · CRISPR: repeats inside bacterial DNA, the acronym, then the 3-step immune memory */
const Repeats: React.FC<{ at: number }> = ({ at }) => {
  const { t } = useT();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      {Array.from({ length: 9 }, (_, i) => {
        const rep = i % 2 === 0, o = ramp(t, at + i * 0.1, 0.25);
        return <div key={i} style={{ width: rep ? 54 : 34, height: 54, borderRadius: 8, background: rep ? TEAL : ["#C99A06", CORAL, "#2563EB", "#7C3AED"][(i - 1) / 2 % 4], opacity: o, transform: `scale(${0.6 + 0.4 * o})`, boxShadow: "0 0 0 3px #FFFFFF" }} />;
      })}
    </div>
  );
};
export const Scene3: S = ({ dur }) => {
  const { t } = useT();
  const k = T(3), s = SD(3);
  const words = ["Clustered", "Regularly", "Interspaced", "Short", "Palindromic", "Repeats"];
  return <Stage n={3} dur={dur} builder={<>
    <Wrap gap={14}><Pill at={k.yogurt} text="ORDINARY YOGURT BACTERIA" color={TEAL} size={28} /><Pill at={k.late} text="LATE 2000s" color={INK} size={28} /></Wrap>
    <Card at={k.repeats} accent={TEAL} style={{ padding: "18px 26px" }}>
      {label("STRANGE REPEATING SEQUENCES", TEAL)}
      <div style={{ marginTop: 12 }}><Repeats at={k.repeats} /></div>
    </Card>
    <Card at={k.acronym} accent={"#C99A06"} style={{ padding: "16px 26px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "2px 14px", fontFamily: SANS, fontWeight: 800, fontSize: 27, color: MUTED }}>
        {words.map((w, i) => <span key={i} style={{ opacity: ramp(t, k.acronym + i * 0.12, 0.2) }}><span style={{ color: INK, fontWeight: 900, background: t > k.crispr ? GOLD : "transparent", padding: "0 2px" }}>{w[0]}</span>{w.slice(1)}</span>)}
      </div>
      {t >= k.crispr && <div style={{ marginTop: 6 }}>{big(<>= <HighlighterSweep at={k.crispr + 0.1}>CRISPR</HighlighterSweep></>, INK, 50)}</div>}
    </Card>
    <Wrap><Pill at={k.dna} text="INSIDE BACTERIAL DNA" color={INK} size={26} /></Wrap>
  </>} side={<>
    <Step at={s.s1} n="1" title="VIRUS ATTACKS" color={CORAL} link />
    <Gap h={6} />
    <Step at={s.s2} n="2" title="DNA MUGSHOT STORED" color={"#C99A06"} link />
    <Gap h={6} />
    <Step at={s.s3} n="3" title="INVADER DESTROYED" color={TEAL} />
  </>} />;
};

/* 4 · programmable scissors — WebGL helix that Cas9 cuts in half on "snips" */
export const Scene4: S = ({ dur }) => {
  const { t } = useT();
  const k = T(4);
  const status = t >= k.snips ? ["✂ CAS9 SNIPS BOTH STRANDS", CORAL] : t >= k.locks ? ["🔒 CAS9 LOCKS ON", INK] : t >= k.finds ? ["◎ GUIDE RNA FINDS ITS ADDRESS", TEAL] : t >= k.cas ? ["+ CAS9: THE DNA CUTTER", INK] : ["GUIDE RNA SEARCHING…", TEAL];
  return <Stage n={4} dur={dur} builder={<>
    <div style={{ height: 150, position: "relative" }}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", gap: 12, justifyContent: "center", opacity: 1 - ramp(t, k.nobel - 0.3, 0.3) }}>
        <Card at={k.names} accent={TEAL} style={{ padding: "12px 24px" }}>{label("2012 · BIOCHEMISTS", TEAL)}{big("Jennifer Doudna & Emmanuelle Charpentier", INK, 30)}</Card>
        <Wrap gap={12}><Pill at={k.reprogram} text="DEFENSE → EDITOR" color={TEAL} size={24} /><Pill at={k.any} text="ANY DNA ON EARTH" color={INK} size={24} /></Wrap>
      </div>
      {t >= k.nobel && (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 26 }}>
          <StickerPop name="nobel_2020" at={k.nobel} width={150} />
          <div style={{ opacity: ramp(t, k.nobel + 0.25, 0.3) }}>{big(<HighlighterSweep at={k.nobel + 0.4}>2020 NOBEL PRIZE</HighlighterSweep>, INK, 40)}{label("CHEMISTRY · DOUDNA & CHARPENTIER", MUTED, 21)}</div>
        </div>
      )}
    </div>
    <div style={{ height: 380, display: "flex", justifyContent: "center" }}><DnaHelix3D width={COLW - 40} height={380} at={k.gps} cutAt={k.snips} /></div>
    {t >= k.gps && <div style={{ alignSelf: "center", fontFamily: SANS, fontWeight: 900, fontSize: 30, color: status[1], background: "#FBF9F3", padding: "10px 24px", borderRadius: 999, boxShadow: "0 0 0 5px #FFFFFF, 0 10px 22px rgba(24,34,47,0.2)" }}>{status[0]}</div>}
  </>} />;
};

/* 5 · the repair crew, then the cost / speed collapse as a split comparison */
export const Scene5: S = ({ dur }) => {
  const { t } = useT();
  const k = T(5);
  const colm = (at: number, title: string, c: string, rows: [number, React.ReactNode, string][]) => (
    <Card at={at} accent={c} style={{ flex: 1, padding: "20px 22px" }}>
      {label(title, c, 21)}
      {rows.map(([a, v, cap], i) => <div key={i} style={{ marginTop: 14, opacity: t >= a ? 1 : 0.0, transform: `scale(${overshoot(t, a)})`, transformOrigin: "0 50%" }}>{v}{label(cap, MUTED, 18)}</div>)}
    </Card>
  );
  return <Stage n={5} dur={dur} builder={<div style={{ position: "relative", height: 600 }}>
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 18, opacity: 1 - ramp(t, k.swap - 0.35, 0.3) }}>
      <Step at={k.cut} n="✂" title="CAS9 CUTS THE BROKEN DNA" color={CORAL} link />
      <Gap h={4} />
      <Step at={k.stitch} n="+" title="THE REPAIR CREW STITCHES IT" color={TEAL} />
      <Gap h={10} />
      <Stamp at={k.off} color={INK} title="OPTION 1 · SWITCH OFF A HARMFUL GENE" size={28} />
      <Stamp at={k.supply} color={EMERALD} title="OPTION 2 · PASTE IN A HEALTHY TEMPLATE" size={28} />
    </div>
    {t >= k.swap - 0.1 && (
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 18 }}>
        <Pop at={k.swap}>{label("GENE EDITING · THEN vs NOW", INK, 24)}</Pop>
        <div style={{ display: "flex", gap: 24 }}>
          {colm(k.swap + 0.2, "OLD GENE EDITING", CORAL, [[k.oldY, big("YEARS", CORAL, 54), "PER EDIT"], [k.oldC, <Counter key="o" at={k.oldC} from={0} to={50000} prefix="$" suffix="+" size={54} color={CORAL} />, "TENS OF THOUSANDS"]])}
          {colm(k.swap + 0.4, "CRISPR-CAS9", TEAL, [[k.newY, big("DAYS", TEAL, 54), "PER EDIT"], [k.newC, <span key="n" style={{ fontFamily: SANS, fontWeight: 900, fontSize: 54, color: TEAL }}>~$100</span>, "A SMARTPHONE-SIZED BILL"]])}
        </div>
      </div>
    )}
  </div>} />;
};

/* 6 · Victoria Gray: sickle cells → CRISPR fetal-hemoglobin switch → healthy oxygen flow */
const FlowArrow: React.FC<{ at: number }> = ({ at }) => {
  const { t } = useT();
  const d = ramp(t, at, 0.45);
  return <svg width={60} height={34} style={{ overflow: "visible", marginLeft: 26 }}><path d="M10 0 C 30 10, 0 22, 20 32" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" strokeDasharray={44} strokeDashoffset={44 * (1 - d)} /></svg>;
};
export const Scene6: S = ({ dur }) => {
  const k = T(6), s = SD(6);
  return <Stage n={6} dur={dur} builder={<>
    <Card at={k.patient} accent={TEAL} style={{ padding: "12px 24px" }}>{label("PATIENT · MISSISSIPPI · 2019", TEAL)}{big("Victoria Gray", INK, 36)}</Card>
    <Stamp at={k.sickle} color={CORAL} title="SICKLE CELLS" sub={undefined} size={34} />
    <Wrap gap={12}><Pill at={k.clog} text="CLOG VESSELS · STARVE ORGANS" color={CORAL} size={22} /><Pill at={k.marrow} text="BONE MARROW STEM CELLS" color={INK} size={22} /></Wrap>
    <FlowArrow at={k.crispr} />
    <Stamp at={k.sw} color={TEAL} title="CRISPR FETAL HEMOGLOBIN SWITCH" sub="CRISPR-Cas9 re-activates fetal hemoglobin" size={30} />
    <FlowArrow at={k.healthy - 0.2} />
    <Stamp at={k.healthy} color={EMERALD} title="HEALTHY OXYGEN FLOW" size={34} />
  </>} side={<>
    <Stamp at={s.infused} color={TEAL} title="EDITED CELLS INFUSED BACK" size={30} />
    <Stamp at={s.vanished} color={EMERALD} title={"PAIN CRISES: GONE\u00a0✓"} sub="functionally cured" size={32} />
  </>} />;
};

/* 7 · Casgevy approved; then the risk of the double-strand break */
export const Scene7: S = ({ dur }) => {
  const { t } = useT();
  const k = T(7), s = SD(7);
  const d = ramp(t, s.risk + 0.3, 0.6);
  return <Stage n={7} dur={dur} builder={<>
    <Pop at={k.stamp}>
      <div style={{ border: `6px solid ${TEAL}`, borderRadius: 16, padding: "18px 28px", transform: "rotate(-3deg)", background: "rgba(15,118,110,0.06)", boxShadow: "0 0 0 6px #FFFFFF, 0 16px 30px rgba(24,34,47,0.2)" }}>
        {label("MILESTONE · LATE 2023", TEAL, 22)}
        {big(<>CASGEVY <HighlighterSweep at={k.stamp + 0.3}>APPROVED</HighlighterSweep></>, INK, 54)}
        {label("THE 1ST CRISPR MEDICINE", INK, 24)}
      </div>
    </Pop>
    <Wrap gap={14}><Pill at={k.uk} text="UNITED KINGDOM ✓" color={TEAL} size={26} /><Pill at={k.us} text="UNITED STATES ✓" color={TEAL} size={26} /></Wrap>
    <Wrap gap={14}><Pill at={k.historic} text="A HISTORIC TURNING POINT" color={INK} size={26} /><Pill at={k.cas} text="✂ CRISPR-CAS9" color={CORAL} size={26} /></Wrap>
    <Stamp at={k.limit} color={CORAL} title="BUT: CAS9 CUTS BOTH STRANDS" size={30} />
  </>} side={<>
    <Stamp at={s.risk} color={CORAL} title="RISK: UNINTENDED CUTS & REPAIR ERRORS" size={29} />
    <Stamp at={s.ins} color={CORAL} title="+ INSERTED LETTERS" size={28} />
    <Stamp at={s.del} color={CORAL} title="− DELETED LETTERS" size={28} />
  </>} overlay={t >= s.risk + 0.3 && t < dur - 0.2 ? (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {/* coral pointer from the warning to the double-strand break on the card */}
      <path d="M1456 420 C 1380 370, 1150 400, 1000 500" fill="none" stroke={CORAL} strokeWidth={7} strokeLinecap="round" strokeDasharray={520} strokeDashoffset={520 * (1 - d)} />
      {d >= 1 && <path d="M1006 472 L996 503 L1028 501" fill="none" stroke={CORAL} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  ) : null} />;
};

/* 8 · base editing — WebGL helix whose middle rung converts coral → green with no cut */
export const Scene8: S = ({ dur }) => {
  const { t } = useT();
  const k = T(8), s = SD(8);
  const conv = (at: number, a: string, b: string) => (
    <Pop at={at}><div style={{ display: "flex", alignItems: "center", gap: 12, background: "#FBF9F3", borderRadius: 12, padding: "8px 20px", boxShadow: "0 0 0 5px #FFFFFF, 0 10px 20px rgba(24,34,47,0.2)", fontFamily: SANS, fontWeight: 900, fontSize: 44 }}>
      <span style={{ color: CORAL }}>{a}</span><span style={{ color: INK, fontSize: 34 }}>→</span><span style={{ color: EMERALD }}>{b}</span>
    </div></Pop>
  );
  return <Stage n={8} dur={dur} builder={<>
    <Wrap gap={12}><Pill at={k.liu} text="DAVID LIU & TEAM" color={INK} size={24} /><Pill at={k.chop} text="✗ NO CHOPPING" color={CORAL} size={24} /><Pill at={k.pencil} text="✓ ONE LETTER AT A TIME" color={TEAL} size={24} /></Wrap>
    <div style={{ height: 330, display: "flex", justifyContent: "center" }}><DnaHelix3D width={COLW - 40} height={330} at={k.liu} editAt={k.ct} /></div>
    <Wrap gap={12}><Pill at={k.dcas} text="DISABLED CAS9 (NO CUT)" color={INK} size={24} /><Pill at={k.conv} text="+ CONVERTER PROTEIN" color={TEAL} size={24} /><Pill at={k.glide} text="GLIDES ALONG DNA" color={"#C99A06"} size={24} /></Wrap>
    <Wrap gap={22}>{conv(k.ct, "C", "T")}{conv(k.ag, "A", "G")}{t >= k.ag + 0.3 && <Pop at={k.ag + 0.3}>{label("BACKBONE INTACT ✓", EMERALD, 24)}</Pop>}</Wrap>
  </>} side={<Stamp at={s.intact} color={EMERALD} title="DOUBLE HELIX BACKBONE: INTACT ✓" sub="no double-strand break" size={30} />} />;
};

/* 9 · Alyssa: three single-letter edits, then 28 days to remission */
export const Scene9: S = ({ dur }) => {
  const { t } = useT();
  const k = T(9), s = SD(9);
  return <Stage n={9} dur={dur} builder={<>
    <Wrap gap={14}><Pill at={k.london} text="LONDON · 2022" color={INK} size={26} /><Pill at={k.alyssa} text="ALYSSA, AGE 13" color={TEAL} size={26} /><Pill at={k.leuk} text="AGGRESSIVE T-CELL LEUKEMIA" color={CORAL} size={26} /></Wrap>
    <Gap h={6} />
    <Step at={k.e1} n="1" title="EDIT 1 · CLOAKING" sub="single-letter edit to donor immune cells" color={TEAL} link />
    <Gap h={4} />
    <Step at={k.e2} n="2" title="EDIT 2 · SELF-PROTECTION" sub="survives chemotherapy" color={TEAL} link />
    <Gap h={4} />
    <Step at={k.e3} n="3" title="EDIT 3 · CANCER TARGETING" sub="hunts down the leukemia" color={TEAL} />
    <Gap h={6} />
    <Wrap><Pill at={k.friendly} text="✓ NO ATTACKING EACH OTHER" color={EMERALD} size={24} /></Wrap>
  </>} side={
    <Pop at={s.remission}>
      <div style={{ border: `7px solid ${EMERALD}`, borderRadius: 18, padding: "18px 24px", transform: "rotate(-4deg)", background: "rgba(21,128,61,0.07)", boxShadow: "0 0 0 6px #FFFFFF, 0 18px 34px rgba(24,34,47,0.22)", textAlign: "center" }}>
        <Counter at={s.remission} from={0} to={28} size={110} color={EMERALD} />
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 36, color: EMERALD }}>DAYS</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 30, color: INK, marginTop: 6, opacity: ramp(t, s.remission + 1, 0.3) }}>COMPLETE REMISSION</div>
      </div>
    </Pop>
  } />;
};

/* 10 · prime editing: a find-and-replace window, then the 89 % gauge */
const Typed: React.FC<{ at: number; text: string; color?: string; hi?: number; hiColor?: string }> = ({ at, text, color = INK, hi, hiColor = CORAL }) => {
  const { t } = useT();
  const n = Math.floor(clamp01((t - at) / 0.9) * text.length);
  return <span style={{ fontFamily: "monospace", fontWeight: 700, fontSize: 36, letterSpacing: 4 }}>{text.slice(0, n).split("").map((ch, i) => <span key={i} style={{ color: i === hi ? hiColor : color, background: i === hi ? `${hiColor}22` : undefined }}>{ch}</span>)}</span>;
};
const Gauge: React.FC<{ at: number; to: number }> = ({ at, to }) => {
  const { t } = useT();
  const p = ramp(t, at, 1.5) * to, r = 140, cx = 170, cy = 160, a = Math.PI * (1 - p);
  const arc = (a0: number, a1: number) => `M${cx + Math.cos(a0) * r} ${cy - Math.sin(a0) * r} A${r} ${r} 0 0 1 ${cx + Math.cos(a1) * r} ${cy - Math.sin(a1) * r}`;
  return (
    <Pop at={at}>
      <div style={{ background: "#FBF9F3", borderRadius: 16, padding: "18px 14px 20px", boxShadow: "0 0 0 6px #FFFFFF, 0 18px 34px rgba(24,34,47,0.2)", textAlign: "center" }}>
        <svg viewBox="0 0 340 180" style={{ display: "block", width: "100%", height: "auto" }}>
          <path d={arc(Math.PI, 0)} fill="none" stroke="#E4DDCB" strokeWidth={30} />
          {p > 0.002 && <path d={arc(Math.PI, a)} fill="none" stroke={TEAL} strokeWidth={30} />}
          <line x1={cx} y1={cy} x2={cx + Math.cos(a) * (r - 22)} y2={cy - Math.sin(a) * (r - 22)} stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <circle cx={cx} cy={cy} r={13} fill={INK} />
        </svg>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 80, color: TEAL, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{Math.round(p * 100)}%</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 24, color: INK, marginTop: 6, lineHeight: 1.15 }}>OF KNOWN<br />DISEASE&#8209;CAUSING<br />HUMAN MUTATIONS</div>
      </div>
    </Pop>
  );
};
export const Scene10: S = ({ dur }) => {
  const { t } = useT();
  const k = T(10), s = SD(10);
  const row = (at: number, lab: string, node: React.ReactNode) => <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: t >= at ? 1 : 0.25 }}><div style={{ flex: "0 0 150px", fontFamily: SANS, fontWeight: 900, fontSize: 22, letterSpacing: 3, color: MUTED }}>{lab}</div><div style={{ flex: 1, background: "#FFFFFF", border: "3px solid #D6CFC0", borderRadius: 10, padding: "8px 16px", minHeight: 48 }}>{node}</div></div>;
  return <Stage n={10} dur={dur} builder={<>
    <Card at={k.panel} style={{ padding: 0, overflow: "hidden" }}>
      <div style={{ background: INK, color: "#FFFFFF", fontFamily: SANS, fontWeight: 900, fontSize: 22, letterSpacing: 3, padding: "12px 22px", display: "flex", gap: 10, alignItems: "center" }}>
        <span style={{ width: 14, height: 14, borderRadius: 7, background: CORAL }} /><span style={{ width: 14, height: 14, borderRadius: 7, background: GOLD }} /><span style={{ width: 14, height: 14, borderRadius: 7, background: "#22C55E" }} />
        <span style={{ marginLeft: 12 }}>SEARCH &amp; REPLACE · HUMAN GENOME</span>
      </div>
      <div style={{ padding: "22px 22px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
        {row(k.find, "FIND", t >= k.find && <Typed at={k.find} text="GCA T GGA CTT" hi={4} />)}
        {row(k.write, "REPLACE", t >= k.write && <Typed at={k.write} text="GCA A GGA CTT" hi={4} hiColor={EMERALD} />)}
        <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 16 }}>
          {t >= k.replace && <Pop at={k.replace}><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 26, color: "#FFFFFF", background: EMERALD, padding: "10px 24px", borderRadius: 10 }}>REPLACED ✓</div></Pop>}
        </div>
      </div>
    </Card>
    <Wrap gap={14} justify="center">
      {["A", "T", "C", "G"].map((b, i) => <Pop key={b} at={k.four + i * 0.12}><div style={{ width: 70, height: 70, borderRadius: 12, background: [GOLD, TEAL, CORAL, "#2563EB"][i], color: "#FFFFFF", fontFamily: SANS, fontWeight: 900, fontSize: 42, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 5px #FFFFFF" }}>{b}</div></Pop>)}
      <Pop at={k.four + 0.5}>{label("ANY OF THE FOUR LETTERS", INK, 22)}</Pop>
    </Wrap>
  </>} side={<Gauge at={s.gauge} to={0.89} />} />;
};

/* 11 · three frontiers: badges aligned above the three panels of the centred card */
export const Scene11: S = ({ dur }) => {
  const { t } = useT();
  const k = T(11);
  const B = [
    { at: k.b1, x: 702, text: "ONE-SHOT CHOLESTEROL CURE", c: CORAL },
    { at: k.b2, x: 960, text: "RESTORING INHERITED BLINDNESS", c: TEAL },
    { at: k.b3, x: 1218, text: "CLIMATE-RESILIENT CROPS", c: EMERALD },
  ];
  return <Stage n={11} dur={dur} overlay={<>
    {B.map((b, i) => {
      const d = ramp(t, b.at + 0.3, 0.35);
      return (
        <React.Fragment key={i}>
          <div style={{ position: "absolute", left: b.x - 124, top: 162, width: 248, height: 130, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
            <Pop at={b.at}><div style={{ background: "#FBF9F3", borderTop: `8px solid ${b.c}`, borderRadius: 12, padding: "10px 14px", boxShadow: "0 0 0 5px #FFFFFF, 0 14px 26px rgba(24,34,47,0.22)", textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 23, lineHeight: 1.1, color: INK }}>
              <span style={{ color: b.c }}>{i + 1}.</span> {b.text}</div></Pop>
          </div>
          {t >= b.at + 0.3 && <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <path d={`M${b.x} 300 L${b.x} 372`} stroke={b.c} strokeWidth={6} strokeLinecap="round" strokeDasharray={72} strokeDashoffset={72 * (1 - d)} />
            {d >= 1 && <path d={`M${b.x - 12} 360 L${b.x} 374 L${b.x + 12} 360`} fill="none" stroke={b.c} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
          </svg>}
        </React.Fragment>
      );
    })}
    <div style={{ position: "absolute", left: 40, top: 860, width: 340, height: 130 }}><PureSvgDnaHelix at={k.b3 + 0.6} /></div>
  </>} />;
};

/* 12 · two challenges side by side (split flex), then the ethical line */
export const Scene12: S = ({ dur }) => {
  const { t } = useT();
  const k = T(12), s = SD(12);
  const cam = camera(t, 12);
  const half = (at: number, sticker: string, n: string, title: string, c: string, extra: React.ReactNode) => (
    <Card at={at} accent={c} style={{ flex: 1, padding: "18px 20px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center" }}>
      <div style={{ height: 160, display: "flex", alignItems: "center" }}><StickerPop name={sticker} at={at + 0.15} width={160} shadow={cam.shadow} /></div>
      {label(n, c, 21)}
      {big(title, INK, 30)}
      {extra}
    </Card>
  );
  return <Stage n={12} dur={dur} builder={
    <div style={{ display: "flex", gap: 24, alignItems: "stretch" }}>
      {half(k.lipid, "lipid_nanoparticle", "CHALLENGE 1", "ORGAN DELIVERY", TEAL, <Wrap gap={10} justify="center"><Pill at={k.organs} text="BRAIN" color={INK} size={22} /><Pill at={k.organs + 0.4} text="HEART" color={INK} size={22} /></Wrap>)}
      {half(k.price, "price_tag", "CHALLENGE 2", "$2M+ COST & BIOETHICS", CORAL, <div style={{ minHeight: 50 }}>{t >= k.cost && <Counter at={k.cost} from={0} to={2000000} prefix="$" suffix="+" size={40} color={CORAL} />}{t >= k.cost && label("PER PATIENT", MUTED, 18)}</div>)}
    </div>
  } side={<>
    <Stamp at={s.cure} color={EMERALD} title="✓ CURING DEVASTATING DISEASE" size={30} />
    <Stamp at={s.traits} color={CORAL} title="✗ HERITABLE EDITS FOR NON-MEDICAL TRAITS" size={28} />
  </>} />;
};

/* 13 · finale: the helix rises in the column, then the closing line on the cream paper */
export const Scene13: S = ({ dur }) => {
  const { t } = useT();
  const k = T(13);
  const fadeAt = dur - 3.5; // all banners fade 3.5 s before the end
  const end = fadeAt + 0.8;
  const black = ramp(t, dur - 0.7, 0.67);
  return (
    <Stage n={13} dur={dur} uiOut={fadeAt} hideLogo={end - 0.3} builder={
      <div style={{ height: 620, display: "flex", justifyContent: "center" }}><DnaHelix3D width={COLW - 40} height={620} at={k.helix} rise /></div>
    }>
      {t >= fadeAt - 0.4 && <>
        <div style={{ position: "absolute", left: 110, top: 150, opacity: ramp(t, fadeAt - 0.2, 0.6) }}><PureSvgDnaHelix at={fadeAt - 0.4} vertical rise width={130} height={600} /></div>
        <div style={{ position: "absolute", right: 110, top: 150, opacity: ramp(t, fadeAt - 0.2, 0.6) }}><PureSvgDnaHelix at={fadeAt - 0.2} vertical rise width={130} height={600} /></div>
      </>}
      {t >= fadeAt && (
        <div style={{ position: "absolute", left: 260, right: 260, top: 250, textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontSize: 80, lineHeight: 1.18, color: INK, opacity: ramp(t, fadeAt, 0.6), transform: `translateY(${(1 - ramp(t, fadeAt, 0.6)) * 30}px)` }}>
          Rewriting the Code of Life —<br />
          <span style={{ color: TEAL, backgroundImage: `linear-gradient(transparent 60%, ${GOLD} 60%, ${GOLD} 92%, transparent 92%)`, backgroundRepeat: "no-repeat", backgroundSize: `${ramp(t, fadeAt + 0.4, 0.7) * 100}% 100%`, padding: "0 10px" }}>One Letter at a Time.</span>
        </div>
      )}
      {t >= end && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 610, display: "flex", justifyContent: "center", alignItems: "center", gap: 30, opacity: ramp(t, end, 0.4), transform: `scale(${0.8 + 0.2 * ramp(t, end, 0.4)})` }}>
          <div style={{ width: 150, height: 150, borderRadius: "50%", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 5px #FFFFFF, 0 14px 30px rgba(24,34,47,0.3)" }}>
            <Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 138, height: 138 }} />
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: INK }}>
            LIKE <span style={{ color: "#C99A06", fontSize: 42 }}>&amp;</span> <span style={{ background: "#DC2626", color: "#FFF", padding: "0 18px", borderRadius: 10 }}>SUBSCRIBE</span>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 400, fontSize: 28, color: MUTED, marginTop: 4 }}>for more stories that move the world</div>
          </div>
        </div>
      )}
      {black > 0 && <div style={{ position: "absolute", inset: 0, background: "#000", opacity: black, zIndex: 60 }} />}
    </Stage>
  );
};

export const SCENES = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene7, Scene8, Scene9, Scene10, Scene11, Scene12, Scene13];
export { phases };
