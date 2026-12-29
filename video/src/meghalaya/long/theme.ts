import { cancelRender, continueRender, delayRender, staticFile } from "remotion";

/* Lora (naturalist serif) + Inter (architectural sans), bundled locally in public/meghalaya/fonts
   (variable Google Fonts files) so renders never depend on the network. */
const FONTS: [string, string, string, string][] = [
  ["MG Lora", "Lora-normal.woff2", "400 700", "normal"], ["MG Lora", "Lora-italic.woff2", "400 700", "italic"], ["MG Inter", "Inter-normal.woff2", "100 900", "normal"],
];
if (typeof document !== "undefined" && typeof FontFace !== "undefined") {
  const h = delayRender("meghalaya fonts");
  Promise.all(FONTS.map(([fam, file, weight, style]) => new FontFace(fam, `url(${staticFile(`meghalaya/fonts/${file}`)})`, { weight, style }).load().then((ff) => { document.fonts.add(ff); })))
    .then(() => continueRender(h)).catch((e) => cancelRender(e));
}

/* Nature-conscious bio-engineering palette */
export const CANVAS = "#F3EFE4"; // warm unbleached botanical paper
export const CARD = "#F9F7F1";
export const INK = "#18261E"; // deep forest charcoal
export const EMERALD = "#235D3A"; // lush canopy
export const SAGE = "#6B8E6E"; // moss sage
export const OCHRE = "#E8B923"; // sunlight highlight
export const RUST = "#A64B2A"; // steel / concrete failure only

export const SERIF = "'MG Lora', Georgia, serif";
export const SANS = "'MG Inter', 'Helvetica Neue', Arial, sans-serif";

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const ramp = (t: number, at: number, d: number) => {
  const x = clamp01((t - at) / d);
  return x * x * (3 - 2 * x);
};
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
/** fade-out multiplier for an element with an optional exit time */
export const outOf = (t: number, out?: number, d = 0.5) => (out === undefined ? 1 : 1 - ramp(t, out, d));
