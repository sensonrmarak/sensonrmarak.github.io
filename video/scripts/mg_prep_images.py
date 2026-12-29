"""Prepare the 15 paper-cutout scene images: paint out the small sparkle mark in the bottom-right
corner (it would sit under the channel logo), then upscale 1344x756 -> 2112x1188 with light sharpening.
usage: python mg_prep_images.py <out dir> <img1> ... <img15>"""
import sys, cv2, numpy as np
from PIL import Image, ImageFilter
out = sys.argv[1]
for i, f in enumerate(sys.argv[2:], 1):
    im = cv2.imread(f, cv2.IMREAD_COLOR)
    h, w = im.shape[:2]
    # 4-point star template (the sparkle is a soft, slightly lighter star near (0.912w, 0.84h))
    R = int(w * 0.019)
    yy, xx = np.mgrid[-R:R + 1, -R:R + 1].astype(np.float32)
    star = ((np.abs(xx) / R) ** 0.5 + (np.abs(yy) / R) ** 0.5 <= 1.0).astype(np.float32)
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32)
    d = g - cv2.blur(g, (int(R * 3) | 1, int(R * 3) | 1))
    cx0, cy0, sr = int(w * 0.912), int(h * 0.84), int(w * 0.03)
    roi = d[cy0 - sr - R: cy0 + sr + R + 1, cx0 - sr - R: cx0 + sr + R + 1]
    res = cv2.matchTemplate(roi, star - star.mean(), cv2.TM_CCOEFF)
    _, _, _, (bx, by) = cv2.minMaxLoc(res)
    cx, cy = int(w * 0.9115), int(h * 0.8405)  # the mark sits at the same spot on every image; matching is only a fallback check
    keep = np.zeros((h, w), np.uint8)
    keep[cy - R: cy + R + 1, cx - R: cx + R + 1] = (star * 255).astype(np.uint8)
    keep = cv2.dilate(keep, np.ones((5, 5), np.uint8), iterations=3)
    fixed = cv2.inpaint(im, keep, 7, cv2.INPAINT_TELEA)
    pil = Image.fromarray(cv2.cvtColor(fixed, cv2.COLOR_BGR2RGB)).resize((2112, 1188), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.6, percent=70, threshold=2))
    pil.save(f"{out}/p{i:02d}.jpg", quality=92)
    print(i, "sparkle at", round(cx / w, 3), round(cy / h, 3))
