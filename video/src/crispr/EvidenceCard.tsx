import React from "react";
import { Img } from "remotion";
import { GOLD, ramp } from "./theme";

/* floating die-cut evidence card: 860 px photo, 8 px white border, radius 12. The drop shadow is offset by the
 * diorama camera (dx, dy), so it slides across the paper as the stage tilts. */
export const CARD_W = 860, BORDER = 8, CARD_H = (CARD_W * 9) / 16;
export const OW = CARD_W + BORDER * 2, OH = CARD_H + BORDER * 2;

export const EvidenceCard: React.FC<{
  src: string; x: number; y: number; s: number; tilt: number; opacity: number; shadow: [number, number];
  motion: { k: number; tx: number; ty: number }; zoom: number; focus: [number, number]; t: number; reticleAt?: number;
}> = ({ src, x, y, s, tilt, opacity, shadow, motion: m, zoom, focus, t, reticleAt }) => {
  const [fu, fv] = focus;
  return (
    <div style={{ position: "absolute", left: x - OW / 2, top: y - OH / 2, width: OW, height: OH, transform: `scale(${s}) rotate(${tilt}deg)`, opacity }}>
      <div style={{ width: OW, height: OH, boxSizing: "border-box", border: `${BORDER}px solid #FFFFFF`, borderRadius: 12, overflow: "hidden", position: "relative", background: "#F3EFE4",
        boxShadow: `${shadow[0].toFixed(1)}px ${(22 + shadow[1]).toFixed(1)}px 55px rgba(24,34,47,0.22), ${(shadow[0] * 0.4).toFixed(1)}px ${(6 + shadow[1] * 0.4).toFixed(1)}px 14px rgba(24,34,47,0.12)` }}>
        <Img src={src} style={{ width: CARD_W, height: CARD_H, objectFit: "cover", transform: `translate(${(m.tx * CARD_W) / 1920}px, ${(m.ty * CARD_W) / 1920}px) scale(${m.k * zoom})`, transformOrigin: `${fu * 100}% ${fv * 100}%` }} />
        {reticleAt !== undefined && t >= reticleAt && (() => {
          const d = ramp(t, reticleAt, 0.7), pulse = ((t - reticleAt) % 1.6) / 1.6, cx = fu * CARD_W + (m.tx * CARD_W) / 1920, cy = fv * CARD_H + (m.ty * CARD_W) / 1920; // rides the photo's pan, so it stays on the subject
          return (
            <svg width={CARD_W} height={CARD_H} style={{ position: "absolute", inset: 0 }}>
              <circle cx={cx} cy={cy} r={64} fill="none" stroke={GOLD} strokeWidth={5} strokeDasharray={402} strokeDashoffset={402 * (1 - d)} transform={`rotate(-90 ${cx} ${cy})`} />
              <circle cx={cx} cy={cy} r={64 + pulse * 40} fill="none" stroke={GOLD} strokeWidth={3} opacity={(1 - pulse) * 0.6 * d} />
              {[0, 90, 180, 270].map((a) => <line key={a} x1={cx + Math.cos((a * Math.PI) / 180) * 74} y1={cy + Math.sin((a * Math.PI) / 180) * 74} x2={cx + Math.cos((a * Math.PI) / 180) * (74 + 22 * d)} y2={cy + Math.sin((a * Math.PI) / 180) * (74 + 22 * d)} stroke={GOLD} strokeWidth={5} strokeLinecap="round" />)}
            </svg>
          );
        })()}
      </div>
    </div>
  );
};
