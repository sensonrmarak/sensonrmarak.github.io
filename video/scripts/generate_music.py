#!/usr/bin/env python3
"""Original score + ambient effects for "Ancient Indian Stepwells". Everything is synthesised here (no samples, no licences).
Run from video/:  python3 scripts/generate_music.py
  public/audio/bg_music.mp3            tanpura drone, santoor, low strings, soft frame-drum pulse, cavern drips
  public/audio/sfx/{water_ripple,paper_slide,monsoon_rain}.wav
Raga Yaman on D (D E F# G# A B C#) over a Sa-Pa drone. Every tail is wrapped round to the start, so the track loops without a seam.
Each new film gets its own score: copy this file and rewrite the TOPIC block and the instruments. Never reuse another film's track."""
import os, subprocess, tempfile
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

# ── TOPIC ────────────────────────────────────────────────────────────────
SR, BPM, BARS, SEED = 48000, 60, 84, 1063      # 84 bars of 4/4 at 60 bpm = 336 s, longer than the 5:28 film
SA = 146.832                                    # D3
S, R, G, M, P, D, N = 0, 2, 4, 6, 7, 9, 11      # Yaman in semitones; +12 = upper octave
PHRASES = [                                     # (beat, note) over two bars; Yaman climbs N-R-G and settles on Pa / Sa
    [(0, N - 12), (.5, R), (1, G), (3, R), (4, S)],
    [(0, G), (.5, M), (1, P), (2.5, M), (3, G), (4.5, R)],
    [(0, N - 12), (.5, R), (1, G), (1.5, M), (2, D), (4, P)],
    [(0, P), (1, M), (1.5, G), (2, R), (4, S)],
    [(0, M), (.5, D), (1, N), (3, S + 12), (5, N), (5.5, D)],
    [(0, S + 12), (1, N), (1.5, D), (2, P), (3.5, M), (4, G)],
    [(0, G), (2, P), (4, N), (4.5, D), (5, P)],
    [(0, R), (.5, G), (1, M), (3, G), (3.5, R), (4, S)],
]
# (first bar, santoor density 0-1, pulse 0-1, strings 0-1): follows the film: wonder, engineering, monuments, neglect, revival
ARC = [(0, .55, 0, .5), (6, .75, .6, .6), (22, .85, .85, .75), (36, .8, 1, .9), (50, .7, .7, .75), (62, .4, .25, .6), (70, .8, .85, .85), (78, .7, .5, 1)]
# ─────────────────────────────────────────────────────────────────────────
rng = np.random.default_rng(SEED); beat = 60 / BPM; LEN = int(BARS * 4 * beat * SR); TAIL = 12 * SR
hz = lambda semi: SA * 2 ** (semi / 12)
lp = lambda x, f, o=2: sosfilt(butter(o, f, "low", fs=SR, output="sos"), x, axis=0)
hp = lambda x, f, o=2: sosfilt(butter(o, f, "high", fs=SR, output="sos"), x, axis=0)
new = lambda: np.zeros((LEN + TAIL, 2), np.float32)
def put(buf, at, mono, gain=1.0, pan=0.0):
    i = int(at * SR); n = min(len(mono), len(buf) - i)
    if n <= 0: return
    a = (pan + 1) * np.pi / 4; buf[i:i + n, 0] += mono[:n] * gain * np.cos(a) * 1.414; buf[i:i + n, 1] += mono[:n] * gain * np.sin(a) * 1.414
def wrap(b): o = b[:LEN].copy(); t = b[LEN:]; o[:len(t)] += t; return o
rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-9)

def tanpura(f, dur=7.5):
    """one string: the jivari bridge makes the brightness bloom and then slide down through the overtones"""
    t = np.arange(int(dur * SR)) / SR; y = np.zeros_like(t)
    for k in range(1, 26):
        if f * k > 5200: break
        sweep = np.exp(-((k - (3 + 11 * np.exp(-t / 1.5))) / 3.2) ** 2)
        y += np.sin(2 * np.pi * f * k * t * (1 + 1.5e-5 * k * k) + rng.uniform(0, 6.28)) * (k ** -1.15 + .16 * sweep) * np.exp(-t * (.34 + .035 * k))
    y *= 1 - np.exp(-t / .018); y *= np.minimum(1, (dur - t) / .8); return y / np.max(np.abs(y))
