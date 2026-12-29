# Channel rules for every video

## Music and sound (standing rule)
- Never reuse a background track from another film. Unless the user supplies an MP3, compose a new score for each topic whose instruments, scale and mood fit its culture, period and subject.
- Generate it with a script (model: `video/scripts/generate_music.py`; rewrite its TOPIC block and instruments, do not just change the seed). Save new topics under `video/public/audio/<topic>/` so older films keep their own sound. (`video/public/audio/bg_music.mp3` belongs to the stepwells film.)
- Mix in Remotion as in `video/src/archive/Sound.tsx`: music at volume 0.14 under narration, a 1.5 s swell to 0.28 centred on each scene change, and a 3 s swell and fade at the end.
- Add quiet topic-matched effects (0.15-0.22) on key visual moments only.
- The voice must stay clear: aim for 12 dB or more between voice and music while someone is speaking, and measure it.
