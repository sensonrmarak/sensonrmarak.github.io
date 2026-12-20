import React from "react";
import { AbsoluteFill, Audio, Img, staticFile } from "remotion";
import { ChannelLogo, useClock } from "../components";
import { BlueprintGridOverlay } from "./BlueprintGridOverlay";
import { CANVAS, clamp01, lerp } from "./theme";

const ease = (p: number) => p * p * (3 - 2 * p);

/**
 * One full-frame paper diorama. The plate fills the 1920x1080 frame exactly and "breathes"
 * from scale s0 -> s1 over the scene (default 1.0 -> 1.04) around a focal point that can drift
 * (origin -> originEnd) for gentle zooms and pans. Children are drawn in plate coordinates
 * (1920x1080) inside the breathing layer so callouts stay pinned to the artwork; `hud` is screen-fixed.
 */
export const DioramaScene: React.FC<{
  n: number;
  dur: number;
  s0?: number;
  s1?: number;
  origin?: [number, number];
  originEnd?: [number, number];
  storm?: number; // vibration strength in px (S1)
  hideLogo?: number;
  children?: React.ReactNode;
  hud?: React.ReactNode;
}> = ({ n, dur, s0 = 1.0, s1 = 1.04, origin = [0.5, 0.5], originEnd, storm = 0, hideLogo, children, hud }) => {
  const { t, f } = useClock();
  const p = ease(clamp01(t / dur));
  const s = lerp(s0, s1, p);
  const o = originEnd ? [lerp(origin[0], originEnd[0], p), lerp(origin[1], originEnd[1], p)] : origin;
  // storm vibration: low-frequency sway plus a stepped stop-motion jitter
  const jx = storm ? Math.sin(t * 9.1) * storm * 0.6 + (((f * 7919) % 7) - 3) * storm * 0.18 : 0;
  const jy = storm ? Math.cos(t * 7.3) * storm * 0.4 + (((f * 104729) % 5) - 2) * storm * 0.15 : 0;
  const jr = storm ? Math.sin(t * 5.7) * 0.06 * storm : 0;
  const num = String(n).padStart(2, "0");
  return (
    <AbsoluteFill style={{ background: CANVAS }}>
      <AbsoluteFill style={{ transform: `translate(${jx}px, ${jy}px) rotate(${jr}deg) scale(${s})`, transformOrigin: `${o[0] * 100}% ${o[1] * 100}%` }}>
        <Img src={staticFile(`meghalaya/long/img/p${num}.jpg`)} style={{ width: 1920, height: 1080 }} />
        {children}
      </AbsoluteFill>
      <BlueprintGridOverlay seed={n} />
      {hud}
      <ChannelLogo hide={hideLogo} />
      <Audio src={staticFile(`meghalaya/long/s${num}.wav`)} />
    </AbsoluteFill>
  );
};
