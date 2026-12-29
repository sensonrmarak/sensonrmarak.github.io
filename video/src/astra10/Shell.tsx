import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { Background, contentOut, ease, S, wordFinder } from "./kit";
import { WORDS } from "./words";

/* every scene: global-clock background, content that dissolves before the 3 s ambient hold, and its audio */
export const useScene = (n: number) => ({ f: useCurrentFrame(), w: wordFinder(WORDS[n] || []) });

export const Shell: React.FC<{ n: number; children: React.ReactNode; fadeBlack?: boolean }> = ({ n, children, fadeBlack }) => {
  const f = useCurrentFrame();
  const out = fadeBlack ? 1 : contentOut(f);
  return (
    <AbsoluteFill>
      <Background scene={n} />
      <AbsoluteFill style={{ opacity: out, transform: `scale(${1 + (1 - out) * 0.04})`, filter: out < 1 ? `blur(${(1 - out) * 6}px)` : undefined }}>{children}</AbsoluteFill>
      {fadeBlack && <AbsoluteFill style={{ background: "#000", opacity: ease(f, S(24), S(25) - 1) }} />}
      <Audio src={staticFile(`astra10/s${String(n).padStart(2, "0")}.wav`)} />
    </AbsoluteFill>
  );
};
