import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { AttentionGraph, Card, CaspChart, Checklist, Counter, DialGauge, LockOnRings, Pill, PowerCounter, ProgressBar, ScoreBar } from "./AnimatedChart";
import { COL_L, COL_R, CardPlate, Col, FullPlate, Scene, Split, plateAt, plateMotion } from "./Canvas";
import { HighlighterSweep, Kinetic } from "./HighlighterSweep";
import { ProteinRibbon3D } from "./ProteinRibbon3D";
import { StickerPop } from "./StickerPop";
import { CARD, CORAL, CYAN, EMERALD, GOLD, IMG, INK, SANS, SERIF, SNAP, TEAL, clamp01, cue, ramp, useT } from "./theme";

/* 13 scenes. Every cue is a spoken word: cue(scene, "word") = the moment that word starts. `dur` = scene length (s). */
type S = React.FC<{ dur: number }>;
const label = (text: string, color = "#6B7280") => <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 22, letterSpacing: 5, color }}>{text}</div>;
const big = (node: React.ReactNode, color = INK, size = 56) => <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, lineHeight: 1.05 }}>{node}</div>;

/* 1 · Cellular machines → CRACKING THE CODE OF LIFE */
export const Scene1: S = () => {
  const { t } = useT();
  const P = cue(1, "These"), U = cue(1, "Until");
  const jobs: [string, string][] = [["CARRY OXYGEN", "carry"], ["DIGEST FOOD", "digest"], ["FIGHT VIRUSES", "fight"], ["FIRE BRAIN SIGNALS", "fire"]];
  return (
    <Scene dark>
      {t < P + 0.6 && (
        <AbsoluteFill style={{ opacity: 1 - ramp(t, P, 0.5) }}>
          <Kinetic at={0.2} dark lines={["MILLIONS OF {{MICROSCOPIC MACHINES}}", "INSIDE EVERY CELL"]} accent={CYAN} size={58} />
          <Split>
            <Col w="35%" gap={26} align="flex-start">{jobs.map(([s, w], i) => <Pill key={i} at={cue(1, w)} text={s} color={[TEAL, CORAL, "#6366F1", GOLD][i]} size={44} />)}</Col>
            <Col w="60%"><ProteinRibbon3D width={1000} height={640} progress={ramp(t, 0.6, 13)} rotY={t * 0.45} glow /></Col>
          </Split>
        </AbsoluteFill>
      )}
      <FullPlate src={IMG(1, "cellular_machines")} from={P} scrim={t > U ? 0.55 * ramp(t, U, 0.5) : 0.1} />
      <Kinetic at={P + 0.2} dark lines={["THESE MACHINES ARE [[PROTEINS]]"]} size={62} out={cue(1, "for") - 0.1} />
      <Kinetic at={cue(1, "for")} dark lines={["50 YEARS: WHAT DO THEY {{LOOK LIKE?}}"]} accent={CYAN} size={62} out={U - 0.1} />
      <Kinetic at={U + 0.1} dark align="center" y={380} lines={["CRACKING THE", "[[CODE OF LIFE]]"]} size={118} rot={-2} stagger={0.12} />
    </Scene>
  );
};

/* 2 · 1D string → 3D shape */
export const Scene2: S = () => {
  const { t } = useT();
  const W = cue(2, "Within"), B = cue(2, "And", 1);
  return (
    <Scene>
      {t < B + 0.5 && (
        <AbsoluteFill style={{ opacity: 1 - ramp(t, B, 0.45) }}>
          <Kinetic at={0.2} lines={["EVERY PROTEIN STARTS AS A {{1D STRING}}"]} size={60} out={cue(2, "Yet") - 0.1} />
          <Kinetic at={cue(2, "Yet")} lines={["A FLAT RIBBON CAN’T DO {{ANYTHING}}"]} size={60} out={W - 0.1} />
          <Kinetic at={W} lines={["…THEN IT [[FOLDS]] INTO 3D"]} size={60} />
          <Split>
            <Col w="40%" gap={40}>
              <StickerPop name="amino_chain" at={cue(2, "amino")} width={640} height={360} />
              <Card at={cue(2, "twenty")} width="auto" accent={TEAL}>{big(<><HighlighterSweep at={cue(2, "twenty") + 0.3}>20</HighlighterSweep> AMINO ACID</>, INK, 44)}{label("BUILDING BLOCKS")}</Card>
            </Col>
            <Col w="55%"><ProteinRibbon3D width={900} height={620} progress={ramp(t, W + 0.3, cue(2, "sculpture") - W)} rotY={0.4 + t * 0.35} /></Col>
          </Split>
        </AbsoluteFill>
      )}
      {t >= B && <>
        <Kinetic at={cue(2, "shape")} lines={["[[SHAPE = FUNCTION]]"]} size={70} />
        <Split><Col w="100%"><CardPlate src={IMG(2, "1d_to_3d_folding")} width={1173} at={B} from="drop" /></Col></Split>
      </>}
    </Scene>
  );
};

