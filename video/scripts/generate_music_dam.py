#!/usr/bin/env python3
"""Original score + effects for "3D Dam Stress-Test: Flat vs. Curved Arch". Synthesised from scratch, shared with no other film.
Run from video/:  python3 scripts/generate_music_dam.py [sfx]
  public/audio/dam/bg_music.mp3   weight and water: a steel handpan that ripples in 6/8, a bowed cello line, felt piano chords, a deep stone
                                  drum like a slow heartbeat, glassy water drops and a wide string bed, in E dorian
  public/audio/dam/sfx/*.wav      fill, strain, crack, thud, press, flow, drip, pump, rumble, tick, whoosh
66 dotted-beats a minute in 6/8, 72 bars = 130.9 s, tails wrapped so it loops without a seam."""
import os, sys, numpy as np
from generate_music import SR, cavern, fade, hp, lp, save, wet
# ── TOPIC ──
BPM, BARS, SEED, ROOT = 66, 72, 1030, 82.407              # E2
CH = ((0, 7, 10, 15, 19), (-4, 3, 8, 12, 19), (3, 10, 14, 19, 22), (-2, 5, 10, 14, 17), (0, 7, 12, 15, 22), (5, 9, 12, 17, 21), (-4, 3, 7, 12, 20), (-2, 5, 9, 14, 22))   # one chord per 2 bars: Em9, C, G, D, Em, A (dorian), C, D
# per 8 bars: handpan, cello, piano, stone drum, drops, bed
ARC = [(.45, 0, .7, 0, 1, .8), (.9, .6, .7, .6, .6, .8), (1, .9, .8, 1, .4, .9), (.6, 1, .9, .7, .8, 1), (1, .7, .7, 1, .5, .8), (1, 1, .9, 1, .5, 1), (.5, .5, 1, .3, 1, .9), (1, 1, .8, 1, .6, 1), (.6, .6, .8, .4, .9, .8)]
LINE = (((0, 19, 3), (3, 22, 3)), ((0, 20, 4), (4, 19, 2)), ((0, 22, 2), (2, 19, 4)), ((0, 17, 6),), ((0, 15, 3), (3, 19, 3)), ((0, 21, 4), (4, 24, 2)), ((0, 24, 3), (3, 20, 3)), ((0, 17, 3), (3, 14, 3)))    # cello, in eighths, over every other bar
# ───────────
rng = np.random.default_rng(SEED); e8 = 60 / BPM / 3; bar = 6 * e8; LEN = int(BARS * bar * SR); TAIL = 9 * SR; tau = 2 * np.pi
hz = lambda n: ROOT * 2 ** (n / 12); T = lambda d: np.arange(int(d * SR)) / SR; rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-9)
noise = lambda d: rng.standard_normal(int(d * SR)); new = lambda n=None: np.zeros((n or LEN + TAIL, 2))
def put(b, at, m, g=1.0, pan=0.0):
    i = max(0, int(at * SR)); n = min(len(m), len(b) - i); a = (pan + 1) * np.pi / 4
    if n > 0: b[i:i + n, 0] += m[:n] * g * np.cos(a) * 1.414; b[i:i + n, 1] += m[:n] * g * np.sin(a) * 1.414
def pan_(n): t = T(2.2); f = hz(n); return (np.sin(tau * f * t) * np.exp(-t / .75) + .5 * np.sin(tau * 2 * f * t + .4) * np.exp(-t / .5) + .22 * np.sin(tau * 3.01 * f * t) * np.exp(-t / .28) + .05 * np.sin(tau * 5.4 * f * t) * np.exp(-t / .05)) * (1 - np.exp(-t / .003))
def cello(n, d):
    t = T(d + .7); ph = tau * hz(n) * t + .11 * np.sin(tau * 5.1 * t) * np.clip((t - .35) / .5, 0, 1)
    x = sum(np.sin(k * ph + .3 * k) * g for k, g in enumerate((1, .62, .5, .3, .26, .12, .1, .07), 1)) + lp(hp(noise(d + .7), 700), 3000) * .05
    return x * np.minimum(1, t / .22) * np.minimum(1, (d + .7 - t) / .7) * (.88 + .12 * np.sin(np.pi * np.clip(t / d, 0, 1)))
