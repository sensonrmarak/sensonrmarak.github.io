#!/usr/bin/env python3
"""Original score + effects for "How a Jet Engine Runs at 1,700°C Without Melting". Synthesised from scratch, shared with no other film.
Run from video/:  python3 scripts/generate_music_jet.py [sfx]
  public/audio/jet/bg_music.mp3   precision at speed: a marimba that turns like a compressor row, a warm analogue pad, a round sub pulse,
                                  brushed-air shaker, turbine-like glass tones that rise and settle, and a slow flugelhorn line, in D lydian/dorian
  public/audio/jet/sfx/*.wav      spool, furnace, ignite, piston, rush, squeeze, hiss, creak, crystal, clack, whoosh
84 bpm in 4/4, 44 bars = 125.7 s, tails wrapped so it loops without a seam."""
import os, sys, numpy as np
from generate_music import SR, cavern, fade, hp, lp, save, wet
# ── TOPIC ──
BPM, BARS, SEED, ROOT = 84, 44, 1700, 73.416               # D2
CH = ((0, 7, 11, 14, 18), (2, 9, 14, 18, 21), (-3, 4, 9, 12, 16), (-5, 2, 7, 11, 14), (0, 7, 12, 16, 21), (-1, 6, 11, 14, 18), (-3, 4, 7, 12, 19), (-5, 2, 9, 11, 16))   # one chord per 2 bars
# per 4 bars: marimba, pad, sub, shaker, glass, horn
ARC = [(.5, .8, .4, 0, .6, 0), (.8, .8, .8, .5, .4, 0), (1, .8, 1, .8, .5, .7), (1, .9, 1, .8, .7, .9), (.6, 1, .6, .4, 1, .3), (1, .8, 1, .9, .5, .8), (1, .9, 1, 1, .6, 1), (.5, 1, .5, .3, 1, .4), (.9, .9, 1, .8, .6, .8), (1, 1, 1, 1, .8, 1), (.6, .9, .6, .4, .8, .3)]
MEL = (((0, 14, 2), (2.5, 16, 1.5)), ((0, 18, 3),), ((.5, 21, 1.5), (2, 18, 2)), ((0, 16, 1.5), (1.5, 14, 2.5)))
# ───────────
rng = np.random.default_rng(SEED); beat = 60 / BPM; LEN = int(BARS * 4 * beat * SR); TAIL = 8 * SR; tau = 2 * np.pi
hz = lambda n: ROOT * 2 ** (n / 12); T = lambda d: np.arange(int(d * SR)) / SR; rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-9)
noise = lambda d: rng.standard_normal(int(d * SR)); new = lambda n=None: np.zeros((n or LEN + TAIL, 2))
def put(b, at, m, g=1.0, pan=0.0):
    i = max(0, int(at * SR)); n = min(len(m), len(b) - i); a = (pan + 1) * np.pi / 4
    if n > 0: b[i:i + n, 0] += m[:n] * g * np.cos(a) * 1.414; b[i:i + n, 1] += m[:n] * g * np.sin(a) * 1.414
def marimba(n): t = T(.9); f = hz(n); return (np.sin(tau * f * t) * np.exp(-t / .24) + .28 * np.sin(tau * 3.93 * f * t) * np.exp(-t / .05) + .08 * np.sin(tau * 9.2 * f * t) * np.exp(-t / .015)) * (1 - np.exp(-t / .0015))
def pad(n, d, ph):  # three detuned soft saws, filter opening and closing like an intake
    t = T(d + 1.6); o = sum(np.sin(k * tau * hz(n) * (1 + c) * t + ph + c * 900) / k ** 1.5 for k in range(1, 7) for c in (-.0022, 0, .0027)); return o * np.minimum(1, t / 1.3) * np.minimum(1, (d + 1.6 - t) / 1.6) * (.8 + .2 * np.sin(tau * t / (4 * beat) + ph))
