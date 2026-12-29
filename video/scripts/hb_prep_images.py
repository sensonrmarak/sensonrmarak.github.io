"""Cuts the Hummingbird Short's pictures out of their white-bordered cards (each two-panel picture becomes two pictures) and lifts the rotor sticker off its paper.
usage (from video/): python3 scripts/hb_prep_images.py hover.png figure8.png heart.png torpor.png rotor.png"""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
D = "public/hummingbird/"; f = sys.argv[1:]
R = {"hover": (0, (258, 102, 1086, 654)), "figure8": (1, (174, 72, 1172, 672)), "heart": (2, (232, 76, 1126, 690)), "active": (3, (169, 180, 670, 602)), "torpor": (3, (674, 196, 1175, 618))}
for n, (i, b) in R.items():
    o = Image.open(f[i]).convert("RGB").crop(b); h = round(1080 * o.height / o.width)
    o = o.resize((1080, h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.8, 70, 2)); o.save(D + f"short_{n}.jpg", quality=94); print(n, o.size, round(900 * h / 1080))
im = Image.open(f[4]).convert("RGB"); x = np.asarray(im).astype(int)
lab, m = ndi.label(x.min(2) >= 250); sz = ndi.sum(np.ones_like(lab), lab, range(1, m + 1)); keep = np.isin(lab, 1 + np.where(sz > 700)[0])
mask = ndi.binary_erosion(ndi.binary_fill_holes(ndi.binary_closing(keep, iterations=3)), iterations=1); l2, k = ndi.label(mask); mask = l2 == 1 + np.argmax(ndi.sum(mask, l2, range(1, k + 1)))
al = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.9)); o = im.convert("RGBA"); o.putalpha(al); o = o.crop(al.getbbox()); o.save(D + "sticker_rotor.png"); print("rotor", o.size)
