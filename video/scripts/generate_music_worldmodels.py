#!/usr/bin/env python3
"""Original score + effects for "World Models & Spatial AI". Everything is synthesised here (no samples, no licences).
Run from video/:  python3 scripts/generate_music_worldmodels.py [sfx]
  public/audio/worldmodels/bg_music.mp3   warm modular-synth arpeggio, glass-bell harmonics, pulsing sub-bass, slow analog string pad
  public/audio/worldmodels/sfx/{fall,glitch,cube_lock,scan,portal,card}.wav
E Dorian (E F# G A B C# D): minor but bright, so it can be curious, driving or uneasy; it resolves to E major at the end.
The tempo and bar count match the film (96 bpm x 144 bars = 360 s); tails wrap round, so it also loops without a seam."""
import numpy as np
from generate_music import SR, cavern, fade, hp, lp, save, wet
# ── TOPIC ──
BPM, BARS, SEED = 96, 144, 3141
ROOT = 82.407                                   # E2
CH = {"i": (0, 7, 14, 15), "IV": (5, 9, 12, 19), "VII": (-2, 5, 9, 14), "III": (3, 10, 14, 19), "v": (-5, 2, 5, 10), "I": (0, 7, 14, 16)}
CURIOUS, DRIVE, UNEASY, HOPE = ("i", "IV", "III", "VII"), ("i", "VII", "IV", "v"), ("i", "v", "i", "III"), ("III", "VII", "i", "IV")
# (first bar, progression, arp density, filter brightness, sub pulse, pad, bells, tape wobble): follows the 12 scenes
ARC = [(0, CURIOUS, .55, .35, .35, .8, .5, 0), (16, CURIOUS, .7, .5, .6, .6, .6, 0), (27, UNEASY, .45, .3, .5, .8, .3, .5), (39, HOPE, .75, .5, .55, .7, .8, 0), (54, DRIVE, .85, .65, .7, .7, .8, 0), (66, HOPE, .6, .45, .5, 1, .9, 0),
       (79, DRIVE, .9, .6, .95, .6, .4, 0), (94, DRIVE, .95, .75, 1, .5, .35, 0), (103, HOPE, .8, .6, .7, .9, .7, 0), (114, UNEASY, .4, .25, .6, .9, .25, 1), (126, HOPE, .75, .6, .6, .9, .7, 0), (136, ("i", "IV"), .5, .45, .3, 1, .9, 0), (140, ("I", "I"), .3, .35, 0, 1, .9, 0)]
# ───────────
rng = np.random.default_rng(SEED); beat = 60 / BPM; LEN = int(BARS * 4 * beat * SR); TAIL = 12 * SR
hz = lambda n: ROOT * 2 ** (n / 12)
new = lambda: np.zeros((LEN + TAIL, 2), np.float32)
rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-9)
def put(b, at, m, g=1.0, pan=0.0):
    i = max(0, int(at * SR)); n = min(len(m), len(b) - i); a = (pan + 1) * np.pi / 4
    if n > 0: b[i:i + n, 0] += m[:n] * g * np.cos(a) * 1.414; b[i:i + n, 1] += m[:n] * g * np.sin(a) * 1.414
_c = {}
def pluck(n, br, wob=0.0):
    """modular voice: two saws into a resonant low-pass whose cutoff snaps open and closes again"""
    key = (n, round(br, 1), round(wob, 2))
    if key not in _c:
        t = np.arange(int(.7 * SR)) / SR; f = hz(n) * 2 ** (wob / 12); fc = 220 + (500 + 3400 * key[1]) * np.exp(-t / .09); y = np.zeros_like(t)
        for k in range(1, int(min(28, 7000 / f)) + 1):
            r = f * k / fc; y += (np.sin(2 * np.pi * f * k * t) + np.sin(2 * np.pi * f * 1.0035 * k * t + k)) / k * (1 / (1 + r ** 4) + .9 * np.exp(-((r - 1) / .22) ** 2))
        _c[key] = y * np.exp(-t / .2) * (1 - np.exp(-t / .003)) * np.minimum(1, (.7 - t) / .05) * .4
    return _c[key]
