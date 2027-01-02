#!/usr/bin/env python3
"""Original score + effects for "Inside the GBU-43/B MOAB". Synthesised from scratch, shared with no other film.
Run from video/:  python3 scripts/generate_music_moab.py [sfx]
  public/audio/moab/bg_music.mp3   flight-test tension without heroics: a muted prepared-piano ostinato in 7+9, slow low-horn swells, bowed
                                   metal, a brushed field drum and a soft sub pulse, in C sharp minor
  public/audio/moab/sfx/*.wav      air, clunk, servo, laser, roll, chute, boom, press, strain, rumble, tick, whoosh
88 beats a minute, 48 bars of 4/4 = 130.9 s, tails wrapped so it loops without a seam."""
import os, sys, numpy as np
from generate_music import SR, cavern, fade, hp, lp, save, wet
# ── TOPIC ──
BPM, BARS, SEED, ROOT = 88, 48, 4321, 69.296              # C#2
CH = ((0, 7, 12, 15, 19), (0, 7, 12, 14, 20), (-4, 3, 8, 12, 15), (-2, 5, 10, 14, 17), (5, 8, 12, 17, 20), (3, 10, 15, 19, 22), (-4, 3, 8, 14, 19), (-5, 2, 7, 11, 14))   # one chord a bar: C#m, sus2b6, A, B, F#m, E, Amaj7#11, G#
# per 8 bars: piano, horn, metal, drum, sub, bed
ARC = [(.8, 0, 1, 0, .5, .8), (1, .6, .5, .6, .9, .8), (.8, 1, .6, 1, 1, .9), (1, .4, 1, .3, .6, 1), (.9, 1, .5, 1, 1, 1), (.7, .6, 1, .3, .6, .9)]
RIFF = ((0, 0), (1.5, 2), (2.5, 1), (3.5, 3), (4.5, 2), (5.5, 4), (7, 3))      # eighths, chord tone
# ───────────
rng = np.random.default_rng(SEED); e8 = 30 / BPM; bar = 8 * e8; LEN = int(BARS * bar * SR); TAIL = 9 * SR; tau = 2 * np.pi
hz = lambda n: ROOT * 2 ** (n / 12); T = lambda d: np.arange(int(d * SR)) / SR; rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-9)
noise = lambda d: rng.standard_normal(int(d * SR)); new = lambda n=None: np.zeros((n or LEN + TAIL, 2))
def put(b, at, m, g=1.0, pan=0.0):
    i = max(0, int(at * SR)); n = min(len(m), len(b) - i); a = (pan + 1) * np.pi / 4
    if n > 0: b[i:i + n, 0] += m[:n] * g * np.cos(a) * 1.414; b[i:i + n, 1] += m[:n] * g * np.sin(a) * 1.414
def key(n, v=1): t = T(1.1); f = hz(n); return (sum(np.sin(tau * k * f * (1 + .0011 * k * k) * t) * np.exp(-t * (4.5 + 2.2 * k)) / k ** 1.15 for k in range(1, 8)) + lp(noise(1.1), 900) * np.exp(-t / .009) * .5 + .16 * np.sin(tau * 3.43 * f * t) * np.exp(-t / .09)) * (1 - np.exp(-t / .002)) * v
def horn(n, d):
    t = T(d); sw = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.3; ph = tau * hz(n) * t + .05 * np.sin(tau * 4.6 * t)
    return sum(np.sin(k * ph) * np.clip(sw * 1.7 - .13 * k, 0, 1) / k ** .9 for k in range(1, 9)) * sw
