#!/usr/bin/env python3
"""Original score + effects for "India's Thorium Gamble". Everything is synthesised here (no samples, no licences).
Run from video/:  python3 scripts/generate_music_thorium.py [sfx]
  public/audio/thorium/bg_music.mp3   low tanpura drone, santoor and marimba plucks in raga Hamsadhwani (S R G P N on D), a soft analogue pulse
  public/audio/thorium/sfx/{card,surge,neutron,relay,drain,stamp,pin,wave}.wav
80 bpm x 40 bars = 120 s; tails wrap round, so three passes cover the film without a seam."""
import sys, numpy as np
from generate_music import SR, cavern, fade, hp, lp, save, wet
# ── TOPIC ──
BPM, BARS, SEED, ROOT = 80, 40, 1954, 73.416            # D2
SCALE = (0, 2, 4, 7, 11)
# per 8 bars: santoor density, marimba, pulse, bass, sparkle
ARC = [(.45, 0, .35, .5, .2), (.6, .5, .8, .8, .4), (.4, .8, 1, 1, .6), (.75, .2, .3, .5, 1), (.55, .7, .9, .9, .5)]
BASS = (0, 0, 7, 7, -1, -1, 4, 2)                        # one root per bar, drone tones stay above
# ───────────
rng = np.random.default_rng(SEED); beat = 60 / BPM; LEN = int(BARS * 4 * beat * SR); TAIL = 6 * SR
hz = lambda n: ROOT * 2 ** (n / 12); deg = lambda d: SCALE[d % 5] + 12 * (d // 5)
T = lambda d: np.arange(int(d * SR)) / SR; rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-9)
def noise(d): return rng.standard_normal(int(d * SR))
def new(n=None): return np.zeros((n or LEN + TAIL, 2))
def put(b, at, m, g=1.0, pan=0.0):
    i = max(0, int(at * SR)); n = min(len(m), len(b) - i); a = (pan + 1) * np.pi / 4
    if n > 0: b[i:i + n, 0] += m[:n] * g * np.cos(a) * 1.414; b[i:i + n, 1] += m[:n] * g * np.sin(a) * 1.414
def tanpura(n):
    """one string: the jawari bridge makes the overtones bloom upward after the pluck"""
    t = T(5.5); f = hz(n); y = np.zeros(len(t))
    for k in range(1, 22): y += np.sin(2 * np.pi * f * k * t * (1 + .00004 * k * k) + k * k) / k ** .75 * np.exp(-t / (2.4 - .06 * k)) * (.25 + np.exp(-((t - .05 - .055 * k) / (.35 + .02 * k)) ** 2))
    return y * (1 - np.exp(-t / .012)) * np.minimum(1, (5.5 - t) / .6)
def santoor(n):
    t = T(2.2); f = hz(n); return sum(np.sin(2 * np.pi * f * (1 + d) * k * t * (1 + .0003 * k * k)) / k ** 1.1 * np.exp(-t * (1.6 + k * .9)) for d in (-.0012, .0011) for k in range(1, 9)) * (1 - np.exp(-t / .0012)) + hp(noise(2.2), 2500) * np.exp(-t / .004) * .25
def marimba(n):
    t = T(.9); f = hz(n); return (np.sin(2 * np.pi * f * t) * np.exp(-t / .22) + .3 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t / .06) + .1 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t / .02)) * (1 - np.exp(-t / .002))
def pulse(n):
    t = T(.34); f = hz(n); return sum(np.sin(2 * np.pi * f * (1 + d) * k * t) / k / (1 + (f * k / (300 + 900 * np.exp(-t / .07))) ** 2) for d in (-.003, .003) for k in range(1, 12)) * (1 - np.exp(-t / .006)) * np.exp(-t / .13) * np.minimum(1, (.34 - t) / .04)
def bass(n, d):
    t = T(d); f = hz(n - 12) if n > 4 else hz(n); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)) * (1 - np.exp(-t / .03)) * np.exp(-t / 1.6) * np.minimum(1, (d - t) / .2)
