"""Cuts the hummingbird out of the hover photo, with the channel's white sticker edge -> public/hummingbird/thumb_bird.png. Run from video/."""
import cv2, numpy as np
a = cv2.imread("public/hummingbird/short_hover.jpg"); h, w = a.shape[:2]                       # 1080 x 720
m = np.full((h, w), cv2.GC_BGD, np.uint8)
hull = np.array([[28, 195], [100, 190], [190, 130], [245, 135], [330, 175], [455, 280], [480, 205], [560, 180], [610, 195], [792, 180], [794, 212], [640, 238], [612, 330], [565, 350], [545, 450], [450, 560], [400, 590], [350, 520], [185, 670], [135, 662], [290, 455], [30, 235]], np.int32)
cv2.fillPoly(m, [hull], cv2.GC_PR_FGD); m = np.where(cv2.dilate((m == cv2.GC_PR_FGD).astype(np.uint8), np.ones((25, 25))) > 0, cv2.GC_PR_FGD, cv2.GC_BGD).astype(np.uint8)
for p in ([[505, 230], [590, 215], [580, 320], [540, 400], [440, 510], [380, 500], [330, 480], [430, 340]], [[80, 215], [230, 235], [400, 350], [330, 410]], [[250, 175], [330, 210], [420, 290], [340, 260]], [[320, 490], [370, 510], [190, 635], [170, 640]]): cv2.fillPoly(m, [np.array(p, np.int32)], cv2.GC_FGD)
cv2.line(m, (600, 226), (768, 200), cv2.GC_FGD, 5)
hsv = cv2.cvtColor(a, cv2.COLOR_BGR2HSV); red = (hsv[..., 0] < 12) & (hsv[..., 1] > 150) & (hsv[..., 2] > 130); red[:, :680] = False; m[red] = cv2.GC_BGD
cv2.grabCut(a, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 8, cv2.GC_INIT_WITH_MASK)
k = ((m == 1) | (m == 3)).astype(np.uint8); n, l, st, _ = cv2.connectedComponentsWithStats(k); k = (l == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
cv2.fillPoly(k, [np.array([[160, 140], [177, 150], [184, 178], [208, 219], [190, 211], [160, 203]], np.int32)], 0)      # background seen between the two wings
tip = a[185:225, 690:].astype(np.float32); a[185:225, 690:] = np.minimum(tip, tip.min(2, keepdims=True) * 1.25 + 6).astype(np.uint8)      # petal colour reflected on the beak tip
k = cv2.morphologyEx(k, cv2.MORPH_CLOSE, np.ones((5, 5))); Z = 2; a = cv2.resize(a, None, fx=Z, fy=Z, interpolation=cv2.INTER_LANCZOS4)
al = cv2.GaussianBlur(cv2.resize(k.astype(np.float32), None, fx=Z, fy=Z, interpolation=cv2.INTER_CUBIC), (0, 0), 3); al = np.clip((al - .5) * 5 + .4, 0, 1); P = 40
al = np.pad(al, P); a = np.pad(a, ((P, P), (P, P), (0, 0)), mode="edge"); ring = cv2.GaussianBlur(cv2.dilate((al > .5).astype(np.float32), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (27, 27))), (0, 0), 1.5)
o = a * al[..., None] + 255 * (1 - al[..., None]); o = np.dstack([o, np.maximum(ring, al) * 255]).clip(0, 255).astype(np.uint8); ys, xs = np.where(o[..., 3] > 8); o = o[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
cv2.imwrite("public/hummingbird/thumb_bird.png", o); print(o.shape)
