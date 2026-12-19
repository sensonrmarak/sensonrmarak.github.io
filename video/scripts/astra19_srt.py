"""Build SRT captions + YouTube chapters for the Astra documentary from script.json and the per-scene word timings."""
import json, re, sys, difflib
from pathlib import Path
root = Path(__file__).resolve().parent.parent
d = json.loads((root / "src/astra19/script.json").read_text())
SUBS = [("GPT-6", "G P T six"), ("TheoPhysEval", "Theo Phys Eval")]
OFFSET = 4.0  # the 4 s logo intro plays before scene 1
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
def ts(t):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"
cues = []
for sc in d["scenes"]:
    n = sc["n"]; T0 = OFFSET + (n - 1) * d["sceneSeconds"]
    toks = json.loads((root / f"public/astra19/s{n:02d}_words.json").read_text())["words"]
    words = sc["text"].split()
    A, owner = [], []
    for i, w in enumerate(words):
        e = w
        for a, b in SUBS: e = e.replace(a, b)
        for p in e.replace("-", " ").split():
            if norm(p): A.append(norm(p)); owner.append(i)
    B = [];  bt = []
    for t in toks:
        for p in t["w"].replace("-", " ").split():
            if norm(p): B.append(norm(p)); bt.append((t["s"], t["e"]))
    start, end = {}, {}
    for blk in difflib.SequenceMatcher(None, A, B, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            wi = owner[blk.a + k]; s, e = bt[blk.b + k]
            start.setdefault(wi, s); end[wi] = e
    # fill gaps by interpolation from neighbours
    for i in range(len(words)):
        if i not in start:
            prev = max([j for j in start if j < i], default=None); nxt = min([j for j in start if j > i], default=None)
            s = end[prev] if prev is not None else start[nxt]
            start[i] = s; end[i] = start[nxt] if nxt is not None else s + 0.3
    chunk = []
    for i, w in enumerate(words):
        chunk.append(i)
        to_end = next((k for k in range(i + 1, len(words)) if words[k][-1] in ".?!:;,"), len(words) - 1) - i
        brk = w[-1] in ".?!:;" or (w[-1] == "," and len(chunk) >= 4) or (len(chunk) >= 8 and to_end > 2) or len(chunk) >= 11
        if brk or i == len(words) - 1:
            cues.append((T0 + start[chunk[0]], T0 + end[chunk[-1]], " ".join(words[j] for j in chunk))); chunk = []
out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
with open(out / "astra19_documentary.srt", "w") as f:
    for i, (a, b, t) in enumerate(cues, 1):
        nb = cues[i][0] if i < len(cues) else b + 1
        f.write(f"{i}\n{ts(a)} --> {ts(min(b + 0.25, nb - 0.02))}\n{t}\n\n")
def mmss(t): return f"{int(t)//60}:{int(t)%60:02d}"
ch = [f"{mmss(0 if s['n'] == 1 else OFFSET + (s['n']-1)*19)} {s['title']}" for s in d["scenes"]]
(out / "youtube_chapters.txt").write_text("\n".join(ch) + "\n")
print(len(cues), "cues")