/* 3 · Levinthal's paradox */
export const Scene3: S = () => {
  const { t } = useT();
  const TEN = cue(3, "ten"), IF = cue(3, "If"), IN = cue(3, "inside");
  return (
    <Scene dark>
      <FullPlate src={IMG(3, "levinthal_paradox")} focus={[0.5, 0.45]} scrim={0.15 + 0.5 * ramp(t, IF, 0.6)} />
      <Kinetic at={0.2} dark lines={["SEQUENCE KNOWN · {{3D SHAPE UNKNOWN}}"]} accent={CYAN} size={58} out={cue(3, "nineteen") - 0.1} />
      <Kinetic at={cue(3, "nineteen")} dark lines={["CYRUS LEVINTHAL, {{1969}}"]} accent={GOLD} size={58} out={TEN - 0.1} />
      {t >= TEN && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 36, display: "flex", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 34, background: "rgba(14,22,30,0.9)", padding: "8px 44px 14px", borderRadius: 14, boxShadow: `0 0 0 2px ${GOLD}66, 0 18px 40px rgba(0,0,0,0.5)` }}>
            <PowerCounter at={TEN} to={300} size={124} />
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 46, color: "#F3EFE4", lineHeight: 1.05 }}>POSSIBLE<br />SHAPES</div>
          </div>
        </div>
      )}
      <Split top={470} height={420}>
        <Col w={300}><StickerPop name="clock_universe" at={IF + 0.2} width={260} height={400} /></Col>
        <Col w={640}><Card at={cue(3, "longer")} dark accent={CORAL}>{label("BRUTE FORCE", CORAL)}{big("Longer than the age of the universe", "#F3EFE4", 50)}</Card></Col>
        <Col w={640}><Card at={IN} dark accent={TEAL}>{label("LIVING CELL", TEAL)}{big(<>{"< 0.001 seconds"}</>, "#F3EFE4", 50)}</Card></Col>
      </Split>
    </Scene>
  );
};

/* 4 · the lab bottleneck */
export const Scene4: S = () => {
  const Y = cue(4, "years"), C = cue(4, "costing"), M = cue(4, "By");
  return (
    <Scene>
      <Kinetic at={0.2} lines={["MAPPING PROTEINS {{BY HAND}}"]} accent={CORAL} size={60} out={cue(4, "X-ray") - 0.1} />
      <Kinetic at={cue(4, "X-ray")} lines={["X-RAY CRYSTALLOGRAPHY · [[CRYO-EM]]"]} size={60} out={cue(4, "Each") - 0.1} />
      <Kinetic at={cue(4, "Each")} lines={["1 PROTEIN = {{YEARS + $100,000+}}"]} accent={CORAL} size={60} out={M - 0.1} />
      <Kinetic at={M} lines={["BY 2020: [[0.08%]] MAPPED"]} size={60} />
      <Split>
        <Col w={COL_L}><CardPlate src={IMG(4, "cryo_em_bottleneck")} width={COL_L} at={0.1} from="left" /></Col>
        <Col w={COL_R} gap={34}>
          <Card at={Y - 0.3} accent={CORAL}>
            <DialGauge at={Y} label="TIME PER PROTEIN" value="YEARS" />
            <div style={{ height: 18 }} />
            <DialGauge at={C} label="COST PER PROTEIN" value={<Counter at={C} from={0} to={100000} prefix="$" suffix="+" size={50} color={CORAL} />} />
          </Card>
          <Card at={M} accent={CORAL}>
            {label("MAPPED BY 2020")}
            <div style={{ display: "flex", alignItems: "baseline", gap: 14, margin: "6px 0 14px" }}>
              <Counter at={cue(4, "roughly")} from={0} to={170000} size={58} />
              <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, color: "#6B7280" }}>/ 200,000,000+</span>
            </div>
            <ProgressBar at={cue(4, "out")} frac={0.0008} />
          </Card>
        </Col>
      </Split>
    </Scene>
  );
};

