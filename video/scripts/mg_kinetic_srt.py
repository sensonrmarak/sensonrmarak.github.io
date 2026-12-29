"""SRT + YouTube chapters for the tight kinetic cut, from vo_phrases.json and the same packing as timing.ts.
usage (from video/): python scripts/mg_kinetic_srt.py"""
import json, re, difflib
cfg = json.load(open("src/meghalaya/script_long.json"))
V = json.load(open("src/meghalaya/kinetic/vo_phrases.json")); P, PAD = V["phrases"], V["pad"]
LEAD, GAP, CHAPTER_GAP = 0.4, 0.15, 0.2  # keep in step with timing.ts
packed, t = [], LEAD
for i, p in enumerate(P):
    packed.append(t); n = P[i + 1] if i + 1 < len(P) else None
    t += p["voOut"] - p["voIn"] + ((GAP if n["slot"] == p["slot"] else CHAPTER_GAP) if n else 0)
fmt = lambda x: "%02d:%02d:%02d,%03d" % (int(x // 3600), int(x % 3600 // 60), int(x % 60), int(round(x * 1000)) % 1000)
key = lambda x: re.sub(r"[^a-z0-9]", "", x.lower().replace("’", "").replace("'", ""))
rev = {key(v.split()[0]): k for k, v in cfg["spoken"].items()}
cues = []
for sc in cfg["scenes"]:
    n = sc["n"]
    words = [dict(w, s=packed[i] + PAD + w["s"], e=packed[i] + PAD + w["e"]) for i, p in enumerate(P) if p["slot"] == n for w in p["words"]]
    orig = sc["text"].replace("\u2014", "\u2014 ").split()
    sm = difflib.SequenceMatcher(None, [key(o) for o in orig], [key(w["w"]) for w in words], autojunk=False)
    out = []
    for op, a0, a1, b0, b1 in sm.get_opcodes():
        if op == "equal": out += [dict(words[b0 + k], w=orig[a0 + k]) for k in range(a1 - a0)]
        elif a1 > a0:
            s0 = words[b0]["s"] if b1 > b0 else (words[b0 - 1]["e"] if b0 else words[0]["s"])
            s1 = words[b1 - 1]["e"] if b1 > b0 else s0
            out += [{"w": orig[a0 + k], "s": s0 + (s1 - s0) * k / (a1 - a0), "e": s0 + (s1 - s0) * (k + 1) / (a1 - a0)} for k in range(a1 - a0)]
    line = []
    for k, w in enumerate(out):
        line.append(w); text = " ".join(x["w"] for x in line).replace("\u2014 ", "\u2014")
        if len(text) > 40 or (w["w"][-1] in ".?!,;:\u2014" and len(text) > 22) or k == len(out) - 1:
            cues.append([line[0]["s"], line[-1]["e"] + 0.15, text]); line = []
for i in range(len(cues) - 1): cues[i][1] = min(cues[i][1], cues[i + 1][0] - 0.02)
base = "../samples/meghalaya/living_root_bridges_kinetic"
with open(base + ".srt", "w") as f:
    for i, (a, b, x) in enumerate(cues, 1): f.write(f"{i}\n{fmt(a)} --> {fmt(b)}\n{x}\n\n")
titles = [s["title"] for s in cfg["scenes"]]; titles[0] = "The Hook: Khasi, Jaintia, and Garo Country"
with open("../samples/meghalaya/youtube_chapters_kinetic.txt", "w") as f:
    for n, nm in enumerate(titles, 1):
        s = 0 if n == 1 else int(packed[next(i for i, p in enumerate(P) if p["slot"] == n)])
        f.write(f"{s // 60}:{s % 60:02} {nm}\n")
print(len(cues), "cues"); print(open("../samples/meghalaya/youtube_chapters_kinetic.txt").read())
