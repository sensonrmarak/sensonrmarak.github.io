#!/usr/bin/env python3
"""Original score + effects for "Why Earth Has Seasons, Days, and Nights". Synthesised from scratch, shared with no other film.
Run from video/:  python3 scripts/generate_music_seasons.py [sfx]
  public/audio/seasons/bg_music.mp3   an orrery in sound: celesta and music-box gears turning at three speeds, glass harmonica, harp, a slow cello and a soft clock, in D lydian
  public/audio/seasons/sfx/{whoosh,tick,chime,sweep,impact,tide,thud,ice,hum,sun}.wav
72 bpm in 3/4, 48 bars = 120 s, tails wrapped so it loops without a seam."""
import os, sys, numpy as np
from generate_music import SR, cavern, fade, hp, lp, save, wet
# ── TOPIC ──
BPM, BARS, SEED, ROOT = 72, 48, 1609, 73.416               # D2
LYD = (0, 2, 4, 6, 7, 9, 11)
CH = ((0, 4, 7, 11), (2, 6, 9, 14), (-3, 4, 7, 12), (-5, 2, 6, 11), (0, 4, 9, 14), (-1, 6, 7, 11), (-3, 0, 7, 9), (2, 6, 9, 12))   # one chord per 2 bars
# per 8 bars: glass, celesta, music box, harp, cello, clock
ARC = [(1, .45, .2, .3, .3, .6), (.8, .9, .5, .6, .5, .9), (.9, .6, 1, .8, .8, 1), (1, 1, .7, .4, 1, .5), (.8, .8, 1, 1, .7, 1), (1, .5, .4, .7, .9, .6)]
MEL = ((0, 4, 1.5), (1.5, 3, .5), (2, 2, 1)), ((0, 1, 2), (2, 2, 1)), ((0, 5, 1.5), (1.5, 4, .5), (2, 3, 1)), ((0, 2, 3),)
# ───────────
rng = np.random.default_rng(SEED); beat = 60 / BPM; LEN = int(BARS * 3 * beat * SR); TAIL = 9 * SR
hz = lambda n: ROOT * 2 ** (n / 12); deg = lambda d: LYD[d % 7] + 12 * (d // 7)
T = lambda d: np.arange(int(d * SR)) / SR; rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-9)
noise = lambda d: rng.standard_normal(int(d * SR)); new = lambda n=None: np.zeros((n or LEN + TAIL, 2))
def put(b, at, m, g=1.0, pan=0.0):
    i = max(0, int(at * SR)); n = min(len(m), len(b) - i); a = (pan + 1) * np.pi / 4
    if n > 0: b[i:i + n, 0] += m[:n] * g * np.cos(a) * 1.414; b[i:i + n, 1] += m[:n] * g * np.sin(a) * 1.414