/* 5 · CASP, the protein olympics */
export const Scene5: S = () => {
  const { t } = useT();
  const F = cue(5, "For"), G = cue(5, "Google");
  return (
    <Scene>
      <Kinetic at={0.2} lines={["CASP: THE PROTEIN-FOLDING {{OLYMPICS}}"]} size={60} out={F - 0.1} />
      <Kinetic at={F} lines={["24 YEARS STUCK BELOW {{40 / 100}}"]} accent={CORAL} size={60} out={G - 0.2} />
      <Kinetic at={G} lines={["2018: [[DEEPMIND ENTERS]]"]} size={60} />
      {t < F + 0.5 && <Split><Col w="100%"><CardPlate src={IMG(5, "casp_olympics")} width={1173} at={0.1} out={F} /></Col></Split>}
      {t >= F && (
        <Split>
          <Col w={1040}><Card at={F}><CaspChart at={F + 0.3} markAt={cue(5, "AlphaFold")} width={980} height={560} /></Card></Col>
          <Col w={600} gap={30}>
            <StickerPop name="deepmind_node" at={G} width={440} height={390} glow={CYAN} />
            <Card at={G + 0.4} accent={CYAN} width="auto">{big("2018: DeepMind enters CASP", INK, 40)}</Card>
          </Col>
        </Split>
      )}
    </Scene>
  );
};

/* 6 · AlphaFold 2 at CASP14 */
export const Scene6: S = () => {
  const { t } = useT();
  const R = cue(6, "It"), N9 = cue(6, "ninety"), SOL = cue(6, "Scientists");
  return (
    <Scene dark>
      <FullPlate src={IMG(6, "alphafold2_graph")} out={R} scrim={0.15} />
      <Kinetic at={0.2} dark lines={["CASP14 · NOV 2020: [[ALPHAFOLD 2]]"]} size={60} out={cue(6, "Powered") - 0.1} />
      <Kinetic at={cue(6, "Powered")} dark lines={["POWERED BY {{ATTENTION}}", "A SPATIAL TRANSFORMER"]} accent={CYAN} size={58} out={R - 0.1} />
      <Kinetic at={R} dark lines={["AMINO ACIDS AS A {{3D GRAPH}}"]} accent={CYAN} size={60} out={N9 - 0.3} />
      <Kinetic at={N9 - 0.2} dark lines={["MEDIAN SCORE: [[92.4]] — LAB-LEVEL"]} size={60} out={SOL - 0.1} />
      <Kinetic at={SOL} dark lines={["50-YEAR PROBLEM: [[SOLVED]]"]} size={64} />
      {t >= R && (
        <Split>
          <Col w={COL_L}>
            <div style={{ position: "relative", width: 960, height: 640, opacity: ramp(t, R, 0.5) }}>
              <ProteinRibbon3D width={960} height={640} progress={ramp(t, R + 0.2, cue(6, "snapped") - R)} rotY={t * 0.4} glow />
              <AttentionGraph at={R + 0.3} width={960} height={640} />
            </div>
          </Col>
          <Col w={COL_R}>{t >= N9 - 0.6 && <div style={{ opacity: ramp(t, N9 - 0.6, 0.4) }}><ScoreBar at={N9} value={92.4} width={600} height={620} /></div>}</Col>
        </Split>
      )}
    </Scene>
  );
};

/* 7 · 200 million structures, open to everyone */
export const Scene7: S = () => {
  const { t } = useT();
  const W = cue(7, "Within"), WH = cue(7, "What");
  const orgs: [string, string, string][] = [["BACTERIA", "bacteria", TEAL], ["PARASITES", "malaria", CORAL], ["PLANTS", "crop", EMERALD], ["HUMAN", "human", CYAN]];
  return (
    <Scene dark>
      <FullPlate src={IMG(7, "protein_universe")} scrim={0.12 + 0.4 * ramp(t, W, 0.6)} />
      <Kinetic at={0.2} dark lines={["NOT LOCKED {{BEHIND CLOSED DOORS}}"]} accent={CYAN} size={60} out={cue(7, "Partnering") - 0.1} />
      <Kinetic at={cue(7, "Partnering")} dark lines={["DEEPMIND + EMBL-EBI: [[FREE & OPEN]]"]} size={60} out={W - 0.1} />
      <Kinetic at={W} dark lines={["ALPHAFOLD PROTEIN {{STRUCTURE DATABASE}}"]} accent={CYAN} size={60} out={WH - 0.1} />
      <Kinetic at={WH} dark lines={["SEARCHABLE [[IN SECONDS]]"]} size={64} />
      <Split top={250} height={360}>
        <Col w="100%">
          <Card at={W + 0.2} dark accent={GOLD} width="auto" style={{ textAlign: "center", padding: "26px 60px" }}>
            <Counter at={cue(7, "two") - 1.6} from={170000} to={200000000} log size={124} color={GOLD} suffix="+" />
            {label("PROTEIN STRUCTURES · OPEN-SOURCED", "#CFE3F0")}
          </Card>
        </Col>
      </Split>
      <Split top={680} height={130}>
        {orgs.map(([s, w, c], i) => <Col key={i} w={380}><Pill at={cue(7, w)} text={s} color={c} size={36} /></Col>)}
      </Split>
    </Scene>
  );
};