def bell(f, dur=4.5):
    """glass bell: frequency modulation at an inharmonic ratio, the upper partials dying first"""
    t = np.arange(int(dur * SR)) / SR
    return (np.sin(2 * np.pi * f * t + 1.5 * np.exp(-t / .35) * np.sin(2 * np.pi * f * 3.53 * t)) + .3 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / .5)) * np.exp(-t / 1.2) * (1 - np.exp(-t / .004)) * np.minimum(1, (dur - t) / .4)
def pad(n, dur, wob):
    t = np.arange(int(dur * SR)) / SR; y = np.zeros_like(t); drift = wob * .35 * np.sin(2 * np.pi * t / dur * 1.5) / 12   # the drift scene slowly slides off pitch
    for det in (-.0045, -.0012, .0016, .004):
        ph = 2 * np.pi * np.cumsum(hz(n) * (1 + det) * 2 ** drift) / SR + rng.uniform(0, 6.28)
        for k in range(1, 12):
            if hz(n) * k > 2200: break
            y += np.sin(ph * k) / k / (1 + (hz(n) * k / 620) ** 2)
    return y * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** .9 / 4
def sub(n, dur=.55):
    t = np.arange(int(dur * SR)) / SR; f = hz(n) / 2
    return np.sin(2 * np.pi * np.cumsum(f * (1 + .5 * np.exp(-t / .018))) / SR) * (1 - np.exp(-t / .008)) * np.exp(-t / .22) * np.minimum(1, (dur - t) / .06)