def santoor(f, vel=1.0, dur=4.5):
    """hammered dulcimer course: three slightly detuned strings, soft walnut mallet"""
    t = np.arange(int(dur * SR)) / SR; y = np.zeros_like(t)
    for det in (-.0011, 0, .0013):
        for k, a in enumerate((1, .46, .3, .13, .08, .04), 1):
            y += a * vel ** (k * .35) * np.sin(2 * np.pi * f * (1 + det) * k * np.sqrt(1 + 2.2e-4 * k * k) * t + rng.uniform(0, 6.28)) * np.exp(-t * (.95 + .75 * k))
    y += lp(rng.standard_normal(len(t)), 2600) * np.exp(-t / .006) * .35
    y *= (1 - np.exp(-t / .0025)) * np.minimum(1, (dur - t) / .4); return y / np.max(np.abs(y)) * vel
def strings(f, dur):
    t = np.arange(int(dur * SR)) / SR; y = np.zeros_like(t)
    for det in (-.0035, -.0012, .0016, .0032):
        vib = .0018 * np.sin(2 * np.pi * rng.uniform(4.2, 5) * t + rng.uniform(0, 6.28)) / 5
        for k in range(1, 9): y += k ** -1.7 * np.sin(2 * np.pi * f * (1 + det) * k * (t + vib) + rng.uniform(0, 6.28))
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.3; return lp(y, 1100) * e / 6
def drum(kind):
    """felt-soft frame drum: a low 'dum' and a quieter, higher 'ta'"""
    t = np.arange(int(1.1 * SR)) / SR; f0, f1, dk = ((62, 26, .30) if kind == "dum" else (118, 30, .13))
    ph = 2 * np.pi * np.cumsum(f0 + f1 * np.exp(-t / .045)) / SR
    y = (np.sin(ph) + .28 * np.sin(1.59 * ph) * np.exp(-t / .09)) * np.exp(-t / dk) + lp(rng.standard_normal(len(t)), 900) * np.exp(-t / .012) * .5
    return y * (1 - np.exp(-t / .004))
def drop(f, dur=.5):
    t = np.arange(int(dur * SR)) / SR; return np.sin(2 * np.pi * np.cumsum(f * (1 + .55 * (1 - np.exp(-t / .035)))) / SR) * np.exp(-t / .055) * (1 - np.exp(-t / .002))
def cavern(sec=5.0, t60=3.8, dark=2600, pre=.028):
    """stone-chamber impulse response: a few early wall reflections, then a tail that darkens as it decays"""
    n = int(sec * SR); t = np.arange(n) / SR; ir = np.zeros((n, 2))
    for c in range(2):
        x = rng.standard_normal(n); ir[:, c] = lp(x, dark) * np.exp(-6.9 * t / t60) + .5 * hp(lp(x, 6000), dark) * np.exp(-6.9 * t / (t60 * .4))
        for _ in range(9): ir[int(rng.uniform(.012, .11) * SR), c] += rng.choice([-1, 1]) * rng.uniform(3, 9)
    ir = np.vstack([np.zeros((int(pre * SR), 2)), ir]); return ir / np.sqrt((ir ** 2).sum(0))
def wet(x, ir): return np.stack([fftconvolve(x[:, c], ir[:, c])[: len(x) + 0] for c in range(2)], 1)
def arc(bar):
    a = [r for r in ARC if r[0] <= bar][-1]; return a[1:]

