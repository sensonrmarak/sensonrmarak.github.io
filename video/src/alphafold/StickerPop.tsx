import React from "react";
import { Img } from "remotion";
import { POP, STICKER, clamp01, useT } from "./theme";

/**
 * Die-cut sticker (transparent PNG with its own white border, cut out of the supplied art) that pops in on cue with
 * a bouncy spring (scale 0 → 1, { damping: 10, stiffness: 150 }), then bobs Math.sin(frame / 10) * 8 px while on
 * screen and keeps a stepped stop-motion wiggle: Math.sin(frame / 14) * 1.2 deg.
 * Laid out as a normal block so it can sit in a flex column; `glow` adds a pulsing halo (cyan pulse, shield pulse…).
 */
export const StickerPop: React.FC<{ name: string; at: number; width: number; height?: number; glow?: string; out?: number; tilt?: number; style?: React.CSSProperties }> = ({ name, at, width, height, glow, out, tilt = -3, style }) => {
  const { t, f, sp } = useT();
  const p = sp(at, POP);
  const bob = t >= at ? Math.sin(f / 10) * 8 : 0;
  const o = t < at ? 0 : clamp01((t - at) * 8) * (out !== undefined ? 1 - clamp01((t - out) / 0.3) : 1);
  const fs = Math.floor(f / 2) * 2; // stop-motion: hold every pose for 2 frames
  const wiggle = Math.sin(fs / 14) * 1.2;
  const pulse = ((t - at) % 1.4) / 1.4;
  return (
    <div style={{ position: "relative", width, height, flex: "0 0 auto", display: "flex", alignItems: "center", justifyContent: "center", opacity: o, transform: `translateY(${bob}px) scale(${p}) rotate(${tilt + wiggle + (1 - Math.min(1, p)) * -14}deg)`, ...style }}>
      {glow && t >= at && (
        <>
          <div style={{ position: "absolute", inset: "8%", borderRadius: "50%", background: `radial-gradient(circle, ${glow}66 0%, ${glow}00 70%)`, transform: `scale(${1.05 + 0.12 * Math.sin(t * 4)})` }} />
          <div style={{ position: "absolute", inset: "4%", borderRadius: "50%", border: `5px solid ${glow}`, opacity: 1 - pulse, transform: `scale(${0.85 + pulse * 0.4})` }} />
        </>
      )}
      <Img src={STICKER(name)} style={{ position: "relative", maxWidth: width, maxHeight: height ?? width, width: "auto", height: "auto", filter: "drop-shadow(0 14px 22px rgba(0,0,0,0.32)) drop-shadow(0 3px 5px rgba(0,0,0,0.2))" }} />
    </div>
  );
};
