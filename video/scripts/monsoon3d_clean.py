"""Step 1 for the supplied pictures: paint out baked-in labels and pointer lines, then sharpen x2. usage: monsoon3d_clean.py <work dir> <model.onnx> n n n"""
import sys, cv2, numpy as np, onnxruntime as ort, time
W, M = sys.argv[1:3]
L = {1: [((997, 192), (945, 238)), ((953, 499), (843, 451)), ((693, 550), (749, 521))], 3: [((934, 143), (864, 236)), ((386, 607), (467, 498)), ((932, 625), (815, 547))],
     6: [((358, 184), (390, 184), (451, 230)), ((358, 332), (447, 332)), ((1011, 208), (977, 208), (912, 295)), ((779, 522), (880, 626), (914, 626))],
     10: [((196, 511), (299, 408)), ((1148, 511), (1045, 408)), ((672, 405), (672, 482))]}
DOT = {1: [(945, 238), (843, 451), (749, 521)], 3: [(864, 236), (467, 498), (815, 547)], 6: [(451, 230), (447, 332), (912, 295), (779, 522)], 10: [(299, 408), (1045, 408)]}
TXT = {2: [(250, 465, 420, 550), (645, 540, 815, 625)]}           # white lettering printed on the block
STAR = {16: (1224, 636), 15: (1224, 636)}
o = ort.SessionOptions(); o.intra_op_num_threads = 2; s = ort.InferenceSession(M, o); nm = s.get_inputs()[0].name
def up(im): x = cv2.cvtColor(im, cv2.COLOR_BGR2RGB).astype(np.float32).transpose(2, 0, 1)[None] / 255; r = s.run(None, {nm: x})[0][0].transpose(1, 2, 0); return cv2.cvtColor((r.clip(0, 1) * 255).astype(np.uint8), cv2.COLOR_RGB2BGR)
for n in map(int, sys.argv[3:]):
    t = time.time(); im = cv2.imread(f"{W}/in/{n}.png"); im[606:657, 1196:1252] = im[606:657, 1134:1190] if n == 14 else im[606:657, 1196:1252]; m = np.zeros(im.shape[:2], np.uint8)
    for l in L.get(n, []): cv2.polylines(m, [np.int32(l)], False, 255, 6)
    for d in DOT.get(n, []): cv2.circle(m, d, 7, 255, -1)
    for x0, y0, x1, y1 in TXT.get(n, []):
        q = im[y0:y1, x0:x1].astype(int); k = (q.min(2) > np.median(q.min(2)) + 45).astype(np.uint8) * 255; m[y0:y1, x0:x1] |= cv2.dilate(k, np.ones((9, 9), np.uint8))
    if n in STAR: cv2.circle(m, STAR[n], 27, 255, -1)
    im = cv2.inpaint(im, m, 5, cv2.INPAINT_TELEA) if m.any() else im
    u = up(im); l = cv2.resize(im, None, fx=4, fy=4, interpolation=cv2.INTER_LANCZOS4); u = cv2.addWeighted(u, .75, l, .25, 0); cv2.imwrite(f"{W}/up/{n}.png", cv2.resize(u, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)); print(n, round(time.time() - t, 1), flush=True)
