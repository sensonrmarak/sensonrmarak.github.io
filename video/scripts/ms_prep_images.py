"""Cuts the Mantis Shrimp Short's pictures out of their white-bordered cards (the tilted print is straightened, the two-panel picture becomes two) and lifts the gauge sticker off its paper.
usage (from video/): python3 scripts/ms_prep_images.py shrimp.png cavitation.png armor.png aerospace.png gauge.png"""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = "public/mantis/"; f = sys.argv[1:]; W = 1080
def save(o, n): o = o.resize((W, round(W * o.height / o.width)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.8, 70, 2)); o.save(D + f"shrimp_{n}.jpg", quality=94); print(n, o.size, "card height", round(884 * o.height / W))
op = lambda i: Image.open(f[i]).convert("RGB")
save(op(0).crop((249, 93, 1095, 663)), "1")
flat = op(1).transform((1108, 608), Image.QUAD, (114, 86, 123, 690, 1229, 673, 1220, 68), Image.BICUBIC); save(flat.crop((0, 0, 1010, 608)), "2")
save(op(2).crop((268, 78, 1085, 676)), "3"); save(op(3).crop((90, 134, 666, 614)), "4a"); save(op(3).crop((678, 122, 1254, 602)), "4b")
im = op(4).crop((408, 114, 936, 642)); a = np.asarray(im).astype(int); ys, xs = np.where(a.min(2) >= 252); cx, cy, r = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2, (xs.max() - xs.min()) / 2 - 1
m = Image.new("L", (528 * 4,) * 2); ImageDraw.Draw(m).ellipse([(cx - r) * 4, (cy - r) * 4, (cx + r) * 4, (cy + r) * 4], fill=255); im.putalpha(m.resize((528, 528), Image.LANCZOS)); im = im.crop(im.getbbox()); im.save(D + "sticker_gauge.png"); print("gauge", im.size)
