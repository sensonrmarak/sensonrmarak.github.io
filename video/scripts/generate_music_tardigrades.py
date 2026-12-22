#!/usr/bin/env python3
"""Original score + effects for "Tardigrades". Everything is synthesised here (no samples, no licences).
Run from video/:  python3 scripts/generate_music_tardigrades.py
  public/audio/tardigrades/bg_music.mp3   kalimba + marimba droplets, deep analog pad, soft curious pulse, sonar pings
  public/audio/tardigrades/sfx/{droplet,glass_freeze,space_hum,geiger,print_slide}.wav
Ab Lydian (Ab Bb C D Eb F G): the raised 4th gives wonder; the middle turns to F minor for deep sea and space.
Tails wrap round to the start, so the track loops without a seam."""
import numpy as np
from generate_music import SR, cavern, drop, fade, hp, lp, paper_slide, save, wet
# ── TOPIC ──
BPM, BARS, SEED = 72, 108, 2007                 # 108 bars at 72 bpm = 360 s; the film is 5:52
ROOT = 103.826                                  # Ab2
CH = {"I": (0, 7, 14, 16), "II": (0, 14, 18, 21), "vi": (-3, 4, 12, 16), "V": (-5, 7, 11, 14), "iii": (4, 11, 14, 19), "ii": (2, 9, 14, 17), "vi9": (-3, 7, 12, 23)}
WONDER, DEEP, HOPE = ("I", "II", "vi", "V"), ("vi", "ii", "vi9", "iii"), ("I", "V", "ii", "II")
# (first bar, progression, droplet density, pulse, pad, sonar): follows the 12 scenes
ARC = [(0, WONDER, .5, 0, .7, 0), (4, WONDER, .8, .45, .7, 0), (17, DEEP, .55, .3, .9, 0), (25, WONDER, .85, .5, .8, 0), (34, DEEP, .65, .8, .9, .5), (43, DEEP, .4, .5, 1, 1), (53, DEEP, .7, .85, .9, .3),
       (63, WONDER, .7, .7, 1, .3), (72, HOPE, .9, .8, .8, 0), (82, HOPE, .85, .7, .9, .3), (91, DEEP, .45, .35, .8, 0), (99, HOPE, .7, .3, 1, 0), (104, ("I", "I"), .3, 0, 1, 0)]
# ───────────
rng = np.random.default_rng(SEED); beat = 60 / BPM; LEN = int(BARS * 4 * beat * SR); TAIL = 12 * SR
hz = lambda n: ROOT * 2 ** (n / 12)
new = lambda: np.zeros((LEN + TAIL, 2), np.float32)
rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-9)
def put(b, at, m, g=1.0, pan=0.0):
    i = max(0, int(at * SR)); n = min(len(m), len(b) - i); a = (pan + 1) * np.pi / 4
    if n > 0: b[i:i + n, 0] += m[:n] * g * np.cos(a) * 1.414; b[i:i + n, 1] += m[:n] * g * np.sin(a) * 1.414
def bar_of(form, dur, parts, click, cf):
    t = np.arange(int(dur * SR)) / SR; y = sum(a * np.sin(2 * np.pi * form * r * t + rng.uniform(0, 6.28)) * np.exp(-t / d) for r, a, d in parts if form * r < 12000)
    y = y + lp(rng.standard_normal(len(t)), cf) * np.exp(-t / .005) * click
    return y * (1 - np.exp(-t / .002)) * np.minimum(1, (dur - t) / .3)
kalimba = lambda f: bar_of(f, 2.6, ((1, 1, .75), (2.0, .16, .4), (5.42, .16, .12), (8.9, .05, .05)), .25, 3200)       # plucked steel tine
marimba = lambda f: bar_of(f, 1.6, ((1, 1, .38), (3.98, .28, .09), (9.6, .08, .03)), .3, 1500)                        # rosewood bar, soft mallet
def pad(n, dur):
    """warm analog voice: detuned saws through a filter that opens and closes like slow breathing"""
    t = np.arange(int(dur * SR)) / SR; f = hz(n); y = np.zeros_like(t); br = .5 - .5 * np.cos(2 * np.pi * t / dur)
    for det in (-.0042, -.0013, .0015, .0038):
        ph = rng.uniform(0, 6.28)
        for k in range(1, 15):
            if f * k > 2600: break
            y += np.sin(2 * np.pi * f * (1 + det) * k * t + ph * k) / k / (1 + (f * k / (260 + 620 * br)) ** 2)
    return y * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.1 / 4
def heart(f0=50, dk=.2):
    t = np.arange(int(.8 * SR)) / SR; return np.sin(2 * np.pi * np.cumsum(f0 + 34 * np.exp(-t / .035)) / SR) * np.exp(-t / dk) * (1 - np.exp(-t / .006))
def tick():
    t = np.arange(int(.09 * SR)) / SR; return hp(lp(rng.standard_normal(len(t)), 5200), 2200) * np.exp(-t / .016) * (1 - np.exp(-t / .002))
def ping(f):
    t = np.arange(int(3.5 * SR)) / SR; return np.sin(2 * np.pi * f * t + .6 * np.sin(2 * np.pi * 3.1 * t)) * np.exp(-t / .8) * (1 - np.exp(-t / .02))

