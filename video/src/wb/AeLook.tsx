import React from "react";
import data from "./ae_board_data.json";
import { BH, BW } from "./engine";

/* Preview of the After Effects build: marker highlights behind titles/big words and the attention spotlight. */
type Spot = { t: number; x: number; y: number; rx: number; ry: number };
const D = data as unknown as { pages: { id: string; items: any[]; spot: Spot[] }[] };
const SPOTS: Spot[] = [];
D.pages.forEach((p) => p.spot.forEach((s) => {
  const last = SPOTS[SPOTS.length - 1];
  if (last && s.t - 0.35 > last.t + 0.02) SPOTS.push({ ...last, t: s.t - 0.35 });
  SPOTS.push({ ...s, t: last && s.t <= last.t ? last.t + 0.02 : s.t });
}));
const spotAt = (T: number) => {
  let i = SPOTS.findIndex((s) => s.t > T);
  if (i === -1) return SPOTS[SPOTS.length - 1];
  if (i === 0) return SPOTS[0];
  const a = SPOTS[i - 1], b = SPOTS[i], k = (T - a.t) / (b.t - a.t);
  const m = (u: number, v: number) => u + (v - u) * k;
  return { t: T, x: m(a.x, b.x), y: m(a.y, b.y), rx: m(a.rx, b.rx), ry: m(a.ry, b.ry) };
};
export const AeHighlights = ({ id, T }: { id: string; T: number }) => {
  const page = D.pages.find((p) => p.id === id);
  if (!page) return null;
  return (
    <svg width={BW} height={BH} style={{ position: "absolute", inset: 0, mixBlendMode: "multiply" }}>
      {page.items.filter((it) => it.k === "t" && it.hl && T >= it.at + it.dur).map((it, i) => {
        const p = Math.min(1, (T - it.at - it.dur) / 0.45), h = it.hl, mid = (h.x0 + h.x1) / 2;
        return <path key={i} d={`M${h.x0} ${h.y + 3} Q${mid} ${h.y - 4} ${h.x1} ${h.y + 2}`} fill="none" stroke="#f6d36b" strokeOpacity={0.75}
          strokeWidth={h.w} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />;
      })}
    </svg>
  );
};
export const AeSpotlight = ({ T }: { T: number }) => {
  const s = spotAt(T);
  const mask = `radial-gradient(ellipse ${s.rx + 80}px ${s.ry + 80}px at ${s.x}px ${s.y}px, transparent 0%, transparent 62%, black 100%)`;
  return <div style={{ position: "absolute", inset: 0, background: "white", opacity: 0.45, WebkitMaskImage: mask, maskImage: mask }} />;
};