def piano(n, v=1): t = T(3.4); f = hz(n); return sum(np.sin(tau * k * f * (1 + .0004 * k * k) * t) * np.exp(-t * (.7 + .55 * k)) / k ** 1.7 for k in range(1, 7)) * (1 - np.exp(-t / .006)) * v + lp(noise(3.4), 500) * np.exp(-t / .02) * .12
def stone(v): t = T(1.3); return (np.sin(tau * np.cumsum(46 + 42 * np.exp(-t / .035)) / SR) * np.exp(-t / .36) + lp(noise(1.3), 420) * np.exp(-t / .045) * .5) * v
def water(n): t = T(.6); f = hz(n) * (1 + .5 * np.exp(-t / .018)); return np.sin(tau * np.cumsum(f) / SR) * np.exp(-t / .11) * (1 - np.exp(-t / .002))
def bed(n, d, ph): t = T(d + 2); return sum(np.sin(k * tau * hz(n) * (1 + c) * t + ph + c * 700) / k ** 1.7 for k in range(1, 6) for c in (-.003, 0, .0024)) * np.minimum(1, t / 1.8) * np.minimum(1, (d + 2 - t) / 2)
def music():
    hpn, ce, pi, st, dr, be = (new() for _ in range(6)); P = ((0, 3, 1, 4, 2, 3), (0, 2, 4, 1, 3, 2), (0, 4, 2, 3, 1, 4))
    for b in range(BARS):
        g = ARC[b // 8]; at = b * bar; ch = CH[(b // 2) % 8]
        for q in range(6):
            if (b * 7 + q * 5) % 11 == 0 and q: continue
            put(hpn, at + q * e8 + rng.normal(0, .007), pan_(ch[P[b % 3][q]] + 12), g[0] * (1 if q == 0 else .72 if q == 3 else .45), .5 * np.sin(tau * (q + 6 * b) / 18))
        if b % 2 == 0:
            for k, n in enumerate(ch[:4]): put(be, at, bed(n + 12, 2 * bar, k * 1.1), g[5], (-.6, .6, -.25, .3)[k])
            for k, n in enumerate((ch[0], ch[1], ch[2] + 12, ch[3] + 12)): put(pi, at + .018 * k, piano(n + (12 if n < 3 else 0), .8), g[2], -.15 + .1 * k)
            if g[1]:
                for q, n, d in LINE[(b // 2) % 8]: put(ce, at + q * e8, cello(n, d * e8), g[1], .22)
        elif g[2] > .75: put(pi, at + 3 * e8, piano(ch[3] + 12, .5), g[2], .2)
        for q, v in ((0, 1), (3.5, .38), (4, .5)):
            if g[3] and (q == 0 or b % 2): put(st, at + q * e8, stone(v), g[3])
        for _ in range(2):
            if rng.random() < .75: put(dr, at + rng.integers(0, 12) * e8 / 2, water(ch[rng.integers(1, 5)] + 36), g[4] * rng.uniform(.4, 1), rng.uniform(-.8, .8))
    ir = cavern(4.2, 2.3, 5200, .03); mix = new()
    for x, lv, send, cut in ((hpn, .028, .45, 5200), (ce, .021, .45, 2600), (pi, .022, .35, 3600), (st, .028, .15, 700), (dr, .007, 1, 7000), (be, .022, .4, 1700)):
        x = lp(x, cut); x *= lv / rms(x[:LEN]); w = wet(x, ir); mix += x + send * w * rms(x) / rms(w)
    o = mix[:LEN].copy(); o[:TAIL] += mix[LEN:LEN + TAIL]
    o = np.vstack([o, o, o]); o = hp(o, 36); o = (o - .5 * lp(hp(o, 900, 1), 3800, 1))[LEN:2 * LEN]   # room for the voice
    return np.tanh(o / np.max(np.abs(o)) * 1.3) / np.tanh(1.3) * .85
st2 = lambda f: np.stack([f(0), f(1)], 1); env = lambda d, a=.25: np.minimum(1, T(d) / (a * d)) * np.minimum(1, (d - T(d)) / (.4 * d)); sw = lambda d, k=1.5: np.sin(np.pi * T(d) / d) ** k
slow = lambda d, f: lp(noise(d), f) / (rms(lp(noise(d), f)) * 2.5)
def whoosh(): t = T(.7); return fade(st2(lambda c: lp(hp(noise(.7), 200), 1900) * np.exp(-((t - .24 - .04 * c) / .095) ** 2)), .01, .15)
def fill():
    d = 4; t = T(d); b = st2(lambda c: lp(hp(noise(d), 180), 1100) * (1 + .5 * slow(d, 5)) * env(d))
    for _ in range(46): a = rng.uniform(.3, 3.4); q = T(.14); f = rng.uniform(320, 900) * (1 + a * .12); put(b, a, np.sin(tau * np.cumsum(f * (1 + 1.1 * q / .14)) / SR) * np.exp(-q / .035), rng.uniform(.15, .5), rng.uniform(-.7, .7))
    return fade(b, .2, 1.1)
def strain(): d = 3; t = T(d); return fade(st2(lambda c: sum(np.sin(tau * np.cumsum(f * (1 + .12 * t / d + .02 * slow(d, 4))) / SR) * g for f, g in ((72, 1), (117, .7), (196, .4), (301, .18))) * sw(d, 1.2) * (.6 + .4 * np.abs(slow(d, 20)))), .1, .8)
def crack():
    d = 2.4; b = new(int(d * SR))
    for k in range(17): a = .02 + 1.1 * (k / 17) ** 1.6 + rng.uniform(0, .03); q = T(.16); put(b, a, hp(noise(.16), 500) * np.exp(-q / rng.uniform(.004, .02)) + np.sin(tau * rng.uniform(140, 420) * q) * np.exp(-q / .03) * .6, rng.uniform(.25, 1), rng.uniform(-.6, .6))
    t = T(d); return fade(b + st2(lambda c: lp(noise(d), 170) * 2.2 * np.minimum(1, t / .5) * np.exp(-t / .9)) + .35 * wet(b, cavern(1.8, 1, 3200, .01))[:len(b)], .003, .8)
def thud(): d = 1.8; t = T(d); m = np.sin(tau * np.cumsum(38 + 50 * np.exp(-t / .04)) / SR) * np.exp(-t / .4) + lp(noise(d), 600) * np.exp(-t / .05) * .5; b = np.stack([m, m], 1); return fade(b + .3 * wet(b, cavern(1.6, .9, 1500, .01))[:len(b)], .002, .6)
def press(): d = 2.6; t = T(d); ph = tau * np.cumsum(150 - 62 * t / d) / SR; return fade(st2(lambda c: (np.sin(ph) + .4 * np.sin(1.5 * ph + c) + lp(hp(noise(d), 120), 520) * .6) * sw(d, 1.1)), .1, .7)
def flow(): d = 3.2; t = T(d); return fade(st2(lambda c: lp(hp(noise(d), 300), 1700) * sw(d) * (.8 + .2 * np.sin(tau * 1.1 * t + 2.4 * c)) + .25 * np.sin(tau * np.cumsum(220 + 110 * t / d) / SR) * sw(d, 2)), .1, .9)
def drip():
    b = new(int(2.6 * SR))
    for a, n, g, p in ((.02, 31, 1, -.3), (.42, 38, .6, .4), (.95, 34, .8, 0), (1.3, 43, .4, .5)): put(b, a, water(n), g, p)
    return fade(b + .9 * wet(b, cavern(2, 1.5, 4200, .03))[:len(b)], .002, .7)
def pump():
    b = new(int(3 * SR))
    for k in range(4): q = T(.62); put(b, .05 + k * .68, lp(noise(.62), 520) * np.sin(np.pi * q / .62) ** 1.4 + .5 * np.sin(tau * np.cumsum(64 + 34 * q) / SR) * np.sin(np.pi * q / .62), 1)
    return fade(b, .02, .5)
def rumble(): d = 3.4; return fade(st2(lambda c: lp(noise(d), 130) * 3 * (1 + .5 * slow(d, 7)) * env(d) + lp(hp(noise(d), 160), 480) * .35 * env(d, .4)), .15, 1)
def tick(): b = new(int(.9 * SR)); q = T(.3); put(b, .01, sum(np.sin(tau * f * q) * np.exp(-q / d) * g for f, d, g in ((420, .05, 1), (1010, .03, .45), (2300, .012, .2))), 1); return fade(b + .3 * wet(b, cavern(.9, .4, 4500, .01))[:len(b)], .001, .3)
if __name__ == "__main__":
    D = "public/audio/dam/"; os.makedirs(D + "sfx", exist_ok=True)
    if "sfx" not in sys.argv: save(D + "bg_music.mp3", music(), -23.5, True)
    for f, l in ((whoosh, -26), (fill, -28), (strain, -26), (crack, -24), (thud, -24), (press, -27), (flow, -29), (drip, -30), (pump, -28), (rumble, -26), (tick, -28)): save(D + f"sfx/{f.__name__}.wav", f(), l)
