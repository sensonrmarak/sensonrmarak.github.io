"""Step 2: cut the objects out of the cleaned pictures (paper white becomes transparent, shadows stay). usage: seasons_cutouts.py <work dir>"""
import sys, json, cv2, numpy as np
from PIL import Image
from scipy import ndimage as N
W = sys.argv[1] + "/up/"; O = "public/seasons/"; R = {}; K = 2
def load(i):
    im = np.asarray(Image.open(f"{W}{i}.png").convert("RGB")).astype(np.float32) / 255; return im
def flat(im, thr=.84):
    """divide out the studio gradient: quadratic fit to the paper"""
    h, w, _ = im.shape; y, x = np.mgrid[:h:8, :w:8]; s = im[::8, ::8]; mn, mx = s.min(2), s.max(2); g = (mn > thr) & (mx - mn < .06); lab, n = N.label(g); e = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}; g = np.isin(lab, list(e))
    B = lambda x, y: np.stack([np.ones_like(x), x, y, x * x, y * y, x * y], -1); a = B(x[g] / w, y[g] / h); q = np.linalg.lstsq(a, s[g], rcond=None)[0]; Y, X = np.mgrid[:h, :w]; return np.clip(im / np.clip(B(X / w, Y / h) @ q, .5, 1), 0, 1)
def matte(im, thr=.9, sat=.07, soft=(.02, .08)):
    mn, mx = im.min(2), im.max(2); lab, n = N.label((mn > thr) & (mx - mn < sat)); keep = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}; out = N.binary_dilation(np.isin(lab, list(keep)), iterations=2)
    ua = 1 - mn; g = np.clip((N.gaussian_filter(ua, 2) - soft[0]) / soft[1], 0, 1); ua = ua * g * g * (3 - 2 * g); a = np.ones(mn.shape, np.float32); a[out] = ua[out]; c = im.copy(); q = np.clip((im - (1 - ua[..., None])) / np.maximum(ua[..., None], 1e-3), 0, 1); c[out] = q[out]; a[a < .015] = 0; return c, a
def pick(a, pts, op=4, grow=14, thr=.35):
    """keep only the objects under the given points; thin pointer lines are cut off first"""
    s = a > thr; core = N.binary_opening(s, iterations=op) if op else s; lab, n = N.label(core); ids = {lab[int(y * K) - 6:int(y * K) + 7, int(x * K) - 6:int(x * K) + 7].max() for x, y in pts} - {0}; k = np.isin(lab, list(ids)); return a * np.clip(N.gaussian_filter(N.binary_dilation(k, iterations=grow).astype(np.float32), 2), 0, 1)
def wipe(a, *bx):
    a = a.copy()
    for x0, y0, x1, y1 in bx: a[y0 * K:y1 * K, x0 * K:x1 * K] = 0
    return a
def solid(im, c, a, pts):
    """fill the inside of a pale object: original colours, fully opaque"""
    from PIL import ImageDraw as D
    q = Image.new("L", (a.shape[1], a.shape[0])); D.Draw(q).polygon([(x * K, y * K) for x, y in pts], fill=255); m = N.gaussian_filter((np.asarray(q) > 0).astype(np.float32), 3); k = m > .002; c = c.copy(); c[k] = im[k]; a = a.copy(); a[k] = np.maximum(a, m)[k]; return c, a
def save(name, c, a, box, m=1700):
    x0, y0, x1, y1 = [int(v * K) for v in box]; A, C = a[y0:y1, x0:x1], c[y0:y1, x0:x1]; ys, xs = np.where(A > .05); l, r, t, b = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; im = Image.fromarray((np.dstack([C, A])[t:b, l:r] * 255 + .5).astype(np.uint8), "RGBA")
    if max(im.size) > m: q = m / max(im.size); im = im.resize((round(im.width * q), round(im.height * q)), Image.LANCZOS)
    im.save(f"{O}{name}.webp", quality=93, method=4); R[name] = dict(r=round(im.width / im.height, 4), box=[round((x0 + l) / K, 1), round((y0 + t) / K, 1), round((x0 + r) / K, 1), round((y0 + b) / K, 1)])
