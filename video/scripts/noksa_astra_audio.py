# Builds narration (Kokoro am_fenrir, same voice as the Noksa Webcasts films) + synthesized music/SFX mix for the Noksa Astra explainer.
import json, sys, numpy as np, soundfile as sf
from kokoro import KPipeline
SR = 24000
OUT = sys.argv[1]
LINES = [
 (0.0, 7.0, "What happens when an AI model takes a graduate-level physics exam, and ends up correcting the professors who wrote it?"),
 (7.0, 15.0, "Researchers recently tested GPT-6 Astra on TheoPhysEval: fifty unpublished, research-level theoretical physics problems, written and graded by domain experts."),
 (15.0, 23.0, "When the initial results came back, Astra scored eighty-eight percent, appearing to miss six difficult questions."),
 (23.0, 33.0, "But Astra hadn't just guessed. Inside a coding sandbox, it searched the literature, and wrote its own Python verification scripts to check every multi-page derivation."),
 (33.0, 43.0, "When the benchmark authors audited those six discrepancies, they spotted something unexpected. A subtle minus-versus-plus sign flip, hidden deep inside their own official answer key."),
 (43.0, 51.0, "The physicists re-checked the proofs, confirmed five separate errors in their grading key, and updated the benchmark."),
 (51.0, 59.0, "Once fixed, Astra's true score jumped from eighty-eight percent to a near-perfect ninety-eight. Forty-nine out of fifty."),
 (59.0, 65.0, "AI isn't just solving tough equations anymore. It's beginning to audit human science."),
]
SPOKEN = {"GPT-6": "G P T six", "TheoPhysEval": "Theo Phys Eval"}
p = KPipeline(lang_code='a')
def tts(text, speed):
    for k, v in SPOKEN.items(): text = text.replace(k, v)
    a = np.concatenate([x.audio.numpy() for x in p(text, voice='am_fenrir', speed=speed)])
    # trim silence
    idx = np.where(np.abs(a) > 0.01)[0]
    return a[idx[0]:idx[-1] + 1]
N = int(65 * SR)
voice = np.zeros(N)
meta = []
for a, b, text in LINES:
    lead = {7.0: 0.05, 15.0: 1.68}.get(a, 0.2)
    nxt = {7.0: 16.62}.get(a, b - 0.15)
    room = nxt - (a + lead)
    if b == 65.0: room = 4.4  # leave the end-card hold quiet
    speed = 0.975
    clip = tts(text, speed)
    while len(clip) / SR > room and speed < 1.35:
        speed += 0.04
        clip = tts(text, speed)
    s = int((a + lead) * SR)
    voice[s:s + len(clip)] += clip
    meta.append({"start": a + lead, "end": a + lead + len(clip) / SR, "speed": round(speed, 2), "text": text})
    print(f"{a:5.1f}-{b:5.1f} speed {speed:.2f} dur {len(clip)/SR:.2f} room {room:.2f}", flush=True)
json.dump(meta, open(OUT + "/astra_narration.json", "w"), indent=1)

t = np.arange(N) / SR
rng = np.random.default_rng(7)
def env(start, dur, att=0.01, rel=None):
    e = np.zeros(N); s = int(start * SR); n = int(dur * SR)
    tt = np.arange(n) / SR
    rel = rel or dur
    seg = np.minimum(1, tt / att) * np.exp(-tt / (rel / 4))
    e[s:s + n] = seg[: max(0, min(n, N - s))]
    return e
# music: slow pad, A minor -> F -> C -> G, 8 s per chord
def note(f): return 440 * 2 ** ((f - 69) / 12)
chords = [[57, 60, 64], [53, 57, 60], [48, 55, 64], [55, 59, 62]]
pad = np.zeros(N)
for i in range(9):
    c = chords[i % 4]; s0 = i * 8.0
    w = np.clip((t - s0) / 1.5, 0, 1) * np.clip((s0 + 9.5 - t) / 1.5, 0, 1)
    for m in c:
        for det in (-0.12, 0.12):
            pad += w * np.sin(2 * np.pi * note(m) * (1 + det / 100) * t) * 0.018
    pad += w * np.sin(2 * np.pi * note(c[0] - 12) * t) * 0.03
# soft pulse (eighth notes at 100 bpm)
pulse = np.zeros(N)
beat = 60 / 100 / 2
for k in range(int(64 / beat)):
    st = k * beat
    if st > 59: break
    pulse += env(st, 0.25, 0.003, 0.25) * np.sin(2 * np.pi * 880 * t) * (0.010 if k % 2 else 0.016)
music = pad + pulse
music *= np.clip((65 - t) / 2.0, 0, 1)
# SFX
sfx = np.zeros(N)
def whoosh(at, dur=0.8, g=0.10):
    n = int(dur * SR); s = int(at * SR)
    x = rng.standard_normal(n)
    # crude band sweep: moving average of varying length
    y = np.convolve(x, np.ones(12) / 12, 'same')
    e = np.sin(np.pi * np.arange(n) / n) ** 2
    sfx[s:s + n] += (y * e * g)[: N - s]
def ping(at, f=1320, g=0.12, d=0.9):
    sfx[:] += env(at, d, 0.002, d) * np.sin(2 * np.pi * f * t) * g
def tick(at, g=0.04):
    sfx[:] += env(at, 0.03, 0.001, 0.03) * np.sin(2 * np.pi * 2400 * t) * g
for at in (0.0, 6.3, 14.6, 22.3, 33.0, 42.7, 50.9, 59.0): whoosh(at)
ping(3.0, 1046); ping(7.4, 880, 0.06)
for k in range(3): ping(8.4 + k * 1.2, 1175, 0.07, 0.5)
for k in range(22): tick(15.9 + k * 0.1)
for k in range(6): ping(18.8 + k * 0.18 + 0.6, 330, 0.08, 0.5)
for k in range(40): tick(24.4 + k * 0.145, 0.02)
ping(31.0, 1568, 0.12); ping(31.0, 2093, 0.06)
sfx[:] += env(34.2, 1.4, 0.05, 1.4) * np.sin(2 * np.pi * 220 * t) * 0.03
ping(35.6, 220, 0.12, 0.6)
ping(36.3, 523, 0.07); ping(36.8, 659, 0.07)
for k, at in enumerate((43.5, 46.0, 48.5)): ping(at, 784 + k * 200, 0.08)
for k in range(5): ping(46.2 + k * 0.3, 988, 0.05, 0.4)
for k in range(10): tick(52.0 + k * 0.26, 0.04)
ping(54.6, 1046, 0.12, 1.6); ping(54.6, 1568, 0.07, 1.6)
# duck music under narration
vo_env = np.convolve(np.abs(voice) > 0.01, np.ones(int(0.25 * SR)) / (0.25 * SR), 'same')
duck = 1 - 0.45 * np.clip(vo_env * 3, 0, 1)
mix = voice * 0.95 + music * duck * 1.0 + sfx * 0.8
mix /= max(1.0, np.abs(mix).max() / 0.95)
st = np.stack([mix, mix], 1)
sf.write(OUT + "/astra_mix.wav", st, SR)
print("peak", np.abs(mix).max())
