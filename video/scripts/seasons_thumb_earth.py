"""Realistic Earth for the 23.5-degree thumbnail: true axial lean, Sun from the left (December), day | night split on the vertical.
Maps: NASA Blue Marble, Black Marble, relief and clouds as shipped in vasturiano/three-globe (example/img, example/clouds).
usage: seasons_thumb_earth.py <folder with day.jpg night.jpg topo.png clouds.png>"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as N
I = sys.argv[1] + "/"; OUT, SS = 1100, 2; n = OUT * SS; T = np.radians(23.5); LON0 = -32.0
ld = lambda f, m: np.asarray(Image.open(I + f).convert(m).resize((4096, 2048), Image.LANCZOS), np.float32) / 255
day, night, topo = ld("day.jpg", "RGB"), ld("night.jpg", "RGB"), ld("topo.png", "L")
ca = Image.open(I + "clouds.png").convert("RGBA"); cl = np.asarray(ca, np.float32) / 255; cl = cl[..., 3] * cl[..., :3].mean(2)
g = (np.arange(n) + .5) / n * 2 - 1; x, y = np.meshgrid(g, -g); r2 = x * x + y * y; z = np.sqrt(np.clip(1 - r2, 0, 1)); R = np.sqrt(r2)
qx, qy = x * np.cos(T) - y * np.sin(T), x * np.sin(T) + y * np.cos(T)          # undo the lean: qy runs along the real axis
lat, lon = np.arcsin(np.clip(qy, -1, 1)), np.radians(LON0) + np.arctan2(qx, z)
def tex(t):
    h, w = t.shape[:2]; v = (.5 - lat / np.pi) * h - .5; u = ((lon / (2 * np.pi) + .5) % 1) * w - .5
    f = lambda c: N.map_coordinates(np.pad(c, ((0, 0), (2, 2)), mode="wrap"), [np.clip(v, 0, h - 1), u + 2], order=1)
    return f(t) if t.ndim == 2 else np.stack([f(t[..., k]) for k in range(3)], -1)
b = N.gaussian_filter(topo, 1.2); hill = tex(np.clip(1 - 9 * (np.roll(b, -2, 1) - np.roll(b, 2, 1)) * -1, .6, 1.4))
D, L, C, H = tex(day), tex(night), tex(cl), hill[..., None]
lum = D.mean(-1, keepdims=True); water = np.clip((D[..., 2:] - np.maximum(D[..., :1], D[..., 1:2]) + .0) * 9, 0, 1)
D = np.clip(lum + (D - lum) * 1.25, 0, 1) ** .54
D = D * (1 - water) * (.62 + .38 * H) * np.array([1.08, 1.06, .86]) + water * (D * .55 + np.array([.10, .30, .46]) * .95)
c = np.clip((C - .07) * 1.55, 0, 1)[..., None]; D = D * (1 - .85 * c) + .85 * c * np.array([.98, .99, 1.])
lam = np.clip(.50 + .62 * np.clip(-x * .62 + y * .30 + z * .62, 0, 1), 0, 1.1)[..., None]; D = D * lam
li = np.clip((np.minimum(L[..., :1], L[..., 1:2] * 1.15) - .5 * np.clip(L[..., 2:] - L[..., :1], 0, 1) - .10) * 2.6, 0, 1) * np.ones(3); li = np.clip(li + N.gaussian_filter(li, (5, 5, 0)) * .9, 0, 1) * np.array([1., .83, .50]); 
land = (1 - water); Nn = np.array([.050, .105, .190]) + land * (tex(day) ** .6) * np.array([.50, .43, .42]) * H + c * np.array([.20, .25, .32]); Nn = Nn + li * 1.7
Nn *= np.clip(.72 + .4 * z, 0, 1)[..., None]
k = np.clip((.010 - x) / .020, 0, 1); k = (k * k * (3 - 2 * k))[..., None]; im = D * k + Nn * (1 - k)
rim = (np.clip((R - .86) / .14, 0, 1) ** 2.4)[..., None]; im = im * (1 - rim * .55) + rim * .55 * (np.array([.50, .74, .96]) * k + np.array([.09, .19, .38]) * (1 - k))
a = np.clip((1 - R) * n / 2, 0, 1)[..., None]; o = np.concatenate([np.clip(im, 0, 1), a], -1)
o = o.reshape(OUT, SS, OUT, SS, 4).mean((1, 3)); Image.fromarray((o * 255).astype(np.uint8), "RGBA").save("public/seasons/thumb_earth.webp", quality=95)
