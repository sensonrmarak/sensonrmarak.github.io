/*
 * The beat sheet. Pure data (no Remotion imports) so `scripts/af_beats.mjs` can verify it in Node.
 *
 * Every scene runs the same 4-phase choreography (scene-local seconds):
 *   P1 0–4   evidence card flies onto the desk, headline slams down with a gold highlighter wipe
 *   P2 4–10  card slides left (translateX -340, scale 0.82); the right column builds a chart / counter / diagram
 *   P3 10–18 sticker (or callout seal) overshoot-pops under the card; a curved arrow draws itself to the card
 *   P4 18–end camera punch-in on the card's subject (scale 1.18) + the animated SVG protein wave in the corner
 * On top of that, headlines swap and builder items land on their spoken words, so something new happens at
 * least every 4 s (checked by af_beats.mjs). Times in `t` are the builder's beats (must sit inside 4.3–17.6 s).
 */
import { cue } from "./cues";

export const P2 = 4, P3 = 10, P4 = 18;
export const B0 = 4.3, B1 = 17.6; // builder window (column fades in at 4, out at 17.6)

export type Head = { at: number; text: string };
export type Plan = {
  dark: boolean;
  img: string; // file stem in public/alphafold/img
  focus: [number, number]; // main subject inside the image (0–1), used by the punch-in + reticle
  from: "bottom" | "left" | "right";
  heads: Head[];
  t: Record<string, number>; // builder beats
  sticker?: { name: string; label: string };
  callout?: { label: string; color: string };
};
const inB = (x: number) => Math.min(B1 - 0.2, Math.max(B0, x));

const s1 = (w: string, n = 0) => cue(1, w, n);
const s2 = (w: string, n = 0) => cue(2, w, n);
const s3 = (w: string, n = 0) => cue(3, w, n);
const s4 = (w: string, n = 0) => cue(4, w, n);
const s5 = (w: string, n = 0) => cue(5, w, n);
const s6 = (w: string, n = 0) => cue(6, w, n);
const s7 = (w: string, n = 0) => cue(7, w, n);
const s8 = (w: string, n = 0) => cue(8, w, n);
const s9 = (w: string, n = 0) => cue(9, w, n);
const s10 = (w: string, n = 0) => cue(10, w, n);
const s11 = (w: string, n = 0) => cue(11, w, n);
const s12 = (w: string, n = 0) => cue(12, w, n);
const s13 = (w: string, n = 0) => cue(13, w, n);

