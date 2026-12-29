#!/usr/bin/env python3
"""Original score + effects for "Beach Sand to AI Power" (second thorium film). Synthesised from scratch; shares no music with the first film.
Run from video/:  python3 scripts/generate_music_thorium2.py [sfx]
  public/audio/thorium2/bg_music.mp3   ticking-clock documentary pulse: plucked veena and bansuri over bowed drones, kanjira hand drum, in Vachaspati (S R G M# P D n) on C#
  public/audio/thorium2/sfx/{whoosh,tick,surge,hit,geiger,drain,wave,lock}.wav
96 bpm x 48 bars = 120 s, tails wrapped so it loops without a seam."""
import sys, numpy as np
from generate_music import SR, cavern, fade, hp, lp, save, wet
# ── TOPIC ──
BPM, BARS, SEED, ROOT = 96, 48, 2030, 69.296             # C#2
SCALE = (0, 2, 4, 6, 7, 9, 10)
# per 8 bars: veena, flute, clock, drum, bowed pad
ARC = [(.5, 0, .9, 0, .6), (.8, .3, .8, .6, .6), (.4, .9, .5, .5, 1), (.9, .2, 1, 1, .7), (.3, 1, .4, .3, 1), (.8, .6, .9, .9, .8)]
CHORD = ((0, 7, 16), (0, 7, 16), (-2, 5, 14), (-2, 5, 14), (2, 9, 18), (2, 9, 18), (0, 7, 14), (0, 7, 16))
# ───────────
rng = np.random.default_rng(SEED); beat = 60 / BPM; LEN = int(BARS * 4 * beat * SR); TAIL = 6 * SR
hz = lambda n: ROOT * 2 ** (n / 12); deg = lambda d: SCALE[d % 7] + 12 * (d // 7)
T = lambda d: np.arange(int(d * SR)) / SR; rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-9)
noise = lambda d: rng.standard_normal(int(d * SR)); new = lambda n=None: np.zeros((n or LEN + TAIL, 2))
def put(b, at, m, g=1.0, pan=0.0):
    i = max(0, int(at * SR)); n = min(len(m), len(b) - i); a = (pan + 1) * np.pi / 4
    if n > 0: b[i:i + n, 0] += m[:n] * g * np.cos(a) * 1.414; b[i:i + n, 1] += m[:n] * g * np.sin(a) * 1.414
def veena(n):
    """plucked string with a slow gamaka: the pitch leans in from a semitone below"""
    t = T(1.9); ph = 2 * np.pi * np.cumsum(hz(n) * 2 ** ((-.9 * np.exp(-t / .045) + .18 * np.sin(2 * np.pi * 5.2 * t) * np.clip(t - .25, 0, .5)) / 12)) / SR
    return sum(np.sin(k * ph) / k ** (1 + .15 * (k % 2)) * np.exp(-t * (1.1 + .55 * k)) for k in range(1, 13)) * (1 - np.exp(-t / .002)) * np.minimum(1, (1.9 - t) / .3)
def flute(n, d):
    t = T(d); ph = 2 * np.pi * np.cumsum(hz(n) * 2 ** ((-1.6 * np.exp(-t / .09) + .22 * np.sin(2 * np.pi * 4.8 * t) * np.clip(t / d, 0, 1)) / 12)) / SR; e = (1 - np.exp(-t / .09)) * np.minimum(1, (d - t) / .25)
    return (np.sin(ph) + .28 * np.sin(2 * ph) + .08 * np.sin(3 * ph) + .05 * lp(hp(noise(d), 1500), 5000)) * e
def bowed(n, d):
    t = T(d); return sum(np.sin(2 * np.pi * hz(n) * (1 + q) * k * t + k) / k ** 1.5 for q in (-.0022, 0, .0025) for k in range(1, 9)) * np.minimum(1, t / 1.2) * np.minimum(1, (d - t) / 1.2)
def clock(hi): t = T(.08); return np.sin(2 * np.pi * (2300 if hi else 1700) * t) * np.exp(-t / .006) + .5 * np.sin(2 * np.pi * 640 * t) * np.exp(-t / .012)
def drum(low):
    t = T(.4); return np.sin(2 * np.pi * np.cumsum(82 + 60 * np.exp(-t / .03)) / SR) * np.exp(-t / .11) if low else lp(hp(noise(.4), 900), 5200) * np.exp(-t / .03) * .6 + np.sin(2 * np.pi * 310 * t) * np.exp(-t / .05) * .5
