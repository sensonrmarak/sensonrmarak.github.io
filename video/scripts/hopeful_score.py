"""Synthesize a warm, hopeful piano + strings score (D major, ~72 bpm) of a given length.
usage: python hopeful_score.py <seconds> <out.wav>"""
import sys, numpy as np, wave
SR = 44100
dur = float(sys.argv[1]); out = sys.argv[2]
N = int(SR * (dur + 6))
L = np.zeros(N); R = np.zeros(N)
def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
rng = np.random.default_rng(11)
def piano(t0, m, vel=0.5, length=4.5, pan=0.0):
    n = int(SR * length); t = np.arange(n) / SR; f = hz(m)
    env = np.exp(-t * (1.6 + f / 900)) * (1 - np.exp(-t * 300))
    s = sum(a * np.sin(2 * np.pi * f * k * (1 + 0.0004 * k * k) * t) * np.exp(-t * k * 0.6) for k, a in [(1, 1), (2, .45), (3, .22), (4, .12), (5, .06)])
    s = s * env * vel
    i = int(t0 * SR); j = min(N, i + n); s = s[: j - i]
    L[i:j] += s * (1 - pan) * 0.5; R[i:j] += s * (1 + pan) * 0.5
def strings(t0, ms, length, vel=0.12):
    n = int(SR * length); t = np.arange(n) / SR
    env = np.minimum(1, t / 2.2) * np.minimum(1, (length - t) / 2.0)
    s = np.zeros(n)
    for m in ms:
        for det in (-0.06, 0.0, 0.07):
            f = hz(m) * 2 ** (det / 12); vib = 1 + 0.003 * np.sin(2 * np.pi * 5.1 * t + rng.random() * 6)
            ph = 2 * np.pi * np.cumsum(f * vib) / SR
            s += np.sin(ph) + 0.3 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)
    s = s / (len(ms) * 3) * env * vel
    i = int(t0 * SR); j = min(N, i + n); s = s[: j - i]
    L[i:j] += s * 0.9; R[i:j] += s
# progression (root midi, chord tones): Am F C G | Am Em F E ...
prog = [(50, [57, 62, 66]), (55, [55, 59, 62]), (47, [59, 62, 66]), (57, [57, 61, 64]),
        (50, [57, 62, 66]), (54, [54, 57, 61]), (55, [55, 59, 62]), (57, [57, 61, 64])]  # D G Bm A | D F#m G A
beat = 60 / 72; bar = 4 * beat
melody = [74, 76, 78, 81, 79, 78, 76, 74, 78, 79, 81, 83, 81, 78, 76, 78]  # rising, open line
t = 0.0; b = 0
while t < dur - bar * 0.5:
    root, ch = prog[b % len(prog)]
    sec = b // len(prog)
    strings(t, [root - 12] + ch, bar + 2.0, vel=0.10 if sec == 0 else 0.13)
    piano(t, root - 24, 0.35, 6)
    arp = [ch[0], ch[1], ch[2], ch[1] + 12 if ch[1] + 12 < 79 else ch[1], ch[2], ch[1]]
    for k, m in enumerate(arp):
        piano(t + k * beat * 2 / 3, m, 0.16 + 0.04 * (k == 0), 4, pan=(k % 3 - 1) * 0.35)
    if sec >= 1 and b % 2 == 0:
        piano(t + beat * 0.5, melody[(b // 2) % len(melody)], 0.22, 5, 0.1)
        piano(t + beat * 2.5, melody[(b // 2 + 1) % len(melody)] , 0.17, 5, 0.1)
    t += bar; b += 1
# final sustained D major
strings(t, [38, 50, 57, 62, 66], 7, 0.14); piano(t, 26, 0.4, 7); piano(t, 62, 0.2, 7); piano(t + 0.6, 66, 0.16, 7)
# simple reverb: convolve with decaying noise
ir_n = int(SR * 2.8); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR * 2.4); ir[0] = 0
def conv(x):
    m = len(x) + ir_n; nfft = 1 << (m - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, nfft) * np.fft.rfft(ir, nfft), nfft)[: len(x)]
L = L * 0.7 + conv(L) * 0.018; R = R * 0.7 + conv(R) * 0.018
st = np.stack([L, R], 1)[: int(SR * dur)]
fade_in = int(SR * 3); st[:fade_in] *= np.linspace(0, 1, fade_in)[:, None]
fo = int(SR * 5); st[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5
st = st / np.max(np.abs(st)) * 0.89
with wave.open(out, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
print("ok", dur)
