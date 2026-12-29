"""Step 2: cut the objects out of the cleaned pictures (paper white becomes transparent, shadows stay). usage: tibet_cutouts.py <work dir>"""
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as N
W = sys.argv[1] + "/up/"; O = "public/tibet/"; R = {}; K = 2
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
im = flat(load(2)); c, a = matte(im, .93); save("block", c, pick(a, [(672, 500), (400, 400)], 4, 60, .3), (190, 60, 1230, 740))
im = load(3); c, a = matte(im, .9); save("plane3", c, pick(a, [(560, 257)], 3, 5), (405, 195, 675, 285))
p = np.zeros(a.shape, np.float32); from PIL import ImageDraw as D_; q = Image.new("L", (a.shape[1], a.shape[0])); D_.Draw(q).polygon([(x * K, y * K) for x, y in ((560, 720), (585, 585), (640, 545), (690, 505), (735, 485), (775, 448), (815, 480), (840, 455), (880, 415), (930, 395), (960, 340), (1003, 318), (1050, 365), (1095, 410), (1130, 430), (1165, 422), (1215, 445), (1296, 470), (1296, 720))], fill=255); save("everest", c, pick(a, [(980, 420), (780, 520)], 3, 6) * (np.asarray(q) > 0), (560, 310, 1192, 556))
im = flat(load(4)); c, a = matte(im, .95); c, a = solid(im, c, wipe(a, (870, 60, 1260, 165), (150, 180, 272, 262), (150, 335, 246, 445), (735, 100, 812, 148)), [(330, 160), (500, 128), (900, 185), (1062, 206), (1120, 244), (1155, 330), (1150, 428), (1205, 428), (1205, 484), (1130, 520), (800, 600), (560, 650), (400, 660), (300, 560), (262, 420), (275, 260)]); save("cabin", c, a, (175, 100, 1215, 700))
im = load(5); im[2 * 404:2 * 428, 2 * 278:2 * 304] = im[2 * 404:2 * 428, 2 * 306:2 * 332]; save("brain", im, np.ones(im.shape[:2], np.float32), (77, 381, 361, 682))
im = flat(load(6)); c, a = matte(im, .93); save("plane6", c, pick(a, [(230, 240)], 3, 6), (115, 165, 320, 282)); save("peaks", c, pick(a, [(1000, 520)], 4, 20), (690, 340, 1280, 650))
im = flat(load(7)); c, a = matte(im, .94); save("oxygen", c, pick(a, [(700, 300), (680, 570), (380, 350), (900, 180), (1000, 220)], 0, 40, .1), (230, 112, 1110, 700))
im = load(8); c, a = matte(im, .93); save("plane8", c, pick(a, [(480, 290), (430, 328)], 5, 12), (100, 170, 630, 355))
im = flat(load(9)); c, a = matte(im, .95); save("waves", c, wipe(a, (0, 0, 1344, 112), (100, 200, 330, 262), (945, 150, 1200, 215), (200, 598, 380, 650), (985, 585, 1290, 650)), (150, 112, 1200, 730))
im = flat(load(10)); c, a = matte(im, .95); c, a = solid(im, c, wipe(a, (0, 0, 1344, 80), (390, 150, 572, 215), (815, 445, 1000, 505), (745, 572, 1000, 612), (670, 630, 1000, 700), (1000, 430, 1344, 700)), [(230, 400), (600, 280), (1180, 98), (1262, 104), (925, 352), (800, 440), (480, 640), (380, 600)]); save("wing", c, a, (150, 80, 1300, 730))
im = flat(load(12)); c, a = matte(im, .93); save("plane12", c, pick(a, [(680, 582)], 2, 5), (565, 540, 790, 614))
im = load(14); c, a = matte(im, .9); save("sat", c, pick(a, [(885, 150), (825, 115), (940, 195)], 2, 8), (775, 75, 990, 242)); c, a = matte(im, .78, .12); save("dish", c, pick(a, [(180, 495), (168, 535)], 0, 4), (140, 455, 218, 556))
def ridge(name, x0, y0, base):
    """the picture stops at a straight edge: give the mountain a real right-hand slope and a solid foot"""
    im = np.asarray(Image.open(f"{O}{name}.webp").convert("RGBA")).astype(np.float32).copy(); h, w, _ = im.shape; X = np.arange(w); g = np.random.default_rng(7); n = N.gaussian_filter1d(g.standard_normal(w), 3) * 9 + N.gaussian_filter1d(g.standard_normal(w), 11) * 30
    lim = np.interp(X, [x0 * w, w - 1], [y0 * h, h]) + n * np.clip((X - x0 * w) / 60, 0, 1) * np.clip((w - X) / 60, 0, 1); Y = np.arange(h)[:, None]
    if base:
        top = np.argmax(im[..., 3] > 128, 0); hole = (Y > top[None] + 4) & (im[..., 3] < 250) & (im[..., 3].max(0) > 128)[None]; al = im[..., 3:4] / 255; im[..., :3] = np.where(hole[..., None], im[..., :3] * al + np.array([34, 51, 66]) * (1 - al), im[..., :3]); im[..., 3][hole] = 255
    cut = np.where(X >= x0 * w, np.clip(Y - lim[None] + .5, 0, 1), 1); im[..., 3] *= cut; edge = np.clip(1 - np.abs(Y - lim[None] - 3) / 4, 0, 1) * (X >= x0 * w); im[..., :3] = im[..., :3] * (1 - edge[..., None]) + np.array([34, 51, 66]) * edge[..., None]
    Image.fromarray(im.clip(0, 255).astype(np.uint8), "RGBA").save(f"{O}{name}.webp", quality=93, method=4)
ridge("peaks", .845, .2, True); ridge("everest", .8, .32, False)
json.dump(R, open("src/tibet/art.json", "w"), indent=0); T = Image.new("RGB", (4 * 640, 4 * 420), (255, 236, 200))
for i, n in enumerate(R): im = Image.open(f"{O}{n}.webp").convert("RGBA"); im.thumbnail((620, 400)); T.paste(im, ((i % 4) * 640 + 10, (i // 4) * 420 + 10), im)
T.save(sys.argv[1] + "/cut.png"); print({k: v["r"] for k, v in R.items()})