def music():
    ve, fl, ck, dr, bo = (new() for _ in range(5)); C = {}
    def note(fn, *a):
        if (fn, a) not in C: C[fn, a] = fn(*a)
        return C[fn, a]
    riff = [(0, 7), (.5, 9), (1, 10), (1.75, 11), (2.5, 10), (3, 9)], [(0, 11), (.75, 10), (1.5, 9), (2, 7), (3, 8)], [(0, 9), (.5, 11), (1.25, 12), (2, 13), (3, 11), (3.5, 10)], [(0, 7), (1, 6), (1.5, 7), (2.5, 4)]
    tune = [(0, 14, 2.4), (2.6, 15, 1.2)], [(0, 17, 1.8), (2, 16, 1.8)], [(.5, 14, 1.2), (2, 13, 1.8)], [(0, 11, 3.4)]
    for b in range(BARS):
        v, f, k, d, p = ARC[b // 8]; at = b * 4 * beat; ch = CHORD[b % 8]
        if b % 2 == 0:
            for i, n in enumerate(ch): put(bo, at, note(bowed, n + 12 * (i == 0), 8 * beat + 1), p * (1, .8, .55)[i], (-.4, .4, 0)[i])
        for q, n in riff[(b + b // 8) % 4]:
            if rng.random() < v: put(ve, at + q * beat, note(veena, deg(n) + 12 + (ch[0] if abs(ch[0]) < 3 and n % 7 == 0 else 0)), rng.uniform(.65, 1), .3 * np.sin(b + q * 2))
        if rng.random() < f:
            for q, n, l in tune[(b + 1) % 4]: put(fl, at + q * beat, note(flute, deg(n) + 12, l * beat), .8, .25)
        for e in range(8):
            if e % 2 == 0 or k > .7: put(ck, at + e * beat / 2, note(clock, e % 4 == 0), k * (1 if e % 4 == 0 else .5 if e % 2 == 0 else .25), .15 * (-1) ** e)
        for s, l in ((0, 1), (3, 0), (4, 0), (6, 1), (7, 0), (10, 1), (12, 0), (14, 0)):
            if rng.random() < d: put(dr, at + s * beat / 4, note(drum, bool(l)), .9 if l else .5, .2 if l else -.3)
    ir = cavern(2.4, 1.4, 5600, .02); mix = new()
    for x, lv, send, cut in ((ve, .032, .3, 6500), (fl, .016, .7, 7000), (ck, .009, .2, 8000), (dr, .02, .15, 5000), (bo, .034, .35, 2600)):
        x = lp(x, cut); x *= lv / rms(x[:LEN]); w = wet(x, ir); mix += x + send * w * rms(x) / rms(w)
    o = mix[:LEN].copy(); o[:TAIL] += mix[LEN:LEN + TAIL]
    o = np.vstack([o, o, o]); o = hp(o, 32); o = (o - .38 * lp(hp(o, 1200, 1), 3800, 1))[LEN:2 * LEN]   # room for the voice
    return np.tanh(o / np.max(np.abs(o)) * 1.3) / np.tanh(1.3) * .85
boom = lambda f, d, k: np.sin(2 * np.pi * np.cumsum(f + 130 * np.exp(-T(d) / .012)) / SR) * np.exp(-T(d) / k)
def whoosh():
    t = T(.6); b = new(len(t))
    for c in range(2): b[:, c] = lp(hp(noise(.6), 350), 3600) * np.exp(-((t - .17 - .03 * c) / .075) ** 2)
    return fade(b, .01, .15)
def tick():
    b = new(int(1.7 * SR))
    for i in range(4): put(b, .02 + i * .4, clock(i % 2 == 0), .8, .3 * (-1) ** i)
    return fade(b, .001, .1)
def surge(): t = T(2.2); y = sum(np.sin(2 * np.pi * 50 * k * t) / k ** .6 for k in (1, 2, 3, 5, 7, 10)) * (t / 2.2) ** 2 * (1 + .3 * np.sin(2 * np.pi * 9 * t)); b = new(len(t)); put(b, 0, lp(y, 1300)); return fade(b, .05, .25)
def hit():
    b = new(int(1.5 * SR)); put(b, .01, boom(55, 1.2, .3), 1)
    for i, n in enumerate((24, 31, 36)): put(b, .03 + i * .04, veena(n), .28, -.4 + .4 * i)
    return fade(b, .001, .5)
def geiger():
    b = new(int(2.6 * SR)); t = .05
    while t < 2.3: put(b, t, hp(noise(.012), 1800) * np.exp(-T(.012) / .0018), rng.uniform(.4, 1), rng.uniform(-.4, .4)); t += rng.exponential(.075)
    return fade(b, .01, .3)
def drain():
    b = new(int(3 * SR)); t = .1
    while t < 2.6: d = rng.uniform(.04, .1); u = T(d * 2); put(b, t, np.sin(2 * np.pi * np.cumsum(rng.uniform(200, 560) * (1 + .8 * u / d)) / SR) * np.sin(np.pi * np.clip(u / (2 * d), 0, 1)), rng.uniform(.3, .8), rng.uniform(-.5, .5)); t += rng.exponential(.045)
    b += lp(rng.standard_normal(b.shape), 480) * .25 * np.sin(np.pi * np.linspace(0, 1, len(b)))[:, None]; return fade(b, .1, .5)
def wave():
    t = T(5); b = new(len(t))
    for c in range(2): b[:, c] = lp(noise(5), 1300) * np.exp(-((t - 1.8 - .2 * c) / 1.1) ** 2) + .25 * hp(lp(noise(5), 6000), 1500) * np.exp(-((t - 2.8) / .9) ** 2)
    return fade(b, .3, 1)
def lock(): b = new(int(.7 * SR)); put(b, .01, boom(120, .3, .05), .8); put(b, .01, clock(True), .5); put(b, .11, clock(False), .7, .2); return fade(b, .001, .2)
if __name__ == "__main__":
    import os; D = "public/audio/thorium2/"; os.makedirs(D + "sfx", exist_ok=True)
    if "sfx" not in sys.argv: save(D + "bg_music.mp3", music(), -23.5, True)
    for f, l in ((whoosh, -26), (tick, -27), (surge, -27), (hit, -24), (geiger, -28), (drain, -26), (wave, -24), (lock, -24)): save(D + f"sfx/{f.__name__}.wav", f(), l)
