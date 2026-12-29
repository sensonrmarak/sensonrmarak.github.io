"""Build SRT + YouTube chapters for the Meghalaya documentary from the per-scene word timings.
usage: python mg_srt.py [script.json words_dir out_prefix]   (defaults: the 8-scene short cut)"""
import json, re, difflib, sys
A = sys.argv[1:] or ["src/meghalaya/script.json", "public/meghalaya", "../samples/meghalaya/living_root_bridges"]
cfg = json.load(open(A[0]))
rev = {v: k for k, v in cfg["spoken"].items()}
def fmt(t):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"
def norm(x): return re.sub(r"[^\w-]", "", x)
cues, off, starts = [], 0.0, []
for n in range(1, len(cfg["scenes"]) + 1):
    d = json.load(open(f"{A[1]}/s{n:02}_words.json"))
    toks = d["words"]; merged = []; i = 0
    while i < len(toks):
        hit = None
        for sp, orig in rev.items():
            parts = sp.split()
            seg = toks[i:i + len(parts)]
            if len(seg) == len(parts) and all(norm(a["w"]).lower() == norm(b).lower() for a, b in zip(seg, parts)):
                tail = re.sub(r"^[\w-]+", "", seg[-1]["w"]); hit = ({"w": orig + tail, "s": seg[0]["s"], "e": seg[-1]["e"]}, len(parts)); break
        if hit: merged.append(hit[0]); i += hit[1]
        else: merged.append(toks[i]); i += 1
    orig = cfg["scenes"][n - 1]["text"].split()
    key = lambda x: re.sub(r"[^a-z0-9]", "", x.lower().replace("’", "").replace("'", ""))
    sm = difflib.SequenceMatcher(None, [key(o) for o in orig], [key(m["w"]) for m in merged], autojunk=False)
    out = []
    for op, a0, a1, b0, b1 in sm.get_opcodes():
        if op == "equal":
            out += [dict(merged[b0 + k], w=orig[a0 + k]) for k in range(a1 - a0)]
        elif a1 > a0:
            if b1 > b0: s0, s1 = merged[b0]["s"], merged[b1 - 1]["e"]
            else: s0 = s1 = merged[b0 - 1]["e"] if b0 else 0.0
            for k in range(a1 - a0):
                out.append({"w": orig[a0 + k], "s": s0 + (s1 - s0) * k / (a1 - a0), "e": s0 + (s1 - s0) * (k + 1) / (a1 - a0)})
    merged = out
    starts.append(off)
    line = []
    for k, w in enumerate(merged):
        line.append(w)
        text = " ".join(x["w"] for x in line)
        end_sent = w["w"][-1] in ".?!,;:—" and len(text) > 22
        if len(text) > 40 or end_sent or k == len(merged) - 1:
            cues.append((off + line[0]["s"], off + line[-1]["e"] + 0.15, text)); line = []
    off += d["dur"]
# make sure cues don't overlap
for i in range(len(cues) - 1):
    a, b, t = cues[i]; cues[i] = (a, min(b, cues[i + 1][0] - 0.02), t)
with open(A[2] + ".srt", "w") as f:
    for i, (a, b, t) in enumerate(cues, 1): f.write(f"{i}\n{fmt(a)} --> {fmt(b)}\n{t}\n\n")
names = [sc["title"] for sc in cfg["scenes"]] if len(sys.argv) > 1 else ["The monsoon problem", "Jingkieng Jri: the double-decker bridge", "How a bridge is grown", "Inosculation: roots that fuse",
         "Concrete vs. living roots", "The mega-span: Rangthylliang", "Guardians & the UNESCO nomination", "Work with nature"]
chap = A[2].rsplit("/", 1)[0] + ("/youtube_chapters_long.txt" if len(sys.argv) > 1 else "/youtube_chapters.txt")
with open(chap, "w") as f:
    for s, nm in zip(starts, names):
        s = round(s); f.write(f"{s // 60}:{s % 60:02} {nm}\n")
print(len(cues), "cues"); print(open(chap).read())
