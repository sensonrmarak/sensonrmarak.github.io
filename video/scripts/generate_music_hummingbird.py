#!/usr/bin/env python3
"""Original score + effects for the Hummingbird Short. Everything is synthesised here (no samples, no licences).
Run from video/:  python3 scripts/generate_music_hummingbird.py [sfx]
  public/audio/hummingbird/short_bg_music.mp3   pizzicato strings, airy marimba ticks (32nd-note flurries, like wingbeats), warm plucked double bass
  public/audio/hummingbird/sfx/{whip,stamp,flutter,heart,powerdown}.wav
D Lydian (D E F# G# A B C#): light and lifted. 113.3 bpm puts beats 16 and 46 exactly on the cuts at 8.47 s and 24.36 s; torpor (31 s) empties the score; it ends on D major."""
import sys, numpy as np
from generate_music import SR, cavern, fade, hp, lp, save, wet
# ── TOPIC ──
BPM, SEED, SECS = 60 / (8.472 / 16), 80, 46.75
ROOT = 73.416                                    # D2
CH = {"I": (0, 7, 12, 16, 19), "II": (2, 9, 14, 18, 21), "vi": (-3, 4, 12, 16, 21), "V": (-5, 2, 11, 14, 19), "iii": (4, 11, 16, 19, 23)}
# (first beat, progression, pizz density, marimba density, bass, bowed pad): hook, aerodynamics, reverse, heart, torpor, payoff, last chord
ARC = [(0, ("I", "II"), .7, .45, .7, .35), (16, ("I", "II", "vi", "V"), .85, .75, 1, .3), (35, ("II", "I", "II"), .95, .95, 1, .4), (46, ("vi", "II", "vi", "V"), 1, 1, 1, .2),
       (58.6, ("vi", "iii", "vi", "iii"), .12, .1, .3, 1), (74.2, ("I", "II", "V"), .7, .6, .9, .7), (84.6, ("I",), .0, .25, .5, 1)]
# ───────────
rng = np.random.default_rng(SEED); beat = 60 / BPM; LEN = int(SECS * SR); TAIL = 4 * SR
hz = lambda n: ROOT * 2 ** (n / 12)
new = lambda: np.zeros((LEN + TAIL, 2)); rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-9)
def put(b, at, m, g=1.0, pan=0.0):
    i = max(0, int(at * SR)); n = min(len(m), len(b) - i); a = (pan + 1) * np.pi / 4
    if n > 0: b[i:i + n, 0] += m[:n] * g * np.cos(a) * 1.414; b[i:i + n, 1] += m[:n] * g * np.sin(a) * 1.414
def pizz(n):
    """plucked violin section: three players, bright pluck, partials dying fast, a little wood"""
    t = np.arange(int(.55 * SR)) / SR; y = np.zeros_like(t)
    for det, dl in ((-.002, 0), (.0004, .006), (.0025, .011)):
        u = np.maximum(0, t - dl)
        for k in range(1, 13):
            if hz(n) * k > 9000: break
            y += np.sin(2 * np.pi * hz(n) * (1 + det) * k * u) * np.sin(np.pi * k * .17) / k ** .9 * np.exp(-u * (7 + 4.5 * k)) * (1 - np.exp(-u / .0015))
    return y + lp(rng.standard_normal(len(t)), 1500) * np.exp(-t / .006) * .4
def marimba(n):
    t = np.arange(int(.5 * SR)) / SR; f = hz(n)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t / .11) + .32 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t / .03) + .12 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t / .01)) * (1 - np.exp(-t / .001))
def bass(n):
    t = np.arange(int(.9 * SR)) / SR; f = hz(n); y = sum(np.sin(2 * np.pi * f * k * t * (1 + .004 * np.exp(-t / .03))) / k ** 1.5 * np.exp(-t * (2.6 + 2.2 * k)) for k in range(1, 9))
    return (y + lp(rng.standard_normal(len(t)), 700) * np.exp(-t / .012) * .5) * (1 - np.exp(-t / .004)) * np.minimum(1, (.9 - t) / .1)
def bowed(n, dur):
    t = np.arange(int(dur * SR)) / SR; y = np.zeros_like(t)
    for det in (-.003, .001, .0035):
        ph = 2 * np.pi * hz(n) * (1 + det) * t + .02 * hz(n) / 5 * np.sin(2 * np.pi * 5.1 * t + det * 900)
        for k in range(1, 10): y += np.sin(ph * k + k) / k / (1 + (hz(n) * k / 1500) ** 2)
    return y * np.sin(np.pi * t / dur) ** .7
