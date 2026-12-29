#!/usr/bin/env python3
"""Original score + effects for "How Tardigrades Survive the Impossible" (second tardigrade film). Synthesised from scratch; shares no music with the first.
Run from video/:  python3 scripts/generate_music_tardigrades2.py [sfx]
  public/audio/tardigrades2/bg_music.mp3   curious laboratory waltz: glass harmonica and celesta over pizzicato strings, woodblock and bowed bass, E Dorian
  public/audio/tardigrades2/sfx/{whoosh,droplet,lens,crackle,glass,geiger,snap,shield,orbit}.wav
108 bpm, 3/4 x 72 bars = 120 s, tails wrapped so it loops without a seam."""
import os, sys, numpy as np
from generate_music import SR, cavern, fade, hp, lp, save, wet
# ── TOPIC ──
BPM, BARS, SEED, ROOT = 108, 72, 1773, 82.407             # E2
SCALE = (0, 2, 3, 5, 7, 9, 10)
# per 12 bars: pizzicato, glass, celesta, woodblock, bowed bass
ARC = [(.7, .5, .4, .3, .6), (.9, .3, .8, .7, .7), (.35, 1, .25, .2, 1), (.9, .4, .9, .9, .7), (.4, 1, .5, .3, 1), (.8, .7, .8, .6, .8)]
CHORD = ((0, 7, 15), (5, 12, 21), (0, 7, 14), (-2, 5, 14), (3, 10, 19), (5, 12, 21), (-2, 5, 12), (0, 7, 15))    # i IV i VII III IV VII i, two bars each
# ───────────
rng = np.random.default_rng(SEED); beat = 60 / BPM; LEN = int(BARS * 3 * beat * SR); TAIL = 6 * SR
hz = lambda n: ROOT * 2 ** (n / 12); deg = lambda d: SCALE[d % 7] + 12 * (d // 7)
T = lambda d: np.arange(int(d * SR)) / SR; rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-9)
noise = lambda d: rng.standard_normal(int(d * SR)); new = lambda n=None: np.zeros((n or LEN + TAIL, 2))
def put(b, at, m, g=1.0, pan=0.0):
    i = max(0, int(at * SR)); n = min(len(m), len(b) - i); a = (pan + 1) * np.pi / 4
    if n > 0: b[i:i + n, 0] += m[:n] * g * np.cos(a) * 1.414; b[i:i + n, 1] += m[:n] * g * np.sin(a) * 1.414
def pizz(n): t = T(.9); f = hz(n); return sum(np.sin(2 * np.pi * f * k * (1 + .0004 * k * k) * t) / k ** 1.3 * np.exp(-t * (5 + 2.6 * k)) for k in range(1, 9)) + lp(noise(.9), 900) * np.exp(-t / .006) * .3
def glass(n, d):
    """wet finger on a rim: near-pure tone, slow bloom, faint beating"""
    t = T(d); f = hz(n); e = np.minimum(1, t / .55) ** 1.5 * np.minimum(1, (d - t) / .8); v = 1 + .12 * np.sin(2 * np.pi * 4.1 * t)
    return (np.sin(2 * np.pi * f * t) + .8 * np.sin(2 * np.pi * f * 1.0018 * t) + .16 * np.sin(2 * np.pi * f * 2.01 * t) + .07 * np.sin(2 * np.pi * f * 3.02 * t) + .02 * hp(noise(d), 4000)) * e * v
