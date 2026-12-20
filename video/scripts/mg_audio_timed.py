"""Narration for the 9:30 cut: each scene is voiced sentence by sentence (Kokoro am_fenrir) and the
sentences are spread across the scene's fixed slot so the pacing breathes instead of leaving one long gap.
usage: python mg_audio_timed.py <script.json> <out dir>   (script needs "slots": [start seconds..., end])"""
import json, sys, os, re, numpy as np, soundfile as sf
from kokoro import KPipeline
CFG = json.load(open(sys.argv[1])); OUT = sys.argv[2]
SR = 24000
slots = CFG["slots"]
p = KPipeline(lang_code="a")
def synth(text, speed):
    for k, v in CFG["spoken"].items(): text = text.replace(k, v)
    parts, words, t = [], [], 0.0
    for r in p(text, voice=CFG["voice"], speed=speed):
        a = r.audio.numpy()
        for tok in (r.tokens or []):
            if tok.start_ts is not None and tok.text.strip() and any(ch.isalnum() for ch in tok.text):
                words.append({"w": tok.text, "s": t + tok.start_ts, "e": t + (tok.end_ts or tok.start_ts)})
        parts.append(a); t += len(a) / SR
    v = np.concatenate(parts); idx = np.where(np.abs(v) > 0.005)[0]
    return v[idx[0]: idx[-1] + 1], [dict(w, s=w["s"] - idx[0] / SR, e=w["e"] - idx[0] / SR) for w in words]
ONLY = {int(x) for x in sys.argv[3].split(",")} if len(sys.argv) > 3 else None
for sc in CFG["scenes"]:
    if ONLY and sc["n"] not in ONLY: continue
    n = sc["n"]; L = slots[n] - slots[n - 1]
    sents = [s for s in re.split(r"(?<=[.!?\"”])\s+(?=[A-Z\"“])", sc["text"]) if s.strip()]
    clips = [synth(s, sc["speed"]) for s in sents]
    speech = sum(len(v) for v, _ in clips) / SR
    lead, tail = sc.get("lead", 1.2), sc.get("tail", 2.0)
    gap = min(sc.get("maxgap", 1.6), max(0.35, (L - lead - tail - speech) / max(1, len(clips) - 1)))
    room = L - lead - tail - speech - gap * (len(clips) - 1)
    lead += max(0.0, min(room * 0.3, sc.get("maxlead", 2.5)))  # a little more establishing time up front
    out = np.zeros(int(round(L * SR))); words = []; t = lead
    for v, ws in clips:
        i = int(t * SR); out[i:i + len(v)] += v[: len(out) - i]
        words += [{"w": w["w"], "s": round(t + w["s"], 3), "e": round(t + w["e"], 3)} for w in ws]
        t += len(v) / SR + gap
    end = t - gap
    assert end <= L - 0.3, (n, end, L)
    sf.write(os.path.join(OUT, f"s{n:02d}.wav"), out.astype(np.float32), SR)
    json.dump({"scene": n, "end": round(end, 3), "dur": L, "words": words}, open(os.path.join(OUT, f"s{n:02d}_words.json"), "w"), indent=1)
    print(n, "slot", L, "speech", round(speech, 1), "gap", round(gap, 2), "lead", round(lead, 2), "end", round(end, 1))