def music():
    pz, mb, bs, bw = (new() for _ in range(4)); ends = [a[0] for a in ARC[1:]] + [SECS / beat]
    for (b0, prog, dp, dm, ba, pa), b1 in zip(ARC, ends):
        for q in range(int(np.ceil(b1 - b0))):
            at = (b0 + q) * beat; ch = CH[prog[(q // 4) % len(prog)]]; s = q % 4; left = b1 - b0 - q
            if q % 4 == 0:
                d = min(4, left) * beat + 1
                for v, n in enumerate(ch[1:4]): put(bw, at - .1, bowed(n + 12, d), pa * (.8, .7, .6)[v], (-.5, .1, .5)[v])
            for on, g in ((s in (0, 2), 1), (s == 3, .6)):
                if on: put(bs, at + (0 if g == 1 else beat / 2), bass(ch[0] if s != 2 else ch[0] + 7), ba * g)
            for e in range(4):                                           # pizzicato: 16ths with a skipping accent
                if e >= left * 4: break
                acc = (q * 4 + e) % 8 in (0, 3, 6)
                if rng.random() < dp * (1 if acc else .35): put(pz, at + e * beat / 4 + rng.uniform(0, .005), pizz(ch[1 + (q * 3 + e) % 4] + 12), (.95 if acc else .5), -.35 + .2 * (e % 2))
            if rng.random() < dm * .75:                                 # marimba: a flurry of 32nds that swells and dies like a wing passing
                r = 8 if rng.random() < dm * .7 else 4; top = ch[1 + int(rng.integers(0, 4))] + 24
                for e in range(r): put(mb, at + e * beat / 8, marimba(top + (0 if e % 2 else (7 if e % 4 == 2 else 0))), .25 + .5 * np.sin(np.pi * (e + 1) / (r + 1)), .5 - .1 * e)
    for v, n in enumerate((0, 12, 16, 19, 24)): put(pz, 84.6 * beat + v * .035, pizz(n + 12), .9, -.4 + .2 * v); put(mb, 84.6 * beat + v * .035, marimba(n + 24), .6, .4 - .2 * v)
    ir = cavern(2, 1.3, 5500, .012); mix = new()
    for x, lv, send, cut in ((pz, .04, .28, 8000), (mb, .03, .4, 9000), (bs, .034, .05, 1200), (bw, .02, .5, 3500)):
        x = lp(x, cut); x *= lv / rms(x[:LEN]); w = wet(x, ir); mix += x + send * w * rms(x) / rms(w)
    o = hp(mix[:LEN], 36); o = o - .35 * lp(hp(o, 1200, 1), 3800, 1)       # room for the narrator's consonants
    return fade(np.tanh(o / np.max(np.abs(o)) * 1.4) / np.tanh(1.4) * .85, .02, .6)
def noise(d): return rng.standard_normal(int(d * SR))
def whip():
    n = int(.6 * SR); t = np.arange(n) / SR; b = np.zeros((n, 2))
    for c in range(2): b[:, c] = lp(hp(noise(.6), 500), 4200) * np.exp(-((t - .13 - .02 * c) / .06) ** 2)
    u = np.arange(int(.2 * SR)) / SR; put(b, .24, np.sin(2 * np.pi * (80 + 60 * np.exp(-u / .012)) * u) * np.exp(-u / .04), .8); return fade(b, .01, .15)
def stamp():
    b = np.zeros((int(.7 * SR), 2)); u = np.arange(int(.35 * SR)) / SR
    put(b, .02, np.sin(2 * np.pi * np.cumsum(62 + 120 * np.exp(-u / .015)) / SR) * np.exp(-u / .07) + lp(noise(.35), 2200) * np.exp(-u / .02) * 1.1); return fade(b + .25 * wet(b, cavern(.8, .4, 3500)), .002, .3)
def flutter():
    """a hummingbird passes: soft air chopped at wingbeat speed, with the low hum that gives the bird its name"""
    n = int(1.6 * SR); t = np.arange(n) / SR; b = np.zeros((n, 2)); env = np.exp(-((t - .75) / .33) ** 2); chop = (.5 + .5 * np.sin(2 * np.pi * 80 * t)) ** 2; pan = np.clip((t - .75) / .6, -1, 1)
    x = (lp(hp(noise(1.6), 250), 2600) * chop + .5 * np.sin(2 * np.pi * 80 * t) + .35 * np.sin(2 * np.pi * 160 * t)) * env
    b[:, 0] = x * np.sqrt((1 - pan) / 2); b[:, 1] = x * np.sqrt((1 + pan) / 2); return fade(b, .05, .3)
def thump(f=52):
    u = np.arange(int(.22 * SR)) / SR; return np.sin(2 * np.pi * np.cumsum(f + 60 * np.exp(-u / .012)) / SR) * np.exp(-u / .045)
def heart():
    b = np.zeros((int(2.3 * SR), 2))
    for i in range(42): put(b, .02 + i / 21, thump(64), .35 + .65 * np.sin(np.pi * i / 42))      # 21 beats a second = 1,260 a minute
    return fade(b, .05, .3)
def powerdown():
    b = np.zeros((int(4.6 * SR), 2)); t, r = .05, 12.0
    while t < 2.6: put(b, t, thump(60), .8); t += 1 / r; r = max(1.2, r * .86)
    put(b, 3.4, thump(48), 1); return fade(b + .3 * wet(b, cavern(1.5, 1, 1800)), .02, .5)
if __name__ == "__main__":
    D = "public/audio/hummingbird/"
    if "sfx" not in sys.argv: save(D + "short_bg_music.mp3", music(), -21.5, True)
    for f, l in ((whip, -18), (stamp, -16), (flutter, -19), (heart, -20), (powerdown, -20)): save(D + f"sfx/{f.__name__}.wav", f(), l)
