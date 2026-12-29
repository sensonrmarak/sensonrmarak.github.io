#!/usr/bin/env python3
"""Original score + effects for "How the Indian Monsoon Works". Synthesised from scratch, shared with no other film.
Run from video/:  python3 scripts/generate_music_monsoon3d.py [sfx]
  public/audio/monsoon3d/bg_music.mp3   bamboo flute, tanpura drone, santoor, tabla and soft rain, in the notes of Megh (S R m P n), the raga of the rains
  public/audio/monsoon3d/sfx/{whoosh,wind,rain,thunder,drop,sizzle,gong,creak,coin,knock,ping}.wav
92 bpm, 16-beat cycle x 11 = 114.8 s, tails wrapped so it loops without a seam."""
import os, sys, numpy as np
from generate_music import SR, cavern, fade, hp, lp, save, wet
# ── TOPIC ──
BPM, BARS, SEED, ROOT = 92, 44, 1975, 65.406              # C2
SCALE = (0, 2, 5, 7, 10)                                   # S R m P n
# per 8 bars: tanpura, flute, santoor, tabla, rain
ARC = [(1, .5, .3, .1, .9), (.9, .9, .7, .8, .5), (.9, .5, 1, 1, .4), (1, 1, .3, .4, .9), (.9, .8, .9, 1, .5), (1, .6, .5, .5, .8)]
FL = (((0, 10, 1.6), (2, 11, .8), (3, 12, 3)), ((0, 13, 1), (1, 12, .5), (1.5, 11, .5), (2, 10, 3.4)), ((.5, 8, 1), (1.5, 10, .5), (2, 12, 2.6)), ((0, 14, 2), (2, 13, .5), (2.5, 12, .5), (3, 10, 2.4)))
SAN = ((0, 2, 4, 5, 7, 5, 4, 2), (5, 4, 2, 4, 5, 7, 9, 7), (0, 4, 5, 4, 7, 5, 4, 5), (9, 7, 5, 7, 5, 4, 2, 0))
# ───────────
rng = np.random.default_rng(SEED); beat = 60 / BPM; LEN = int(BARS * 4 * beat * SR); TAIL = 9 * SR
hz = lambda n: ROOT * 2 ** (n / 12); deg = lambda d: SCALE[d % 5] + 12 * (d // 5)
T = lambda d: np.arange(int(d * SR)) / SR; rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-9)
noise = lambda d: rng.standard_normal(int(d * SR)); new = lambda n=None: np.zeros((n or LEN + TAIL, 2))
def put(b, at, m, g=1.0, pan=0.0):
    i = max(0, int(at * SR)); n = min(len(m), len(b) - i); a = (pan + 1) * np.pi / 4
    if n > 0: b[i:i + n, 0] += m[:n] * g * np.cos(a) * 1.414; b[i:i + n, 1] += m[:n] * g * np.sin(a) * 1.414
def tanpura(n):
    """long buzzing string: the bright partials bloom after the pluck"""
    t = T(5.5); f = hz(n); return sum(np.sin(2 * np.pi * f * k * t + k) / k ** .75 * np.exp(-t * (.45 + .07 * k)) * (1 - np.exp(-t * (30 / k))) * (.35 + .65 * np.exp(-((k - 9 + 5 * t) / 4) ** 2)) for k in range(1, 22)) * np.minimum(1, (5.5 - t) / .6)
def flute(n, d):
    """bamboo flute: breath, a slide into the note, vibrato that grows"""
    t = T(d + .35); f = hz(n) * 2 ** (-1.1 * np.exp(-t / .05) / 12) * (1 + .006 * np.sin(2 * np.pi * 5.1 * t) * np.clip(t / .7 - .3, 0, 1)); ph = 2 * np.pi * np.cumsum(f) / SR; env = np.minimum(1, t / .09) * np.minimum(1, (d + .35 - t) / .35); br = hp(lp(noise(d + .35), 5200), 1500)[:len(t)]; return (np.sin(ph) + .28 * np.sin(2 * ph) + .09 * np.sin(3 * ph) + .06 * br) * env