def music():
    tan, san, pad, drm, drp = new(), new(), new(), new(), new()
    voices = {k: [tanpura(f * d) for d in (.9994, 1, 1.0007)] for k, f in dict(pa=hz(P - 12), sa=hz(0), sa2=hz(0) * 1.0016, low=hz(-12)).items()}
    for c in range(int(BARS * 4 / 5) + 1):                      # classic four-string cycle, 5 beats, drifting against the 4/4 bars
        if c * 5 >= BARS * 4 - 1: break
        for b, (k, g, p) in enumerate((("pa", .8, -.45), ("sa", .72, .3), ("sa2", .72, .5), ("low", 1, -.1))):
            put(tan, (c * 5 + b * 1.12) * beat + rng.uniform(0, .03), voices[k][rng.integers(3)], g * rng.uniform(.88, 1), p)
    last = -1
    for bar in range(0, BARS, 2):
        dens, pulse, st = arc(bar)
        if rng.random() < dens and bar < BARS - 2:
            i = last
            while i == last: i = int(rng.integers(len(PHRASES)))
            last = i; ph = PHRASES[i]; up = 12 if rng.random() < .3 and max(n for _, n in ph) < 10 else 0
            for j, (b, n) in enumerate(ph):
                at = (bar * 4 + b) * beat + rng.uniform(-.012, .018); v = rng.uniform(.6, .85) * (1 if j else .9)
                put(san, max(0, at), santoor(hz(n + 12 + up), v), 1, rng.uniform(-.35, .35))
                if j == len(ph) - 1:                            # closing note answered by a soft, slowing roll an octave down
                    for r in range(5): put(san, at + .16 + r * (.12 + .015 * r), santoor(hz(n + up), .34 - .04 * r), 1, -.2 + .1 * r)
        elif bar < BARS - 2:                                    # breathing space: only a slow Sa-Pa-Sa arpeggio
            for r, n in enumerate((S, P, S + 12, G + 12)): put(san, (bar * 4 + 1 + r * .5) * beat, santoor(hz(n), .42), 1, -.3 + .2 * r)
        for off in (0, 1):
            if pulse and bar + off < BARS - 2:
                b0 = (bar + off) * 4
                put(drm, b0 * beat, drum("dum"), .9 * pulse); put(drm, (b0 + 2.5) * beat, drum("dum"), .5 * pulse, .1)
                if pulse > .5: put(drm, (b0 + 1.5) * beat, drum("ta"), .22 * pulse, -.3); put(drm, (b0 + 3.5) * beat, drum("ta"), .3 * pulse, .3)
    chords = [(S - 12, P - 12, G), (S - 12, P - 12, R), (N - 24, G - 12, R), (S - 12, D - 12, G), (S - 12, M - 12, D - 12), (S - 12, P - 12, S)]
    for i, bar in enumerate(range(0, BARS, 4)):
        for v, n in enumerate(chords[i % len(chords)] if bar < BARS - 4 else chords[-1]): put(pad, bar * 4 * beat, strings(hz(n), 21), arc(bar)[2] * (1, .7, .5)[v], (0, -.5, .5)[v])
    t = 5.0
    while t < BARS * 4 * beat - 4:
        f = rng.uniform(620, 1500); p = rng.uniform(-.8, .8); put(drp, t, drop(f), rng.uniform(.4, 1), p)
        if rng.random() < .4: put(drp, t + rng.uniform(.14, .32), drop(f * rng.uniform(1.1, 1.4)), .4, p)
        t += rng.uniform(6, 13)
    ir = cavern(); mix = new()
    for x, level, send, filt in ((tan, .052, .35, 3600), (san, .046, .85, 5200), (pad, .042, .6, 2000), (drm, .034, .3, 700), (drp, .02, 1.0, 2400)):
        sparse = x is drp; x = lp(x, filt); x *= level / (np.max(np.abs(x)) if sparse else rms(x[:LEN]));   # drips are set by peak
        w = wet(x, ir); w *= rms(x) / rms(w); mix += x + send * w
    out = hp(wrap(mix), 38); out = out - .45 * lp(hp(out, 1100, 1), 3800, 1)      # leave room for the narrator's consonants
    return np.tanh(out / np.max(np.abs(out)) * 1.25) / np.tanh(1.25) * .8

