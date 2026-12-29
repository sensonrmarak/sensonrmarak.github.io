"""Cuts each photo out of its white-bordered card and each sticker out of its paper background.
usage: python3 scripts/td_prep_images.py <uploads dir> <16 file ids, scenes 1-12 then water_bear tun_capsule radiation_symbol vaccine_vial>"""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
D, ids = sys.argv[1], sys.argv[2:]
# photo rectangles in the 1152-wide view, inset 2 px so no white edge remains; 2 and 7 are framed to the artwork
R = {1: (149, 134, 1003, 730), 2: (107, 105, 1002, 758), 3: (127, 171, 1025, 692), 4: (274, 135, 878, 728), 5: (107, 172, 1045, 691), 6: (194, 172, 957, 691),
     7: (82, 84, 1002, 780), 8: (202, 167, 949, 696), 9: (143, 149, 1009, 720), 10: (124, 159, 1028, 704), 11: (163, 145, 988, 718), 12: (190, 163, 962, 700)}
for i, k in enumerate(ids, 1):
    im = Image.open(f"{D}/{k}-image.png").convert("RGB"); s = im.width / 1152
    if i <= 12:
        a, b, c, d = R[i]; o = im.crop(tuple(round(v * s) for v in (a + 2, b + 2, c - 2, d - 2)))
        if o.width < 1900: o = o.resize((1900, round(1900 * o.height / o.width)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 60, 2))
        o.save(f"public/tardigrades/scene_{i}.jpg", quality=93); print(i, im.size, o.size, round(o.width / o.height, 3))
    else:
        n = ("water_bear", "tun_capsule", "radiation_symbol", "vaccine_vial")[i - 13]; x = np.asarray(im).astype(int)
        lab, m = ndi.label(x.min(2) >= 250); sz = ndi.sum(np.ones_like(lab), lab, range(1, m + 1)); rim = lab == 1 + int(np.argmax(sz))
        mask = ndi.binary_fill_holes(ndi.binary_closing(rim, iterations=3)); mask = ndi.binary_erosion(mask, iterations=1)
        al = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1)); o = im.convert("RGBA"); o.putalpha(al); o = o.crop(al.getbbox())
        o.save(f"public/tardigrades/sticker_{n}.png"); print(n, im.size, o.size)
