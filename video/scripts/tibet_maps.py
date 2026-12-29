"""Real-data maps for "Why Planes Avoid Tibet": elevation from the public AWS terrain tiles, coastlines and lakes from Natural Earth. No country borders.
usage (from video/): python3 scripts/tibet_maps.py <geo work dir>
Writes public/tibet/map_asia.webp, map_europe.webp and src/tibet/geo.json. Maps are Web Mercator; "my" is the Mercator latitude in degrees."""
import sys, os, json, numpy as np, cv2, subprocess
from concurrent.futures import ThreadPoolExecutor
W = sys.argv[1]; os.makedirs(W + "/t", exist_ok=True); Z = 6; T = 360 / 2 ** Z
my = lambda la: np.degrees(np.log(np.tan(np.pi / 4 + np.radians(la) / 2))); ila = lambda y: np.degrees(2 * np.arctan(np.exp(np.radians(y))) - np.pi / 2)
def tile(a):
    x, y = a; f = f"{W}/t/{Z}_{x}_{y}.png"
    if not os.path.exists(f): subprocess.run(["curl", "-sSf", "--retry", "3", "-o", f, f"https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{Z}/{x}/{y}.png"], check=True)
    q = cv2.imread(f).astype(np.float32); return q[..., 2] * 256 + q[..., 1] + q[..., 0] / 256 - 32768
def dem(l0, l1, y0, y1, ppd):
    xa, xb, ya, yb = int((l0 + 180) // T), int((l1 + 180) // T), int((180 - y1) // T), int((180 - y0) // T)
    with ThreadPoolExecutor(12) as ex: r = list(ex.map(tile, [(x, y) for y in range(ya, yb + 1) for x in range(xa, xb + 1)]))
    n = xb - xa + 1; e = np.vstack([np.hstack(r[i * n:(i + 1) * n]) for i in range(yb - ya + 1)]); k = 256 / T
    e = e[int((180 - y1 - ya * T) * k):int((180 - y0 - ya * T) * k), int((l0 + 180 - xa * T) * k):int((l1 + 180 - xa * T) * k)]
    return cv2.resize(e, (round((l1 - l0) * ppd), round((y1 - y0) * ppd)), interpolation=cv2.INTER_AREA)
def polys(g): return [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]
def raster(name, l0, y1, ppd, shape):
    m = np.zeros(shape, np.uint8)
    for f in json.load(open(f"{W}/{name}.json"))["features"]:
        for p in polys(f["geometry"]):
            for i, r in enumerate(p):
                q = np.array(r)[:, :2]; q = np.c_[(q[:, 0] - l0) * ppd, (y1 - my(np.clip(q[:, 1], -80, 84))) * ppd]; cv2.fillPoly(m, [np.round(q * 16).astype(np.int32)], 255 if i == 0 else 0, cv2.LINE_AA, 4)
    return m.astype(np.float32) / 255
mix = lambda a, b, t: a * (1 - t[..., None]) + np.array(b, np.float32) * t[..., None]
def draw(out, l0, l1, y0, y1, ppd, tint):
    e = dem(l0, l1, y0, y1, ppd); land = raster("ne_50m_land", l0, y1, ppd, e.shape); lake = raster("ne_50m_lakes", l0, y1, ppd, e.shape)
    h = cv2.GaussianBlur(e, (0, 0), .8); gx, gy = cv2.Sobel(h, cv2.CV_32F, 1, 0, ksize=3) / 8, cv2.Sobel(h, cv2.CV_32F, 0, 1, ksize=3) / 8; z = 420.
    s = (z + gx + gy) / np.sqrt(gx ** 2 + gy ** 2 + z * z) / 1.0; s = np.clip((s - 1) * .9, -.42, .12)
    c = np.full(e.shape + (3,), 251, np.float32); c = mix(c, (238, 226, 210), np.clip((e - 700) / 2600, 0, 1) * .55 * tint); c = mix(c, (246, 190, 166), np.clip((e - 2900) / 1500, 0, 1) * .75 * tint); c = mix(c, (255, 252, 250), np.clip((e - 5400) / 700, 0, 1) * .85 * tint)
    c = c * (1 + s[..., None]); sea = np.full_like(c, 0) + np.array([222, 239, 246], np.float32); c = sea * (1 - land[..., None]) + c * land[..., None]; c = mix(c, (186, 222, 236), lake)
    ed = cv2.morphologyEx((land * 255).astype(np.uint8), cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)).astype(np.float32) / 255; c = mix(c, (120, 150, 165), ed * .55)
    cv2.imwrite(out, cv2.cvtColor(np.clip(c, 0, 255).astype(np.uint8), cv2.COLOR_RGB2BGR), [cv2.IMWRITE_WEBP_QUALITY, 90]); return e