def music():
    tp, sa, ma, pu, ba, sp = (new() for _ in range(6)); C = {}
    def note(fn, n):
        if (fn, n) not in C: C[fn, n] = fn(n)
        return C[fn, n]
    motif = [(0, 5), (.75, 6), (1.5, 7), (2.5, 8), (3, 7)], [(0, 8), (1, 9), (1.5, 8), (2.5, 6), (3.25, 5)], [(0, 7), (.5, 8), (1, 10), (2, 9), (3, 8)], [(0, 6), (1.5, 5), (2, 3), (3, 4)]
    for b in range(BARS):
        s, m, p, bs, gl = ARC[b // 8]; at = b * 4 * beat; r = BASS[b % 8]
        for i, (q, n) in enumerate(((0, 7), (1, 12), (2, 12), (3, 0))): put(tp, at + q * beat, note(tanpura, n), (1, .8, .75, 1.1)[i], (-.3, .25, .35, -.1)[i])
        put(ba, at, bass(r, 3 * beat), bs); put(ba, at + 2.5 * beat, bass(r, 1.4 * beat), bs * .5)
        for q, d in motif[(b + b // 8) % 4]:
            if rng.random() < s + .25: put(sa, at + q * beat, note(santoor, deg(d) + 12), rng.uniform(.7, 1), .35 * np.sin(b + q))
            if rng.random() < s * .3: put(sa, at + (q + .125) * beat, note(santoor, deg(d) + 12), .35, -.35)
        for e in range(8):
            if rng.random() < p * (1 if e % 2 == 0 else .7): put(pu, at + e * beat / 2, note(pulse, deg((0, 3, 5, 3, 4, 3, 5, 6)[e])), .9 if e % 4 == 0 else .55, .5 * (-1) ** e)
        for k in range(16):
            if k in (0, 3, 6, 10, 12) and rng.random() < m: put(ma, at + k * beat / 4, note(marimba, deg((5, 7, 8, 7, 6)[(k + b) % 5]) + 12), .8, .4 * np.cos(k))
        if rng.random() < gl: put(sp, at + rng.integers(0, 6) * beat / 2, note(santoor, deg(int(rng.integers(12, 17))) + 12), .6, rng.uniform(-.8, .8))
    ir = cavern(2.8, 1.6, 5200, .02); mix = new()
    for x, lv, send, cut in ((tp, .034, .25, 3800), (sa, .03, .45, 7500), (ma, .02, .3, 6000), (pu, .017, .25, 3000), (ba, .032, .05, 700), (sp, .008, .9, 9000)):
        x = lp(x, cut); x *= lv / rms(x[:LEN]); w = wet(x, ir); mix += x + send * w * rms(x) / rms(w)
    o = mix[:LEN].copy(); o[:TAIL] += mix[LEN:LEN + TAIL]                  # wrap the tails: seamless loop
    o = np.vstack([o, o, o]); o = hp(o, 32); o = (o - .35 * lp(hp(o, 1200, 1), 3800, 1))[LEN:2 * LEN]
    return np.tanh(o / np.max(np.abs(o)) * 1.3) / np.tanh(1.3) * .85
def boom(f, d, k): t = T(d); return np.sin(2 * np.pi * np.cumsum(f + 140 * np.exp(-t / .012)) / SR) * np.exp(-t / k)
def card():
    b = new(int(.55 * SR)); t = T(.55)
    for c in range(2): b[:, c] = lp(hp(noise(.55), 500), 4200) * np.exp(-((t - .13 - .02 * c) / .06) ** 2)
    put(b, .24, boom(80, .2, .04), .7); return fade(b, .01, .12)
def surge():
    """mains hum swelling as the load climbs"""
    t = T(2.6); y = sum(np.sin(2 * np.pi * 50 * k * t) / k ** .6 for k in (1, 2, 3, 4, 6, 8, 12)) * np.sin(np.pi * t / 2.6) ** 2 * (1 + .3 * np.sin(2 * np.pi * 7 * t)); b = new(len(t)); put(b, 0, lp(y, 1400)); return fade(b, .05, .4)
def neutron():
    b = new(int(1.8 * SR)); t = T(.4); put(b, 0, np.sin(2 * np.pi * np.cumsum(500 + 1500 * (t / .4) ** 2) / SR) * (t / .4) ** 2, .35, -.5); put(b, .4, boom(70, .6, .1), .9)
    for i, n in enumerate((12, 19, 24, 28)): put(b, .42 + i * .07, marimba(n + 12), .5, -.4 + .25 * i)
    return fade(b + .4 * wet(b, cavern(1.6, 1, 5000)), .01, .5)
def relay():
    b = new(int(1.4 * SR)); t = T(.7); put(b, 0, lp(hp(noise(.7), 400), 2400) * np.sin(np.pi * t / .7) ** 2, .7)
    for i, n in enumerate((12, 16, 19)): put(b, .5 + i * .09, santoor(n + 12), .6, .2 * i)
    return fade(b, .02, .4)
def drain():
    b = new(int(3 * SR)); t = .1
    while t < 2.6: d = rng.uniform(.04, .1); u = T(d * 2); put(b, t, np.sin(2 * np.pi * np.cumsum(rng.uniform(220, 620) * (1 + .8 * u / d)) / SR) * np.sin(np.pi * np.clip(u / (2 * d), 0, 1)), rng.uniform(.3, .8), rng.uniform(-.5, .5)); t += rng.exponential(.045)
    b += lp(rng.standard_normal(b.shape), 500) * .25 * np.sin(np.pi * np.linspace(0, 1, len(b)))[:, None]; return fade(b, .1, .5)
def stamp(): b = new(int(.6 * SR)); put(b, .01, boom(90, .4, .06)); put(b, .01, lp(noise(.08), 2500) * np.exp(-T(.08) / .012), 1); return fade(b, .001, .2)
def pin(): b = new(int(.8 * SR)); put(b, .01, marimba(31), .8); put(b, .06, marimba(35), .5, .3); return fade(b, .001, .2)
def wave():
    t = T(5); b = new(len(t))
    for c in range(2): b[:, c] = lp(noise(5), 1500) * np.exp(-((t - 2 - .15 * c) / 1.1) ** 2) + .25 * hp(lp(noise(5), 6000), 1500) * np.exp(-((t - 2.9) / .9) ** 2)
    return fade(b, .3, 1)
if __name__ == "__main__":
    D = "public/audio/thorium/"
    if "sfx" not in sys.argv: save(D + "bg_music.mp3", music(), -23.5, True)
    for f, l in ((card, -21), (surge, -23), (neutron, -21), (relay, -22), (drain, -22), (stamp, -20), (pin, -22), (wave, -21)): save(D + f"sfx/{f.__name__}.wav", f(), l - 3)   # measured: keeps the voice 12 dB or more above the bed
