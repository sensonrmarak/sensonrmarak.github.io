/*
 * CRISPR beat sheet. Pure data (no Remotion imports) so `scripts/cr_beats.mjs` can verify it in Node.
 *
 * Default 4-phase choreography (scene-local seconds, overridable per scene):
 *   P1 0–p2    evidence card flies onto the desk, headline slams down with a gold highlighter sweep
 *   P2 p2–p4   card slides into the left lane (flex, gap 48); the right column builds a counter / diagram
 *   P3 p3–p4   die-cut sticker (or callout seal) overshoot-pops under the card; a curved arrow draws to the card
 *   P4 p4–end  camera punch-in on the card's subject + the pure-SVG DNA helix in the corner; the free right
 *              margin gets "side" stamps (milestones, warnings, remission counters)
 * Every headline / build / stamp lands on the word that names it (times from the Kokoro word timings), and
 * cr_beats.mjs checks that something new happens at least every ~4.5 s.
 */
import { cue } from "./cues";

export const DEF = { p2: 4, p3: 10, p4: 18 };
export type Head = { at: number; text: string };
export type Plan = {
  img: string; // file stem in public/crispr/img
  focus: [number, number]; // subject inside the image (0–1) for the punch-in + reticle
  ring?: boolean; // false = no gold target ring in P4 (images without a single subject)
  from: "bottom" | "left" | "right";
  layout?: "stage" | "panels" | "finale";
  p2?: number; p3?: number; p4?: number; // phase overrides (p4 ≥ 90 = no punch-in)
  heads: Head[];
  t: Record<string, number>; // right-column builder beats (inside p2+0.3 … p4-0.4)
  side?: Record<string, number>; // P4 right-margin beats (≥ p4)
  sticker?: { name: string; label: string };
  callout?: { label: string; color: string };
};
export const phases = (p: Plan) => ({ p2: p.p2 ?? DEF.p2, p3: p.p3 ?? DEF.p3, p4: p.p4 ?? DEF.p4 });

const c = (n: number) => (w: string, k = 0) => cue(n, w, k);
const [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13] = Array.from({ length: 13 }, (_, i) => c(i + 1));
const TEAL = "#0F766E", CORAL = "#DC2626", GOLD = "#C99A06";

