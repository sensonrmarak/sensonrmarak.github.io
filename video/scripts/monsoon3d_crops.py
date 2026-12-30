"""Takes sugarcane (mostly irrigated, not a Kharif crop) out of the crop picture: joins the rice + cotton half to the maize + pulses half.
Run once from video/ after monsoon3d_cutouts.py."""
import json, numpy as np
from PIL import Image, ImageDraw, ImageFilter
P = "public/monsoon3d/crops.webp"; im = Image.open(P).convert("RGBA"); assert im.size == (1700, 600), "already joined"
SH, W = 345, 1355
def cut(poly, blur=1.2):
    m = Image.new("L", im.size); ImageDraw.Draw(m).polygon(poly, fill=255); return np.asarray(m.filter(ImageFilter.GaussianBlur(blur)), np.float32) / 255
a = np.asarray(im, np.float32); L = cut([(0, 0), (850, 0), (850, 230), (868, 260), (868, 412), (905, 412), (905, 600), (0, 600)])
R = cut([(1700, 0), (1700, 600), (1222, 600), (1222, 412), (1246, 395), (1246, 372), (1262, 344), (1300, 338), (1303, 238), (1335, 222), (1345, 0)])
sat = (a[..., :3].max(2) - a[..., :3].min(2)) / 255; k = np.clip((sat - .1) / .12, 0, 1); k[412:] = 1; k[:, 1420:] = 1; R *= k   # drop the grey shadow the cane left behind
def layer(m, x0): o = np.zeros((600, W, 4), np.float32); s = a.copy(); s[..., 3] *= m; n = min(W, 1700 - x0); o[:, :n] = s[:, x0:x0 + n]; return o
A, B = layer(L, 0), layer(R, SH); r = np.clip((np.arange(W) - 878) / 24, 0, 1)[None, :]; B[412:, :, 3] *= r   # soft join in the field
ab, aa = B[..., 3:] / 255, A[..., 3:] / 255; al = ab + aa * (1 - ab); rgb = (B[..., :3] * ab + A[..., :3] * aa * (1 - ab)) / np.maximum(al, 1e-4)
out = Image.fromarray(np.dstack([rgb, al * 255]).round().astype(np.uint8), "RGBA").crop((0, 130, W, 600)); out.save(P, quality=92)
J = "src/monsoon3d/art.json"; d = json.load(open(J)); d["crops"]["r"] = round(W / 470, 4); json.dump(d, open(J, "w"), indent=0)