/* 8 · the 2024 Nobel Prize */
export const Scene8: S = () => {
  const { t, sp } = useT();
  const N = cue(8, "Nobel"), H = cue(8, "Demis"), BK = cue(8, "David"), F = cue(8, "For", 2);
  const clip = sp(N - 0.4, SNAP);
  return (
    <Scene>
      <Kinetic at={0.2} lines={["AN {{AI BREAKTHROUGH}} …"]} size={60} out={N - 0.5} />
      <Kinetic at={N - 0.4} lines={["2024 [[NOBEL PRIZE IN CHEMISTRY]]"]} size={60} out={F - 0.1} />
      <Kinetic at={F} lines={["A FIRST IN {{HISTORY}}"]} accent="#B45309" size={60} />
      <Split>
        <Col w={COL_L}><CardPlate src={IMG(8, "nobel_prize_2024")} width={COL_L} at={0.1} from="left" /></Col>
        <Col w={COL_R}>
          {t >= N - 0.4 && (
            <div style={{ width: "100%", boxSizing: "border-box", background: "#F7F1DE", padding: "26px 34px 30px", boxShadow: "0 0 0 6px #FFFFFF, 0 18px 36px rgba(0,0,0,0.25)", transform: `translateX(${(1 - Math.min(1, clip)) * 800}px) rotate(${1.5 + (1 - Math.min(1, clip)) * 8}deg)`, fontFamily: SERIF, color: INK }}>
              <div style={{ display: "flex", justifyContent: "space-between", borderBottom: `3px double ${INK}`, paddingBottom: 8, fontFamily: SANS, fontWeight: 800, fontSize: 18, letterSpacing: 4 }}><span>STOCKHOLM</span><span>OCTOBER 2024</span></div>
              <div style={{ fontWeight: 700, fontSize: 52, lineHeight: 1.1, margin: "16px 0 8px" }}><HighlighterSweep at={N + 0.2}>Nobel Prize</HighlighterSweep> in Chemistry</div>
              {[[H, "Demis Hassabis & John Jumper", "for AlphaFold: protein structure prediction"], [BK, "David Baker", "for computational protein design"]].map(([at, who, why], i) => (
                <div key={i} style={{ marginTop: 18, paddingTop: 14, borderTop: "1px solid #CFC5AE", opacity: clamp01(((t - (at as number)) * 4)), transform: `translateY(${(1 - clamp01((t - (at as number)) * 3)) * 16}px)` }}>
                  <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 34 }}>{who as string}</div>
                  <div style={{ fontStyle: "italic", fontSize: 26, color: "#4B5563" }}>{why as string}</div>
                </div>
              ))}
            </div>
          )}
        </Col>
      </Split>
    </Scene>
  );
};

