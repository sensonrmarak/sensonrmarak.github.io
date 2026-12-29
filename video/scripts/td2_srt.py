"""English subtitles for the second tardigrade film: the script's own text and punctuation, timed from the spoken words. Run from the repo root."""
import difflib, json, re
V = 'video/'; d = json.load(open(V + 'src/tardigrades2/durations.json')); sc = json.load(open(V + 'src/tardigrades2/script.json'))['scenes']; C = []
n = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
for i, x in enumerate(sc):
    w = json.load(open(V + f'public/audio/tardigrades2/scene_{i+1}_words.json'))['words']; o = d['from'][i] / 30
    tok = re.sub(r'\s*—\s*', '— ', x['text']).replace('D-sup', 'Dsup').split(); a, b = [n(t) for t in tok], [n(q['w']) for q in w]; T = [None] * len(tok)
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, False).get_opcodes():
        if tag == 'equal':
            for k in range(i2 - i1): T[i1 + k] = (w[j1 + k]['s'], w[j1 + k]['e'])
        elif i2 > i1:
            s, e = (w[j1]['s'], w[j2 - 1]['e']) if j2 > j1 else (w[j1 - 1]['e'],) * 2
            print(i + 1, tok[i1:i2], '<-', [q['w'] for q in w[j1:j2]])
            for k in range(i2 - i1): T[i1 + k] = (s + (e - s) * k / (i2 - i1), s + (e - s) * (k + 1) / (i2 - i1))
    cur = []
    for k, t in enumerate(tok):
        cur.append(k); s = ' '.join(tok[c] for c in cur); left = len(' '.join(tok[k + 1:])); nx = tok[k + 1] if k + 1 < len(tok) else ''
        if not nx or re.search(r'[.?!]$', t) or len(s) + 1 + len(nx) > (84 if nx[-1:] in '.?!' else 78) or (len(s) > 34 and re.search(r'[,—:;]$', t)) or (len(s) > 55 and re.match(r'(and|or|but|that|to|in|of|by|with|from|than|into)$', nx)):
            C.append([o + T[cur[0]][0], o + T[k][1], s]); cur = []
def f(s): m = round(s * 1000); return f'{m//3600000:02}:{m//60000%60:02}:{m//1000%60:02},{m%1000:03}'
def wrap(t):
    if len(t) <= 42: return t
    m = min((i for i, c in enumerate(t) if c == ' '), key=lambda i: abs(i - len(t) / 2)); return t[:m] + '\n' + t[m + 1:]
for a, b in zip(C, C[1:]): a[1] = min(max(a[1] + .15, a[0] + 1), b[0] - .02)
assert all(a[0] < a[1] for a in C) and all(a[1] <= b[0] for a, b in zip(C, C[1:])) and C[-1][1] < 331
open('samples/tardigrades2/tardigrades_survive_open_space.srt', 'w').write('\n'.join(f'{i}\n{f(a)} --> {f(b)}\n{wrap(t).replace('— ', '—')}\n' for i, (a, b, t) in enumerate(C, 1)))
print(len(C), 'cues; shortest', round(min(b - a for a, b, _ in C), 2), 's; longest line', max(len(l) for c in C for l in wrap(c[2]).split('\n')))
