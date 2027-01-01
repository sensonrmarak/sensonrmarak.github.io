#!/usr/bin/env python3
"""Original score + effects for "How the Trieste Survived Crush Depth". Synthesised from scratch, shared with no other film.
Run from video/:  python3 scripts/generate_music_trieste.py [sfx]
  public/audio/trieste/bg_music.mp3   a 1960 dive in sound: a slow diesel-like pulse, bowed steel plates, a low horn choir, sonar pings answered far away,
                                      a tape-worn electric piano and a muted bass clarinet line, in C aeolian with a raised sixth
  public/audio/trieste/sfx/*.wav      crack, groan, ping, sink, thud, crush, pour, bubbles, air, hum, iron, power, land, surface, whoosh
60 bpm in 4/4, 32 bars = 128 s, tails wrapped so it loops without a seam."""
import os, sys, numpy as np
from generate_music import SR, cavern, fade, hp, lp, save, wet
# ── TOPIC ──
BPM, BARS, SEED, ROOT = 60, 32, 10916, 65.406               # C2
MODE = (0, 2, 3, 5, 7, 9, 10)
CH = ((0, 7, 10, 15), (-4, 3, 8, 12), (-2, 5, 9, 14), (-5, 2, 7, 10), (0, 7, 12, 15), (-7, 5, 8, 12), (-4, 3, 7, 10), (-5, 2, 5, 11))   # one chord per 2 bars
# per 4 bars: engine, steel, horns, piano, clarinet, sonar
ARC = [(.6, .9, .3, .5, 0, 1), (1, .6, .5, .8, .5, .6), (1, .7, .8, .6, 1, .6), (.8, 1, .6, 1, .4, 1), (1, .6, 1, .7, .9, .5), (.7, 1, .7, 1, .6, .8), (1, .8, 1, .6, 1, .5), (.6, .9, .5, .9, .3, 1)]
MEL = ((0, 4, 1.5), (2, 3, 1), (3, 2, 1)), ((0, 2, 2.5), (3, 1, 1)), ((.5, 6, 1), (2, 5, 1), (3, 4, 1)), ((0, 4, 3),)
# ───────────
rng = np.random.default_rng(SEED); beat = 60 / BPM; LEN = int(BARS * 4 * beat * SR); TAIL = 9 * SR
hz = lambda n: ROOT * 2 ** (n / 12); deg = lambda d: MODE[d % 7] + 12 * (d // 7)
T = lambda d: np.arange(int(d * SR)) / SR; rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-9)
noise = lambda d: rng.standard_normal(int(d * SR)); new = lambda n=None: np.zeros((n or LEN + TAIL, 2)); tau = 2 * np.pi
def put(b, at, m, g=1.0, pan=0.0):
    i = max(0, int(at * SR)); n = min(len(m), len(b) - i); a = (pan + 1) * np.pi / 4
    if n > 0: b[i:i + n, 0] += m[:n] * g * np.cos(a) * 1.414; b[i:i + n, 1] += m[:n] * g * np.sin(a) * 1.414
def engine(): t = T(.5); return np.sin(tau * np.cumsum(46 + 22 * np.exp(-t / .04)) / SR) * np.exp(-t / .16) + lp(noise(.5), 260) * np.exp(-t / .07) * .7
def plate(n, d):   # bowed steel: inharmonic partials that swell one after another
    t = T(d + 2); f = hz(n); o = 0
    for k, (r, g) in enumerate(((1, 1), (2.01, .45), (2.74, .32), (4.1, .16), (5.43, .1))): o = o + g * np.sin(tau * f * r * t + .6 * np.sin(tau * (3.1 + .7 * k) * t) * .1 + k) * np.clip(t / (1 + .5 * k), 0, 1) * np.clip((d + 2 - t) / 2, 0, 1)
    return o * (.85 + .15 * np.sin(tau * .23 * t + n))
def horn(n, d): t = T(d + .9); ph = tau * hz(n) * t + .05 * np.sin(tau * 4.6 * t); e = np.minimum(1, t / .7) * np.minimum(1, (d + .9 - t) / .9); return lp(sum(np.sin(k * ph) / k ** 1.25 for k in range(1, 9)), 620) * e
def piano(n):      # worn electric piano with a little tape flutter
    t = T(2.8); f = hz(n); ph = tau * f * t + .5 * np.sin(tau * .8 * t) * .3; return (np.sin(ph + 1.5 * np.exp(-t / .25) * np.sin(ph)) + .18 * np.sin(14 * ph) * np.exp(-t / .03)) * np.exp(-t / 1.1) * (1 - np.exp(-t / .003))
