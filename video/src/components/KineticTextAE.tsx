import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from 'remotion';

export type TextPreset = 'rampUp' | 'nullDrift' | 'circularOrbit' | 'inertiaSkew' | 'bouncingDot';

const plain = (s: string) => s.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();

export const KineticTextAE: React.FC<{
  text: string;
  preset?: TextPreset;
  highlightWord?: string;
  fontSize?: number;
  color?: string;
  accentColor?: string;
}> = ({
  text,
  preset = 'rampUp',
  highlightWord,
  fontSize = 64,
  color = '#18222F',
  accentColor = '#F5C518',
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Expo Out curve ("Ease Low = 100" in After Effects Graph Editor)
  const expoOut = Easing.bezier(0.16, 1, 0.3, 1);

  // PRESET 3: 3D Circular Orbiting Ring Text
  if (preset === 'circularOrbit') {
    const chars = text.toUpperCase().split('');
    const radius = 340;
    return (
      <div
        style={{
          width: 760,
          height: 240,
          perspective: 1100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            position: 'relative',
            transformStyle: 'preserve-3d',
            transform: `rotateX(68deg) rotateZ(${frame * 0.9}deg)`,
          }}
        >
          {chars.map((char, idx) => {
            const angle = (idx / chars.length) * 360;
            // runs against the turn and faces outward, so the front of the ring reads left to right
            const rad = ((frame * 0.9 - angle) * Math.PI) / 180;
            const depthFactor = -Math.cos(rad); // +1 in front, -1 in back
            return (
              <span
                key={idx}
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  // zero-size box: every letter pivots on its own middle, so the ring turns truly about its centre
                  width: 0,
                  height: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  whiteSpace: 'pre',
                  fontSize: fontSize * 0.65,
                  fontWeight: 900,
                  fontFamily: 'Inter, sans-serif',
                  color: depthFactor > 0.2 ? color : '#64748B',
                  opacity: interpolate(depthFactor, [-1, 1], [0.22, 1]),
                  transform: `rotateZ(${-angle}deg) translateY(-${radius}px) rotateX(-90deg) rotateY(180deg) scale(${interpolate(
                    depthFactor,
                    [-1, 1],
                    [0.75, 1.15]
                  )})`,
                }}
              >
                {char}
              </span>
            );
          })}
        </div>
      </div>
    );
  }

  // PRESET 2: Null-Parent Continuous Drift (Overlapping Entry & Exit — Zero Mid-Screen Pause)
  const nullDriftX =
    preset === 'nullDrift'
      ? interpolate(frame, [0, durationInFrames], [45, -45], {
          extrapolateRight: 'clamp',
        })
      : 0;

  // PRESET 4: Inertia Skew Whip + 3-Frame Hold
  const skewAngle =
    preset === 'inertiaSkew'
      ? interpolate(frame, [0, 12, 16, 24], [-22, -16, -16, 0], {
          extrapolateRight: 'clamp',
          easing: expoOut,
        })
      : 0;

  const slideInX =
    preset === 'inertiaSkew'
      ? interpolate(frame, [0, 14], [180, 0], {
          extrapolateRight: 'clamp',
          easing: expoOut,
        })
      : 0;

  // PRESET 5: Bouncing Period / Accent Dot with Floor Shadow
  const dotBounceCycle = interpolate(frame, [14, 24, 32, 39, 44], [-110, 0, -42, 0, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
  const dotVisible = frame >= 14 ? 1 : 0;
  const shadowScale = interpolate(dotBounceCycle, [-110, 0], [0.35, 1.15]);
  const shadowOpacity = interpolate(dotBounceCycle, [-110, 0], [0.1, 0.35]);

  const words = text.split(' ');

  return (
    <div
      style={{
        transform: `translateX(${nullDriftX + slideInX}px)`,
        display: 'inline-flex',
        flexWrap: 'wrap',
        alignItems: 'baseline',
        gap: '14px',
        position: 'relative',
      }}
    >
      {words.map((word, wIdx) => {
        // Ramp-Up Word Stagger (3 frames apart)
        const startFrame = wIdx * 3;
        const progress = interpolate(frame, [startFrame, startFrame + 14], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: expoOut,
        });

        const wordY = interpolate(progress, [0, 1], [38, 0]);
        const wordScale = interpolate(progress, [0, 1], [0.78, 1]);
        const isHighlighted =
          highlightWord && highlightWord.split(' ').some((h) => plain(h) === plain(word)); // several words may be marked

        // Delayed yellow highlighter brush sweep
        const highlightWidth = interpolate(
          frame,
          [startFrame + 8, startFrame + 20],
          [0, 100],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: expoOut }
        );

        return (
          <span
            key={wIdx}
            style={{
              position: 'relative',
              display: 'inline-block',
              fontSize,
              fontWeight: 900,
              fontFamily: 'Inter, sans-serif',
              letterSpacing: '-0.02em',
              color,
              opacity: progress,
              transform: `translateY(${wordY}px) scale(${wordScale}) skewX(${skewAngle}deg)`,
              transformOrigin: 'bottom left',
            }}
          >
            {isHighlighted && (
              <span
                style={{
                  position: 'absolute',
                  left: -6,
                  bottom: 4,
                  height: '38%',
                  width: `calc(${highlightWidth}% + ${highlightWidth * 0.12}px)`,
                  backgroundColor: accentColor,
                  zIndex: -1,
                  borderRadius: 4,
                }}
              />
            )}
            {word}
          </span>
        );
      })}

      {/* Bouncing Accent Dot + Floor Shadow (Preset 5) */}
      {preset === 'bouncingDot' && (
        <span
          style={{
            position: 'relative',
            display: 'inline-block',
            width: fontSize * 0.24,
            height: fontSize * 0.24,
            marginLeft: 4,
            opacity: dotVisible,
          }}
        >
          <span
            style={{
              display: 'block',
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              backgroundColor: accentColor,
              border: `3px solid ${color}`,
              transform: `translateY(${dotBounceCycle}px)`,
            }}
          />
          <span
            style={{
              position: 'absolute',
              bottom: -6,
              left: '10%',
              width: '80%',
              height: 6,
              borderRadius: '50%',
              backgroundColor: '#18222F',
              filter: 'blur(3px)',
              opacity: shadowOpacity,
              transform: `scaleX(${shadowScale})`,
            }}
          />
        </span>
      )}
    </div>
  );
};