export const PLANS: Plan[] = [
  /* 1 · the 3-billion-letter instruction manual */ {
    img: "scene_1_dna_instruction_manual", focus: [0.52, 0.41], from: "bottom",
    heads: [
      { at: 0, text: "THE [[3-BILLION-LETTER]] CODE OF LIFE" },
      { at: s1("Written"), text: "AN ALPHABET OF JUST {{FOUR LETTERS}}" },
      { at: s1("dictates"), text: "EYES · HEARTBEAT · [[INHERITED DISEASE]]" },
      { at: s1("single"), text: "ONE TYPO = {{A LIFETIME OF SUFFERING}}" },
      { at: s1("Until"), text: "AN [[ANCIENT WEAPON]] FROM BACTERIA" },
      { at: s1("molecular"), text: "{{MOLECULAR SCISSORS}} FOR HUMAN DNA" },
    ],
    t: { helix: 4.3, count: s1("three"), a: s1("eh"), t: s1("tee"), c: s1("see"), g: s1("jee") },
    side: { cure: s1("permanent"), bacteria: s1("bacteria") },
    callout: { label: "AN INSTRUCTION MANUAL IN EVERY CELL", color: TEAL },
  },
  /* 2 · one letter can break it */ {
    img: "scene_2_single_letter_typo", focus: [0.495, 0.51], from: "left",
    heads: [
      { at: 0, text: "HOW [[FRAGILE]] IS THE CODE?" },
      { at: s2("Out"), text: "3 BILLION LETTERS · {{ONE TYPO}}" },
      { at: s2("can"), text: "[[ONE LETTER]] = GENETIC DISEASE" },
      { at: s2("For"), text: "DECADES OF {{TREATING SYMPTOMS}}" },
      { at: s2("because"), text: "NO WAY TO [[FIX THE SOURCE]]" },
    ],
    t: { strip: 4.3, typo: s2("turning"), label: s2("can"), sickle: s2("sickle"), cf: s2("cystic"), blind: s2("blindness") },
    side: { symptoms: s2("symptoms"), meds: s2("lifelong"), blood: s2("transfusions"), fix: s2("fix") },
    callout: { label: "1 LETTER OUT OF 3,000,000,000", color: CORAL },
  },
  /* 3 · a bacterial immune memory */ {
    img: "scene_3_bacterial_defense", focus: [0.54, 0.46], from: "right",
    heads: [
      { at: 0, text: "THE BREAKTHROUGH CAME FROM [[YOGURT]]" },
      { at: s3("In"), text: "LATE 2000s: {{STRANGE REPEATS}}" },
      { at: s3("Whenever"), text: "WHEN A [[VIRUS ATTACKS]]…" },
      { at: s3("copied"), text: "…BACTERIA {{KEEP A COPY}}" },
      { at: s3("mugshot"), text: "A MOLECULAR [[‘MOST WANTED’]] FILE" },
      { at: s3("destroy"), text: "RECOGNIZE → {{DESTROY}}" },
    ],
    t: { yogurt: 4.3, late: s3("two"), repeats: s3("repeating"), acronym: s3("sequences"), dna: s3("bacterial"), crispr: s3("crisper") },
    side: { s1: 18.3, s2: s3("stored"), s3: s3("destroy") },
    callout: { label: "CRISPR: BACTERIAL IMMUNE MEMORY", color: TEAL },
  },
  /* 4 · programmable molecular scissors */ {
    img: "scene_4_crispr_cas9_scissors", focus: [0.52, 0.5], from: "bottom", p3: s4("guide"), p4: 99,
    heads: [
      { at: 0, text: "2012: [[PROGRAMMABLE MOLECULAR SCISSORS]]" },
      { at: s4("realized"), text: "REPROGRAM A {{BACTERIAL DEFENSE}}" },
      { at: s4("searching"), text: "SEARCHING [[3 BILLION LETTERS]]" },
      { at: s4("Cas"), text: "+ {{CAS9}}: THE DNA CUTTER" },
      { at: s4("Wherever"), text: "FIND THE ADDRESS → [[SNIP]]" },
    ],
    t: { names: 4.3, reprogram: s4("reprogram"), any: s4("any"), gps: s4("searching"), cas: s4("Cas"), nobel: 25.2, finds: s4("finds"), locks: s4("locks"), snips: s4("snips") },
    sticker: { name: "guide_rna", label: "GUIDE RNA = MOLECULAR GPS" },
  },
  /* 5 · the cell's repair crew, and the price collapse */ {
    img: "scene_5_cellular_repair_crew", focus: [0.5, 0.45], from: "left", p4: 99,
    heads: [
      { at: 0, text: "THE CELL’S [[REPAIR CREW]]" },
      { at: s5("Scientists"), text: "SWITCH IT OFF · OR {{REPLACE IT}}" },
      { at: s5("Suddenly"), text: "GENE EDITING GOT [[FAST & CHEAP]]" },
      { at: s5("price"), text: "{{THE PRICE OF A SMARTPHONE}}" },
    ],
    t: { cut: 4.3, stitch: s5("stitch"), off: s5("switch"), supply: s5("supply"), swap: s5("Suddenly"), oldY: s5("years"), oldC: s5("thousands"), newY: s5("days"), newC: s5("smartphone") },
    callout: { label: "CUT → THE CELL STITCHES IT BACK", color: TEAL },
  },
  /* 6 · Victoria Gray */ {
    img: "scene_6_sickle_cell_transformation", focus: [0.74, 0.555], from: "right", p3: s6("starve"), p4: 30.5,
    heads: [
      { at: 0, text: "2019: VICTORIA GRAY’S [[HISTORIC RECOVERY]]" },
      { at: s6("Born"), text: "SEVERE [[SICKLE CELL DISEASE]]" },
      { at: s6("Victoria", 1), text: "A LIFE IN {{EMERGENCY ROOMS}}" },
      { at: s6("Doctors"), text: "EDIT A [[GENETIC SWITCH]]" },
      { at: s6("Within"), text: "PAIN CRISES: {{GONE}}" },
      { at: s6("functionally"), text: "[[FUNCTIONALLY CURED]]" },
    ],
    t: { patient: s6("Mississippi"), sickle: s6("crescent"), clog: s6("clog"), marrow: s6("bone"), crispr: s6("crisper"), sw: s6("switch"), healthy: s6("healthy") },
    side: { infused: s6("infused"), vanished: s6("vanished") },
    callout: { label: "CRESCENT CELLS STARVE ORGANS", color: CORAL },
  },
  /* 7 · Casgevy, and the limits of scissors */ {
    img: "scene_7_double_strand_break", focus: [0.49, 0.49], from: "bottom",
    heads: [
      { at: 0, text: "[[2023]]: CASGEVY APPROVED" },
      { at: s7("world"), text: "THE {{FIRST CRISPR MEDICINE}}" },
      { at: s7("Yet"), text: "BUT THERE’S A [[LIMITATION]]" },
      { at: s7("slicing"), text: "HEAVY SCISSORS · {{DELICATE MANUSCRIPT}}" },
      { at: s7("Sometimes"), text: "[[MESSY REPAIRS]]" },
    ],
    t: { stamp: 4.3, uk: 4.9, us: 5.4, historic: s7("historic"), cas: s7("revolutionary") + 1.4, limit: s7("limitation") },
    side: { risk: s7("scissors"), ins: s7("inserting"), del: s7("deleting") },
    callout: { label: "APPROVED IN THE UK + THE US", color: TEAL },
  },
  /* 8 · base editing: pencil and eraser */ {
    img: "scene_8_base_editing_pencil", focus: [0.516, 0.51], from: "left", p3: s8("pencil"), p4: 28.6,
    heads: [
      { at: 0, text: "[[BASE EDITING]]: PENCIL & ERASER (NO DNA CUTS)" },
      { at: s8("Instead"), text: "NO MORE {{CHOPPING THE LADDER}}" },
      { at: s8("editor"), text: "A MICROSCOPIC [[PENCIL & ERASER]]" },
      { at: s8("fusing"), text: "DISABLED CAS9 + {{A CONVERTER}}" },
      { at: s8("chemically"), text: "ONE LETTER → [[ANOTHER]]" },
      { at: s8("without"), text: "{{BACKBONE INTACT}}" },
    ],
    t: { liu: 4.3, chop: s8("chop"), pencil: s8("editor"), dcas: s8("disabled"), conv: s8("converter"), glide: s8("glides"), ct: s8("converts"), ag: s8("converts") + 0.7 },
    side: { intact: s8("without") },
    sticker: { name: "pencil_eraser", label: "BASE EDITOR = PENCIL & ERASER" },
  },
  /* 9 · Alyssa */ {
    img: "scene_9_car_t_cell_therapy", focus: [0.5, 0.5], from: "right", p4: 27.6,
    heads: [
      { at: 0, text: "2022: ALYSSA’S [[BASE-EDITED LEUKEMIA REMISSION]]" },
      { at: s9("thirteen"), text: "{{13 YEARS OLD}} · FIRST IN THE WORLD" },
      { at: s9("aggressive"), text: "AN [[INCURABLE]] T-CELL LEUKEMIA" },
      { at: s9("Scientists"), text: "[[3 PRECISE]] SINGLE-LETTER EDITS" },
      { at: s9("chemotherapy"), text: "…THAT {{SURVIVE CHEMOTHERAPY}}" },
      { at: s9("Within"), text: "[[28 DAYS]] LATER" },
    ],
    t: { london: 4.3, alyssa: s9("Alyssa"), leuk: s9("leukemia"), e1: s9("edits"), e2: s9("allowing"), e3: s9("hunt"), friendly: s9("attacking") },
    side: { remission: s9("Within") },
    callout: { label: "THE WORLD’S FIRST BASE-EDITED CELL THERAPY", color: TEAL },
  },
  /* 10 · prime editing */ {
    img: "scene_10_prime_editing_word_processor", focus: [0.61, 0.5], from: "bottom", p4: 21.3,
    heads: [
      { at: 0, text: "[[PRIME EDITING]]: GENOMIC SEARCH & REPLACE" },
      { at: s10("essentially"), text: "A {{WORD PROCESSOR}} FOR DNA" },
      { at: s10("Prime", 1), text: "[[LOCATE]] · WRITE · REPLACE" },
      { at: s10("giving"), text: "{{SURGICAL CONTROL}}" },
    ],
    t: { panel: s10("search"), find: s10("locate"), write: s10("write"), replace: s10("replace"), four: s10("four") },
    side: { gauge: s10("almost") },
    callout: { label: "WRITES IN NEW, CORRECTED DNA", color: TEAL },
  },
  /* 11 · three frontiers */ {
    img: "scene_11_future_applications", focus: [0.5, 0.5], from: "left", layout: "panels", p2: 99, p3: 99, p4: 99,
    heads: [
      { at: 0, text: "TODAY: [[CLINICAL TRIALS]] WORLDWIDE" },
      { at: s11("crisper"), text: "CRISPR · BASE · {{PRIME EDITING}}" },
      { at: s11("extraordinary"), text: "AN [[EXTRAORDINARY RANGE]]" },
      { at: s11("from"), text: "THREE {{FRONTIERS}}" },
    ],
    t: { b1: s11("cholesterol"), b2: s11("vision"), b3: s11("drought") },
  },
  /* 12 · delivery, price, ethics */ {
    img: "scene_12_delivery_and_ethics", focus: [0.5, 0.48], ring: false, from: "right", p3: s12("major"), p4: 18.2,
    heads: [
      { at: 0, text: "PROFOUND [[CHALLENGES]] AHEAD" },
      { at: s12("Delivering"), text: "CHALLENGE 1: {{ORGAN DELIVERY}}" },
      { at: s12("first"), text: "CHALLENGE 2: [[$2M+ PER PATIENT]]" },
      { at: s12("At"), text: "WHERE DO WE {{DRAW THE LINE?}}" },
      { at: s12("altering"), text: "CURING DISEASE ≠ [[DESIGNING EMBRYOS]]" },
    ],
    t: { lipid: s12("Delivering"), organs: s12("brain"), price: s12("first"), cost: s12("two") },
    side: { cure: s12("curing"), traits: s12("non") },
    callout: { label: "A MAJOR ENGINEERING HURDLE", color: CORAL },
  },
  /* 13 · finale */ {
    img: "scene_13_writing_genetic_future", focus: [0.5, 0.45], from: "bottom", layout: "finale", p2: s13("With"), p3: s13("humanity"), p4: 99,
    heads: [
      { at: 0, text: "FOR [[BILLIONS OF YEARS]]…" },
      { at: s13("slow"), text: "EVOLUTION: {{SLOW, RANDOM}} TRIAL & ERROR" },
      { at: s13("With"), text: "CRISPR · BASE · [[PRIME EDITING]]" },
      { at: s13("transforming"), text: "GENETIC FATE → {{A SOLVABLE PROBLEM}}" },
    ],
    t: { helix: s13("With") + 0.3 },
    callout: { label: "HUMANITY PICKED UP THE PEN", color: GOLD },
  },
];
