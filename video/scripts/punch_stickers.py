"""Crop the user's sticker art (single stickers and grid sheets) to tight PNGs for the Punch documentary.
usage: python punch_stickers.py <upload_dir> <out_dir>"""
import sys, os
import numpy as np
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
U = lambda n: os.path.join(src, n)
# name -> (file, region as fractions x0,y0,x1,y1 of the sheet or None)
JOBS = {
  "hug": ("d4b93c3f-image.png", None),
  "japan_thermo": ("e1d5a25f-image.png", None),
  "abandon": ("4ca1bfcb-image.jpg", None),
  "hands": ("1fb6beaf-image.jpg", None),
  "harlow": ("1bfcdc4a-image.jpg", None),
  "wire": ("1bfcdc4a-image.jpg", (0.0, 0.0, 0.475, 1.0)),
  "cloth": ("1bfcdc4a-image.jpg", (0.525, 0.0, 1.0, 1.0)),
  "base": ("f3cba88e-image.jpg", None),
  "phone": ("bfe84b9a-image.jpg", None),
  "mirror": ("aec2ad10-image.jpg", None),
  "cards": ("baad7406-image.jpg", None),
  "troop": ("9fa30906-image.jpg", None),
  "circle": ("158ab8a0-image.jpg", None),
  "groom": ("8c5c24a0-image.jpg", None),
  "brother": ("3fb015ec-image.jpg", None),
  "steth": ("6f0f306e-image.jpg", None),
  "candle": ("971a03c5-image.jpg", None),
  "globe": ("a82c5b2e-image.jpg", None),
  "trio": ("3104dec4-image.jpg", None),
  "gold_heart": ("bc4178a4-image.png", None),
  "gold_heart2": ("77c4f335-image.png", (0.5, 0.5, 1.0, 1.0)),
  "phone_small": ("0b4e211a-image.png", (0.0, 0.5, 0.5, 1.0)),
  "map_sheet": ("0b716f4d-image.png", (0.5, 0.0, 1.0, 0.5)),
  "candle_branch": ("77c4f335-image.png", (0.5, 0.0, 1.0, 0.5)),
}
for name, (fn, reg) in JOBS.items():
    im = Image.open(U(fn)).convert("RGB")
    W, H = im.size
    if reg:
        im = im.crop((int(reg[0] * W), int(reg[1] * H), int(reg[2] * W), int(reg[3] * H)))
    g = im.convert("L").point(lambda v: 255 if v < 246 else 0)
    bb = g.getbbox()
    pad = 14
    if bb:
        bb = (max(0, bb[0] - pad), max(0, bb[1] - pad), min(im.width, bb[2] + pad), min(im.height, bb[3] + pad))
        im = im.crop(bb)
    # mild upscale so stickers stay crisp at 1080p sizes
    im = im.resize((int(im.width * 1.4), int(im.height * 1.4)), Image.LANCZOS)
    # white-to-alpha (GIMP colour-to-alpha): over white paper it looks identical, over grain it behaves like multiply
    a = np.asarray(im).astype(np.float32)
    alpha = (255 - a.min(axis=2)) / 255.0
    alpha[alpha < 0.012] = 0
    safe = np.maximum(alpha, 1e-4)[..., None]
    rgb = np.clip(255 - (255 - a) / safe, 0, 255)
    rgba = np.dstack([rgb, alpha * 255]).astype(np.uint8)
    Image.fromarray(rgba, "RGBA").save(os.path.join(out, name + ".png"))
    print(name, im.size)