def glass(n, d): t = T(d + 1.6); f = hz(n); e = np.minimum(1, t / 1.3) * np.minimum(1, (d + 1.6 - t) / 1.6); return (np.sin(2 * np.pi * f * t + .8 * np.sin(2 * np.pi * 4.3 * t) * .12) + .22 * np.sin(2 * np.pi * 2.003 * f * t) + .07 * np.sin(2 * np.pi * 3.01 * f * t)) * e * (.88 + .12 * np.sin(2 * np.pi * .37 * t + n))
def celesta(n): t = T(2.4); f = hz(n); return (np.sin(2 * np.pi * f * t) * np.exp(-t / .75) + .35 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t / .16) + .12 * np.sin(2 * np.pi * 10 * f * t) * np.exp(-t / .03)) * (1 - np.exp(-t / .001))
def box(n): t = T(1.6); f = hz(n); return sum(g * np.sin(2 * np.pi * f * r * t) * np.exp(-t / q) for r, g, q in ((1, 1, .5), (2.76, .3, .18), (5.4, .16, .07))) + hp(noise(1.6), 3000) * np.exp(-t / .002) * .15
def harp(n): t = T(2.6); f = hz(n); return sum(np.sin(2 * np.pi * f * k * t) / k ** 1.5 * np.exp(-t * (1.1 + .7 * k)) for k in range(1, 9))
def cello(n, d): t = T(d + .7); f = hz(n) * (1 + .004 * np.sin(2 * np.pi * 5 * t) * np.clip(t - .4, 0, 1)); ph = 2 * np.pi * np.cumsum(f) / SR; return lp(sum(np.sin(k * ph) / k for k in range(1, 12)), 1500) * np.minimum(1, t / .35) * np.minimum(1, (d + .7 - t) / .7)
def tk(hi): t = T(.09); return (np.sin(2 * np.pi * (2300 if hi else 1700) * t) * np.exp(-t / .006) + hp(noise(.09), 2500) * np.exp(-t / .004) * .5)
def music():
    gl, ce, mb, hr, cl, ck = (new() for _ in range(6)); C = {}
    def note(fn, *a):
        if (fn, a) not in C: C[fn, a] = fn(*a)
        return C[fn, a]
    for b in range(BARS):
        G, E_, M, H, V, K = ARC[b // 8]; at = b * 3 * beat; ch = CH[(b // 2) % 8]
        if b % 2 == 0: [put(gl, at, glass(n + 24, 6 * beat), G, p) for n, p in zip(ch, (-.5, .5, -.2, .3))]; put(cl, at, cello(ch[0] + (12 if ch[0] < 0 else 0), 5.2 * beat), V, -.1)
        for q in range(6): put(ce, at + q * beat / 2 + rng.normal(0, .005), note(celesta, ch[(0, 2, 1, 3, 2, 1)[q]] + 36), E_ * (1 if q == 0 else .55), .35)              # the day: fast gear
        for q in range(2): put(mb, at + q * 1.5 * beat, note(box, ch[(b + q * 2) % 4] + 48), M * .8, -.4)                                                              # the month: middle gear
        if b % 4 == 0: [put(hr, at + i * .09, note(harp, n + o), H * .8, -.3 + i * .1) for i, (n, o) in enumerate([(n, o) for o in (12, 24) for n in ch])]              # the year: slow gear
        if rng.random() < .35 + .4 * V:
            for q, n, d in MEL[(b + b // 8) % 4]: put(ce, at + q * beat, note(celesta, deg(n) + 24 + 12), .7 * V, 0)
        for q in range(3): put(ck, at + q * beat, note(tk, q == 0), K * (1 if q == 0 else .6), .15 * (-1) ** (b * 3 + q))
    ir = cavern(3.4, 1.7, 7000, .02); mix = new()
    for x, lv, send, cut in ((gl, .03, .5, 4200), (ce, .021, .4, 6500), (mb, .015, .45, 7000), (hr, .02, .35, 5200), (cl, .024, .3, 1800), (ck, .0045, .2, 7000)):
        x = lp(x, cut); x *= lv / rms(x[:LEN]); w = wet(x, ir); mix += x + send * w * rms(x) / rms(w)
    o = mix[:LEN].copy(); o[:TAIL] += mix[LEN:LEN + TAIL]
    o = np.vstack([o, o, o]); o = hp(o, 34); o = (o - .4 * lp(hp(o, 1100, 1), 3800, 1))[LEN:2 * LEN]   # room for the voice
    return np.tanh(o / np.max(np.abs(o)) * 1.3) / np.tanh(1.3) * .85
def whoosh():
    t = T(.6); b = new(len(t))
    for c in range(2): b[:, c] = lp(hp(noise(.6), 260), 2200) * np.exp(-((t - .19 - .04 * c) / .08) ** 2)
    return fade(b, .01, .15)
def tick(): b = new(int(2.4 * SR)); [put(b, .02 + i * .25, tk(i % 2 == 0), 1, (-1) ** i * .25) for i in range(9)]; return fade(wet(b, cavern(.6, .3, 6000, .01))[:len(b)] * .3 + b, .001, .3)
def chime(): b = new(int(2.6 * SR)); [put(b, .01 + i * .11, celesta(n), .8, (i - 1) * .4) for i, n in enumerate((36, 43, 50))]; return fade(b, .001, .6)
def sweep():
    t = T(2.4); b = new(len(t)); f = 160 * 2 ** (1.6 * t / 2.4)
    for c in range(2): b[:, c] = (np.sin(2 * np.pi * np.cumsum(f * (1 + .003 * c)) / SR) * .5 + lp(hp(noise(2.4), 500), 2200) * .5) * np.sin(np.pi * t / 2.4) ** 2
    return fade(b, .05, .4)
def impact():
    t = T(3); b = new(len(t))
    for c in range(2): b[:, c] = np.sin(2 * np.pi * np.cumsum(38 + 60 * np.exp(-t / .09)) / SR) * np.exp(-t / .6) * 1.4 + lp(noise(3), 420) * np.exp(-t / .5) * 1.2 + lp(noise(3), 3000) * np.exp(-t / .05) * .4
    return fade(b, .002, .8)
def tide():
    t = T(3.2); b = new(len(t))
    for c in range(2): b[:, c] = lp(hp(noise(3.2), 180), 1500) * np.sin(np.pi * np.clip(t / 3.2 + .04 * c, 0, 1)) ** 2 * (.7 + .3 * np.sin(2 * np.pi * .9 * t + c))
    return fade(b, .1, .6)
def thud(): b = new(int(2.2 * SR)); t = T(.6); [put(b, .02 + i * .62, np.sin(2 * np.pi * np.cumsum(48 + 40 * np.exp(-t / .03)) / SR) * np.exp(-t / .13) + lp(noise(.6), 300) * np.exp(-t / .07) * .8, 1 - .2 * i, (i - 1) * .3) for i in range(3)]; return fade(b, .001, .3)
def ice(): b = new(int(2.2 * SR)); [put(b, rng.uniform(.02, 1.5) ** 1.3, hp(noise(.12), rng.uniform(900, 3000)) * np.exp(-T(.12) / rng.uniform(.004, .02)), rng.uniform(.3, 1), rng.uniform(-.7, .7)) for _ in range(26)]; return fade(b, .001, .5)
def hum(): t = T(3); b = new(len(t)); [b.__setitem__((slice(None), c), sum(np.sin(2 * np.pi * f * (1 + .002 * c) * t) for f in (110, 165.4, 220.6)) * (.75 + .25 * np.sin(2 * np.pi * 1.4 * t + c)) * np.sin(np.pi * t / 3) ** 1.5) for c in range(2)]; return fade(b, .1, .6)
def sun(): t = T(2.6); b = new(len(t)); [put(b, i * .06, glass(n, 1)[:len(t)], .6, (i - 1.5) * .3) for i, n in enumerate((24, 31, 36, 40))]; return fade(b, .05, .7)
if __name__ == "__main__":
    D = "public/audio/seasons/"; os.makedirs(D + "sfx", exist_ok=True)
    if "sfx" not in sys.argv: save(D + "bg_music.mp3", music(), -23.5, True)
    for f, l in ((whoosh, -26), (tick, -29), (chime, -27), (sweep, -28), (impact, -26), (tide, -27), (thud, -26), (ice, -28), (hum, -29), (sun, -28)): save(D + f"sfx/{f.__name__}.wav", f(), l)
