"""Paper-relief day map and city-light night map for the film's globe, from the public NASA maps shipped with the three-globe npm package.
usage: seasons_globe_maps.py <three-globe/example/img>"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as N
I = sys.argv[1] + "/"; S = (2560, 1280); r = lambda f, m="RGB": np.asarray(Image.open(I + f).convert(m).resize(S, Image.LANCZOS), np.float32) / 255
day, top, sea = r("earth-blue-marble.jpg"), r("earth-topology.png", "L"), r("earth-water.png", "L"); land = 1 - np.clip(N.gaussian_filter(sea, .7) * 1.6 - .3, 0, 1)
lat = np.linspace(90, -90, S[1])[:, None]; wrap = lambda x, s: N.gaussian_filter(x, s, mode=("nearest", "wrap"))
h = wrap(top, .8); gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)); gy = np.gradient(h, axis=0); hill = np.clip(1 + 5.5 * (gx + gy), .72, 1.25)
lum = day.mean(2, keepdims=True); L = np.clip((lum + (day - lum) * 1.25) * 1.45 + .13, 0, 1) * hill[..., None]                                  # brighter, warmer land
ice = ((lum[..., 0] > .55) & (np.abs(lat) > 58))[..., None]; L = np.where(ice, np.clip(.9 + .1 * hill[..., None], 0, 1), L)
lon = np.linspace(-180, 180, S[0])[None, :]; green = ((lon > -72) & (lon < -12)); sn = np.clip((lum[..., 0] - .3) / .2, 0, 1) * np.clip((lat - 44) / 6, 0, 1) * np.clip((76 - lat) / 4, 0, 1) * ~(green & (lat > 59)) * ~((lon > 65) & (lon < 105) & (lat < 47))
L = L * (1 - .85 * sn[..., None]) + np.array([.55, .62, .42]) * hill[..., None] * .85 * sn[..., None]                                         # the source map is a January one: no winter snow
cap = np.clip((lat - 79) / 4, 0, 1)[..., None]
deep, shal = np.array([.13, .42, .66]), np.array([.36, .69, .84]); near = np.clip(wrap(land, 14) * 1.7, 0, 1)[..., None]; O = deep * (1 - near) + shal * near
cut = np.clip(np.roll(wrap(land, 3), (3, 3), (0, 1)) - land, 0, 1)[..., None]; O = O * (1 - .42 * cut)                                          # paper-cut shadow at the coast
O = O * (1 - cap) + np.array([.93, .97, 1.]) * cap                                                                                      # sea ice at the pole
rng = np.random.default_rng(4); g = 1 + .02 * N.gaussian_filter(rng.standard_normal(S[::-1]), .8)[..., None] * 2
im = (L * land[..., None] + O * (1 - land[..., None])) * g; Image.fromarray((im.clip(0, 1) * 255).astype(np.uint8)).save("public/seasons/day.webp", quality=90)
n = r("earth-night.jpg"); li = np.clip((wrap(n[..., 0], .6) - .10) * 3.2, 0, 1)[..., None]; li = np.maximum(li, wrap(li[..., 0], 1.6)[..., None] * 1.5)
base = np.array([.045, .085, .17]) * (1 - land[..., None]) + np.array([.10, .15, .24]) * hill[..., None] * land[..., None]
nt = base + li * np.array([1., .78, .38]); Image.fromarray((nt.clip(0, 1) * 255).astype(np.uint8)).save("public/seasons/night.webp", quality=90)