from PIL import ImageDraw as D_
def poly(shape, *P):
    q = Image.new("L", (shape[1], shape[0])); [D_.Draw(q).polygon([(x * K, y * K) for x, y in p], fill=255) for p in P]; return N.gaussian_filter(np.asarray(q).astype(np.float32) / 255, 1.2)
def hold(c, a, im, g=.93):
    """keep the inside of an object fully opaque even where it is nearly white"""
    k = N.binary_fill_holes(a > g); c = c.copy(); c[k] = im[k]; a = a.copy(); a[k] = 1; return c, a
def sat_only(im, a, sel, lo=.08):
    """inside `sel`, drop grey shadow and keep coloured paper"""
    sa = im.max(2) - im.min(2); return np.where(sel, a * np.clip((sa - lo) / .08, 0, 1), a)
def ring(shape, x, y, r): Y, X = np.mgrid[:shape[0], :shape[1]]; return np.clip(r * K - np.hypot(X - x * K, Y - y * K) + .5, 0, 1)
def star():
    """shape of the generator's corner mark, read from three pictures where it sits on plain paper"""
    A = []
    for i in (2, 6, 10, 15):
        g = cv2.imread(f"{sys.argv[1]}/{i}.png").astype(np.float32).mean(2)[600:672, 1188:1260]; y, x = np.mgrid[:72, :72]; e = (np.abs(x - 36) > 29) | (np.abs(y - 36) > 29); B = lambda x, y: np.stack([np.ones_like(x), x, y, x * x, y * y, x * y], -1).astype(np.float32); q = np.linalg.lstsq(B(x[e], y[e]), g[e], rcond=None)[0]; bg = B(x, y) @ q; A.append(((g - bg) / np.maximum(255 - bg, 6), np.maximum(255 - bg, 0)))
    a = sum(v * w for v, w in A) / sum(w for _, w in A); a = (a + a[::-1] + a[:, ::-1] + a[::-1, ::-1]) / 4; return np.clip(a, 0, .6)