/* 9 · AlphaFold 3: molecules docking together */
export const Scene9: S = ({ dur }) => {
  const { t } = useT();
  const IN = cue(9, "In", 1), AF = cue(9, "AlphaFold"), DK = cue(9, "dock");
  const [px, py] = plateAt(0.53, 0.48, plateMotion(t, IN, dur, IMG(9, "alphafold3_docking")));
  const parts: [string, string, string][] = [["DNA", "D", CYAN], ["RNA", "R", TEAL], ["ENZYMES", "enzymes", "#6366F1"], ["DRUG MOLECULES", "drug", GOLD]];
  return (
    <Scene dark>
      {t < IN + 0.6 && (
        <AbsoluteFill style={{ opacity: 1 - ramp(t, IN, 0.5) }}>
          <Kinetic at={0.2} dark lines={["A STATIC SHAPE IS {{HALF THE STORY}}"]} accent={CYAN} size={60} out={cue(9, "Inside") - 0.1} />
          <Kinetic at={cue(9, "Inside")} dark lines={["PROTEINS [[NEVER WORK ALONE]]"]} size={60} />
          <Split>
            <Col w={COL_L}><ProteinRibbon3D width={960} height={640} progress={1} rotY={t * 0.5} glow /></Col>
            <Col w={COL_R} gap={30}>{parts.map(([s, w, c], i) => <Pill key={i} at={cue(9, w)} text={`BINDS ${s}`} color={c} size={36} />)}</Col>
          </Split>
        </AbsoluteFill>
      )}
      <FullPlate src={IMG(9, "alphafold3_docking")} from={IN} scrim={0.12} />
      {t >= IN && <>
        <Kinetic at={IN + 0.1} dark lines={["2024 · DEEPMIND + ISOMORPHIC LABS"]} size={52} out={AF - 0.1} />
        <Kinetic at={AF} dark lines={["[[ALPHAFOLD 3]] · DNA • RNA • DRUGS", "ATOMIC INTERACTION PREDICTION"]} size={54} />
        <LockOnRings at={DK - 0.3} x={px} y={py} r={120} />
      </>}
    </Scene>
  );
};

/* 10 · de novo protein design */
export const Scene10: S = () => {
  const U = cue(10, "Using");
  const items: [string, string][] = [["VENOM NEUTRALIZERS", "snake"], ["PLASTIC-EATING ENZYMES", "enzymes"], ["TARGETED VACCINE NANOCAGES", "programmable"]];
  return (
    <Scene>
      <Kinetic at={0.2} lines={["CAN AI INVENT {{NEW PROTEINS}}?"]} size={60} out={U - 0.1} />
      <Kinetic at={U} lines={["RFdiffusion + ProteinMPNN: [[DE NOVO DESIGN]]"]} size={54} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 200, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
        <CardPlate src={IMG(10, "denovo_design")} width={1000} at={0.1} from="drop" tilt={-0.8} />
        <div style={{ width: 1080, display: "flex", justifyContent: "space-between", gap: 24 }}>
          {items.map(([s, w], i) => <div key={i} style={{ width: 344, display: "flex" }}><Card at={cue(10, w)} accent={[CORAL, TEAL, "#6366F1"][i]} style={{ padding: "14px 20px" }}>{big(s, INK, 27)}</Card></div>)}
        </div>
      </div>
    </Scene>
  );
};

/* 11 · AI-guided drug pipeline */
export const Scene11: S = () => {
  const TD = cue(11, "Today"), ADV = cue(11, "advancing");
  return (
    <Scene dark>
      <Kinetic at={0.2} dark lines={["HOW HUMANITY {{DISCOVERS MEDICINE}}"]} accent={CYAN} size={60} out={cue(11, "largely") - 0.1} />
      <Kinetic at={cue(11, "largely")} dark lines={["SEARCHING [[BLINDLY]]"]} size={60} out={TD - 0.1} />
      <Kinetic at={TD} dark lines={["TODAY: {{ALPHAFOLD-GUIDED DESIGN}}"]} accent={TEAL} size={60} />
      <Split>
        <Col w={COL_L}><CardPlate src={IMG(11, "ai_drug_pipeline")} width={COL_L} at={0.1} from="left" dark /></Col>
        <Col w={COL_R} gap={26}>
          <Card at={cue(11, "ten")} dark accent={CORAL}>{label("TRADITIONAL PHARMA", CORAL)}{big("10–15 yrs • $2B+ • 90% fail", "#F3EFE4", 42)}</Card>
          <Card at={cue(11, "screen")} dark accent={TEAL}>{label("AI-GUIDED DESIGN", TEAL)}{big("Billions screened in days", "#F3EFE4", 42)}</Card>
          <div style={{ display: "flex", alignItems: "center", gap: 24, width: "100%" }}>
            <StickerPop name="medicine_capsule" at={ADV} width={230} height={150} glow={EMERALD} />
            <Card at={ADV + 0.3} dark accent={EMERALD} style={{ flex: 1 }}>{big("AI-designed drugs in human clinical trials", "#F3EFE4", 32)}</Card>
          </div>
        </Col>
      </Split>
    </Scene>
  );
};