def fade(x, a, b):
    n = len(x); e = np.ones(n); i, j = int(a * SR), int(b * SR); e[:i] = np.sin(np.linspace(0, np.pi / 2, i)) ** 2; e[n - j:] = np.cos(np.linspace(0, np.pi / 2, j)) ** 2; return x * e[:, None]
def water_ripple():
    """one drip into a deep pool, its ripples lapping and the echo dying up the shaft"""
    b = np.zeros((int(5.5 * SR), 2))
    for at, f, g, p in ((.05, 560, 1, 0), (.21, 760, .5, .25), (.95, 640, .45, -.4), (1.9, 820, .25, .5)): put(b, at, drop(f, .6), g, p)
    t = np.arange(len(b)) / SR
    for c in range(2): b[:, c] += hp(lp(rng.standard_normal(len(b)), 1100), 260) * (.5 + .5 * np.sin(2 * np.pi * (1.7 - .12 * t) * t + c)) ** 2 * np.exp(-t / 1.5) * (1 - np.exp(-t / .15)) * .22
    return fade(b + 1.3 * wet(b, cavern(4, 3.2, 2200)) * .8, .005, 1.2)
def paper_slide():
    """photo print sliding on a paper-covered desk, ending in a soft tap"""
    n = int(.75 * SR); t = np.arange(n) / SR; b = np.zeros((n, 2)); e = np.clip(t / .16, 0, 1) ** 1.5 * np.exp(-np.maximum(0, t - .16) / .11)
    for c in range(2): b[:, c] = hp(lp(rng.standard_normal(n), 4800), 700) * e * (.75 + .25 * lp(rng.standard_normal(n), 60) * 12)
    tap = lp(rng.standard_normal(n), 420) * np.exp(-np.maximum(0, t - .37) / .03) * (t > .37) * 1.6; b += tap[:, None]; return fade(b, .01, .15)
def monsoon_rain():
    n = int(9 * SR); b = np.zeros((n, 2)); swell = 1 + .18 * np.sin(np.linspace(0, 9, n))
    for c in range(2): b[:, c] = (hp(lp(rng.standard_normal(n), 7000), 900) * .5 + hp(lp(rng.standard_normal(n), 900), 180) * .9) * swell
    for _ in range(700): put(b, rng.uniform(0, 8.8), drop(rng.uniform(900, 3200), .08), rng.uniform(.1, .7), rng.uniform(-1, 1))
    thunder = lp(rng.standard_normal(n), 85, 3); t = np.arange(n) / SR; b += (thunder * 7 * np.exp(-((t - 2.2) / 1.1) ** 2))[:, None]
    return fade(b, 1.2, 1.8)

def save(path, x, lufs, mp3=False):
    os.makedirs(os.path.dirname(path), exist_ok=True); tmp = tempfile.mktemp(suffix=".wav"); wavfile.write(tmp, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
    e = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr.split("Summary:")[1]
    now, peak = float(e.split("I:")[1].split()[0]), float(e.split("Peak:")[1].split()[0]); g = min(lufs - now, -1 - peak)   # static gain only: keeps the loop seam intact
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", f"volume={g}dB", *(["-b:a", "224k"] if mp3 else ["-c:a", "pcm_s16le"]), path], check=True); os.remove(tmp); print(path, f"{len(x) / SR:.1f}s  {now + g:.1f} LUFS")
if __name__ == "__main__":
    save("public/audio/bg_music.mp3", music(), -19, True)   # played at 0.14 under speech (about 13 LU below the voice) and 0.28 between scenes
    save("public/audio/sfx/water_ripple.wav", water_ripple(), -18); save("public/audio/sfx/paper_slide.wav", paper_slide(), -16); save("public/audio/sfx/monsoon_rain.wav", monsoon_rain(), -19)
