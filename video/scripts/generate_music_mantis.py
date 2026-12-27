#!/usr/bin/env python3
"""Original score + effects for the Mantis Shrimp Short. Everything is synthesised here (no samples, no licences).
Run from video/:  python3 scripts/generate_music_mantis.py [sfx]
  public/audio/mantis/shrimp_bg_music.mp3   deep sonar sub-bass pulses, crisp metallic marimba, rising bubbles, dark water pad
  public/audio/mantis/sfx/{whip,punch,bubbles,implode,glass,crack}.wav
C minor with a raised sixth (C D Eb F G A Bb). 136.6 bpm puts beats 20, 57 and 91 on the cuts at 8.79, 25.05 and 39.89 s; it ends on an open C-G-D."""
import sys, numpy as np
from generate_music import SR, cavern, fade, hp, lp, save, wet
# ── TOPIC ──
BPM, SEED, SECS = 60 / (8.786 / 20), 10400, 44.2
ROOT = 65.406                                    # C2
CH = {"i": (0, 7, 12, 15, 19), "IV": (5, 9, 12, 17, 21), "VII": (-2, 5, 10, 14, 17), "III": (3, 10, 15, 19, 22), "v": (-5, 2, 10, 14, 19), "0": (0, 7, 12, 14, 19)}
# (first beat, progression, marimba density, sub, sonar ping, bubbles, pad): hook, loading the spring, strike, bubble, armor, engineers, payoff
ARC = [(0, ("i", "IV"), .6, .9, 1, .5, .5), (20, ("i", "VII"), .5, .7, 1, .4, .6), (31.5, ("i", "III", "IV", "VII"), 1, 1, .5, .7, .4), (52, ("v", "i"), .5, .8, 1, .9, .7),
       (57, ("III", "VII", "i", "IV"), .7, .8, .6, .3, .7), (80, ("III", "IV"), .9, .9, .5, .3, .7), (91, ("i",), .5, .8, 1, .5, .8), (98.2, ("0",), 0, 0, 1, .4, .8)]
# ───────────
rng = np.random.default_rng(SEED); beat = 60 / BPM; LEN = int(SECS * SR); TAIL = 5 * SR
hz = lambda n: ROOT * 2 ** (n / 12)
new = lambda: np.zeros((LEN + TAIL, 2)); rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-9); T = lambda d: np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def put(b, at, m, g=1.0, pan=0.0):
    i = max(0, int(at * SR)); n = min(len(m), len(b) - i); a = (pan + 1) * np.pi / 4
    if n > 0: b[i:i + n, 0] += m[:n] * g * np.cos(a) * 1.414; b[i:i + n, 1] += m[:n] * g * np.sin(a) * 1.414
def metal(n):
    """marimba bar struck with a hard mallet: wooden body, inharmonic steel overtones"""
    t = T(.7); f = hz(n)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t / .14) + .4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / .09) + .28 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / .05) + .14 * np.sin(2 * np.pi * f * 8.93 * t) * np.exp(-t / .025)) * (1 - np.exp(-t / .0008)) + lp(noise(.7), 4000) * np.exp(-t / .004) * .3
def sub(n):
    t = T(.8); f = hz(n) / (2 if n >= 0 else 1); return (np.sin(2 * np.pi * np.cumsum(f * (1 + .9 * np.exp(-t / .02))) / SR) + .25 * np.sin(4 * np.pi * f * t)) * (1 - np.exp(-t / .004)) * np.exp(-t / .24) * np.minimum(1, (.8 - t) / .08)
def sonar(n):
    t = T(1.8); return np.sin(2 * np.pi * hz(n) * t * (1 - .004 * t)) * (1 - np.exp(-t / .006)) * np.exp(-t / .35)
def bub(f=None):
    f = f or rng.uniform(380, 1500); d = rng.uniform(.03, .09); t = T(d * 2); return np.sin(2 * np.pi * np.cumsum(f * (1 + .9 * t / d)) / SR) * np.sin(np.pi * np.clip(t / (d * 2), 0, 1)) ** .6 * np.exp(-t / d)
def pad(n, d):
    t = T(d); y = sum(np.sin(2 * np.pi * hz(n) * (1 + x) * k * t + k * 9 * x * 1e3) / k / (1 + (hz(n) * k / 520) ** 2) for x in (-.004, .0007, .0046) for k in range(1, 9)); return y * np.sin(np.pi * t / d) ** .8 * (1 + .25 * np.sin(2 * np.pi * .7 * t))