A = (45, 150, -4, 62, 38); B = (-14, 36, 36, 82, 34)
e = draw("public/tibet/map_asia.webp", *A, 1); draw("public/tibet/map_europe.webp", *B, .55)
# plateau edge: the smoothed 3,600 m line, limited to the Natural Earth "Plateau of Tibet" region
l0, l1, y0, y1, p = A; reg = np.zeros(e.shape, np.uint8)
for f in json.load(open(W + "/ne_10m_geography_regions_polys.json"))["features"]:
    q = {k.lower(): v for k, v in f["properties"].items()}
    if q.get("name") == "PLATEAU OF TIBET":
        for r in polys(f["geometry"]): r = np.array(r[0]); cv2.fillPoly(reg, [np.round(np.c_[(r[:, 0] - l0) * p, (y1 - my(r[:, 1])) * p]).astype(np.int32)], 1)
reg = cv2.dilate(reg, np.ones((61, 61), np.uint8)); m = ((cv2.GaussianBlur(e, (0, 0), 16) > 3600) & (reg > 0)).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (241, 241))); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41)))
c = max(cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)[:, 0].astype(float); n = len(c); k = np.exp(-(np.arange(-30, 31) / 12.) ** 2); k /= k.sum(); c = np.stack([np.convolve(np.r_[c[-30:, i], c[:, i], c[:30, i]], k, "valid") for i in (0, 1)], 1)[::9]
ll = np.c_[c[:, 0] / p + l0, ila(y1 - c[:, 1] / p)]
def area(r): r = np.radians(np.array(r)); x, y = r[:, 0], np.sin(r[:, 1]); return abs(np.sum(x * np.roll(y, -1) - np.roll(x, -1) * y)) / 2 * 6371 ** 2 / 1e6
print("plateau outline", len(ll), "points", round(area(ll), 2), "million km2")
we = []; WE = {"France", "Spain", "Portugal", "Germany", "Italy", "United Kingdom", "Ireland", "Belgium", "Netherlands", "Luxembourg", "Switzerland", "Austria"}; tot = 0
for f in json.load(open(W + "/ne_50m_admin_0_countries.json"))["features"]:
    if (f["properties"].get("ADMIN") or f["properties"].get("admin")) in WE:
        for r in polys(f["geometry"]):
            q = np.array(r[0]); a = area(q)
            if a > .003 and q[:, 0].min() > -12 and q[:, 1].min() > 34: tot += a; we.append(np.round(q[:: 2 if len(q) > 60 else 1], 2).tolist())
print("western Europe", round(tot, 2), "million km2")
globe = [np.round(np.array(r[0])[::(3 if len(r[0]) > 60 else 1), :2], 1).tolist() for f in json.load(open(W + "/ne_50m_land.json"))["features"] for r in polys(f["geometry"]) if len(r[0]) > 24]
json.dump({"asia": A, "europe": B, "plateau": np.round(ll, 3).tolist(), "we": we, "globe": globe}, open("src/tibet/geo.json", "w"), separators=(",", ":"))
