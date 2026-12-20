"""Narration (Kokoro am_fenrir) for the Living Root Bridges documentary; scene length follows the narration.
usage: python mg_audio.py <script.json> <out dir>  -> sNN.wav, sNN_words.json, durations.json"""
import json, sys, os, numpy as np, soundfile as sf
from kokoro import KPipeline
CFG = json.load(open(sys.argv[1])); OUT = sys.argv[2]
SR, FPS = 24000, CFG["fps"]
p = KPipeline(lang_code="a")
durs = {}
for sc in CFG["scenes"]:
    n = sc["n"]; text = sc["text"]
    for k, v in CFG["spoken"].items(): text = text.replace(k, v)
    parts, words, t = [], [], 0.0
    for r in p(text, voice=CFG["voice"], speed=sc.get("speed", CFG["speed"])):
        a = r.audio.numpy()
        for tok in (r.tokens or []):
            if tok.start_ts is not None and tok.text.strip() and any(ch.isalnum() for ch in tok.text):
                words.append({"w": tok.text, "s": round(CFG["start"] + t + tok.start_ts, 3), "e": round(CFG["start"] + t + (tok.end_ts or tok.start_ts), 3)})
        parts.append(a); t += len(a) / SR
    v = np.concatenate(parts); idx = np.where(np.abs(v) > 0.005)[0]; v = v[: idx[-1] + 1]
    end = CFG["start"] + len(v) / SR
    dur = int(np.ceil((end + CFG["tail"] + sc.get("extra", 0)) * FPS)) / FPS
    out = np.zeros(int(round(dur * SR))); s0 = int(CFG["start"] * SR); out[s0:s0 + len(v)] = v
    sf.write(os.path.join(OUT, f"s{n:02d}.wav"), out.astype(np.float32), SR)
    json.dump({"scene": n, "end": round(end, 3), "dur": dur, "words": words}, open(os.path.join(OUT, f"s{n:02d}_words.json"), "w"), indent=1)
    durs[n] = dur; print(n, round(end, 2), dur)
json.dump(durs, open(os.path.join(OUT, "durations.json"), "w"))
