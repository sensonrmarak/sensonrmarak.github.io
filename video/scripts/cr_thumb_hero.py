"""Thumbnail hero: recolour only the cream paper of the scissors plate to gold; steel and coloured rungs keep their colours."""
import numpy as np
from PIL import Image
from scipy import ndimage
P = "public/crispr/img/"
a = np.asarray(Image.open(P + "scene_7_double_strand_break.png").convert("RGB")).astype(np.float32)
paper = np.median(a[100:140, 200:600].reshape(-1, 3), axis=0)
ch = a / a.sum(-1, keepdims=True)
dc = ch - paper / paper.sum()
g = lambda x, k=0.8: ndimage.gaussian_filter(x, k)
# rungs: strongly different hue · steel: cooler (bluer) than the paper · shadows: slightly warmer -> stay paper
rung = np.clip((g(np.abs(dc).sum(-1)) - 0.10) / 0.05, 0, 1)
yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]
box = (xx > 480) & (xx < 990) & (yy > 80) & (yy < 550)                             # the scissors only
steel = (g(dc[..., 2], 1.2) > 0.010) & box
steel = ndimage.binary_closing(steel, iterations=5)
lab, n = ndimage.label(steel)
sizes = ndimage.sum(steel, lab, range(1, n + 1))
steel = np.isin(lab, 1 + np.where(sizes > 200)[0])          # scissors + the blade tip showing behind the strand
keep = np.maximum(rung, g(steel.astype(np.float32), 0.9))[..., None]
gold = np.array([255, 200, 40], np.float32) * np.clip(a.mean(-1, keepdims=True) / paper.mean(), 0, 1.06) ** 1.25
m = a.mean(-1, keepdims=True)
art = np.clip((m + (a - m) * 1.35 - 128) * 1.12 + 128, 0, 255)                     # a little punch for the real art
Image.fromarray((gold * (1 - keep) + art * keep).clip(0, 255).astype(np.uint8)).save(P + "thumb_scissors_gold.png")