def sub(n, d): t = T(d); return np.sin(tau * hz(n) * t + .25 * np.sin(tau * 2 * hz(n) * t)) * np.minimum(1, t / .02) * np.exp(-t / (.55 * d)) * np.minimum(1, (d - t) / .05)
def shake(v): t = T(.11); return lp(hp(noise(.11), 3800), 9000) * np.exp(-((t - .02) / .022) ** 2) * v
def glass(n, d): t = T(d); u = t / d; g = hz(n) * (1 - .06 * np.exp(-t / .7)); ph = tau * np.cumsum(g) / SR; return (np.sin(ph) + .35 * np.sin(2.005 * ph) + .12 * np.sin(4.02 * ph)) * np.sin(np.pi * u) ** 1.6 * (.85 + .15 * np.sin(tau * 5.5 * t))
def horn(n, d): t = T(d + .6); ph = tau * hz(n) * t + .07 * np.sin(tau * 5 * t) * np.clip(t - .4, 0, 1); return (lp(sum(np.sin(k * ph) / k ** 1.5 for k in range(1, 9)), 1500) + lp(hp(noise(d + .6), 500), 1800) * .02) * np.minimum(1, t / .14) * np.minimum(1, (d + .6 - t) / .6)
def music():
    ma, pa, su, sh, gl, ho = (new() for _ in range(6)); PAT = (0, 2, 4, 1, 3, 2, 4, 3)
    for b in range(BARS):
        g = ARC[b // 4]; at = b * 4 * beat; ch = CH[(b // 2) % 8]
        for q in range(16):
            s = (q * 3 + b) % 8 if b % 8 >= 4 else q % 8
            if q % 4 == 3 and b % 2 == 0: continue
            put(ma, at + q * beat / 4 + rng.normal(0, .004), marimba(ch[PAT[s]] + 24), g[0] * (1 if q % 4 == 0 else .45 + .2 * (q % 2 == 0)), .45 * np.sin(tau * (q + 16 * b) / 24))
            if g[3] > 0: put(sh, at + q * beat / 4, shake(1), g[3] * (.9 if q % 4 == 2 else .35), .3)
        if b % 2 == 0:
            for k, n in enumerate(ch[:4]): put(pa, at, pad(n + 12, 7.6 * beat, k * 1.3), g[1], (-.5, .5, -.2, .25)[k])
            put(gl, at + 2 * beat, glass(ch[4] + 36, 5 * beat), g[4], -.5); put(gl, at + 4 * beat, glass(ch[2] + 36, 4 * beat), g[4] * .6, .55)
        for q, d, v in ((0, 1.4, 1), (1.5, .8, .55), (2.5, 1.2, .8)): put(su, at + q * beat, sub(ch[0] + (0 if ch[0] >= -1 else 12) - 0, d * beat), g[2] * v)
        if g[5] and b % 2 == 0:
            for q, n, d in MEL[(b // 2) % 4]: put(ho, at + q * beat, horn(n + 12, d * beat), g[5], .15)
    ir = cavern(3.2, 1.5, 6500, .02); mix = new()
    for x, lv, send, cut in ((ma, .03, .3, 5200), (pa, .027, .35, 1900), (su, .03, 0, 400), (sh, .0045, .2, 9000), (gl, .009, .8, 5000), (ho, .018, .45, 2200)):
        x = lp(x, cut); x *= lv / rms(x[:LEN]); w = wet(x, ir); mix += x + send * w * rms(x) / rms(w)
    o = mix[:LEN].copy(); o[:TAIL] += mix[LEN:LEN + TAIL]
    o = np.vstack([o, o, o]); o = hp(o, 38); o = (o - .5 * lp(hp(o, 900, 1), 3800, 1))[LEN:2 * LEN]   # room for the voice
    return np.tanh(o / np.max(np.abs(o)) * 1.3) / np.tanh(1.3) * .85
st2 = lambda d, f: np.stack([f(0), f(1)], 1); env = lambda d, a=.25: np.minimum(1, T(d) / (a * d)) * np.minimum(1, (d - T(d)) / (.4 * d))
def whoosh(): t = T(.66); return fade(st2(.66, lambda c: lp(hp(noise(.66), 260), 2400) * np.exp(-((t - .21 - .04 * c) / .085) ** 2)), .01, .15)
def spool(): t = T(4); f = 190 + 620 * (1 - np.exp(-t / 1.5)); ph = tau * np.cumsum(f) / SR; return fade(st2(4, lambda c: (np.sin(ph) * .3 + .18 * np.sin(2.02 * ph + c) + .1 * np.sin(3.1 * ph) + lp(hp(noise(4), 200), 1500) * .55) * env(4, .5)), .15, 1.2)
def furnace(): t = T(3.4); return fade(st2(3.4, lambda c: (lp(noise(3.4), 220) * 2.4 + lp(hp(noise(3.4), 200), 900) * .5 * (1 + lp(noise(3.4), 9) * 12)) * env(3.4)), .15, 1)
def ignite(): t = T(2.4); return fade(st2(2.4, lambda c: lp(noise(2.4), 1100) * np.minimum(1, t / .05) * np.exp(-t / .5) + np.sin(tau * np.cumsum(42 + 60 * np.exp(-t / .12)) / SR) * np.exp(-t / .35) * .7 + lp(hp(noise(2.4), 250), 800) * .2 * env(2.4)), .01, .7)
def piston():
    b = new(int(3.4 * SR))
    for k in range(4): t = T(.3); put(b, k * .85, lp(noise(.3), (700, 500, 1300, 900)[k]) * np.exp(-t / (.05, .05, .11, .07)[k]) + np.sin(tau * np.cumsum(60 + 50 * np.exp(-t / .03)) / SR) * np.exp(-t / .08) * (.4, .4, 1.2, .4)[k], (.5, .5, 1, .6)[k])
    return fade(b, .003, .5)
def rush(): t = T(3); return fade(st2(3, lambda c: lp(hp(noise(3), 220), 1500) * np.sin(np.pi * t / 3) ** 1.5 * (.85 + .15 * np.sin(tau * 1.7 * t + 2 * c))), .1, .9)
def squeeze(): t = T(3); f = 110 * 2 ** (2.1 * t / 3); ph = tau * np.cumsum(f) / SR; return fade(st2(3, lambda c: (np.sin(ph) * .6 + .25 * np.sin(2 * ph + c) + lp(hp(noise(3), 300), 1800) * .4 * (t / 3)) * np.sin(np.pi * np.clip(t / 3, 0, 1)) ** .8), .1, .7)
def hiss(): t = T(2); return fade(st2(2, lambda c: lp(hp(noise(2), 1600), 6500) * np.minimum(1, t / .08) * np.exp(-t / .6)), .02, .6)
def creak(): t = T(2.8); return fade(st2(2.8, lambda c: sum(np.sin(tau * np.cumsum(f * (1 - .18 * t / 2.8 + .015 * np.sin(tau * 3.1 * t + c))) / SR) * g for f, g in ((128, 1), (203, .6), (331, .35), (522, .14))) * np.sin(np.pi * t / 2.8) ** 1.3 * (.7 + .3 * lp(noise(2.8), 16) * 8)), .1, .8)
def crystal():
    b = new(int(2.6 * SR))
    for k, n in enumerate((36, 43, 48, 55, 60)): t = T(1.9); put(b, .11 * k, np.sin(tau * hz(n) * t) * np.exp(-t / .5) + .25 * np.sin(tau * 2.76 * hz(n) * t) * np.exp(-t / .2), .6, -.5 + .25 * k)
    return fade(b + .5 * wet(b, cavern(1.6, .7, 6000, .01))[:len(b)], .002, .8)
def clack(): b = new(int(1.4 * SR)); t = T(.5); put(b, .01, sum(np.sin(tau * f * t) * np.exp(-t / d) * g for f, d, g in ((310, .07, 1), (790, .05, .5), (1630, .03, .25))) + lp(noise(.5), 2600) * np.exp(-t / .012), 1); return fade(b + .35 * wet(b, cavern(1, .4, 4000, .01))[:len(b)], .001, .4)
if __name__ == "__main__":
    D = "public/audio/jet/"; os.makedirs(D + "sfx", exist_ok=True)
    if "sfx" not in sys.argv: save(D + "bg_music.mp3", music(), -23.5, True)
    for f, l in ((whoosh, -26), (spool, -28), (furnace, -27), (ignite, -25), (piston, -26), (rush, -28), (squeeze, -28), (hiss, -30), (creak, -27), (crystal, -29), (clack, -27)): save(D + f"sfx/{f.__name__}.wav", f(), l)
