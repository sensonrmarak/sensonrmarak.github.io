import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import type { CalculateMetadataFunction } from "remotion";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import { SceneDurCtx } from "../stepwell/theme";
import { AUDIO, SW_DEFAULT, SW_TL, SWProps, swTimeline } from "../stepwell/Video";
import { Desk, DeskTop, E } from "./kit";
import { ChannelLogo } from "../meghalaya/components";
import { FINALE, SCENES } from "./Scenes";

/* Audio-locked: each scene = ceil(audio × 30) + 4 frames; total = sum + 30.
   Pictures overlap by 14 frames for the dissolve (the outgoing scene keeps moving underneath); audio never overlaps. */
const X = 14;
export const archiveMetadata: CalculateMetadataFunction<SWProps> = async () => { const secs = await Promise.all(SCENES.map((_, i) => getAudioDurationInSeconds(AUDIO(i + 1)))); return { durationInFrames: swTimeline(secs).total, props: { secs } }; };
const Dissolve: React.FC<{ len: number; first: boolean; last: boolean; children: React.ReactNode }> = ({ len, first, last, children }) => {
  const f = useCurrentFrame(), i = first ? 1 : E(f / 30, 0, X / 30), o = last ? 0 : E(f / 30, len / 30, X / 30), a = first ? 1 : Math.min(1, f / X), b = last ? 0 : Math.max(0, (f - len) / X);
  return <AbsoluteFill style={{ opacity: a * (1 - b), transform: `translateX(${(1 - i) * 30 - o * 30}px) scale(${0.98 + 0.02 * i})` }}>{children}</AbsoluteFill>;
};
const Whoosh: React.FC = () => <Audio src={staticFile("meghalaya/sfx/whoosh.wav")} volume={interpolate(useCurrentFrame(), [0, 14], [0.22, 0], { extrapolateRight: "clamp" })} />;
const Fade: React.FC<{ total: number }> = ({ total }) => <AbsoluteFill style={{ background: "#000", opacity: interpolate(useCurrentFrame(), [total - 16, total - 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />;
export const ArchiveFilm: React.FC<SWProps> = ({ secs }) => { const tl = swTimeline(secs); return <AbsoluteFill>
  <Desk total={tl.total} />
  {SCENES.map((C, i) => { const last = i === SCENES.length - 1; return <React.Fragment key={i}>
    <Sequence from={tl.from[i]} durationInFrames={tl.dur[i] + (last ? 0 : X)} name={`S${i + 1}`}><SceneDurCtx.Provider value={tl.dur[i] / 30}><Dissolve len={tl.dur[i]} first={i === 0} last={last}><C dur={tl.dur[i] / 30} /></Dissolve></SceneDurCtx.Provider></Sequence>
    <Sequence from={tl.from[i]} durationInFrames={tl.dur[i]} name={`voice${i + 1}`}><Audio src={AUDIO(i + 1)} /></Sequence>
    {i > 0 && <Sequence from={tl.from[i] - 4} durationInFrames={20} name={`whoosh${i + 1}`}><Whoosh /></Sequence>}</React.Fragment>; })}
  {/* one steady logo above every scene; it hands over to the end card */}
  <Sequence durationInFrames={tl.from[11] + tl.dur[11] - Math.round(FINALE * 30)} name="logo"><ChannelLogo /></Sequence>
  <DeskTop /><Fade total={tl.total} />
</AbsoluteFill>; };
export { SW_DEFAULT, SW_TL };
