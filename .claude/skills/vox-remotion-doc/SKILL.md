---
name: vox-remotion-doc
description: Build high-retention, broadcast-quality Vox-style explainer documentaries and Shorts in Remotion (30fps) with a unified warm cream grid background, After Effects kinetic typography, clutter-free 3-element layouts, custom topic-matched music, and audio-first zero-pause timing. Trigger whenever creating, rendering, or editing a video in Remotion.
---

# High-Retention Vox Remotion Documentary System

Enforce these strict visual, audio, and retention rules on every video build.

## 1. Visual Identity & Clutter-Free Layout Rules

- **Unified Canvas:** Use one continuous Warm Cream Paper Blueprint background (`#F3EFE4`) across all scenes. Never switch to dark navy backgrounds mid-video.
- **Subtle Background Motion:** Layer an actively scrolling light-gray architectural grid (`#E2DDD2`), thin double-hairline outer frame borders with `+` registration crosshairs, 20 gently drifting bokeh particles, and subtle rotating corner reticle SVG line art.
- **Maximum 3 Visual Elements Per Screen (Zero Clutter):** Never crowd a frame with 5 competing badges, stamps, and text boxes. Keep each beat clean:
  1. One focal white-bordered die-cut evidence card (`border: 8px solid #FFFFFF`, `borderRadius: 12px`, `boxShadow: '0 22px 55px rgba(24,34,47,0.22)'`).
  2. One concise top kinetic headline (3–6 words max).
  3. One targeted data callout, animated SVG diagram, or die-cut sticker in a non-overlapping CSS Flexbox column (`display: 'flex'`, `justifyContent: 'space-between'`, `gap: 48px`, `padding: '0 80px'`).
- **No Bottom Captions:** Never render bottom word-by-word subtitles or caption pills.

## 2. After Effects-Grade Kinetic Motion (`KineticTextAE.tsx` + Motion Blur)

- **Optical Motion Blur:** Wrap fast card whip-ins and kinetic text drops in `<CameraMotionBlur samples={8} shutterAngle={180}>` (`@remotion/motion-blur`).
- **Silky Easing & Follow-Through:** Use `Easing.bezier(0.16, 1, 0.3, 1)` (Expo Out) for camera dollies and slides, and tuned springs (`mass: 0.65, damping: 11, stiffness: 210`) for cards and stickers. Stagger secondary elements by 4–7 frames (card lands -> yellow `#F5C518` highlighter sweeps -> SVG pointer draws).
- **No Fragile WebGL:** Use pure animated SVG + CSS 3D perspective transforms rather than `@remotion/three` so headless Chrome renders 100% reliably.
- **Retention Pattern Interrupts:** Change the visual layout, camera zoom (`scale: 1.0 -> 1.15`), or diagram focus every 8–12 seconds inside each scene so the viewer's eye never hits a static plateau.

## 3. Audio-First Sync & Custom Topic-Matched Music

- **Existing Channel Voice:** Generate/read narration using the channel's established narrator voice (`public/audio/scene_1.mp3 ... scene_N.mp3` or `public/voiceover.mp3`) with zero long pauses between paragraphs.
- **Exact Frame Lock:** Measure exact audio lengths via ffprobe / `getAudioDurationInSeconds` (`@remotion/media-utils`). Set each `<Sequence>` `durationInFrames` to `Math.ceil(sceneAudioDurationInSeconds * 30) + 4` (0.13s breath) and lock total `<Composition>` `durationInFrames` to the exact sum plus a 30-frame fade-out.
- **Custom Topic-Matched Music (`public/audio/bg_music.mp3`):** Synthesize a fresh, topic-specific ambient score (`generate_music.py`) tailored to the video's subject. Never reuse generic tracks. Mix at `volume={0.14}` under voiceover, swelling to `0.26` during transitions, and drop music for 1.2s before major reveals to re-hook attention.

## 4. Pre-Render Verification

1. Verify all image and audio paths exist in `public/`.
2. Run `npx tsc --noEmit` to confirm zero TypeScript or layout errors before rendering.

## Project notes (how these rules fit this repository)

- Save each film's audio under `video/public/audio/<topic>/`, including its `bg_music.mp3`. The top-level `public/audio/bg_music.mp3` belongs to the stepwells film and must not be overwritten.
- Channel logo stays bottom-right throughout 16:9 films and top-right on Shorts and thumbnails. It does not count toward the three elements.
- Fact-check the narration first, and get the user's approval before changing its wording.
