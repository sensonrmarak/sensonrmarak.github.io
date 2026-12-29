"""Real-data relief for the monsoon film: elevation and sea depth from the public AWS terrain tiles, coast and lakes from Natural Earth. No country borders.
usage (from video/): python3 scripts/monsoon3d_maps.py <geo work dir>     writes public/monsoon3d/{globe,north,megha}.webp
globe: seen from above 78 E 12 N. north / megha: relief blocks; src/monsoon3d/maps.tsx uses the same projection for everything drawn on top."""
import sys, os, json, numpy as np, cv2, subprocess
from concurrent.futures import ThreadPoolExecutor
W = sys.argv[1]; O = "public/monsoon3d/"; os.makedirs(W + "/t", exist_ok=True)
my = lambda la: np.degrees(np.log(np.tan(np.pi / 4 + np.radians(la) / 2)))
def tile(a):
    z, x, y = a; f = f"{W}/t/{z}_{x}_{y}.png"
    if not os.path.exists(f): subprocess.run(["curl", "-sSf", "--retry", "3", "-o", f, f"https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{x}/{y}.png"], check=True)
    q = cv2.imread(f).astype(np.float32); return q[..., 2] * 256 + q[..., 1] + q[..., 0] / 256 - 32768
def world(z, l0, l1, a0, a1):
    T = 360 / 2 ** z; y0, y1 = my(a0), my(a1); xa, xb, ya, yb = int((l0 + 180) // T), min(2 ** z - 1, int((l1 + 180) // T)), int((180 - y1) // T), int((180 - y0) // T)
    with ThreadPoolExecutor(12) as ex: r = list(ex.map(tile, [(z, x, y) for y in range(ya, yb + 1) for x in range(xa, xb + 1)]))
    n = xb - xa + 1; e = np.vstack([np.hstack(r[i * n:(i + 1) * n]) for i in range(yb - ya + 1)]); k = 256 / T
    return e, lambda lon, lat: (((lon + 180) - xa * T) * k, (180 - my(lat) - ya * T) * k)
def raster(name, P, shape):
    m = np.zeros(shape, np.uint8)
    for f in json.load(open(f"{W}/{name}.json"))["features"]:
        g = f["geometry"]
        for p in ([g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]):
            for i, r in enumerate(p): q = np.array(r)[:, :2]; x, y = P(q[:, 0], np.clip(q[:, 1], -84, 84)); cv2.fillPoly(m, [np.round(np.c_[x, y] * 16).astype(np.int64).clip(-2 ** 30, 2 ** 30).astype(np.int32)], 255 if i == 0 else 0, cv2.LINE_AA, 4)
    return m.astype(np.float32) / 255
def paint(e, land, lake, z, warm=0):
    """green lowland, tan hills, brown and white mountains, blue sea that darkens with depth; lit from the north-west"""
    ks = np.array([-6000, -3000, -200, 0], float); cs = np.array([[38, 92, 140], [58, 124, 172], [120, 186, 214], [150, 206, 226]], float)
    kl = np.array([0, 120, 400, 900, 1800, 3200, 4600, 5600], float); cl = np.array([[142, 178, 112], [162, 188, 120], [196, 196, 138], [206, 180, 128], [172, 136, 96], [186, 164, 142], [226, 218, 208], [252, 252, 252]], float)
    f = lambda k, c, v: np.stack([np.interp(v, k, c[:, i]) for i in range(3)], -1); h = cv2.GaussianBlur(e, (0, 0), .7); gx, gy = cv2.Sobel(h, cv2.CV_32F, 1, 0, ksize=3) / 8, cv2.Sobel(h, cv2.CV_32F, 0, 1, ksize=3) / 8
    s = (z + gx + gy) / np.sqrt(gx ** 2 + gy ** 2 + z * z); s = np.clip((s - 1) * .8, -.45, .16)[..., None]; L = land[..., None]
    c = f(kl, cl, np.maximum(e, 0)) * (1 + s) * L + f(ks, cs, np.minimum(e, -1)) * (1 + .25 * s) * (1 - L); return c * (1 - lake[..., None]) + np.array([120, 178, 206]) * lake[..., None]
def globe(name="globe", N=1500, lo=78, la=12):
    e, P = world(4, -180, 179.99, -84, 84); land, lake = raster("ne_50m_land", P, e.shape), raster("ne_50m_lakes", P, e.shape); c = paint(e, land, lake, 700).astype(np.float32); R = N / 2 - 2; y, x = np.mgrid[:N, :N].astype(np.float64); X, Y = (x - N / 2) / R, (N / 2 - y) / R; r = np.hypot(X, Y); Z = np.sqrt(np.clip(1 - r * r, 0, 1)); a = np.radians(la)
    lat = np.degrees(np.arcsin(np.clip(Y * np.cos(a) + Z * np.sin(a), -1, 1))); lon = (lo + np.degrees(np.arctan2(X, Z * np.cos(a) - Y * np.sin(a))) + 180) % 360 - 180; u, v = P(lon, np.clip(lat, -83.9, 83.9)); g = cv2.remap(c, u.astype(np.float32), v.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); g[lat < -66] = 246
    g = g * (.62 + .42 * np.clip(-.35 * X + .4 * Y + .85 * Z, 0, 1))[..., None]; A = np.clip((1 - r) * R, 0, 1) * 255; cv2.imwrite(O + name + ".webp", np.dstack([g[..., ::-1].clip(0, 255), A]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
def block(name, z, l0, l1, a0, a1, ex, top=.78, tall=.52, W_=1800, wall=74, up=.13):
    """relief block in simple perspective: back edge `top` as wide as the front edge; depth is `tall` of the width"""
    e, P = world(z, l0 - .5, l1 + .5, a0 - .5, a1 + .5); land, lake = raster("ne_50m_land", P, e.shape), raster("ne_50m_lakes", P, e.shape); c = paint(e, land, lake, 420 if z < 7 else 110).astype(np.float32); hh = np.maximum(cv2.GaussianBlur(e, (0, 0), 4.5) * .75 + cv2.GaussianBlur(e, (0, 0), 1.5) * .25, 0) * np.clip(land * 2, 0, 1)
    D = round(W_ * tall); T = round(W_ * up); H = T + D + wall + 6; im = np.zeros((H, W_, 4), np.float32); n = D * 2; y0, y1 = my(a0), my(a1); X = np.arange(W_); k = ex * W_ / 1e5
    inv = lambda m: np.degrees(2 * np.arctan(np.exp(np.radians(m))) - np.pi / 2)
    for i in range(n):
        v = i / (n - 1); s = top + (1 - top) * v; u = (X / W_ - .5) / s + .5; ok = np.where((u >= 0) & (u <= 1))[0]; px, py = P(l0 + (l1 - l0) * u[ok], np.full(len(ok), inv(y1 + (y0 - y1) * v))); g = lambda a: cv2.remap(a, px.astype(np.float32)[None], py.astype(np.float32)[None], cv2.INTER_LINEAR)[0]; h, col = g(hh), g(c); b = T + v * D; yt = b - h * k * s; m = int(np.ceil((b - yt).max())) + 1
        for d in range(m + 1): yy = np.round(yt + d).astype(int); q = (yy <= b + .5) & (yy >= 0); im[yy[q], ok[q], :3] = col[q]; im[yy[q], ok[q], 3] = 255
    g = np.random.default_rng(3); wv = cv2.GaussianBlur(g.standard_normal((1, W_)).astype(np.float32), (0, 0), 60)[0] * 90; sea = g_ = None
    for x in range(W_):                                             # cut face: sea water on top where there is sea, then soil layers
        u = x / W_; px, py = P(np.array([l0 + (l1 - l0) * u]), np.array([a0])); L = land[int(py[0]), int(px[0])]; hz = hh[int(py[0]), int(px[0])] * k
        for j in range(int(-hz), wall): col = (92, 158, 194) if L < .5 and j < 24 else (176, 140, 104) if j < 26 + wv[x] else (150, 118, 90) if j < 52 + wv[x] else (128, 104, 84); y = T + D + j; im[y, x, :3] = col; im[y, x, 3] = 255
    cv2.imwrite(O + name + ".webp", np.dstack([im[..., 2::-1].clip(0, 255), im[..., 3]]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90]); print(name, im.shape)
if __name__ == "__main__":
    globe(); globe("pacific", 1500, -160, 4); block("north", 6, 69, 97, 19.5, 34.5, 1.15); block("megha", 8, 89.4, 93.2, 23.7, 26.5, 3.6)
