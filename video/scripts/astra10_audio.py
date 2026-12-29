# Narration (Kokoro am_fenrir) + music bed + SFX for one 25 s scene of the 10-minute Astra documentary.
# The music is computed on the documentary's global clock, so scene files butt-join seamlessly.
# usage: python astra10_audio.py <scene number> <public/astra10 dir>
import json, sys, os, numpy as np, soundfile as sf
from kokoro import KPipeline
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = json.load(open(os.path.join(ROOT, "src/astra10/script.json")))
n = int(sys.argv[1]); OUT = sys.argv[2]
sc = next(s for s in CFG["scenes"] if s["n"] == n)
SR, DUR = 24000, CFG["sceneSeconds"]; T0 = (n - 1) * DUR; N = DUR * SR
SPOKEN = {"GPT-6": "G P T six", "TheoPhysEval": "Theo Phys Eval"}
text = sc["text"]
for k, v in SPOKEN.items(): text = text.replace(k, v)
p = KPipeline(lang_code="a")
speed = sc.get("speed", 0.975)
limit = DUR - CFG["holdSeconds"] - 0.6 - sc["start"]
while True:
    parts, words, t = [], [], 0.0
    for r in p(text, voice=CFG["voice"], speed=speed):
        a = r.audio.numpy()
        for tok in (r.tokens or []):
            if tok.start_ts is not None and tok.text.strip() and any(ch.isalnum() for ch in tok.text):
                words.append({"w": tok.text, "s": round(sc["start"] + t + tok.start_ts, 3), "e": round(sc["start"] + t + (tok.end_ts or tok.start_ts), 3)})
        parts.append(a); t += len(a) / SR
    voice_clip = np.concatenate(parts)
    if t <= limit or speed > 1.3: break
    speed += 0.03
idx = np.where(np.abs(voice_clip) > 0.005)[0]; voice_clip = voice_clip[: idx[-1] + 1]
voice = np.zeros(N); s0 = int(sc["start"] * SR); voice[s0:s0 + len(voice_clip)] = voice_clip[: N - s0]
print(f"scene {n}: speed {speed:.3f}, narration {sc['start']:.2f}-{sc['start'] + len(voice_clip) / SR:.2f}s (limit {sc['start'] + limit:.2f})")
json.dump({"scene": n, "speed": round(speed, 3), "end": round(sc["start"] + len(voice_clip) / SR, 3), "words": words},
          open(os.path.join(OUT, f"s{n:02d}_words.json"), "w"), indent=1)

t = T0 + np.arange(N) / SR; tl = np.arange(N) / SR
def note(m): return 440 * 2 ** ((m - 69) / 12)
# global-clock pad: A minor - F - C - G, 8 s per chord, crossfaded
chords = [[57, 60, 64], [53, 57, 60], [48, 55, 64], [55, 59, 62]]
pad = np.zeros(N)
for ci in range(int(T0 // 8) - 1, int((T0 + DUR) // 8) + 2):
    if ci < 0: continue
    c = chords[ci % 4]; a0 = ci * 8.0
    w = np.clip((t - a0) / 1.5 + 1, 0, 1) * np.clip((a0 + 8 + 1.5 - t) / 1.5, 0, 1)
    for m in c:
        for det in (-0.1, 0.1): pad += w * np.sin(2 * np.pi * note(m) * (1 + det / 100) * t) * 0.016
    pad += w * np.sin(2 * np.pi * note(c[0] - 12) * t) * 0.028
pulse = np.zeros(N); beat = 0.3
for k in range(int(np.ceil(T0 / beat)), int((T0 + DUR) / beat) + 1):
    st = k * beat - T0
    if 0 <= st < DUR:
        i0 = int(st * SR); m = min(int(0.25 * SR), N - i0); e = np.exp(-np.arange(m) / SR / 0.06)
        pulse[i0:i0 + m] += e * np.sin(2 * np.pi * 880 * np.arange(m) / SR) * (0.009 if k % 2 else 0.014)
music = pad + pulse
rng = np.random.default_rng(n)
sfx = np.zeros(N)
def env(at, d, att, dec):
    e = np.zeros(N); i0 = int(at * SR); m = min(int(d * SR), N - i0)
    if m <= 0: return e
    x = np.arange(m) / SR; e[i0:i0 + m] = np.minimum(1, x / att) * np.exp(-x / dec); return e
def ping(at, f, g=0.1, d=0.9): sfx[:] += env(at, d, 0.002, d / 4) * np.sin(2 * np.pi * f * tl) * g
def whoosh(at, d=0.9, g=0.08):
    i0 = int(at * SR); m = min(int(d * SR), N - i0)
    y = np.convolve(rng.standard_normal(m), np.ones(14) / 14, "same") * np.sin(np.pi * np.arange(m) / m) ** 2
    sfx[i0:i0 + m] += y * g
for ev in sc.get("sfx", []):
    if ev[0] == "ping": ping(*ev[1:])
    elif ev[0] == "whoosh": whoosh(*ev[1:])
venv = np.convolve(np.abs(voice) > 0.01, np.ones(int(0.25 * SR)) / (0.25 * SR), "same")
mix = voice * 0.95 + music * (1 - 0.45 * np.clip(venv * 3, 0, 1)) + sfx * 0.8
mix /= max(1.0, np.abs(mix).max() / 0.95)
sf.write(os.path.join(OUT, f"s{n:02d}.wav"), np.stack([mix, mix], 1), SR)
print("peak", round(float(np.abs(mix).max()), 3))