def metal(n, d): t = T(d); f = hz(n); return sum(np.sin(tau * f * r * t + r * 9) * g * (1 + .4 * np.sin(tau * w * t + r)) for r, g, w in ((1, 1, .31), (2.76, .5, .47), (5.4, .2, .7), (8.9, .06, 1.1))) * np.sin(np.pi * t / d) ** 1.6
def brush(v): t = T(.24); return hp(lp(noise(.24), 5200), 700) * (np.exp(-t / .045) + .3 * np.exp(-((t - .05) / .03) ** 2)) * v + np.sin(tau * 168 * t) * np.exp(-t / .04) * .35 * v
def sub(v): t = T(.7); return np.sin(tau * np.cumsum(41 + 26 * np.exp(-t / .03)) / SR) * np.exp(-t / .2) * v
def bed(n, d, ph): t = T(d + 2); return sum(np.sin(k * tau * hz(n) * (1 + c) * t + ph + c * 900) / k ** 1.9 for k in range(1, 6) for c in (-.0026, 0, .0031)) * np.minimum(1, t / 1.4) * np.minimum(1, (d + 2 - t) / 2)
def music():
    pi, ho, me, dr, su, be = (new() for _ in range(6))
    for b in range(BARS):
        g = ARC[b // 8]; at = b * bar; ch = CH[b % 8]
        for q, k in RIFF: put(pi, at + q * e8 + rng.normal(0, .004), key(ch[k] + 12, 1 if q == 0 else .62), g[0], .45 * np.sin(tau * (q + 8 * b) / 24))
        if b % 4 == 2: put(pi, at + 7.5 * e8, key(ch[4] + 24, .4), g[0], .5)
        if g[1] and b % 2 == 0: put(ho, at, horn(ch[0] + (12 if ch[0] < 0 else 0), 1.9 * bar), g[1], -.2); put(ho, at + .1, horn(ch[1] + 12, 1.8 * bar), .55 * g[1], .25)
        if b % 2: put(me, at, metal(ch[3] + 24, 2.2 * bar), g[2], .6 * (-1) ** (b // 2))
        for q, v in ((1, .5), (3, .28), (3.5, .35), (5, .6), (6.5, .22), (7, .4)):
            if g[3]: put(dr, at + q * e8 + rng.normal(0, .005), brush(v), g[3], .12)
        for q, v in ((0, 1), (3, .55), (4.5, .7)): put(su, at + q * e8, sub(v), g[4])
        for k, n in enumerate(ch[:4]): put(be, at, bed(n + 12, bar, k * 1.3), g[5], (-.6, .6, -.25, .3)[k])
    ir = cavern(3.1, 1.7, 4600, .02); mix = new()
    for x, lv, send, cut in ((pi, .027, .3, 4200), (ho, .024, .5, 1500), (me, .007, .9, 5200), (dr, .008, .3, 5200), (su, .024, .05, 400), (be, .02, .4, 1500)):
        x = lp(x, cut); x *= lv / rms(x[:LEN]); w = wet(x, ir); mix += x + send * w * rms(x) / rms(w)
    o = mix[:LEN].copy(); o[:TAIL] += mix[LEN:LEN + TAIL]
    o = np.vstack([o, o, o]); o = hp(o, 34); o = (o - .55 * lp(hp(o, 900, 1), 3800, 1))[LEN:2 * LEN]   # room for the voice
    return np.tanh(o / np.max(np.abs(o)) * 1.3) / np.tanh(1.3) * .85
st2 = lambda f: np.stack([f(0), f(1)], 1); env = lambda d, a=.25: np.minimum(1, T(d) / (a * d)) * np.minimum(1, (d - T(d)) / (.4 * d)); sw = lambda d, k=1.5: np.sin(np.pi * T(d) / d) ** k
slow = lambda d, f: lp(noise(d), f) / (rms(lp(noise(d), f)) * 2.5)
def whoosh(): t = T(.7); return fade(st2(lambda c: lp(hp(noise(.7), 200), 1900) * np.exp(-((t - .24 - .04 * c) / .095) ** 2)), .01, .15)
def air(): d = 3.4; t = T(d); return fade(st2(lambda c: lp(hp(noise(d), 240), 1500) * (1 + .45 * slow(d, 3)) * env(d) * (.85 + .15 * np.sin(tau * .7 * t + 2 * c))), .2, 1.1)
def clunk():
    b = new(int(1.4 * SR))
    for a, v in ((.01, 1), (.13, .45)): q = T(.5); put(b, a, sum(np.sin(tau * f * q) * np.exp(-q / d) * g for f, d, g in ((92, .09, 1), (311, .05, .5), (742, .03, .3), (1630, .012, .2))) + lp(noise(.5), 1500) * np.exp(-q / .012) * .6, v, .2 * (1 - 2 * v))
    return fade(b + .3 * wet(b, cavern(1.2, .6, 2600, .01))[:len(b)], .001, .4)
def servo(): d = 1.5; t = T(d); f = 190 + 150 * np.sin(np.pi * t / d); ph = tau * np.cumsum(f) / SR; return fade(st2(lambda c: (np.sin(ph) + .5 * np.sin(2 * ph + c) + .25 * np.sin(5 * ph) + .5 * lp(hp(noise(d), 500), 1800)) * sw(d, .8)), .03, .3)
def laser(): d = 2.6; t = T(d); return fade(st2(lambda c: (np.sin(tau * 523 * t) + .6 * np.sin(tau * (527 + 2 * c) * t) + .3 * np.sin(tau * 1047 * t)) * sw(d, 1.4)), .1, .8)
def roll(): d = 3.2; t = T(d); r = 5 + 9 * t / d; return fade(st2(lambda c: (lp(hp(noise(d), 90), 700) * (.45 + .55 * np.abs(np.sin(np.pi * np.cumsum(r) / SR * 2)) ** 3) + .3 * lp(noise(d), 130)) * env(d)), .1, .9)
def chute(): d = 2.2; t = T(d); return fade(st2(lambda c: lp(noise(d), 800) * np.exp(-((t - .35) / .11) ** 2) * 1.3 + lp(hp(noise(d), 160), 900) * np.exp(-((t - .85) / .5) ** 2) * .5 * (1 + .6 * slow(d, 9))), .02, .7)
def boom(): d = 3.4; t = T(d); m = np.sin(tau * np.cumsum(27 + 46 * np.exp(-t / .09)) / SR) * np.exp(-t / .75) * 1.2; return fade(st2(lambda c: m + lp(noise(d), 260) * np.exp(-t / .6) * 1.5 * (1 - np.exp(-t / .012))), .004, 1.2)
def press(): d = 2.6; t = T(d); ph = tau * np.cumsum(150 - 62 * t / d) / SR; return fade(st2(lambda c: (np.sin(ph) + .4 * np.sin(1.5 * ph + c) + lp(hp(noise(d), 120), 520) * .6) * sw(d, 1.1)), .1, .7)
def strain(): d = 3; t = T(d); return fade(st2(lambda c: sum(np.sin(tau * np.cumsum(f * (1 + .12 * t / d + .02 * slow(d, 4))) / SR) * g for f, g in ((72, 1), (117, .7), (196, .4), (301, .18))) * sw(d, 1.2) * (.6 + .4 * np.abs(slow(d, 20)))), .1, .8)
def rumble(): d = 3.4; return fade(st2(lambda c: lp(noise(d), 130) * 3 * (1 + .5 * slow(d, 7)) * env(d) + lp(hp(noise(d), 160), 480) * .35 * env(d, .4)), .15, 1)
def tick(): b = new(int(.9 * SR)); q = T(.3); put(b, .01, sum(np.sin(tau * f * q) * np.exp(-q / d) * g for f, d, g in ((420, .05, 1), (1010, .03, .45), (2300, .012, .2))), 1); return fade(b + .3 * wet(b, cavern(.9, .4, 4500, .01))[:len(b)], .001, .3)
if __name__ == "__main__":
    D = "public/audio/moab/"; os.makedirs(D + "sfx", exist_ok=True)
    if "sfx" not in sys.argv: save(D + "bg_music.mp3", music(), -27, True)
    for f, l in ((whoosh, -26), (air, -28), (clunk, -25), (servo, -28), (laser, -30), (roll, -27), (chute, -26), (boom, -24), (press, -27), (strain, -26), (rumble, -26), (tick, -28)): save(D + f"sfx/{f.__name__}.wav", f(), l)