im = flat(load(1)); c, a = matte(im, .95); save("term", im, ring(a.shape, 941, 378, 270.5), (660, 98, 1222, 660))
im = flat(load(3)); c, a = matte(im, .97); B1 = poly(a.shape, [(216, 338), (300, 296), (400, 262), (520, 234), (672, 222), (824, 234), (944, 262), (1040, 296), (1122, 338), (1066, 508), (1100, 624), (1056, 698), (930, 640), (800, 612), (672, 604), (544, 612), (414, 640), (290, 698), (246, 624), (282, 508)], [(236, 262), (284, 198), (470, 262), (440, 300)]); m = c * a[..., None] + 1 - a[..., None]; save("air", im, wipe(a, (200, 330, 232, 420)) * B1, (200, 190, 1140, 710))
im = flat(load(5)); c, a = matte(im, .95); g = ring(a.shape, 672, 380, 221.5); ax = poly(a.shape, [(752, 186), (778, 196), (806, 130), (822, 126), (820, 76), (782, 100), (788, 112)], [(592, 578), (566, 568), (538, 632), (522, 636), (526, 682), (566, 660), (556, 648)]); a = np.maximum(a * ax, g); c = np.where(g[..., None] > 0, im, c); save("tilt", c, a, (380, 60, 960, 705))
im = flat(load(7)); c, a = matte(im, .97, .04); c, a = hold(c, a, im, .6); save("sun", c, a * ring(a.shape, 672, 420, 99), (570, 318, 775, 522))
im = flat(load(8)); c, a = matte(im, .95); g = ring(a.shape, 672, 418, 246); save("zones", im, g, (420, 165, 925, 670))
im = load(10); save("moon", im, ring(im.shape, 1108, 421, 81.5), (1020, 335, 1195, 507))
im = load(11); im3 = im; st = cv2.resize(star(), None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)[..., None]; im = im.copy(); w = im[1200:1344, 2376:2520]; im[1200:1344, 2376:2520] = np.clip((w - st) / (1 - st), 0, 1); f = flat(im); c, a = matte(f, .93)
rex = poly(a.shape, [(150, 700), (150, 545), (190, 535.5), (205, 532), (225, 531.5), (235, 527.5), (241, 519), (245.5, 509.5), (254, 499.5), (265, 495.5), (277, 494.5), (295, 496.5), (308, 499.5), (320, 506.5), (326, 517), (324, 525), (317, 529), (299, 529.5), (294, 534), (302, 539), (315, 545.5), (316, 551), (307.5, 555.5), (292, 551.5), (274, 548.5), (265, 555.5), (257, 562.5), (252, 570), (254, 584), (264, 594), (262, 606), (240, 612), (240, 700)]); disc = ring(a.shape, 339, 432, 161); out = disc * (1 - rex); Y, X = np.mgrid[:a.shape[0], :a.shape[1]]
a1 = sat_only(im, a, (rex < .5), .05) * (1 - out); a1 = np.maximum(a1, rex * disc); c1 = np.where((rex * disc)[..., None] > 0, im, c); save("dinos", c1, a1 * (1 - poly(a.shape, [(412, 430), (450, 430), (450, 655), (424, 655), (412, 600)])) * (X < 436 * K), (30, 440, 440, 694)); 
a2 = sat_only(im, a, Y < 700 * K, .06) * (1 - ring(a.shape, 1005, 432, 161)); save("city", c, a2 * (1 - poly(a.shape, [(880, 480), (932, 480), (932, 662), (880, 662)])) * (X > 896 * K), (895, 495, 1285, 694))
im = load(12); f = flat(im[546 * K:680 * K, 892 * K:1026 * K]); c, a = matte(f, .9, .05); a = sat_only(f, a, np.ones(a.shape, bool), .1); lab, n = N.label(a > .3); z = N.sum(a, lab, range(1, n + 1)); a *= N.gaussian_filter(N.binary_dilation(lab == 1 + int(np.argmax(z)), iterations=3).astype(np.float32), 1); save("top", c, a, (0, 0, 134, 134))
im = load(13); q = (im[500 * K:540 * K, 1015 * K:1060 * K] * 255).astype(np.uint8).copy(); mk = np.zeros(q.shape[:2], np.uint8); cv2.line(mk, (36, 58), (89, 0), 255, 20); cv2.circle(mk, (40, 54), 12, 255, -1); im[500 * K:540 * K, 1015 * K:1060 * K] = cv2.inpaint(q, mk, 6, cv2.INPAINT_TELEA) / 255.; save("iceage", im, ring(im.shape, 985.5, 597.5, 92.5), (888, 500, 1084, 695))
im = load(14); g = im[292 * K:374 * K, 92 * K:174 * K].mean(2); g = cv2.resize(g, None, fx=5, fy=5, interpolation=cv2.INTER_CUBIC); a = np.clip((.62 - N.gaussian_filter(g, 5)) * 8, 0, 1); lab, n = N.label(a > .2); z = N.sum(a > .2, lab, range(1, n + 1)); a = a * np.isin(lab, [i + 1 for i in range(n) if z[i] > .03 * z.sum()]); a[490:, :345] = 0; l2, n2 = N.label(a > .03); a = a * np.isin(l2, [i for i in range(1, n2 + 1) if (l2 == i).sum() > 2000]); save("skater", np.zeros(a.shape + (3,), np.float32) + np.array([.10, .22, .32], np.float32), a.astype(np.float32), (0, 0, a.shape[1] / K, a.shape[0] / K))
json.dump(R, open("src/seasons/art.json", "w"), indent=0); T = Image.new("RGB", (4 * 520, 3 * 430), (255, 214, 170))
for i, n in enumerate(R): im = Image.open(f"{O}{n}.webp").convert("RGBA"); im.thumbnail((505, 420)); T.paste(im, ((i % 4) * 520 + 8, (i // 4) * 430 + 5), im)
T.save(sys.argv[1] + "/cut.png"); print({k: (v["r"], v["box"]) for k, v in R.items()})
