import React from "react";
import { useClock } from "../components";
import { OCHRE, ramp } from "./theme";

/** sunlight-ochre highlighter swipe that sweeps behind a run of text */
export const HighlighterText: React.FC<{ at: number; children: React.ReactNode; dur?: number; color?: string; opacity?: number }> = ({ at, children, dur = 0.7, color = OCHRE, opacity = 0.85 }) => {
  const { t } = useClock();
  const p = ramp(t, at, dur);
  return (
    <span style={{ position: "relative", display: "inline-block", padding: "0 0.12em" }}>
      <span style={{ position: "absolute", left: 0, top: "18%", bottom: "8%", width: `${p * 100}%`, background: color, opacity, borderRadius: "0.12em 0.4em 0.3em 0.15em", transform: "skewX(-6deg) rotate(-0.6deg)" }} />
      <span style={{ position: "relative" }}>{children}</span>
    </span>
  );
};