/* 12 · clinical reality */
export const Scene12: S = () => {
  const BB = cue(12, "blood-brain");
  return (
    <Scene>
      <Kinetic at={0.2} lines={["3D SHAPE ≠ {{A CURE}}"]} accent={CORAL} size={60} out={cue(12, "Biology") - 0.1} />
      <Kinetic at={cue(12, "Biology")} lines={["BIOLOGY IS STILL [[MESSY]]"]} size={60} out={cue(12, "dramatically") - 0.3} />
      <Kinetic at={cue(12, "dramatically") - 0.2} lines={["AI SPEEDS UP {{DISCOVERY}} — NOT TESTING"]} accent={TEAL} size={56} />
      <Split>
        <Col w={COL_L}><CardPlate src={IMG(12, "clinical_reality")} width={COL_L} at={0.1} from="left" /></Col>
        <Col w={COL_R} gap={30}>
          <Card at={cue(12, "molecule") - 0.2}>
            <Checklist title="STILL HAS TO PASS" items={[{ at: cue(12, "side"), text: "Toxicity", sub: "unexpected side effects in the liver" }, { at: BB, text: "Blood-brain barrier", sub: "can it reach the brain?" }, { at: cue(12, "clinical"), text: "Human clinical trials", sub: "irreplaceable" }]} />
          </Card>
          <StickerPop name="blood_brain_barrier" at={BB} width={230} height={220} glow={CORAL} />
        </Col>
      </Split>
    </Scene>
  );
};

/* 13 · finale: from reading the code of life to writing it */
export const Scene13: S = ({ dur }) => {
  const { t } = useT();
  const fadeAt = dur - 3.5;
  const ui = 1 - ramp(t, fadeAt - 0.4, 0.4);
  const rise = ramp(t, 0.3, dur - 4);
  const end = fadeAt + 0.8; // Like & Subscribe card (dur includes the 1-second fade-out buffer)
  const black = ramp(t, dur - 0.7, 0.67); // fade to black inside the final-second buffer
  return (
    <Scene dark hideLogo={end - 0.3}>
      <FullPlate src={IMG(13, "writing_code_of_life")} focus={[0.45, 0.55]} scrim={0.15 + 0.45 * ramp(t, fadeAt - 0.4, 0.6)} />
      <AbsoluteFill style={{ opacity: ui }}>
        <div style={{ position: "absolute", left: 1040, top: 300 + (1 - rise) * 260, opacity: ramp(t, 0.3, 1) }}>
          <ProteinRibbon3D width={760} height={560} progress={0.25 + 0.75 * rise} rotY={t * 0.35} glow />
        </div>
        <Kinetic at={0.2} dark lines={["FOR CENTURIES: {{OBSERVING}} NATURE"]} accent={CYAN} size={60} out={cue(13, "By") - 0.1} />
        <Kinetic at={cue(13, "By")} dark lines={["NOW: BIOLOGY AS [[ENGINEERING]]"]} size={60} />
      </AbsoluteFill>
      {t >= fadeAt && (
        <div style={{ position: "absolute", left: 120, right: 120, top: 250, textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontSize: 86, lineHeight: 1.18, color: "#F7F3E8", opacity: ramp(t, fadeAt, 0.6), transform: `translateY(${(1 - ramp(t, fadeAt, 0.6)) * 30}px)`, textShadow: "0 6px 30px rgba(0,0,0,0.6)" }}>
          From Reading the Code of Life —<br /><span style={{ color: GOLD }}>to Writing It.</span>
        </div>
      )}
      {t >= end && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", alignItems: "center", gap: 30, opacity: ramp(t, end, 0.4), transform: `scale(${0.8 + 0.2 * ramp(t, end, 0.4)})` }}>
          <div style={{ width: 150, height: 150, borderRadius: "50%", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 5px #FFFFFF, 0 14px 30px rgba(0,0,0,0.4)" }}>
            <Img src={staticFile("bgmi/senson_logo_ink.png")} style={{ width: 138, height: 138 }} />
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: "#F7F3E8" }}>
            LIKE <span style={{ color: GOLD, fontSize: 42 }}>&amp;</span> <span style={{ background: "#DC2626", color: "#FFF", padding: "0 18px", borderRadius: 10 }}>SUBSCRIBE</span>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 400, fontSize: 28, color: "#BFD3E0", marginTop: 4 }}>for more stories that move the world</div>
          </div>
        </div>
      )}
      {black > 0 && <AbsoluteFill style={{ background: "#000", opacity: black, zIndex: 60 }} />}
    </Scene>
  );
};

export const SCENES = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene7, Scene8, Scene9, Scene10, Scene11, Scene12, Scene13];
export { CARD };