def music():
    arp, bel, pd, sb = (new() for _ in range(4)); ORDER = (0, 2, 1, 3, 2, 0, 3, 1)
    for bar in range(BARS):
        i0, prog, dens, br, pu, pa, be, wob = [a for a in ARC if a[0] <= bar][-1]; ch = CH[prog[((bar - i0) // 2) % len(prog)]]; b0 = bar * 4 * beat; last = bar >= BARS - 2
        if (bar - i0) % 2 == 0:
            n = min(2, min([a[0] for a in ARC if a[0] > bar] + [BARS]) - bar)
            for v, s in enumerate((ch[0], *ch[1:], ch[1] + 12)): put(pd, b0 - .3, pad(s, n * 4 * beat + 2.2, wob), pa * (1, .7, .55, .5, .28)[v], (0, -.4, .4, -.65, .65)[v])
        for st in range(16):                                                                      # 3+3+4+3+3 accents make the pattern roll instead of march
            acc = st in (0, 3, 6, 10, 13)
            if last or rng.random() > dens * (1 if acc else .62): continue
            n = ch[ORDER[(st + bar * 3) % 8]] + 12 + (12 if st % 8 in (5, 7) else 0); lvl = (.85 if acc else .5) * rng.uniform(.85, 1.1); at = b0 + st * beat / 4 + rng.uniform(0, .006); pan = .45 * np.sin(bar * .7 + st)
            m = pluck(n, br * (.8 + .3 * np.sin(2 * np.pi * bar / 16)) + (.15 if acc else 0), wob * rng.uniform(-.25, .25))
            put(arp, at, m, lvl, pan)
            for e, g in ((1, .34), (2, .18), (3, .09)): put(arp, at + e * .75 * beat, m, lvl * g, .8 * (-1) ** (e + st))        # dotted-eighth ping-pong echo
        if rng.random() < be and not (bar % 2 and rng.random() < .6):
            for r in range(int(rng.integers(1, 4))): put(bel, b0 + (r * 1.5 + rng.choice((0, .5))) * beat, bell(hz(ch[(r + bar) % 4] + 36 - (12 if ch[(r + bar) % 4] > 12 else 0))), .8 - .2 * r, rng.uniform(-.75, .75))
        if pu and not last:
            for q, g in ((0, 1), (.75, .45), (1.5, .65), (2.5, .85), (3.25, .4)): put(sb, b0 + q * beat, sub(ch[0] if ch[0] >= 0 else ch[0] + 12), pu * g)
    ir = cavern(4, 3, 5200, .02); mix = new()
    for x, lv, send, cut in ((arp, .042, .35, 6500), (bel, .026, .75, 9000), (pd, .05, .4, 2600), (sb, .034, .03, 300)):
        x = lp(x, cut); x *= lv / rms(x[:LEN]); w = wet(x, ir); mix += x + send * w * rms(x) / rms(w)
    o = mix[:LEN].copy(); o[:TAIL] += mix[LEN:]; o = hp(o, 32); o = o - .45 * lp(hp(o, 1100, 1), 3800, 1)      # leave room for the narrator's consonants
    return np.tanh(o / np.max(np.abs(o)) * 1.2) / np.tanh(1.2) * .8

def noise(d): return rng.standard_normal(int(d * SR))
def fall():
    """an object tips, whistles down and lands: a sinking tone, then a soft thud with two bounces"""
    b = np.zeros((int(2.2 * SR), 2)); t = np.arange(int(.62 * SR)) / SR
    put(b, .02, np.sin(2 * np.pi * np.cumsum(760 * np.exp(-t * 1.7)) / SR) * np.sin(np.pi * t / .62) ** 1.4 * .28)
    for at, g in ((.62, 1), (.95, .4), (1.14, .18)):
        u = np.arange(int(.4 * SR)) / SR; put(b, at, (np.sin(2 * np.pi * np.cumsum(58 + 90 * np.exp(-u / .02)) / SR) * np.exp(-u / .09) + lp(noise(.4), 1600) * np.exp(-u / .018) * 1.2), g)
    return fade(b + .25 * wet(b, cavern(1.4, .8, 3500)), .003, .5)
def glitch():
    b = np.zeros((int(1.1 * SR), 2)); t = .02
    while t < .75:
        d = rng.uniform(.02, .07); u = np.arange(int(d * SR)) / SR; f = rng.choice([180, 310, 620, 940, 1400]); x = np.sign(np.sin(2 * np.pi * f * u)) * .35 + lp(noise(d), 3000) * .5
        put(b, t, lp(x[:len(u)], 4200) * np.sin(np.pi * u / d) ** .3, rng.uniform(.3, .9), rng.uniform(-.8, .8)); t += d + rng.exponential(.045)
    return fade(b + .2 * wet(b, cavern(.8, .5, 4000)), .003, .25)
def cube_lock():
    """scattered points click together into one bright chord"""
    b = np.zeros((int(3.4 * SR), 2)); t = .04
    while t < 1.0: put(b, t, bell(hz(rng.choice([36, 39, 43, 46, 48])), .5), .1 + .2 * t, rng.uniform(-.9, .9)); t += rng.uniform(.04, .15) * (1.2 - t)
    for n in (24, 31, 38, 39): put(b, 1.05, bell(hz(n), 2.2), .5, rng.uniform(-.4, .4))
    return fade(b + .5 * wet(b, cavern(3, 2, 7000)), .005, 1)
def scan():
    b = np.zeros((int(2.6 * SR), 2))
    for i in range(3):
        t = np.arange(int(.5 * SR)) / SR; put(b, .05 + i * .55, np.sin(2 * np.pi * np.cumsum(560 + 260 * i + 420 * t) / SR) * np.exp(-t / .13) * (1 - np.exp(-t / .006)), .6, (-.6, 0, .6)[i])
    return fade(b + .6 * wet(b, cavern(2, 1.2, 5000)), .005, .8)
def portal():
    n = int(3 * SR); t = np.arange(n) / SR; b = np.zeros((n, 2)); env = np.exp(-((t - 1.25) / .55) ** 2)
    for c in range(2): b[:, c] = sum(lp(hp(noise(3), lo), lo * 2.2) * np.exp(-((t - at) / .4) ** 2) for lo, at in ((300, .7), (700, 1.1), (1500, 1.5))) + .35 * np.sin(2 * np.pi * np.cumsum(110 + 220 * np.clip(t / 2, 0, 1) ** 2 + c) / SR) * env
    return fade(b + .5 * wet(b, cavern(2.5, 1.6, 5000)), .2, 1)
def card():
    n = int(.7 * SR); t = np.arange(n) / SR; b = np.zeros((n, 2))
    for c in range(2): b[:, c] = lp(hp(noise(.7), 350), 3200) * np.exp(-((t - .16) / .08) ** 2)
    u = np.arange(int(.25 * SR)) / SR; put(b, .27, np.sin(2 * np.pi * (72 + 60 * np.exp(-u / .015)) * u) * np.exp(-u / .05), .9)
    return fade(b, .01, .2)
if __name__ == "__main__":
    import sys
    D = "public/audio/worldmodels/"
    if "sfx" not in sys.argv: save(D + "bg_music.mp3", music(), -21, True)
    for f, l in ((fall, -19), (glitch, -21), (cube_lock, -19), (scan, -21), (portal, -20), (card, -17)): save(D + f"sfx/{f.__name__}.wav", f(), l)
