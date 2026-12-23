"""Thumbnail hero: the robot hand and egg cut free of the sticker's white (gaps between the fingers too), then a thin white rim."""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
im = Image.open(sys.argv[1]).convert("RGB"); im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS); a = np.asarray(im).astype(int)
white = a.min(-1) >= 251; lab, n = nd.label(nd.binary_opening(white, iterations=2)); sz = nd.sum(white, lab, range(1, n + 1))
bg = np.isin(lab, 1 + np.where(sz > 2500)[0]); fg = ~nd.binary_dilation(bg, iterations=2, mask=white)
paper = nd.label(fg)[0]; fg &= paper != paper[5, 5]                          # outside paper + drop shadow
l2, m = nd.label(nd.binary_opening(fg, iterations=2)); s2 = nd.sum(fg, l2, range(1, m + 1)); print(sorted(s2)[-6:]); fg = nd.binary_dilation(l2 == 1 + int(np.argmax(s2)), iterations=2) & fg
fg = nd.binary_closing(fg, iterations=3); holes = nd.binary_fill_holes(fg) & ~fg; hl, k = nd.label(holes); hs = nd.sum(holes, hl, range(1, k + 1)); print("holes", sorted(hs)[-6:])
fg |= np.isin(hl, 1 + np.where(hs < 6000)[0])
bl = lambda m, r: np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))) / 255; rim = bl(nd.binary_dilation(np.pad(fg, 30), iterations=12), 7)[30:-30, 30:-30] > 0.5
f = bl(fg, 1.2)[..., None]; rgb = a * f + 255 * (1 - f); out = np.dstack([rgb, bl(rim, 1.2) * 255]).clip(0, 255).astype(np.uint8)
o = Image.fromarray(out, "RGBA"); o = o.crop(o.getchannel("A").getbbox()); o.save("public/worldmodels/thumb_hand.png"); print(o.size)
