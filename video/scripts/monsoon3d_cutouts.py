"""Step 2: cut the objects out of the cleaned pictures (paper white becomes transparent, shadows stay). usage: monsoon3d_cutouts.py <work dir>"""
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as N
W = sys.argv[1] + "/up/"; O = "public/monsoon3d/"; R = {}; K = 2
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
im = flat(load(1)); c, a = matte(im, .95); a = wipe(a, (0, 300, 400, 440), (990, 175, 1110, 208), (945, 485, 1120, 516), (535, 537, 696, 568), (965, 582, 1110, 612), (1190, 600, 1260, 670)); save("sub", c, a * (a > .06), (450, 66, 1256, 700))
im = flat(load(2)); c, a = matte(im, .95); a = wipe(a, (460, 84, 650, 141), (986, 250, 1215, 308)) * (1 - poly(a.shape, [(640, 185), (880, 185), (880, 306), (782, 306), (752, 291), (714, 285), (712, 277), (682, 276), (672, 283), (640, 283)])); save("heat", c, a, (160, 100, 1265, 712))
im = flat(load(3)); c, a = matte(im, .95); save("dio", c, wipe(a, (930, 60, 1300, 165), (170, 592, 392, 655), (922, 606, 1200, 662)), (100, 62, 1245, 722))
im = load(5); mn, mx = im.min(2), im.max(2); r, g, b = im[..., 0], im[..., 1], im[..., 2]; cy = (b - r > .12) & (g > .35); ink = ((mn < .74) | (mx - mn > .12)) & ~cy; lab, n = N.label(N.binary_opening(ink, iterations=1)); sz = N.sum(ink, lab, range(1, n + 1)); big = np.isin(lab, [i + 1 for i in range(n) if sz[i] > 9000]); m = N.binary_fill_holes(N.binary_closing(big, iterations=5)); m = N.binary_opening(m, iterations=3); m[636 * K:] = 0
isl = N.binary_dilation(ink, iterations=1); isl[:, :1005 * K] = 0; isl[:500 * K] = 0; isl[:, 1065 * K:] = 0; m = m | isl; a = np.clip(N.gaussian_filter(m.astype(np.float32), 1.3) * 1.5 - .35, 0, 1); save("india", im, a, (430, 30, 1106, 675))
im = flat(load(6)); c, a = matte(im, .95); save("ghats", c, wipe(a, (0, 0, 1344, 100), (110, 165, 357, 352), (1008, 190, 1290, 275), (900, 608, 1130, 668)), (84, 120, 1320, 712))
im = flat(load(10))
def mirror(cx, pts):                                             # the pointer line crossed the rim: borrow the same stretch from the other side
    global im; q = poly(im.shape, pts)[..., None]; q = N.gaussian_filter(q, (4, 4, 0)); X = np.clip(np.round(2 * cx * K - np.arange(im.shape[1])).astype(int), 0, im.shape[1] - 1); im = im * (1 - q) + im[:, X] * q
