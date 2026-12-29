import React from "react";
import { Img, getStaticFiles, staticFile } from "remotion";
import { Video } from "@remotion/media";
import { SNAP, SOFT, paperFloat, useT } from "./motion";

/** camera/layout state of a card: centre (x,y), width w (16:9), rotation, inner zoom z and focus (fx,fy) on the plate */
export type View = { x: number; y: number; w: number; rot: number; z: number; fx: number; fy: number };
export type Key = Partial<View> & { at: number; soft?: boolean; dur?: number }; // dur → eased tween instead of a spring
export type Enter = "drop" | "left" | "right" | "tilt" | "scale" | "none";

export const FULL: View = { x: 960, y: 540, w: 1920, rot: 0, z: 1, fx: 0.5, fy: 0.5 };
export const WIDE: View = { x: 960, y: 520, w: 1440, rot: -2.5, z: 1, fx: 0.5, fy: 0.5 };
/** split-screen: card slides left (x −320) and shrinks to 0.78 */
export const SPLIT = (base: View = WIDE): Partial<View> => ({ x: base.x - 320 - 60, y: 520, w: base.w * 0.78 * 0.92, rot: -1.5, z: 1 });

const FIELDS: (keyof View)[] = ["x", "y", "w", "rot", "z", "fx", "fy"];

const entryOffset = (v: View, e: Enter): View => {
  switch (e) {
    case "drop": return { ...v, y: v.y - 1000, rot: v.rot + 12 };
    case "left": return { ...v, x: v.x - 1700, rot: v.rot - 8 };
    case "right": return { ...v, x: v.x + 1700, rot: v.rot + 8 };
    case "tilt": return { ...v, rot: v.rot - 30, w: v.w * 0.5, y: v.y + 260 };
    case "scale": return { ...v, w: v.w * 0.12, rot: v.rot - 14 };
    default: return v;
  }
};

/**
 * Spring-driven card camera. Every key springs from the previous state (snappy SNAP physics,
 * or SOFT for smooth pans); the stop-motion paper float is layered on top unless `bleed`.
 */
export const useCard = (keys: Key[], enter: Enter = "drop", opts: { bleed?: boolean; seed?: number; floatAmp?: number; shake?: number } = {}) => {
  const { t, f, sp } = useT();
  const full: View[] = [];
  keys.forEach((k, i) => {
    const prev = i === 0 ? FULL : full[i - 1];
    const v = { ...prev } as View;
    FIELDS.forEach((fl) => { if (k[fl] !== undefined) v[fl] = k[fl] as number; });
    full.push(v);
  });
  const start = entryOffset(full[0], enter);
  const v = { ...start } as View;
  const p0 = enter === "none" ? 1 : sp(keys[0].at);
  FIELDS.forEach((fl) => { v[fl] = start[fl] + (full[0][fl] - start[fl]) * p0; });
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    const p = k.dur ? (() => { const x = Math.max(0, Math.min(1, (t - k.at) / k.dur)); return x * x * (3 - 2 * x); })() : sp(k.at, k.soft ? SOFT : SNAP);
    FIELDS.forEach((fl) => { v[fl] += (full[i][fl] - full[i - 1][fl]) * p; });
  }
  if (!opts.bleed) {
    const fl = paperFloat(f, opts.seed ?? 0, opts.floatAmp ?? 1.1);
    v.rot += fl.rot * (enter === "none" ? 1 : Math.min(1, p0));
    v.y += fl.y;
  }
  if (opts.shake) {
    // handheld documentary shake: layered incommensurate sines
    const a = opts.shake;
    v.x += (Math.sin(t * 7.1) * 0.6 + Math.sin(t * 13.3 + 1) * 0.3 + Math.sin(t * 2.3) * 0.5) * a;
    v.y += (Math.cos(t * 6.3) * 0.5 + Math.sin(t * 11.7 + 2) * 0.3 + Math.cos(t * 1.9) * 0.4) * a;
    v.rot += Math.sin(t * 3.7) * 0.06 * a;
    v.z = Math.max(v.z, 1.03);
  }
  v.z = Math.max(1, v.z);
  const H = (v.w * 9) / 16, Wi = v.w * v.z, Hi = H * v.z;
  const L = Math.min(0, Math.max(v.w - Wi, v.w / 2 - v.fx * Wi));
  const T = Math.min(0, Math.max(H - Hi, H / 2 - v.fy * Hi));
  const th = (v.rot * Math.PI) / 180, c = Math.cos(th), s = Math.sin(th);
  /** plate pixel (1920x1080 space) → screen pixel */
  const toScreen = (px: number, py: number): [number, number] => {
    const lx = L + (px / 1920) * Wi - v.w / 2, ly = T + (py / 1080) * Hi - H / 2;
    return [v.x + lx * c - ly * s, v.y + lx * s + ly * c];
  };
  /** fractional plate point → screen */
  const at = (fx: number, fy: number) => toScreen(fx * 1920, fy * 1080);
  return { v, H, Wi, L, T, toScreen, at, t, visible: p0 > 0 || enter === "none" };
};
export type Card = ReturnType<typeof useCard>;

const STATIC = new Set(getStaticFiles().map((s) => s.name));

/**
 * Die-cut sticker card (6px white border, deep layered shadow) or a full-bleed plate.
 * `fx` children are drawn in plate coordinates (1920x1080) and move/zoom with the image;
 * when the matching hero clip exists in public/meghalaya/long/clips it plays (looped) instead of the still + live FX.
 */
export const KineticCard: React.FC<{ card: Card; src: string; bleed?: boolean; clip?: string; fx?: React.ReactNode; children?: React.ReactNode }> = ({ card, src, bleed, clip, fx, children }) => {
  if (!card.visible) return null;
  const { v, H, Wi, L, T } = card;
  const clipPath = clip ? `meghalaya/long/clips/${clip}` : null;
  const hasClip = clipPath ? STATIC.has(clipPath) : false;
  return (
    <div style={{ position: "absolute", left: v.x - v.w / 2, top: v.y - H / 2, width: v.w, height: H, transform: `rotate(${v.rot}deg)`, boxShadow: bleed ? undefined : "0 0 0 6px #FFFFFF, 0 16px 32px rgba(0,0,0,0.22), 0 34px 60px rgba(40,30,10,0.18), 0 3px 6px rgba(0,0,0,0.14)", overflow: "hidden", background: "#EDE7D8" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "0 0", transform: `translate(${L}px, ${T}px) scale(${Wi / 1920})` }}>
        {hasClip ? (
          <Video src={staticFile(clipPath!)} loop muted style={{ width: 1920, height: 1080, objectFit: "cover" }} />
        ) : (
          <>
            <Img src={staticFile(src)} style={{ width: 1920, height: 1080, display: "block" }} />
            {fx}
          </>
        )}
        {children}
      </div>
      {!bleed && <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.08), inset 0 0 40px rgba(60,40,10,0.12)", pointerEvents: "none" }} />}
    </div>
  );
};
