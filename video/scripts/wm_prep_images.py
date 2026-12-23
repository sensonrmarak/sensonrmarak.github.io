"""Cuts each picture out of its white-bordered card and each sticker out of its paper background; writes src/worldmodels/art.ts.
usage: python3 scripts/wm_prep_images.py <16 files: scenes 1-12, then falling_apple 3d_cube robot_hand gpu_chip>"""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
# picture rectangles in the 1024-wide view; 2, 7, 11 and 12 are framed to the artwork; 5 is a tilted print, given by its corners
R = {1: (85, 170, 939, 853), 2: (90, 180, 934, 878), 3: (103, 222, 921, 802), 4: (94, 198, 930, 826), 6: (104, 233, 920, 791), 7: (146, 146, 877, 877),
     8: (103, 229, 921, 795), 9: (86, 260, 938, 766), 10: (92, 216, 931, 808), 11: (102, 122, 921, 880), 12: (88, 180, 936, 878)}
Q5 = ((123, 351), (231, 816), (909, 663), (779, 210)); ratio = []            # TL, BL, BR, TR
for i, f in enumerate(sys.argv[1:], 1):
    im = Image.open(f).convert("RGB"); s = im.width / 1024
    if i <= 12:
        if i == 5: o = im.transform((1900, 1300), Image.QUAD, [v * s for p in Q5 for v in p], Image.BICUBIC)
        else: a, b, c, d = R[i]; o = im.crop(tuple(round(v * s) for v in (a + 2, b + 2, c - 2, d - 2)))
        if o.width < 1900: o = o.resize((1900, round(1900 * o.height / o.width)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 60, 2))
        o.save(f"public/worldmodels/scene_{i}.jpg", quality=93); ratio.append(round(o.width / o.height, 3)); print(i, im.size, o.size)
    else:
        n = ("falling_apple", "3d_cube", "robot_hand", "gpu_chip")[i - 13]; x = np.asarray(im).astype(int)
        lab, m = ndi.label(x.min(2) >= (241 if n == "gpu_chip" else 249)); sz = ndi.sum(np.ones_like(lab), lab, range(1, m + 1)); keep = np.isin(lab, 1 + np.where(sz > 900 * s * s)[0])
        mask = ndi.binary_erosion(ndi.binary_fill_holes(ndi.binary_closing(keep, iterations=9 if n == "gpu_chip" else 3)), iterations=1)
        al = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1)); o = im.convert("RGBA"); o.putalpha(al); o = o.crop(al.getbbox())
        o.save(f"public/worldmodels/sticker_{n}.png"); print(n, im.size, o.size)
open("src/worldmodels/art.ts", "w").write("/** width / height of each scene picture (written by scripts/wm_prep_images.py) */\nexport const RATIO = " + str(ratio) + ";\n")
