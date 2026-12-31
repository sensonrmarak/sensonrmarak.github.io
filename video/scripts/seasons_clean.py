"""Step 1 for the supplied pictures: paint out baked-in pointer lines, then sharpen x2. usage: seasons_clean.py <work dir> <model.onnx> n n n"""
import sys, cv2, numpy as np, onnxruntime as ort, time
W, M = sys.argv[1:3]
L = {3: [((516, 112), (603, 325)), ((392, 165), (455, 273)), ((766, 172), (750, 350)), ((985, 180), (869, 344)), ((1062, 242), (917, 415)), ((1150, 312), (966, 437)), ((200, 372), (254, 366)), ((222, 365), (254, 366)), ((222, 440), (271, 429)), ((222, 494), (286, 480)), ((200, 578), (282, 564)), ((703, 458), (722, 474), (736, 496), (740, 517))]}
DOT = {3: [(603, 325), (455, 273), (869, 344), (917, 415), (966, 437), (254, 366), (271, 429), (286, 480), (282, 564), (743, 478), (706, 462), (739, 511)]}
o = ort.SessionOptions(); o.intra_op_num_threads = 2; s = ort.InferenceSession(M, o); nm = s.get_inputs()[0].name
def up(im): x = cv2.cvtColor(im, cv2.COLOR_BGR2RGB).astype(np.float32).transpose(2, 0, 1)[None] / 255; r = s.run(None, {nm: x})[0][0].transpose(1, 2, 0); return cv2.cvtColor((r.clip(0, 1) * 255).astype(np.uint8), cv2.COLOR_RGB2BGR)
for n in map(int, sys.argv[3:]):
    t = time.time(); im = cv2.imread(f"{W}/{n}.png"); m = np.zeros(im.shape[:2], np.uint8)
    for l in L.get(n, []): cv2.polylines(m, [np.int32(l)], False, 255, 7)
    for d in DOT.get(n, []): cv2.circle(m, d, 10 if d == (743, 478) else 7, 255, -1)
    im = cv2.inpaint(im, m, 5, cv2.INPAINT_TELEA) if m.any() else im
    u = up(im); l = cv2.resize(im, None, fx=4, fy=4, interpolation=cv2.INTER_LANCZOS4); u = cv2.addWeighted(u, .75, l, .25, 0); cv2.imwrite(f"{W}/up/{n}.png", cv2.resize(u, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)); print(n, round(time.time() - t, 1), flush=True)