def santoor(n): t = T(1.9); f = hz(n); return sum(np.sin(2 * np.pi * f * r * k * (1 + .0002 * k * k) * t) / k ** 1.1 * np.exp(-t * (1.7 + 1.3 * k)) for k in range(1, 10) for r in (1, 1.0016)) + hp(noise(1.9), 2500) * np.exp(-t / .003) * .2
def bayan(): t = T(.7); return np.sin(2 * np.pi * np.cumsum(82 + 34 * np.exp(-t / .05) + 10 * np.minimum(1, t / .25)) / SR) * np.exp(-t / .19)
def dayan(o=1): t = T(.5); f = 392.4; return sum(g * np.sin(2 * np.pi * f * r * t) * np.exp(-t / (q * o)) for r, g, q in ((1, .5, .16), (2.01, 1, .12), (3.02, .5, .08), (4.0, .25, .05))) + hp(noise(.5), 1800) * np.exp(-t / .004) * .5
TAAL = ((0, 1, 1), (1, 0, .7), (2, 0, .6), (3, 1, .8), (4, 1, .9), (5, 0, .7), (6, 0, .6), (7, 1, .8), (8, 0, .9), (9, 0, .7), (10, 0, .6), (11, 0, .6), (12, 0, .7), (13, 1, .7), (14, 1, .8), (15, 1, .9))
def music():
    tp, fl, sa, tb, ra = (new() for _ in range(5)); C = {}
    def note(fn, *a):
        if (fn, a) not in C: C[fn, a] = fn(*a)
        return C[fn, a]
    for b in range(BARS):
        T_, F_, S_, B_, _ = ARC[min(5, b // 8)]; at = b * 4 * beat
        for q, n in ((0, 7), (1, 12), (2, 12), (3, 0)): put(tp, at + q * beat, note(tanpura, n + 12), T_, .35 * (-1) ** q)
        if b % 2 == 0 and rng.random() < F_ + .1:
            for q, n, d in FL[(b // 2 + b // 16) % 4]: put(fl, at + q * beat + rng.normal(0, .01), flute(deg(n + 5), d * beat), F_, -.15)
        if rng.random() < S_ + .05:
            for q, n in enumerate(SAN[(b + b // 8) % 4]): put(sa, at + q * beat / 2 + rng.normal(0, .005), note(santoor, deg(n + 10)), S_ * (1 if q % 4 == 0 else rng.uniform(.45, .75)), .4)
        for q, lo, g in TAAL:                                      # one 16-beat teental cycle over 2 bars, in eighth notes
            if q // 8 == b % 2 and rng.random() < B_ + .1:
                x = at + (q % 8) * beat / 2 + rng.normal(0, .004); put(tb, x, note(dayan, 1), g * B_ * .8, .15)
                if lo: put(tb, x, note(bayan), g * B_, -.15)
    n = noise((LEN + TAIL) / SR); tt = np.arange(LEN + TAIL) / SR; av = np.interp(tt * SR / LEN * 6 % 6, np.arange(7), [a[4] for a in ARC] + [ARC[0][4]])
    for c in range(2): ra[:, c] = lp(hp(np.roll(n, c * 7000), 900), 4200) * av * (.8 + .2 * np.sin(2 * np.pi * 9 * tt * SR / LEN + c))
    for _ in range(420): put(ra, rng.uniform(0, LEN / SR), np.sin(2 * np.pi * np.cumsum(rng.uniform(700, 1500) * (1 + 1.2 * T(.06) / .06)) / SR) * np.exp(-T(.06) / .012), rng.uniform(.8, 2.6), rng.uniform(-.8, .8))
    ir = cavern(2.8, 1.4, 6500, .015); mix = new()
    for x, lv, send, cut in ((tp, .026, .25, 3600), (fl, .034, .4, 5200), (sa, .024, .4, 6500), (tb, .024, .16, 5200), (ra, .007, .1, 5000)):
        x = lp(x, cut); x *= lv / rms(x[:LEN]); w = wet(x, ir); mix += x + send * w * rms(x) / rms(w)
    o = mix[:LEN].copy(); o[:TAIL] += mix[LEN:LEN + TAIL]
    o = np.vstack([o, o, o]); o = hp(o, 34); o = (o - .4 * lp(hp(o, 1100, 1), 3800, 1))[LEN:2 * LEN]   # room for the voice
    return np.tanh(o / np.max(np.abs(o)) * 1.3) / np.tanh(1.3) * .85
def whoosh():
    t = T(.6); b = new(len(t))
    for c in range(2): b[:, c] = lp(hp(noise(.6), 260), 2200) * np.exp(-((t - .19 - .04 * c) / .08) ** 2)
    return fade(b, .01, .15)
def wind():
    t = T(3); b = new(len(t))
    for c in range(2): n = noise(3); u = .5 + .5 * np.sin(2 * np.pi * .5 * t - 1.2 + c * .4); b[:, c] = (lp(hp(n, 200), 700) * (1 - u) + lp(hp(n, 600), 1900) * u) * np.sin(np.pi * t / 3) ** 1.3
    return fade(b, .1, .5)
def rain():
    b = new(int(3 * SR)); t = T(3)
    for c in range(2): b[:, c] = lp(hp(noise(3), 1100), 6500) * .25 * np.sin(np.pi * t / 3) ** .6
    for _ in range(160): put(b, rng.uniform(.05, 2.8), np.sin(2 * np.pi * rng.uniform(900, 2600) * T(.03)) * np.exp(-T(.03) / .006), rng.uniform(.1, .5), rng.uniform(-.9, .9))
    return fade(b, .2, .7)
def thunder():
    t = T(3.4); b = new(len(t)); e = np.exp(-t / .9) * (1 - np.exp(-t / .03)) * (.6 + .4 * lp(np.abs(noise(3.4)), 6) / .8)
    for c in range(2): b[:, c] = (lp(noise(3.4), 150) * 3 + lp(noise(3.4), 480) * np.exp(-t / .25)) * e
    return fade(b, .005, .8)
def drop(): b = new(int(1.4 * SR)); t = T(.12); [put(b, .01 + i * .2, np.sin(2 * np.pi * np.cumsum(520 * (1 + i * .25) * (1 + 1.5 * t / .12)) / SR) * np.exp(-t / .03), .8 ** i, (-1) ** i * .4) for i in range(3)]; return fade(wet(b, cavern(1, .5, 6000, .01))[:len(b)] * .5 + b, .001, .4)
def sizzle(): t = T(2); b = new(len(t)); b[:, 0] = hp(noise(2), 3800); b[:, 1] = hp(noise(2), 3800); return fade(b * (np.sin(np.pi * t / 2) ** 2 * (.7 + .3 * lp(noise(2), 30) * 3))[:, None], .1, .5)
def gong(): t = T(3); b = new(len(t)); put(b, 0, sum(g * np.sin(2 * np.pi * f * t) * np.exp(-t / q) for f, g, q in ((98, 1, 1.1), (147, .6, .9), (233, .4, .7), (371, .25, .4))), 1); return fade(b, .004, .8)
def creak(): t = T(1.6); f = 150 + 50 * np.sin(2 * np.pi * .7 * t); b = new(len(t)); put(b, 0, lp(hp(np.sign(np.sin(2 * np.pi * np.cumsum(f / 6) / SR)) * np.sin(2 * np.pi * np.cumsum(f * 3) / SR), 250), 1500) * np.sin(np.pi * t / 1.6) ** 2, 1); return fade(b, .05, .4)
def coin(): b = new(int(1.4 * SR)); t = T(1.1); [put(b, .01 + i * .09, sum(np.sin(2 * np.pi * f * t) * np.exp(-t / q) for f, q in ((2637 * r, .16), (4186 * r, .09))), 1, 0) for i, r in enumerate((1, 1.335))]; return fade(b, .001, .4)
def knock(): b = new(int(1.6 * SR)); t = T(.3); [put(b, .3 + i * .32, (np.sin(2 * np.pi * 190 * t) * np.exp(-t / .04) + lp(noise(.3), 1800) * np.exp(-t / .01) * .6), 1, (i - 1) * .4) for i in range(3)]; return fade(b, .001, .2)
def ping(): b = new(int(2.4 * SR)); t = T(2); [put(b, .01 + i * .45, np.sin(2 * np.pi * 1046.5 * t) * np.exp(-t / .2) * (1 - np.exp(-t / .003)), .5 ** i, (-1) ** i * .3) for i in range(4)]; return fade(b, .001, .5)
if __name__ == "__main__":
    D = "public/audio/monsoon3d/"; os.makedirs(D + "sfx", exist_ok=True)
    if "sfx" not in sys.argv: save(D + "bg_music.mp3", music(), -23.5, True)
    for f, l in ((whoosh, -26), (wind, -26), (rain, -27), (thunder, -29), (drop, -26), (sizzle, -30), (gong, -26), (creak, -28), (coin, -28), (knock, -24), (ping, -26)): save(D + f"sfx/{f.__name__}.wav", f(), l)