def celesta(n): t = T(1.8); f = hz(n); return (np.sin(2 * np.pi * f * t) * np.exp(-t / .55) + .3 * np.sin(2 * np.pi * f * 4.02 * t) * np.exp(-t / .13) + .1 * np.sin(2 * np.pi * f * 9.1 * t) * np.exp(-t / .04)) * (1 - np.exp(-t / .0015)) * np.minimum(1, (1.8 - t) / .2)
def bass(n, d): t = T(d); return sum(np.sin(2 * np.pi * hz(n) * (1 + q) * k * t + k) / k ** 1.6 for q in (-.002, .002) for k in range(1, 8)) * np.minimum(1, t / .7) * np.minimum(1, (d - t) / .9)
def block(hi): t = T(.12); f = 1150 if hi else 820; return np.sin(2 * np.pi * f * t) * np.exp(-t / .014) + .4 * np.sin(2 * np.pi * f * 2.6 * t) * np.exp(-t / .006)
def music():
    pz, gl, ce, wb, bs = (new() for _ in range(5)); C = {}
    def note(fn, *a):
        if (fn, a) not in C: C[fn, a] = fn(*a)
        return C[fn, a]
    run = [(0, 14), (.5, 16), (1, 18), (1.5, 17), (2, 16)], [(0, 21), (1, 20), (2, 18)], [(0, 16), (.5, 18), (1, 20), (2, 21)], [(.5, 18), (1.5, 16), (2.5, 14)]
    for b in range(BARS):
        p, g, c, w, d = ARC[b // 12]; at = b * 3 * beat; ch = CHORD[b // 2 % 8]
        if b % 2 == 0:
            put(bs, at, note(bass, ch[0], 6 * beat + .8), d)
            put(gl, at, note(glass, ch[2] + 12, 6 * beat + 1), g, -.35); put(gl, at + 1.5 * beat, note(glass, ch[1] + 24, 4 * beat + 1), g * .6, .4)
        put(pz, at, note(pizz, ch[0] + 12), p, -.15)
        for q in (1, 2):
            for i, n in enumerate(ch[1:]):
                if rng.random() < p + .1: put(pz, at + q * beat + i * .012, note(pizz, n + 12), .62 * p, .25 - .3 * i)
        if rng.random() < c:
            for q, n in run[(b * 3 + b // 4) % 4]: put(ce, at + q * beat, note(celesta, deg(n) + 12), rng.uniform(.6, 1) * c, .35 * np.sin(b + q))
        for q, h, l in ((0, 1, .9), (1, 0, .5), (1.5, 0, .35), (2, 0, .55)):
            if rng.random() < w: put(wb, at + q * beat, note(block, bool(h)), l, .3)
    ir = cavern(2.8, 1.5, 6500, .02); mix = new()
    for x, lv, send, cut in ((pz, .032, .25, 5000), (gl, .026, .55, 7000), (ce, .016, .5, 8000), (wb, .007, .3, 6000), (bs, .034, .2, 1600)):
        x = lp(x, cut); x *= lv / rms(x[:LEN]); w = wet(x, ir); mix += x + send * w * rms(x) / rms(w)
    o = mix[:LEN].copy(); o[:TAIL] += mix[LEN:LEN + TAIL]
    o = np.vstack([o, o, o]); o = hp(o, 34); o = (o - .4 * lp(hp(o, 1100, 1), 3800, 1))[LEN:2 * LEN]   # room for the voice
    return np.tanh(o / np.max(np.abs(o)) * 1.3) / np.tanh(1.3) * .85
def whoosh():
    t = T(.6); b = new(len(t))
    for c in range(2): b[:, c] = lp(hp(noise(.6), 420), 3400) * np.exp(-((t - .17 - .03 * c) / .075) ** 2)
    return fade(b, .01, .15)
def droplet():
    b = new(int(1.4 * SR))
    for at, f, g in ((.02, 620, 1), (.17, 980, .5), (.3, 1350, .25)): t = T(.3); put(b, at, np.sin(2 * np.pi * np.cumsum(f * (1 + .9 * np.exp(-((t - .02) / .03) ** 2) + t * 1.4)) / SR) * np.exp(-t / .055), g, at - .1)
    return fade(b, .001, .4)
def lens(): b = new(int(.7 * SR)); [put(b, at, block(h), g, p) for at, h, g, p in ((.01, True, .8, -.3), (.07, False, .5, .1), (.15, True, .9, .3))]; put(b, .16, celesta(43), .25); return fade(b, .001, .3)
def crackle():
    b = new(int(2.4 * SR)); t = .05
    while t < 2: put(b, t, lp(hp(noise(.02), 900), 5200) * np.exp(-T(.02) / .004), rng.uniform(.2, 1) * (1 - t / 2.4), rng.uniform(-.6, .6)); t += rng.exponential(.03 + .05 * t)
    return fade(b, .01, .3)
def glass_():
    b = new(int(2.8 * SR))
    for i, n in enumerate((36, 43, 48, 51, 55)): put(b, .02 + i * .11, celesta(n), .6 - .07 * i, -.5 + .25 * i)
    put(b, .3, glass(36, 2.4), .35); return fade(b, .001, .6)
def geiger():
    b = new(int(2.6 * SR)); t = .05
    while t < 2.3: put(b, t, hp(noise(.012), 2100) * np.exp(-T(.012) / .0015), rng.uniform(.4, 1), rng.uniform(-.4, .4)); t += rng.exponential(.065)
    return fade(b, .01, .3)
def snap(): b = new(int(.8 * SR)); t = T(.35); put(b, .01, lp(hp(noise(.35), 500), 6000) * np.exp(-t / .018), 1); put(b, .012, np.sin(2 * np.pi * np.cumsum(70 + 130 * np.exp(-t / .012)) / SR) * np.exp(-t / .09), 1); return fade(b, .001, .2)
def shield(): b = new(int(2 * SR)); t = T(1.9); put(b, .01, np.sin(2 * np.pi * np.cumsum(hz(24) * (1 + .5 * np.minimum(1, t / .5))) / SR) * np.sin(np.pi * t / 1.9) ** 1.3 * .5, 1); put(b, .45, glass(43, 1.5), .4); return fade(b, .02, .4)
def orbit(): t = T(5); b = new(len(t)); [put(b, 0, lp(noise(5), 240) * 1.6 + sum(np.sin(2 * np.pi * f * t + c * 1.7) for f in (55, 82.4, 110.3)) * .25, .8, p) for c, p in ((0, -.6), (1, .6))]; return fade(b * np.sin(np.pi * t / 5)[:, None], .5, 1)
glass_.__name__ = "glass"
if __name__ == "__main__":
    D = "public/audio/tardigrades2/"; os.makedirs(D + "sfx", exist_ok=True)
    if "sfx" not in sys.argv: save(D + "bg_music.mp3", music(), -23.5, True)
    for f, l in ((whoosh, -26), (droplet, -25), (lens, -25), (crackle, -28), (glass_, -25), (geiger, -28), (snap, -24), (shield, -26), (orbit, -27)): save(D + f"sfx/{f.__name__}.wav", f(), l)
