"""Step 1 for the supplied pictures: paint out baked-in pointer lines (and wrong arrows), then sharpen x2. usage: tibet_clean.py <work dir> <model.onnx> n n n"""
import sys, cv2, numpy as np, onnxruntime as ort, time
W, M = sys.argv[1:3]
L = {2: [((428, 163), (533, 234)), ((808, 161), (821, 161), (821, 196), (808, 196)), ((818, 172), (876, 116)), ((1001, 244), (1040, 205))], 3: [((846, 376), (868, 376), (994, 509))], 4: [((896, 114), (868, 114), (778, 219))], 8: [],
     9: [((262, 235), (293, 235), (334, 279)), ((984, 188), (957, 188), (884, 263)), ((348, 625), (375, 625), (444, 560)), ((1016, 602), (989, 602), (928, 510)), ((989, 602), (895, 532))],
     10: [((551, 196), (577, 196), (652, 342)), ((842, 464), (818, 464), (730, 418)), ((752, 591), (728, 591), (662, 503)), ((699, 652), (675, 652), (602, 532))]}
DOT = {2: [(529, 230)], 3: [(992, 507)], 4: [(780, 216)], 9: [(332, 277), (886, 261), (442, 562), (930, 512), (897, 534)], 10: [(650, 340), (732, 420), (664, 505), (604, 534)]}
o = ort.SessionOptions(); o.intra_op_num_threads = 2; s = ort.InferenceSession(M, o); nm = s.get_inputs()[0].name
def up(im):
    x = cv2.cvtColor(im, cv2.COLOR_BGR2RGB).astype(np.float32).transpose(2, 0, 1)[None] / 255; r = s.run(None, {nm: x})[0][0].transpose(1, 2, 0); return cv2.cvtColor((r.clip(0, 1) * 255).astype(np.uint8), cv2.COLOR_RGB2BGR)
def shift(im, x0, x1, dx, dy, edge, up_, dn):
    """clone a stretch of the hull from its undamaged neighbour, following the slope of the hull edge"""
    q = cv2.warpAffine(im, np.float32([[1, 0, -dx], [0, 1, -dy]]), im.shape[1::-1], flags=cv2.INTER_CUBIC)
    for x in range(round(x0), round(x1)): e = edge(x); a, b = round(e - up_), round(e + dn); im[a:b, x] = q[a:b, x]
def cabin(im):
    X = lambda v: 640 + v / 4
    e = lambda x: 80 + (265 + (x - 640) * 4 * .1443) / 4
    white = im[90, 1000].copy()
    for x in range(700, 900): im[95:round(e(x)) - 2, x] = white
    shift(im, X(560), X(765), 195 / 4, 28 / 4, e, 2, 40); shift(im, X(478), X(562), 205 / 4, 29.6 / 4, e, 2, 40); shift(im, X(325), X(480), -235 / 4, -33.9 / 4, e, 2, 40)
    P = np.array([(1595, 0), (1500, 165), (1440, 330), (1395, 520), (1372, 700), (1368, 800), (1378, 1000)], float); P = np.c_[160 + (P[:, 0] - 1060) / 3.57, 180 + P[:, 1] / 3.57]
    from numpy.polynomial import Polynomial as Q
    f = Q.fit(P[:, 1], P[:, 0], 4); src = im.copy()
    for y0, y1, d in ((212, 268, 58), (366, 416, -50)):
        for y in range(y0, y1):
            o, r = f(y), f(y + d); xs = np.arange(int(o) - 6, int(o) + 31); mp = (xs - o + r).astype(np.float32)[None]; im[y, xs] = cv2.remap(src, mp, np.full_like(mp, y + d), cv2.INTER_CUBIC)[0]; im[y, 120:int(o) - 6] = white
    return im
for n in map(int, sys.argv[3:]):
    t = time.time(); im = cv2.imread(f"{W}/in/{n}.png"); m = np.zeros(im.shape[:2], np.uint8)
    for l in L.get(n, []): cv2.polylines(m, [np.int32(l)], False, 255, 7)
    for d in DOT.get(n, []): cv2.circle(m, d, 8, 255, -1)
    h = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); H, Sa, V = cv2.split(h)
    if n == 4:   # air must rush out, not in: the drawn arrows go
        cy = ((H > 82) & (H < 100) & (Sa > 45) & (V > 120)).astype(np.uint8) * 255; z = np.zeros_like(cy)
        for a, b, c, d in ((170, 190, 352, 445), (668, 105, 810, 272)): z[b:d, a:c] = cy[b:d, a:c]
        m |= cv2.dilate(z, np.ones((7, 7), np.uint8))
    if n == 6:
        rd = (((H < 12) | (H > 168)) & (Sa > 28)).astype(np.uint8) * 255; rd[:, :860] = 0; rd[:275] = 0; m |= cv2.dilate(rd, np.ones((9, 9), np.uint8))
    im = cv2.inpaint(im, m, 5, cv2.INPAINT_TELEA) if m.any() else im
    if n == 4: im = cabin(im)
    u = up(im); l = cv2.resize(im, None, fx=4, fy=4, interpolation=cv2.INTER_LANCZOS4); u = cv2.addWeighted(u, .75, l, .25, 0); cv2.imwrite(f"{W}/up/{n}.png", cv2.resize(u, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)); print(n, round(time.time() - t, 1), flush=True)