def music():
    mb, sb, sn, bb, pd = (new() for _ in range(5)); ends = [a[0] for a in ARC[1:]] + [SECS / beat]
    for (b0, prog, dm, su, so, bu, pa), b1 in zip(ARC, ends):
        for q in range(int(np.ceil(b1 - b0))):
            at = (b0 + q) * beat; ch = CH[prog[(q // 8) % len(prog)]]; s = q % 8; left = b1 - b0 - q
            if s == 0:
                d = min(8, left) * beat + 1.4
                for v, n in enumerate(ch[:4]): put(pd, at - .2, pad(n + (12 if v < 2 else 0), d), pa * (1, .7, .6, .5)[v], (0, -.5, .5, .2)[v])
                put(sn, at, sonar(ch[3] + 24), so, -.3); put(sn, at + 1.5 * beat, sonar(ch[3] + 24), so * .4, .6); put(sn, at + 3 * beat, sonar(ch[3] + 24), so * .15, -.7)
            for o, g in ((0, 1), (.75, .5)) if s in (0, 4) else (((0, .8),) if s in (3, 6) else ()):
                if su: put(sb, at + o * beat, sub(ch[0]), su * g)
            for e in range(4):
                if e >= left * 4: break
                k = (q * 4 + e) % 16; acc = k in (0, 3, 6, 10, 12)
                if rng.random() < dm * (1 if acc else .3): put(mb, at + e * beat / 4, metal(ch[1 + (k * 3 + q // 8) % 4] + 12 + (12 if k in (6, 14) else 0)), .95 if acc else .4, .45 * np.sin(q * .9 + e))
            if rng.random() < bu * .4:
                f = rng.uniform(300, 700)
                for j in range(int(rng.integers(3, 9))): put(bb, at + j * rng.uniform(.03, .08), bub(f * 1.13 ** j), rng.uniform(.3, .9), rng.uniform(-.9, .9))
    for v, n in enumerate((0, 12, 19, 26, 31)): put(mb, 98.2 * beat + v * .04, metal(n + 12), .7, -.4 + .2 * v)
    put(sb, 98.2 * beat, sub(0), 1.2); ir = cavern(3, 2, 4200, .015); mix = new()
    for x, lv, send, cut in ((mb, .04, .3, 9000), (sb, .04, .04, 500), (sn, .016, .8, 5000), (bb, .009, .5, 6000), (pd, .022, .4, 2200)):
        x = lp(x, cut); x *= lv / rms(x[:LEN]); w = wet(x, ir); mix += x + send * w * rms(x) / rms(w)
    o = hp(mix[:LEN], 30); o = o - .4 * lp(hp(o, 1200, 1), 3800, 1)       # room for the narrator's consonants
    return fade(np.tanh(o / np.max(np.abs(o)) * 1.4) / np.tanh(1.4) * .85, .02, .6)
def boom(f, d, k): t = T(d); return np.sin(2 * np.pi * np.cumsum(f + 170 * np.exp(-t / .012)) / SR) * np.exp(-t / k)
def whip():
    """a card whips through water"""
    b = np.zeros((int(.6 * SR), 2)); t = T(.6)
    for c in range(2): b[:, c] = lp(hp(noise(.6), 280), 2600) * np.exp(-((t - .14 - .02 * c) / .065) ** 2)
    put(b, .25, boom(60, .25, .05), .8); return fade(b, .01, .15)
def punch():
    b = np.zeros((int(1.5 * SR), 2)); put(b, .02, boom(46, .8, .16), 1.1); put(b, .02, lp(noise(.12), 5200) * np.exp(-T(.12) / .012), 1.2); return fade(b + .45 * wet(b, cavern(1.6, 1, 2200)), .001, .6)
def bubbles():
    b = np.zeros((int(2 * SR), 2)); t = .02
    while t < 1.7: put(b, t, bub(rng.uniform(260, 900) * (1 + t * .5)), rng.uniform(.3, 1) * np.sin(np.pi * t / 1.8), rng.uniform(-.9, .9)); t += rng.exponential(.026)
    return fade(b + .3 * wet(b, cavern(1, .6, 3500)), .02, .3)
def implode():
    """the bubble sucks shut, then snaps: the second shockwave"""
    b = np.zeros((int(1.8 * SR), 2)); t = T(.5); put(b, 0, lp(hp(noise(.5), 200), 1800) * (t / .5) ** 3, .6); put(b, .5, boom(54, .7, .12), 1); put(b, .5, hp(lp(noise(.08), 7000), 900) * np.exp(-T(.08) / .008), 1.2); return fade(b + .5 * wet(b, cavern(1.6, 1.1, 2600)), .02, .6)
def glass():
    b = np.zeros((int(1.3 * SR), 2)); put(b, .01, hp(noise(.1), 2200) * np.exp(-T(.1) / .012), .9)
    for i in range(26): d = .3; u = T(d); put(b, .02 + rng.exponential(.12), np.sin(2 * np.pi * rng.uniform(2200, 7500) * u) * np.exp(-u / rng.uniform(.02, .07)), rng.uniform(.08, .3), rng.uniform(-.8, .8))
    return fade(b + .3 * wet(b, cavern(1, .6, 7000)), .001, .4)
def crack():
    b = np.zeros((int(.9 * SR), 2)); t = .01
    while t < .6: put(b, t, lp(hp(noise(.03), 500), 4500) * np.exp(-T(.03) / .005), rng.uniform(.4, 1) * (1 - t), rng.uniform(-.5, .5)); t += rng.exponential(.03)
    return fade(b + .2 * wet(b, cavern(.7, .4, 3500)), .002, .3)
if __name__ == "__main__":
    D = "public/audio/mantis/"
    if "sfx" not in sys.argv: save(D + "shrimp_bg_music.mp3", music(), -23.5, True)
    for f, l in ((whip, -23), (punch, -22), (bubbles, -25), (implode, -23), (glass, -25), (crack, -25)): save(D + f"sfx/{f.__name__}.wav", f(), l)
