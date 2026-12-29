#!/usr/bin/env python3
"""Original score + effects for "Why Planes Avoid Tibet". Synthesised from scratch, shared with no other film.
Run from video/:  python3 scripts/generate_music_tibet.py [sfx]
  public/audio/tibet/bg_music.mp3   high-altitude score: singing bowls, long-horn drone, plucked mountain lute, frame drum and a soft radar pulse, D yo-pentatonic
  public/audio/tibet/sfx/{whoosh,ping,alarm,rush,tick,thud,shake,ice}.wav
80 bpm, 4/4 x 40 bars = 120 s, tails wrapped so it loops without a seam."""
import os, sys, numpy as np
from generate_music import SR, cavern, fade, hp, lp, save, wet
# ── TOPIC ──
BPM, BARS, SEED, ROOT = 80, 40, 8848, 73.416              # D2
SCALE = (0, 2, 5, 7, 9)                                    # D E G A B
# per 8 bars: bowls, horn, lute, drum, radar pulse, wind
ARC = [(.9, .5, .2, .2, .5, .9), (.6, .7, .9, .7, .8, .5), (1, 1, .3, .4, .4, 1), (.6, .7, 1, .9, .9, .5), (1, .9, .6, .5, .6, .8)]
DRONE = (0, 0, -5, 0, 2, -5, -3, 0)                        # one per two bars
PHR = (((0, 10), (.75, 12), (1.5, 11), (2, 10), (3, 8)), ((0, 13), (1, 12), (1.5, 10), (2.5, 11)), ((.5, 8), (1, 10), (1.5, 11), (2, 12), (3, 13)), ((0, 12), (.5, 11), (1, 10), (2, 7)))
# ───────────
rng = np.random.default_rng(SEED); beat = 60 / BPM; LEN = int(BARS * 4 * beat * SR); TAIL = 9 * SR
hz = lambda n: ROOT * 2 ** (n / 12); deg = lambda d: SCALE[d % 5] + 12 * (d // 5)
T = lambda d: np.arange(int(d * SR)) / SR; rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-9)
noise = lambda d: rng.standard_normal(int(d * SR)); new = lambda n=None: np.zeros((n or LEN + TAIL, 2))
def put(b, at, m, g=1.0, pan=0.0):
    i = max(0, int(at * SR)); n = min(len(m), len(b) - i); a = (pan + 1) * np.pi / 4
    if n > 0: b[i:i + n, 0] += m[:n] * g * np.cos(a) * 1.414; b[i:i + n, 1] += m[:n] * g * np.sin(a) * 1.414
def bowl(n, d=8.):
    """struck bronze bowl: inharmonic partials, each split into a slowly beating pair"""
    t = T(d); f = hz(n); return sum(g * (np.sin(2 * np.pi * f * r * t) + np.sin(2 * np.pi * (f * r + b) * t)) * np.exp(-t / q) for r, g, b, q in ((1, 1, .7, 3.6), (2.71, .5, 1.1, 2), (5.15, .2, 1.9, .9), (8.2, .07, 2.6, .35))) * (1 - np.exp(-t / .006)) * np.minimum(1, (d - t) / 1.5)
def horn(n, d):
    """long horn: low reedy drone that swells and breathes"""
    t = T(d); f = hz(n) * (1 + .003 * np.sin(2 * np.pi * .23 * t)); ph = 2 * np.pi * np.cumsum(f) / SR; br = .75 + .25 * np.sin(2 * np.pi * .31 * t + n); return sum(np.sin(k * ph) / k ** (1.5 - .35 * br) for k in range(1, 12)) * np.minimum(1, t / 1.4) * np.minimum(1, (d - t) / 1.4) * br
