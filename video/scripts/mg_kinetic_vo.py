"""Tight, audio-first narration master for the kinetic Meghalaya cut.

1. Re-voices the end of scene 1 (Kokoro am_fenrir, same settings as the rest of the narration) so it names all
   three indigenous peoples of Meghalaya: the Khasi, Jaintia and Garo.
2. Finds every spoken phrase in the 15 slot recordings (silences >= 0.4 s split phrases).
3. Writes public/meghalaya/long/voiceover.mp3: every phrase back to back, separated by 0.6 s of silence, so the
   composition can slice it with <Audio trimBefore/trimAfter> and pack the phrases with no dead air.
4. Writes src/meghalaya/kinetic/vo_phrases.json: for each phrase, where it sits in voiceover.mp3 (voIn/voOut)
   and which stretch of the original 9:30 visual timeline it belongs to (visIn/visOut), plus its words.

usage (from video/): <kokoro venv>/bin/python scripts/mg_kinetic_vo.py
"""
import json, os, re, subprocess, numpy as np, soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LONG = os.path.join(ROOT, "public/meghalaya/long")
CFG = json.load(open(os.path.join(ROOT, "src/meghalaya/script_long.json")))
SLOTS = CFG["slots"]
SR = 24000
PAD = 0.05   # silence kept either side of each phrase
SEP = 0.6    # silence between phrases inside voiceover.mp3 (sliced out by the composition)

# scene 1 now ends with these two sentences instead of "So, centuries ago, the indigenous Khasi and Jaintia ..."
TRIBES = [
    "Meghalaya is home to three indigenous peoples: the Khasi, the Jaintia, and the Garo.",
    "And centuries ago, in the southern Khasi and Jaintia Hills, communities stopped fighting the rainforest, and started growing their bridges instead.",
]
SPOKEN = dict(CFG["spoken"], Garo="Gah-ro")


def spans(path, thr_db=-45, min_sil=0.4):
    """speech spans [(start, end)] in seconds, split wherever the audio stays below thr_db for >= min_sil"""
    a, sr = sf.read(path)
    if a.ndim > 1: a = a.mean(1)
    hop = int(sr * 0.01)
    rms = np.sqrt(np.convolve(a ** 2, np.ones(hop) / hop, "same"))[::hop]
    loud = rms > 10 ** (thr_db / 20)
    out, i, n = [], 0, len(loud)
    while i < n:
        if loud[i]:
            j = i
            while j < n and loud[j]: j += 1
            out.append([i * 0.01, j * 0.01]); i = j
        else: i += 1
    merged = []
    for s, e in out:
        if merged and s - merged[-1][1] < min_sil: merged[-1][1] = e
        else: merged.append([s, e])
    return [(round(s, 3), round(e, 3)) for s, e in merged if e - s > 0.12], a, sr


def synth(text):
    from kokoro import KPipeline
    p = KPipeline(lang_code="a")
    for k in sorted(SPOKEN, key=len, reverse=True): text = text.replace(k, SPOKEN[k])
    parts, words, t = [], [], 0.0
    for r in p(text, voice=CFG["voice"], speed=CFG["scenes"][0]["speed"]):
        a = r.audio.numpy()
        for tok in (r.tokens or []):
            if tok.start_ts is not None and tok.text.strip() and any(ch.isalnum() for ch in tok.text):
                words.append({"w": tok.text, "s": t + tok.start_ts, "e": t + (tok.end_ts or tok.start_ts)})
        parts.append(a); t += len(a) / SR
    v = np.concatenate(parts); idx = np.where(np.abs(v) > 0.005)[0]
    off = idx[0] / SR
    return v[idx[0]: idx[-1] + 1], [{"w": w["w"], "s": round(w["s"] - off, 3), "e": round(w["e"] - off, 3)} for w in words]


phrases = []  # dicts: audio (np), visIn, visOut (old global s), slot, words (relative to speech start)
for n in range(1, 16):
    sp, a, sr = spans(os.path.join(LONG, f"s{n:02d}.wav"))
    assert sr == SR, sr
    words = json.load(open(os.path.join(LONG, f"s{n:02d}_words.json")))["words"]
    base = SLOTS[n - 1]
    if n == 1:
        assert len(sp) == 7, sp
        old_last = sp.pop()  # the original "So, centuries ago ..." sentence
    for s, e in sp:
        ws = [{"w": w["w"], "s": round(w["s"] - s, 3), "e": round(min(w["e"], e) - s, 3)} for w in words if s - 0.15 <= w["s"] < e]
        phrases.append({"slot": n, "audio": a[int(s * SR): int(e * SR)], "visIn": base + s, "visOut": base + e, "words": ws})
    if n == 1:
        clips = [synth(t) for t in TRIBES]
        total = sum(len(c[0]) for c in clips)
        s0, span = base + old_last[0], old_last[1] - old_last[0]
        for v, ws in clips:  # the new sentences take over the old sentence's stretch of the visual timeline
            d = span * len(v) / total
            phrases.append({"slot": 1, "audio": v, "visIn": s0, "visOut": s0 + d, "words": ws, "new": True})
            s0 += d

pad = np.zeros(int(PAD * SR)); sep = np.zeros(int(SEP * SR))
chunks, t, out = [], 0.0, []
for i, p in enumerate(phrases):
    if i: chunks.append(sep); t += SEP
    clip = np.concatenate([pad, p["audio"], pad]); chunks.append(clip)
    out.append({"slot": p["slot"], "voIn": round(t, 4), "voOut": round(t + len(clip) / SR, 4),
                "visIn": round(p["visIn"], 3), "visOut": round(p["visOut"], 3), "words": p["words"], **({"new": True} if p.get("new") else {})})
    t += len(clip) / SR
master = np.concatenate(chunks).astype(np.float32)
wav = os.path.join(LONG, "voiceover_master.wav")
sf.write(wav, master, SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-ar", "48000", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "192k", os.path.join(LONG, "voiceover.mp3")], check=True)
os.remove(wav)
json.dump({"pad": PAD, "sep": SEP, "phrases": out}, open(os.path.join(ROOT, "src/meghalaya/kinetic/vo_phrases.json"), "w"), indent=1)
speech = sum(p["voOut"] - p["voIn"] for p in out)
print(len(out), "phrases;", round(t, 2), "s master;", round(speech, 2), "s of padded speech")
