import React from "react";
import { Img, interpolate } from "remotion";
import { STICKER, useT } from "./theme";

/* die-cut sticker: overshoot pop 0 → 1.15 → 1.0, then a gentle bob; its shadow follows the diorama camera */
export const overshoot = (t: number, at: number) => interpolate(t - at, [0, 0.22, 0.42], [0, 1.15, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
export const StickerPop: React.FC<{ name: string; at: number; width: number; height?: number; tilt?: number; shadow?: [number, number] }> = ({ name, at, width, height, tilt = -4, shadow = [0, 0] }) => {
  const { t, f } = useT();
  if (t < at) return null;
  return (
    <Img src={STICKER(name)} style={{ maxWidth: width, maxHeight: height ?? width, transform: `translateY(${Math.sin(f / 10) * 8}px) scale(${overshoot(t, at)}) rotate(${tilt + Math.sin(f / 23) * 1.5}deg)`,
      filter: `drop-shadow(${(shadow[0] * 1.6).toFixed(1)}px ${(14 + shadow[1] * 1.6).toFixed(1)}px 16px rgba(24,34,47,0.28))` }} />
  );
};