def lute(n): t = T(1.6); f = hz(n); return sum(np.sin(2 * np.pi * f * k * (1 + .0003 * k * k) * t) * abs(np.sin(np.pi * k * .18)) / k * np.exp(-t * (2.4 + 1.5 * k)) for k in range(1, 14)) + hp(lp(noise(1.6), 3500), 900) * np.exp(-t / .004) * .25
def drum(): t = T(.8); return np.sin(2 * np.pi * np.cumsum(62 + 46 * np.exp(-t / .03)) / SR) * np.exp(-t / .2) + lp(noise(.8), 700) * np.exp(-t / .03) * .5
def blip(n): t = T(.5); return np.sin(2 * np.pi * hz(n) * t) * np.exp(-t / .07) * (1 - np.exp(-t / .002))
def music():
    bw, hn, lu, dr, rd, wn = (new() for _ in range(6)); C = {}
    def note(fn, *a):
        if (fn, a) not in C: C[fn, a] = fn(*a)
        return C[fn, a]
    for b in range(BARS):
        w, h, l, d, r, _ = ARC[b // 8]; at = b * 4 * beat; root = DRONE[b // 2 % 8]
        if b % 2 == 0: put(hn, at, note(horn, root, 8 * beat + 1.2), h); put(hn, at, note(horn, root + 7, 8 * beat + 1.2), .35 * h, .3)
        if b % 2 == 0: put(bw, at, note(bowl, root + 24), w, -.4)
        if b % 4 == 1: put(bw, at + 2 * beat, note(bowl, deg(12 + b % 3)), .55 * w, .45)
        if b % 8 == 7: put(bw, at + 2 * beat, note(bowl, 48, 5.), .3 * w, .1)
        if rng.random() < l:
            for q, n in PHR[(b + b // 4) % 4]: put(lu, at + q * beat + rng.normal(0, .006), note(lute, deg(n)), rng.uniform(.65, 1) * l, .25)
        if d > .1:
            for q, g in ((0, 1), (2.5, .45), (3, .7)):
                if rng.random() < d + .1: put(dr, at + q * beat, note(drum), g * d, -.1)
        for q in range(8): put(rd, at + q * beat / 2, note(blip, 36 if q % 4 else 43), r * (1 if q % 4 == 0 else .42), .6 * np.sin(q * 1.3 + b))
    n = noise((LEN + TAIL) / SR); tt = np.arange(LEN + TAIL) / SR; cyc = lambda k, p: .55 + .45 * np.sin(2 * np.pi * k * tt * SR / LEN + p); av = np.interp(tt * SR / LEN * 5 % 5, np.arange(6), [a[5] for a in ARC] + [ARC[0][5]])
    for c in range(2): wn[:, c] = lp(hp(np.roll(n, c * 9000), 260), 900) * cyc(7, c * 1.4) * av
    ir = cavern(3.6, 1.8, 6000, .02); mix = new()
    for x, lv, send, cut in ((bw, .034, .5, 7000), (hn, .036, .3, 900), (lu, .024, .35, 5000), (dr, .02, .3, 1500), (rd, .008, .45, 5000), (wn, .009, .2, 1400)):
        x = lp(x, cut); x *= lv / rms(x[:LEN]); w = wet(x, ir); mix += x + send * w * rms(x) / rms(w)
    o = mix[:LEN].copy(); o[:TAIL] += mix[LEN:LEN + TAIL]
    o = np.vstack([o, o, o]); o = hp(o, 34); o = (o - .4 * lp(hp(o, 1100, 1), 3800, 1))[LEN:2 * LEN]   # room for the voice
    return np.tanh(o / np.max(np.abs(o)) * 1.3) / np.tanh(1.3) * .85
def whoosh():
    t = T(.6); b = new(len(t))
    for c in range(2): b[:, c] = lp(hp(noise(.6), 300), 2600) * np.exp(-((t - .19 - .04 * c) / .08) ** 2)
    return fade(b, .01, .15)
def ping(): b = new(int(2.4 * SR)); t = T(2.2); [put(b, .01 + i * .42, np.sin(2 * np.pi * 1174.7 * t) * np.exp(-t / .22) * (1 - np.exp(-t / .003)), .5 ** i, (-1) ** i * .3) for i in range(4)]; return fade(b, .001, .5)
def alarm(): b = new(int(1.5 * SR)); t = T(.34); [put(b, .02 + i * .42, (np.sin(2 * np.pi * 587 * t) + .5 * np.sin(2 * np.pi * 740 * t)) * np.sin(np.pi * t / .34) ** .4, 1) for i in range(3)]; return fade(lp(b, 2400), .005, .2)
def rush():
    t = T(2.6); b = new(len(t))
    for c in range(2): n = noise(2.6); u = np.minimum(1, t / 1.8); b[:, c] = (lp(hp(n, 250), 900) * (1 - u) + lp(hp(n, 900), 3200) * u) * np.sin(np.pi * t / 2.6) ** 1.4 * (1 + .25 * np.sin(2 * np.pi * 5 * t + c))
    return fade(b, .05, .5)
def tick(): b = new(int(3 * SR)); t = T(.06); [put(b, .01 + i * .25, (np.sin(2 * np.pi * (2300 if i % 2 else 1800) * t) + lp(noise(.06), 5000) * .4) * np.exp(-t / .006), 1 if i % 2 == 0 else .7, .2 * (-1) ** i) for i in range(11)]; return fade(b, .001, .2)
def thud(): b = new(int(SR)); put(b, .01, drum(), 1); put(b, .012, lp(noise(.3), 1200) * np.exp(-T(.3) / .02), .5); return fade(b, .001, .3)
def shake(): b = new(int(2.6 * SR)); [put(b, .02 + i * .11 + rng.uniform(0, .03), lp(hp(noise(.09), 180), 1100) * np.exp(-T(.09) / .02), rng.uniform(.4, 1) * np.sin(np.pi * i / 22) , rng.uniform(-.5, .5)) for i in range(1, 22)]; return fade(b, .01, .3)
def ice(): b = new(int(1.8 * SR)); [put(b, .02 + i * .07 + rng.uniform(0, .04), np.sin(2 * np.pi * f * T(.7)) * np.exp(-T(.7) / .12), .8 / (1 + i * .15), rng.uniform(-.6, .6)) for i, f in enumerate(rng.uniform(2200, 5200, 12))]; return fade(b, .001, .4)
if __name__ == "__main__":
    D = "public/audio/tibet/"; os.makedirs(D + "sfx", exist_ok=True)
    if "sfx" not in sys.argv: save(D + "bg_music.mp3", music(), -23.5, True)
    for f, l in ((whoosh, -26), (ping, -26), (alarm, -28), (rush, -27), (tick, -27), (thud, -24), (shake, -26), (ice, -28)): save(D + f"sfx/{f.__name__}.wav", f(), l)
