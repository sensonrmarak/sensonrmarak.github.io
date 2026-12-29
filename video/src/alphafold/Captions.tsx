import React from "react";
import { WORDS, type Word } from "./cues";
import { GOLD, SANS, ramp, useT } from "./theme";

/*
 * Kinetic phrase captions at the bottom: a semi-transparent dark pill (max 1100 px), one phrase at a time;
 * words turn bright gold the moment they are spoken. TTS respellings are shown as written ("CASP", "AI", "DNA"…).
 */
const RESPELL: Record<string, string> = {
  Kasp: "CASP", "Ha-sah-biss": "Hassabis", "Levin-thahl": "Levinthal", "In-silly-co": "Insilico", "no-vo": "novo",
  "cry-oh": "cryo-", "three-D": "3D", "one-D": "1D", "AlphaFold-guided": "AlphaFold-guided",
};
type Tok = { w: string; s: number; e: number };
const ACRO = ["MPNN", "DNA", "RNA", "PHD", "AI", "RF"];
const tidy = (ws: Word[]): Tok[] => {
  const out: Tok[] = [];
  for (let i = 0; i < ws.length; i++) {
    const w = ws[i];
    // spelled-out acronyms: consecutive single capital letters → one token (A I → AI, D N A → DNA, P H D. → PhD.)
    if (/^[A-Z]\.?$/.test(w.w)) {
      let j = i;
      while (j < ws.length && /^[A-Z]\.?$/.test(ws[j].w)) j++;
      if (j - i > 1) {
        // split the run into known acronyms greedily (D N A R N A → DNA RNA)
        let k = i;
        while (k < j) {
          const hit = ACRO.find((a) => ws.slice(k, k + a.length).map((x) => x.w.replace(".", "")).join("") === a);
          const n = hit ? hit.length : 1, txt = ws.slice(k, k + n).map((x) => x.w).join("");
          out.push({ w: txt.startsWith("PHD") ? "PhD" + (txt.endsWith(".") ? "." : "") : txt, s: ws[k].s, e: ws[k + n - 1].e });
          k += n;
        }
        i = j - 1; continue;
      }
    }
    if (w.w === "day" && ws[i + 1]?.w === "no-vo") { out.push({ w: "de", s: w.s, e: w.e }); continue; }
    if (w.w === "fourteen" && ws[i - 1]?.w === "Kasp") { out.push({ w: "14", s: w.s, e: w.e }); continue; }
    out.push({ ...w, w: RESPELL[w.w] ?? w.w });
  }
  // "cryo-" + "electron" → "cryo-electron"
  for (let i = 0; i < out.length - 1; i++) if (out[i].w === "cryo-") { out[i] = { w: "cryo-" + out[i + 1].w, s: out[i].s, e: out[i + 1].e }; out.splice(i + 1, 1); }
  return out;
};
const phrases = (scene: number) => {
  const ws = tidy(WORDS[scene - 1].words), res: Tok[][] = [];
  let cur: Tok[] = [];
  ws.forEach((w, k) => {
    cur.push(w);
    const len = cur.map((x) => x.w).join(" ").length, gap = ws[k + 1] ? ws[k + 1].s - w.e : 9;
    if (len > 38 || gap > 0.22 || /[.?!,]$/.test(w.w)) { res.push(cur); cur = []; }
  });
  if (cur.length) res.push(cur);
  return res;
};
const CACHE: Record<number, Tok[][]> = {};

export const Captions: React.FC<{ scene: number }> = ({ scene }) => {
  const { t } = useT();
  const ps = (CACHE[scene] ??= phrases(scene));
  const i = ps.findIndex((p, k) => t >= p[0].s - 0.12 && t < (ps[k + 1] ? ps[k + 1][0].s - 0.12 : p[p.length - 1].e + 0.6));
  if (i < 0) return null;
  const p = ps[i], enter = ramp(t, p[0].s - 0.12, 0.18);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, display: "flex", justifyContent: "center", zIndex: 40, pointerEvents: "none" }}>
      <div style={{ maxWidth: 1100, background: "rgba(8,14,20,0.78)", borderRadius: 999, padding: "12px 34px 14px", boxShadow: "0 10px 30px rgba(0,0,0,0.35)", border: "1.5px solid rgba(255,255,255,0.12)", opacity: enter, transform: `translateY(${(1 - enter) * 14}px) scale(${0.96 + 0.04 * enter})`, fontFamily: SANS, fontWeight: 800, fontSize: 36, lineHeight: 1.2, letterSpacing: 0.2, textAlign: "center" }}>
        {p.map((w, k) => {
          const on = t >= w.s - 0.03, now = on && t < w.e + 0.05;
          return <span key={k} style={{ color: on ? GOLD : "rgba(255,255,255,0.82)", display: "inline-block", marginRight: k < p.length - 1 ? 12 : 0, transform: `translateY(${now ? -3 : 0}px)`, textShadow: now ? `0 0 18px ${GOLD}AA` : undefined }}>{w.w}</span>;
        })}
      </div>
    </div>
  );
};