export const PLANS: Plan[] = [
  /* 1 · the code of life */ {
    dark: false, img: "scene_1_cellular_machines", focus: [0.5, 0.5], from: "bottom",
    heads: [
      { at: 0, text: "MILLIONS OF {{MICROSCOPIC MACHINES}}" },
      { at: s1("These"), text: "THESE MACHINES ARE [[PROTEINS]]" },
      { at: s1("for"), text: "50 YEARS: WHAT DO THEY {{LOOK LIKE?}}" },
      { at: s1("mystery"), text: "BIOLOGY’S GREATEST [[UNSOLVED MYSTERY]]" },
      { at: s1("Until"), text: "CRACKING THE [[CODE OF LIFE]]" },
      { at: s1("few"), text: "AN AI DID IT IN {{MINUTES}}…" },
      { at: s1("entire"), text: "…NOT AN ENTIRE [[PhD]]" },
    ],
    t: { fold: B0, carry: inB(s1("carry")), digest: inB(s1("digest")), fight: inB(s1("fight")), fire: inB(s1("fire")) },
    callout: { label: "WORKING NONSTOP IN EVERY CELL", color: "#14B8A6" },
  },
  /* 2 · from 1D string to 3D shape */ {
    dark: false, img: "scene_2_1d_to_3d_folding", focus: [0.76, 0.5], from: "left",
    heads: [
      { at: 0, text: "EVERY PROTEIN STARTS AS A {{1D STRING}}" },
      { at: s2("Yet"), text: "A FLAT RIBBON CAN’T DO {{ANYTHING}}" },
      { at: s2("Within"), text: "…THEN IT [[FOLDS]] INTO 3D" },
      { at: s2("snap"), text: "TWIST · BEND · [[SNAP]]" },
      { at: s2("origami"), text: "AN INTRICATE {{3D ORIGAMI}}" },
      { at: s2("And", 1), text: "IN BIOLOGY: [[SHAPE = FUNCTION]]" },
      { at: s2("everything"), text: "SHAPE IS {{EVERYTHING}}" },
      { at: s2("determines"), text: "SHAPE DECIDES {{WHAT IT GRABS}}…" },
      { at: s2("triggers"), text: "…WHAT IT TRIGGERS · [[WHEN IT BREAKS]]" },
    ],
    t: { flat: B0, letters: inB(s2("twenty")), useless: inB(s2("Yet")), fold: inB(s2("Within")) },
    sticker: { name: "amino_chain", label: "AMINO-ACID CHAIN" },
  },
  /* 3 · Levinthal's paradox */ {
    dark: false, img: "scene_3_levinthal_paradox", focus: [0.5, 0.5], from: "right",
    heads: [
      { at: 0, text: "SEQUENCE KNOWN · {{3D SHAPE UNKNOWN}}" },
      { at: s3("In"), text: "CYRUS LEVINTHAL · {{1969}}" },
      { at: s3("calculated"), text: "HE [[CALCULATED]] THE POSSIBILITIES" },
      { at: s3("ten"), text: "[[10^300]] POSSIBLE SHAPES" },
      { at: s3("If"), text: "CHECK EVERY {{CONFIGURATION}}…" },
      { at: s3("one", 1), text: "…[[ONE BY ONE]]" },
      { at: s3("longer"), text: "…LONGER THAN THE [[AGE OF THE UNIVERSE]]" },
      { at: s3("inside"), text: "YET INSIDE {{YOUR CELLS}}…" },
      { at: s3("exact"), text: "…IT FOLDS IN [[MILLISECONDS]]" },
    ],
    t: { seq: B0, shape: inB(s3("shape")), levinthal: inB(s3("Cyrus")), power: inB(s3("calculated")), tick: inB(s3("average")) },
    sticker: { name: "clock_universe", label: "AGE OF THE UNIVERSE" },
  },
  /* 4 · the lab bottleneck */ {
    dark: false, img: "scene_4_cryo_em_bottleneck", focus: [0.3, 0.5], from: "bottom",
    heads: [
      { at: 0, text: "MAPPING PROTEINS {{BY HAND}}" },
      { at: s4("X-ray"), text: "X-RAY CRYSTALLOGRAPHY · [[CRYO-EM]]" },
      { at: s4("Each"), text: "EACH PROTEIN: A {{GRUELING PUZZLE}}" },
      { at: s4("By"), text: "BY [[2020]]…" },
      { at: s4("seventy"), text: "…ABOUT {{170,000}} PROTEINS MAPPED" },
      { at: s4("out"), text: "OUT OF [[200 MILLION+]] KNOWN" },
    ],
    t: { xray: inB(s4("X-ray")), cryo: inB(s4("cry")), time: inB(s4("years")), cost: inB(s4("costing")) },
    callout: { label: "ONE MOLECULE AT A TIME", color: "#F43F5E" },
  },
  /* 5 · CASP */ {
    dark: false, img: "scene_5_casp_olympics", focus: [0.8, 0.4], from: "right",
    heads: [
      { at: 0, text: "CASP: THE PROTEIN-FOLDING {{OLYMPICS}}" },
      { at: s5("Critical"), text: "CRITICAL ASSESSMENT OF {{STRUCTURE PREDICTION}}" },
      { at: s5("test"), text: "WHO CAN PREDICT {{NEW PROTEIN SHAPES}}?" },
      { at: s5("purely"), text: "…FROM THE [[SEQUENCE ALONE]]" },
      { at: s5("For"), text: "FOR {{24 YEARS}}…" },
      { at: s5("snail"), text: "…PROGRESS AT A {{SNAIL’S PACE}}" },
      { at: s5("forty"), text: "STUCK BELOW [[40 / 100]]" },
      { at: s5("Google"), text: "2018: [[GOOGLE DEEPMIND]] ENTERS" },
      { at: s5("system"), text: "AN AI SYSTEM CALLED {{ALPHAFOLD}}…" },
      { at: s5("changed"), text: "…AND [[EVERYTHING CHANGED]]" },
    ],
    t: { bars: B0, predict: inB(s5("purely")), line40: inB(s5("For")) },
    sticker: { name: "deepmind_node", label: "DEEPMIND’S NEURAL NETWORK" },
  },
  /* 6 · AlphaFold 2 */ {
    dark: false, img: "scene_6_alphafold2_graph", focus: [0.5, 0.5], from: "bottom",
    heads: [
      { at: 0, text: "CASP14 · NOV 2020: [[ALPHAFOLD 2]]" },
      { at: s6("Powered"), text: "POWERED BY {{ATTENTION}}" },
      { at: s6("language"), text: "LIKE MODERN {{LANGUAGE MODELS}}" },
      { at: s6("It", 0), text: "AMINO ACIDS AS A [[3D GRAPH]]" },
      { at: s6("iteratively"), text: "{{ITERATIVELY}} REFINING…" },
      { at: s6("angles"), text: "…DISTANCES & [[ANGLES]]" },
      { at: s6("snapped"), text: "…UNTIL IT [[SNAPS INTO PLACE]]" },
      { at: s6("scores"), text: "WHEN THE {{SCORES}} CAME IN…" },
      { at: s6("ninety"), text: "MEDIAN SCORE: [[92.4]]" },
      { at: s6("precision"), text: "{{LAB-LEVEL}} PRECISION" },
      { at: s6("Scientists"), text: "SCIENTISTS DECLARED…" },
      { at: s6("problem"), text: "50-YEAR PROBLEM: [[SOLVED]]" },
    ],
    t: { fold: B0, spatial: inB(s6("spatial")), attention: inB(s6("attention")), text: inB(s6("treat")), graph: inB(s6("It", 0)) },
    callout: { label: "IT REASONS IN 3D", color: "#38BDF8" },
  },
  /* 7 · the open database */ {
    dark: false, img: "scene_7_protein_universe", focus: [0.5, 0.5], from: "left",
    heads: [
      { at: 0, text: "NOT LOCKED {{BEHIND CLOSED DOORS}}" },
      { at: s7("Partnering"), text: "DEEPMIND + {{EMBL-EBI}}" },
      { at: s7("AlphaFold"), text: "THE ALPHAFOLD [[PROTEIN STRUCTURE DATABASE]]" },
      { at: s7("Within"), text: "WITHIN {{MONTHS}}…" },
      { at: s7("two"), text: "[[200 MILLION+]] STRUCTURES" },
      { at: s7("covering"), text: "NEARLY {{EVERY ORGANISM}}" },
      { at: s7("bacteria"), text: "FROM BACTERIA & {{MALARIA PARASITES}}…" },
      { at: s7("crop"), text: "…TO CROP PLANTS & [[HUMAN CELLS]]" },
      { at: s7("What"), text: "WHAT WOULD HAVE TAKEN…" },
      { at: s7("millions"), text: "…[[HUNDREDS OF MILLIONS]] OF LAB-YEARS" },
      { at: s7("searchable"), text: "…NOW [[SEARCHABLE IN SECONDS]]" },
    ],
    t: { partner: inB(s7("Partnering")), free: inB(s7("free")), everyone: inB(s7("every")), counterCard: inB(s7("Within")), tick: inB(s7("two") - 1.5) },
    callout: { label: "FREE FOR EVERY SCIENTIST", color: "#10B981" },
  },
  /* 8 · the Nobel Prize */ {
    dark: false, img: "scene_8_nobel_prize_2024", focus: [0.33, 0.45], from: "right",
    heads: [
      { at: 0, text: "THE IMPACT WAS {{SO PROFOUND}}…" },
      { at: s8("October"), text: "OCTOBER 2024 · {{STOCKHOLM}}" },
      { at: s8("Nobel"), text: "[[NOBEL PRIZE IN CHEMISTRY]]" },
      { at: s8("Demis"), text: "DEMIS [[HASSABIS]]…" },
      { at: s8("John"), text: "…& {{JOHN JUMPER}}" },
      { at: s8("David"), text: "…AND {{DAVID BAKER}}" },
      { at: s8("For", 2), text: "A FIRST IN {{HISTORY}}" },
      { at: s8("artificial"), text: "AN [[AI BREAKTHROUGH]]…" },
      { at: s8("deepest"), text: "…UNLOCKED BIOLOGY’S {{DEEPEST SECRETS}}" },
    ],
    t: { paper: B0, prize: inB(s8("Nobel")), row1: inB(s8("Demis")), row2: inB(s8("David")) },
    callout: { label: "AI MEETS THE NOBEL PRIZE", color: "#F5C518" },
  },
  /* 9 · AlphaFold 3 */ {
    dark: false, img: "scene_9_alphafold3_docking", focus: [0.53, 0.48], from: "bottom",
    heads: [
      { at: 0, text: "A STATIC SHAPE IS {{HALF THE STORY}}" },
      { at: s9("Inside"), text: "PROTEINS [[NEVER WORK ALONE]]" },
      { at: s9("In", 1), text: "2024 · DEEPMIND + {{ISOMORPHIC LABS}}" },
      { at: s9("AlphaFold"), text: "[[ALPHAFOLD 3]]" },
      { at: s9("diffusion"), text: "A {{DIFFUSION-BASED}} ARCHITECTURE…" },
      { at: s9("image"), text: "…LIKE {{AI IMAGE GENERATORS}}" },
      { at: s9("AlphaFold", 1), text: "IT PREDICTS WHOLE [[MOLECULAR COMPLEXES]]" },
      { at: s9("dock"), text: "HOW THEY {{DOCK & INTERACT}}" },
      { at: s9("atomic"), text: "WITH [[ATOMIC ACCURACY]]" },
      { at: s9("watch"), text: "WATCH A {{MEDICINE}} LOCK ON…" },
      { at: s9("before"), text: "…[[BEFORE]] A DROP IS MADE" },
    ],
    t: { ribbon: B0, dna: inB(s9("D")), rna: inB(s9("R")), enzymes: inB(s9("enzymes")), drug: inB(s9("drug")), af3: inB(s9("Isomorphic")) },
    callout: { label: "DNA · RNA · DRUGS · TOGETHER", color: "#38BDF8" },
  },
  /* 10 · de novo design */ {
    dark: false, img: "scene_10_denovo_design", focus: [0.5, 0.5], from: "left",
    heads: [
      { at: 0, text: "EVEN MORE {{RADICAL}}…" },
      { at: s10("if"), text: "IF AI KNOWS THE {{RULES OF FOLDING}}…" },
      { at: s10("invent"), text: "CAN IT [[INVENT NEW PROTEINS]]?" },
      { at: s10("Using"), text: "RFdiffusion + {{ProteinMPNN}}" },
      { at: s10("designing"), text: "CUSTOM [[DE NOVO]] PROTEINS" },
      { at: s10("scratch"), text: "DE NOVO = {{FROM SCRATCH}}" },
      { at: s10("snake"), text: "1 · [[SNAKE-VENOM]] NEUTRALIZERS" },
      { at: s10("enzymes"), text: "2 · {{PLASTIC-EATING}} ENZYMES" },
      { at: s10("programmable"), text: "3 · VACCINE [[NANOPARTICLES]]" },
      { at: s10("directly"), text: "…DELIVERED TO {{TARGETED CELLS}}" },
    ],
    t: { rules: B0, evolution: inB(s10("evolution")), step1: 12.3, step2: 13.5, step3: inB(s10("designing")) },
    callout: { label: "GENERATIVE AI FOR PROTEINS", color: "#6366F1" },
  },
  /* 11 · AI-designed medicines */ {
    dark: false, img: "scene_11_ai_drug_pipeline", focus: [0.6, 0.68], from: "right",
    heads: [
      { at: 0, text: "HOW HUMANITY {{DISCOVERS MEDICINE}}" },
      { at: s11("Historically"), text: "THE OLD WAY…" },
      { at: s11("largely"), text: "SEARCHING [[BLINDLY]]" },
      { at: s11("Today"), text: "TODAY: {{AI DRUG DISCOVERY}}" },
      { at: s11("Isomorphic"), text: "ISOMORPHIC LABS · {{INSILICO MEDICINE}}" },
      { at: s11("AlphaFold"), text: "ALPHAFOLD-GUIDED [[MOLECULAR DESIGN]]" },
      { at: s11("billions"), text: "[[BILLIONS]] SCREENED IN DAYS" },
      { at: s11("advancing"), text: "AI-DESIGNED DRUGS ARE [[ADVANCING]]…" },
      { at: s11("human", 1), text: "…INTO {{HUMAN CLINICAL TRIALS}}" },
      { at: s11("fibrosis"), text: "CANCER · FIBROSIS · [[SUPERBUGS]]" },
    ],
    t: { years: inB(s11("ten")), cost: inB(s11("two")), fail: inB(s11("ninety")), blind: inB(s11("blindly")) },
    sticker: { name: "medicine_capsule", label: "AI-DESIGNED MEDICINE" },
  },
  /* 12 · biology is still messy */ {
    dark: false, img: "scene_12_clinical_reality", focus: [0.45, 0.5], from: "bottom",
    heads: [
      { at: 0, text: "3D SHAPE ≠ {{A CURE}}" },
      { at: s12("Biology"), text: "BIOLOGY IS STILL [[MESSY]]" },
      { at: s12("liver"), text: "SIDE EFFECTS IN THE {{HUMAN LIVER}}" },
      { at: s12("dramatically"), text: "AI ACCELERATES {{DISCOVERY}}" },
      { at: s12("multi"), text: "A MULTI-YEAR {{TREASURE HUNT}}…" },
      { at: s12("precision"), text: "…BECOMES [[PRECISION ENGINEERING]]" },
      { at: s12("but"), text: "BUT {{LAB TESTING}}…" },
      { at: s12("clinical"), text: "…& HUMAN TRIALS REMAIN [[IRREPLACEABLE]]" },
    ],
    t: { binds: inB(s12("binds")), side: inB(s12("side")), bbb: inB(s12("blood-brain")) },
    sticker: { name: "blood_brain_barrier", label: "BLOOD-BRAIN BARRIER" },
  },
  /* 13 · writing the code of life */ {
    dark: false, img: "scene_13_writing_code_of_life", focus: [0.55, 0.4], from: "bottom",
    heads: [
      { at: 0, text: "FOR CENTURIES: {{OBSERVING}} NATURE" },
      { at: s13("By"), text: "NOW: BIOLOGY AS [[ENGINEERING]]" },
      { at: s13("We", 1), text: "NO LONGER JUST {{READING}} THE CODE…" },
      { at: s13("write"), text: "…LEARNING TO [[WRITE]] IT" },
    ],
    t: { ribbon: B0, observe: B0, cracked: inB(s13("By")), engineer: inB(s13("engineering")) },
    callout: { label: "FROM READING → WRITING", color: "#F5C518" },
  },
];
