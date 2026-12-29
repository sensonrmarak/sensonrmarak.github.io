import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { Background, Logo, S, SCENE_SEC, breath, ease, wordFinder } from "./kit";
import { WORDS } from "./words";

/* every scene: white canvas on the global clock, a slow push so the frame never freezes,
   content that settles out during the 1 s breath (18-19 s), the channel logo and the scene audio */
export const useScene = (n: number) => ({ f: useCurrentFrame(), w: wordFinder(WORDS[n] || []) });

export const Shell: React.FC<{ n: number; children: React.ReactNode; fadeWhite?: boolean }> = ({ n, children, fadeWhite }) => {
  const f = useCurrentFrame();
  const out = fadeWhite ? 1 : breath(f);
  const push = 1 + ease(f, 0, S(SCENE_SEC), 0, 0.03);
  return (
    <AbsoluteFill>
      <Background scene={n} />
      <AbsoluteFill style={{ opacity: out, transform: `scale(${push})` }}>{children}</AbsoluteFill>
      <Logo instant />
      {fadeWhite && <AbsoluteFill style={{ background: "#FFFFFF", opacity: ease(f, S(SCENE_SEC - 1), S(SCENE_SEC) - 1) }} />}
      <Audio src={staticFile(`astra19/s${String(n).padStart(2, "0")}.wav`)} />
    </AbsoluteFill>
  );
};
