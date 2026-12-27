"""Cuts the thorium film's pictures out of their white-bordered cards (split pictures become two panels) and lifts the four stickers off their paper.
usage (from video/): python3 scripts/th_prep_images.py <16 pictures in the brief's order>"""
import sys, cv2, numpy as np
from PIL import Image, ImageFilter
D = "public/thorium/"; f = sys.argv[1:]; H = 1240; R = {}
BOX = {"1a": (1, 109, 333, 428, 820), "1b": (1, 436, 333, 756, 820), "2": (2, 90, 134, 774, 1006), "3": (3, 137, 232, 728, 922), "4": (4, 0, 0, 864, 1152), "5": (5, 109, 253, 756, 900), "6": (6, 132, 184, 733, 972), "7": (7, 109, 236, 756, 914),
       "8": (8, 102, 152, 764, 1004), "9": (9, 109, 190, 756, 1004), "10a": (10, 74, 309, 428, 843), "10b": (10, 436, 309, 790, 843), "11": (11, 57, 348, 807, 850), "12": (12, 109, 139, 756, 1003)}
for k, (i, *b) in BOX.items():
    a = Image.open(f[i - 1]).convert("RGB").crop(b); h = min(H, round(1500 * a.height / a.width)); a = a.resize((round(a.width * h / a.height), h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 60, 2)); a.save(D + f"pic_{k}.jpg", quality=93); R[k] = round(a.width / a.height, 4)
open("src/thorium/art.ts", "w").write("/** width / height of each picture (written by scripts/th_prep_images.py) */\nexport const RATIO: Record<string, number> = {" + ", ".join(f'"{k}": {v}' for k, v in R.items()) + "};\n"); print(R)
for n, p in zip(("sand", "tile", "server", "plug"), f[12:]):
    a = cv2.imread(p); m = (a.min(2) >= 250).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5))); c, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(c, key=cv2.contourArea)
    k = np.zeros((m.shape[0] * 4, m.shape[1] * 4), np.uint8); cv2.fillPoly(k, [c * 4 + 2], 255); al = cv2.resize(cv2.erode(cv2.GaussianBlur(k, (0, 0), 5), np.ones((5, 5))), m.shape[::-1], interpolation=cv2.INTER_AREA)
    al = np.clip((al.astype(np.float32) - 128) * 2 + 128, 0, 255).astype(np.uint8); o = np.dstack([a, al]); ys, xs = np.where(al > 8); o = o[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; cv2.imwrite(D + f"sticker_{n}.png", o); print(n, o.shape)