def music():
    kal, mar, pd, pul, son = (new() for _ in range(5)); OST = (0, 3, 6, 8, 11, 14)             # 3-3-2 droplet pattern in 16ths
    for bar in range(BARS):
        i0, prog, dens, pu, pa, so = [a for a in ARC if a[0] <= bar][-1]; ch = CH[prog[((bar - i0) // 2) % len(prog)]]; b0 = bar * 4 * beat; last = bar >= BARS - 2
        if (bar - i0) % 2 == 0:
            n = min(2, min([a[0] for a in ARC if a[0] > bar] + [BARS]) - bar)
            for v, s in enumerate((ch[0] - 12, *ch)): put(pd, b0 - .4, pad(s, n * 4 * beat + 2.6), pa * (1.1, .8, .55, .4, .3)[v], (0, -.2, .45, -.55, .6)[v])
        for j, st in enumerate(OST):                                                           # kalimba: rippling chord tones
            if not last and rng.random() < dens * (.95 if j % 3 == 0 else .68):
                put(kal, b0 + st * beat / 4 + rng.uniform(-.008, .014), kalimba(hz(ch[(j * 2 + bar) % 4] + 24 + (12 if rng.random() < .16 else 0))), rng.uniform(.4, .85), rng.uniform(-.6, .6))
        if bar % 4 in (1, 2) and rng.random() < dens + .15 and not last:                       # marimba: a short curious question, then its answer
            sc = np.array([0, 2, 4, 6, 7, 9, 11, 12, 14, 16, 18, 19]); p = int(rng.integers(3, 8)); up = 1 if bar % 4 == 1 else -1
            for r, (q, d) in enumerate(((0, 0), (.5, 1), (1, 2), (2, 1), (2.75, 3))): put(mar, b0 + q * beat + rng.uniform(-.01, .012), marimba(hz(sc[np.clip(p + up * d, 0, 11)] + 12)), .85 - .09 * r, .25 * up)
        if pu and not last:
            put(pul, b0, heart(), pu); put(pul, b0 + .75 * beat, heart(46, .14), pu * .55); put(pul, b0 + 2.5 * beat, heart(), pu * .6)
            for e in range(8): put(pul, b0 + e * beat / 2, tick(), pu * (.035 if e % 2 else .015), .5 * (-1) ** e)
        if so and bar % 3 == 0: put(son, b0 + beat, ping(hz(31)), so, rng.uniform(-.7, .7)); put(son, b0 + beat * 1.75, ping(hz(31)), so * .3, rng.uniform(-.7, .7))
    ir = cavern(4.5, 3.4, 4200, .02); mix = new()
    for x, lv, send, cut in ((kal, .046, .55, 6500), (mar, .04, .4, 4200), (pd, .05, .35, 2400), (pul, .03, .12, 6000), (son, .014, 1, 3000)):
        x = lp(x, cut); x *= lv / rms(x[:LEN]); w = wet(x, ir); mix += x + send * w * rms(x) / rms(w)
    o = mix[:LEN].copy(); o[:TAIL] += mix[LEN:]; o = hp(o, 34); o = o - .45 * lp(hp(o, 1100, 1), 3800, 1)      # leave room for the narrator's consonants
    return np.tanh(o / np.max(np.abs(o)) * 1.2) / np.tanh(1.2) * .8

def droplet():
    b = np.zeros((int(3.2 * SR), 2))
    for at, f, g, p in ((.03, 700, 1, 0), (.17, 980, .45, .3), (.9, 860, .3, -.4)): put(b, at, drop(f), g, p)
    return fade(b + .7 * wet(b, cavern(3, 2, 5000)), .003, .8)
def glass_freeze():
    """tiny crystals locking together, quicker and quicker, into one held chord"""
    b = np.zeros((int(4.2 * SR), 2)); t = 0.05
    while t < 2.2: put(b, t, kalimba(hz(rng.choice([36, 40, 43, 47, 48, 52]))), .12 + .2 * t, rng.uniform(-.9, .9)); t += rng.uniform(.05, .22) * (1 - t / 3)
    for n in (36, 40, 43, 50): put(b, 2.25, kalimba(hz(n)), .55, rng.uniform(-.5, .5))
    return fade(b + .8 * wet(b, cavern(4, 3, 7000)), .01, 1.2)
def space_hum():
    n = int(9 * SR); t = np.arange(n) / SR; b = np.zeros((n, 2))
    for c in range(2): b[:, c] = lp(rng.standard_normal(n), 130, 3) * 6 * (.7 + .3 * np.sin(.9 * t + c)) + hp(lp(rng.standard_normal(n), 900), 300) * .12 + .22 * np.sin(2 * np.pi * (58 + c * .4) * t)
    return fade(b, 2, 2.6)
def geiger():
    b = np.zeros((int(5 * SR), 2)); t = .05
    while t < 4.6: put(b, t, tick(), rng.uniform(.5, 1), rng.uniform(-.3, .3)); t += rng.exponential(.035 + .16 * abs(t - 2) / 2.6) + .006
    return fade(b + .25 * wet(b, cavern(1.2, .6, 4000)), .01, .8)
if __name__ == "__main__":
    import sys
    D = "public/audio/tardigrades/"
    if "sfx" not in sys.argv: save(D + "bg_music.mp3", music(), -21, True)
    for f, l in ((droplet, -18), (glass_freeze, -19), (space_hum, -24), (geiger, -22), (paper_slide, -16)): save(D + f"sfx/{'print_slide' if f is paper_slide else f.__name__}.wav", f(), l)
