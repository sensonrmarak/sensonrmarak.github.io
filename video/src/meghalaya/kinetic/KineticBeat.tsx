import React from "react";
import { AbsoluteFill } from "remotion";
import { ChannelLogo } from "../components";
import { Desk } from "./Desk";
import type { Card } from "./KineticCard";
import { clamp01 } from "./motion";
import { useBeatClock } from "./timing";
import { useCurrentFrame } from "remotion";

export type Trans = "whip" | "whipL" | "slide" | "pop" | "none";
export const TRANS_FRAMES = 12;

/** one beat on the living desk (or full-bleed), with the desk parallaxing against the main card */
export const KineticBeat: React.FC<{ children: React.ReactNode; card?: Card; hero?: boolean; seed?: number; hideLogo?: number }> = ({ children, card, hero, seed = 0, hideLogo }) => {
  const clock = useBeatClock();
  const px = card ? (960 - card.v.x) * 0.12 : 0, py = card ? (540 - card.v.y) * 0.12 : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {!hero && <Desk px={px} py={py} seed={seed} />}
      {children}
      <ChannelLogo hide={hideLogo === undefined ? undefined : clock.toNew(hideLogo)} />
    </AbsoluteFill>
  );
};

/** 12-frame tactile paper transition applied to the incoming beat (the outgoing beat keeps rendering underneath) */
export const TransitionIn: React.FC<{ kind: Trans; children: React.ReactNode }> = ({ kind, children }) => {
  const f = useCurrentFrame(); // transitions run on real frames, not the beat clock
  if (kind === "none" || f >= TRANS_FRAMES) return <AbsoluteFill>{children}</AbsoluteFill>;
  const x = clamp01(f / TRANS_FRAMES);
  const e = 1 - Math.pow(1 - x, 3);
  let style: React.CSSProperties = {};
  if (kind === "whip" || kind === "whipL") {
    const d = kind === "whip" ? 1 : -1;
    style = { transform: `translateX(${(1 - e) * 1920 * d}px) skewX(${(1 - e) * -8 * d}deg)`, filter: `blur(${(1 - e) * 18}px)` };
  } else if (kind === "slide") {
    style = { transform: `translateY(${(1 - e) * 1100}px) rotate(${(1 - e) * 5}deg)`, transformOrigin: "50% 100%", boxShadow: "0 -30px 60px rgba(0,0,0,0.3)" };
  } else if (kind === "pop") {
    style = { opacity: e, transform: `scale(${0.96 + 0.04 * e})` };
  }
  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};