def clar(n, d): t = T(d + .5); ph = tau * hz(n) * t + .03 * np.sin(tau * 4.8 * t) * np.clip(t - .5, 0, 1) * 3; return (lp(sum(np.sin(k * ph) / k for k in (1, 3, 5, 7)), 1300) + lp(hp(noise(d + .5), 700), 2200) * .03) * np.minimum(1, t / .18) * np.minimum(1, (d + .5 - t) / .5)
def sonar(f=1180): t = T(2.6); return np.sin(tau * f * t) * (np.exp(-t / .35)) * (1 - np.exp(-t / .004)) + .25 * np.sin(tau * f * 1.5 * t) * np.exp(-t / .1)
def music():
    en, st, ho, pi, cl, so = (new() for _ in range(6)); E = engine()
    for b in range(BARS):
        g = ARC[b // 4]; at = b * 4 * beat; ch = CH[(b // 2) % 8]
        for q in range(8): put(en, at + q * beat / 2, E, g[0] * (1 if q % 4 == 0 else .5 if q % 2 == 0 else .28), .08 * (-1) ** q)
        if b % 2 == 0:
            for n, p in zip(ch, (0, -.5, .5, -.2)): put(st, at, plate(n + 24, 7.4 * beat), g[1], p)
            for n, p in zip(ch[:3], (0, -.3, .3)): put(ho, at, horn(n + 12, 6.8 * beat), g[2], p)
        for q, k in ((0, 0), (1, 2), (1.5, 1), (2.5, 3), (3, 2)):
            if rng.random() < .85: put(pi, at + q * beat + rng.normal(0, .008), piano(ch[k] + 36), g[3] * (1 if q == 0 else .6), -.35 + .12 * k)
        if rng.random() < g[4]:
            for q, n, d in MEL[(b + b // 4) % 4]: put(cl, at + q * beat, clar(deg(n) + 24, d * beat), g[4], .2)
        if b % 4 == 1: put(so, at + beat, sonar(hz(48)), g[5], -.45); put(so, at + 2.1 * beat, sonar(hz(48)), g[5] * .3, .6)
    ir = cavern(4.6, 2.2, 5200, .03); mix = new()
    for x, lv, send, cut in ((en, .028, .15, 700), (st, .026, .6, 4200), (ho, .028, .4, 1500), (pi, .024, .4, 4800), (cl, .02, .4, 2400), (so, .008, .9, 5000)):
        x = lp(x, cut); x *= lv / rms(x[:LEN]); w = wet(x, ir); mix += x + send * w * rms(x) / rms(w)
    o = mix[:LEN].copy(); o[:TAIL] += mix[LEN:LEN + TAIL]
    o = np.vstack([o, o, o]); o = hp(o, 36); o = (o - .45 * lp(hp(o, 1000, 1), 3800, 1))[LEN:2 * LEN]   # room for the voice
    return np.tanh(o / np.max(np.abs(o)) * 1.3) / np.tanh(1.3) * .85
st2 = lambda d, f: np.stack([f(0), f(1)], 1)
def whoosh(): t = T(.66); return fade(st2(.66, lambda c: lp(hp(noise(.66), 180), 1700) * np.exp(-((t - .21 - .04 * c) / .09) ** 2)), .01, .15)
def crack():
    b = new(int(2.2 * SR)); t = T(.5); put(b, 0, lp(noise(.5), 5200) * np.exp(-t / .03) + 1.3 * np.sin(tau * np.cumsum(55 + 160 * np.exp(-t / .02)) / SR) * np.exp(-t / .12), 1.3)
    for _ in range(20): put(b, .03 + rng.uniform(0, 1) ** 2 * 1.2, hp(noise(.07), rng.uniform(1200, 3500)) * np.exp(-T(.07) / rng.uniform(.003, .012)), rng.uniform(.15, .7), rng.uniform(-.7, .7))
    return fade(b * .6 + .5 * wet(b, cavern(1.6, .7, 4200, .01))[:len(b)], .001, .6)
def groan(): t = T(3); return fade(st2(3, lambda c: sum(np.sin(tau * np.cumsum(f * (1 - .14 * t / 3 + .02 * np.sin(tau * 2.3 * t + c))) / SR) * g for f, g in ((72, 1), (109, .7), (187, .4), (291, .2))) * np.sin(np.pi * t / 3) ** 1.2 * (.7 + .3 * lp(noise(3), 14) * 9)), .1, .8)
def ping(): b = new(int(2.4 * SR)); put(b, 0, sonar(1046)[:int(2.4 * SR)], 1, -.2); put(b, .9, sonar(1046)[:int(1.4 * SR)], .25, .5); return fade(b, .002, .7)
def sink(): t = T(3); return fade(st2(3, lambda c: np.sin(tau * np.cumsum(170 * 2 ** (-1.7 * t / 3)) / SR) * .6 * np.sin(np.pi * t / 3) + lp(hp(noise(3), 90), 900) * np.sin(np.pi * t / 3) ** 2 * .7), .1, .7)
def thud(): b = new(int(2 * SR)); t = T(.7); put(b, .01, np.sin(tau * np.cumsum(50 + 60 * np.exp(-t / .03)) / SR) * np.exp(-t / .17) + sum(np.sin(tau * f * t) * np.exp(-t / .12) * .16 for f in (420, 731, 1190)), 1); return fade(b + .4 * wet(b, cavern(1.4, .6, 2600, .01))[:len(b)], .001, .5)
def crush():
    b = new(int(2.4 * SR)); t = T(2.2); put(b, .01, sum(np.sin(tau * np.cumsum(f * (1 + .25 * np.exp(-t / .1))) / SR) * np.exp(-t / d) for f, d in ((61, .5), (143, .35), (227, .25), (391, .16))) + lp(noise(2.2), 1500) * np.exp(-t / .16), 1)
    for _ in range(12): put(b, rng.uniform(.05, 1.1), hp(lp(noise(.1), 3200), 500) * np.exp(-T(.1) / .02), rng.uniform(.3, .8), rng.uniform(-.6, .6))
    return fade(b, .001, .7)
def pour(): t = T(3.2); return fade(st2(3.2, lambda c: lp(hp(noise(3.2), 320), 1400) * (.6 + .4 * np.sin(tau * 7 * t + 2 * np.sin(tau * 1.3 * t) + c)) * np.sin(np.pi * t / 3.2) ** .8), .15, .8)
def bubbles():
    b = new(int(2.8 * SR))
    for _ in range(46): d = rng.uniform(.05, .13); t = T(d); f = rng.uniform(240, 900); put(b, rng.uniform(0, 2.4), np.sin(tau * np.cumsum(f * (1 + 1.1 * t / d)) / SR) * np.sin(np.pi * t / d) ** 2, rng.uniform(.2, .8), rng.uniform(-.8, .8))
    return fade(b, .02, .6)
def air(): t = T(2.2); return fade(st2(2.2, lambda c: lp(hp(noise(2.2), 900), 4200) * np.sin(np.pi * np.clip(t / 2.2, 0, 1)) ** 2), .1, .6)
def hum(): t = T(3.2); return fade(st2(3.2, lambda c: sum(np.sin(tau * f * (1 + .0015 * c) * t) * g for f, g in ((100, 1), (200, .5), (300, .22), (400, .12))) * np.minimum(1, t / .4) * (.9 + .1 * np.sin(tau * 3 * t))), .1, .7)
def iron():
    b = new(int(3 * SR)); t = T(3); b += st2(3, lambda c: lp(hp(noise(3), 700), 3200) * np.minimum(1, t / .15) * np.exp(-t / 1.6) * .45)
    for _ in range(170): f = rng.uniform(1300, 3600); q = T(.05); put(b, rng.uniform(0, 2.6), np.sin(tau * f * q) * np.exp(-q / .008), rng.uniform(.1, .45), rng.uniform(-.7, .7))
    return fade(b, .02, .9)
def power(): t = T(2.2); return fade(st2(2.2, lambda c: sum(np.sin(tau * np.cumsum(f * np.exp(-t / .9)) / SR) * g for f, g in ((220, 1), (440, .4), (660, .2))) * np.exp(-t / .8)), .004, .6)
def land(): t = T(2.6); return fade(st2(2.6, lambda c: np.sin(tau * np.cumsum(34 + 30 * np.exp(-t / .09)) / SR) * np.exp(-t / .45) * 1.2 + lp(noise(2.6), 480) * np.exp(-t / .8) * np.minimum(1, t / .05)), .004, .8)
def surface(): t = T(3.2); return fade(st2(3.2, lambda c: lp(hp(noise(3.2), 260), 3600) * (np.minimum(1, t / .12) * np.exp(-t / .9) + .28 * np.sin(np.pi * t / 3.2) * (.6 + .4 * np.sin(tau * .8 * t + c)))), .02, .9)
if __name__ == "__main__":
    D = "public/audio/trieste/"; os.makedirs(D + "sfx", exist_ok=True)
    if "sfx" not in sys.argv: save(D + "bg_music.mp3", music(), -23.5, True)
    for f, l in ((whoosh, -26), (crack, -25), (groan, -28), (ping, -29), (sink, -27), (thud, -26), (crush, -25), (pour, -28), (bubbles, -28), (air, -30), (hum, -30), (iron, -28), (power, -28), (land, -26), (surface, -27)): save(D + f"sfx/{f.__name__}.wav", f(), l)
