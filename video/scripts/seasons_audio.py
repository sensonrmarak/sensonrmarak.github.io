"""Why Earth Has Seasons, Days, and Nights: narration: Kokoro am_fenrir (the channel's voice, same setup as Punch / Tardigrades).
Each scene is voiced sentence by sentence and joined with a 0.25 s breath, so there is no dead air.
Writes public/audio/seasons/scene_N.mp3 and scene_N_words.json (word timings for kinetic captions).
usage (from video/): <kokoro venv>/bin/python scripts/seasons_audio.py [scene numbers, e.g. 1,4]"""
import json, os, re, subprocess, sys, numpy as np, soundfile as sf
from kokoro import KPipeline

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = json.load(open(os.path.join(ROOT, "src/seasons/script.json")))
OUT = os.path.join(ROOT, "public/audio/seasons"); os.makedirs(OUT, exist_ok=True)
SR, BREATH = 24000, 0.25
ONLY = {int(x) for x in sys.argv[1].split(",")} if len(sys.argv) > 1 else None
p = KPipeline(lang_code="a")


def synth(text):
    for k, v in CFG["plain"].items(): text = text.replace(k, v)
    text = re.sub(r"\b(" + "|".join(sorted(CFG["ipa"], key=len, reverse=True)) + r")\b", lambda m: f"[{m[1]}](/{CFG['ipa'][m[1]]}/)", text)
    parts, words, t = [], [], 0.0
    for r in p(text, voice=CFG["voice"], speed=CFG["speed"]):
        a = r.audio.numpy()
        for tok in (r.tokens or []):
            if tok.start_ts is not None and tok.text.strip() and any(ch.isalnum() for ch in tok.text):
                words.append({"w": tok.text, "s": t + tok.start_ts, "e": t + (tok.end_ts or tok.start_ts)})
        parts.append(a); t += len(a) / SR
    v = np.concatenate(parts); idx = np.where(np.abs(v) > 0.005)[0]
    off = idx[0] / SR
    return v[idx[0]: idx[-1] + 1], [dict(w, s=w["s"] - off, e=w["e"] - off) for w in words]


for sc in CFG["scenes"]:
    n = sc["n"]
    if ONLY and n not in ONLY: continue
    sents = [s for s in re.split(r"(?<=[.!?\"”])\s+(?=[A-Z\"“])", sc["text"]) if s.strip()]
    out, words, t = [np.zeros(int(0.12 * SR))], [], 0.12
    for i, s in enumerate(sents):
        v, ws = synth(s)
        if i: out.append(np.zeros(int(BREATH * SR))); t += BREATH
        out.append(v); words += [{"w": w["w"], "s": round(t + w["s"], 3), "e": round(t + w["e"], 3)} for w in ws]
        t += len(v) / SR
    out.append(np.zeros(int(0.1 * SR)))
    wav = os.path.join(OUT, f"scene_{n}.wav")
    sf.write(wav, np.concatenate(out).astype(np.float32), SR)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-ar", "48000", "-c:a", "libmp3lame", "-b:a", "192k", os.path.join(OUT, f"scene_{n}.mp3")], check=True)
    os.remove(wav)
    json.dump({"scene": n, "words": words}, open(os.path.join(OUT, f"scene_{n}_words.json"), "w"), indent=1)
    print(n, round(t + 0.1, 2), "s")