mirror(365, [(262, 420), (292, 420), (250, 478), (222, 478)]); mirror(979, [(1048, 420), (1080, 420), (1122, 478), (1092, 478)])
u = np.linspace(0, 1, 26)[None, :, None]; im[886:948, 1331:1357] = im[886:948, 1330:1331] * (1 - u) + im[886:948, 1357:1358] * u
c, a = matte(im, .97, .04); a = wipe(a, (0, 0, 1344, 125), (300, 145, 440, 194), (905, 140, 1045, 194), (600, 330, 748, 408), (60, 516, 320, 602), (1030, 516, 1300, 602), (300, 672, 1050, 730))
c, a = hold(c, a, im, .5); L_ = poly(a.shape, [(140, 180), (640, 180), (640, 445), (400, 470), (384, 528), (330, 528), (330, 480), (140, 470)]); R_ = poly(a.shape, [(700, 170), (1210, 170), (1210, 470), (1012, 480), (1012, 528), (960, 528), (942, 470), (700, 445)]); B_ = poly(a.shape, [(380, 474), (965, 474), (965, 528), (704, 540), (640, 540), (380, 528)]) ; F_ = poly(a.shape, [(590, 560), (603, 555), (636, 470), (650, 452), (672, 446), (694, 452), (708, 470), (741, 555), (850, 545), (880, 650), (465, 650), (490, 545)])
save("panL", c, a * L_, (140, 180, 640, 530)); save("panR", c, a * R_, (700, 170, 1210, 530)); save("beamL", c, a * B_ * (1 - L_) * (1 - F_), (380, 440, 640, 545)); save("beamR", c, a * B_ * (1 - R_) * (1 - F_), (704, 440, 965, 545)); save("stand", c, a * F_, (465, 440, 880, 652))
im = flat(load(12)); c, a = matte(im, .95); save("crops", c, wipe(a, (0, 0, 1344, 135), (497, 235, 554, 292), (942, 187, 998, 243), (1156, 346, 1213, 402), (0, 519, 1344, 756)), (140, 140, 1230, 519))
im = load(13); C_ = [(16, 60), (30, 38), (60, 20), (75, 16), (305, 52), (325, 62), (335, 82), (335, 590), (328, 605), (302, 621), (290, 621), (35, 582), (20, 572), (16, 555)]
for i, nm in enumerate(("card1", "card2", "card3")): save(nm, im, poly(im.shape, [((420 + (x + 441 * i) * 1.5) / 2, (380 + y * 1.5) / 2) for x, y in C_]), (200 + 330 * i, 190, 480 + 330 * i, 670))
im = flat(load(14)); c, a = matte(im, .95); save("steady", c, wipe(a, (640, 240, 670, 440)), (62, 246, 655, 664)); save("burst", c, wipe(a, (680, 240, 696, 486)), (686, 244, 1282, 664))
im = load(15); q = lambda P: [((1500 + x * .6935) / 2, (200 + (y - 642) * .693) / 2) for x, y in P]
m = poly(im.shape, q([(121, 708), (427, 814), (359, 925), (52, 812)]), q([(424, 814), (433, 820), (460, 886), (458, 902), (362, 924)]), q([(415, 888), (465, 862), (464, 842), (474, 836), (485, 842), (490, 860), (533, 828), (532, 756), (542, 752), (552, 756), (552, 806), (566, 795), (647, 822), (647, 802), (655, 798), (663, 804), (663, 830), (692, 836), (690, 984), (566, 1068), (567, 1090), (545, 1097), (533, 1090), (532, 1076), (470, 1046), (420, 990)]), q([(318, 963), (301, 995), (304, 1040), (333, 1095), (385, 1136), (440, 1153), (473, 1143), (485, 1112), (472, 1052), (440, 1000), (400, 972), (355, 960)]), q([(615, 940), (640, 934), (745, 918), (760, 922), (692, 1036), (680, 1032), (640, 968)]), q([(760, 920), (1178, 1062), (1107, 1200), (687, 1046)])); save("sat", im, m, (760, 100, 1170, 310))
im = flat(load(16)); im[255 * K:530 * K, :664 * K] = 1; Image.fromarray((im[:, 612 * K:] * 255).astype(np.uint8)).save(O + "thumb.webp", quality=93)
json.dump(R, open("src/monsoon3d/art.json", "w"), indent=0); T = Image.new("RGB", (5 * 520, 4 * 330), (255, 214, 170))
for i, n in enumerate(R): im = Image.open(f"{O}{n}.webp").convert("RGBA"); im.thumbnail((505, 320)); T.paste(im, ((i % 5) * 520 + 8, (i // 5) * 330 + 5), im)
T.save(sys.argv[1] + "/cut.png"); print({k: (v["r"], v["box"]) for k, v in R.items()})
