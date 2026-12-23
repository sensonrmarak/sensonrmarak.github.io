"""Opaque, white-outlined copies of two Punch stickers for the thumbnail (the film's own are multiply-style and see-through). Run from video/."""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
D = "public/punch/stk/"
for n, thr in (("hug", 60), ("abandon", 60)):
    im = Image.open(f"{D}{n}.png").convert("RGBA"); pad = 24
    c = Image.new("RGBA", (im.width + 2 * pad, im.height + 2 * pad), (255, 255, 255, 0)); c.paste(im, (pad, pad)); al = np.asarray(c)[..., 3]
    core = nd.binary_opening(al > thr, iterations=1); lab, k = nd.label(core); size = nd.sum(core, lab, range(1, k + 1))
    core = np.isin(lab, 1 + np.flatnonzero(size > 400))
    core = nd.binary_fill_holes(nd.binary_closing(core, iterations=6))
    m = np.clip((nd.gaussian_filter((nd.distance_transform_edt(~core) <= 12).astype(float), 2.5) - .5) * 3 + .5, 0, 1)   # smooth 12 px outline
    keep = nd.distance_transform_edt(~core) <= 2                                                                           # drop the old soft shadow
    base = Image.new("RGBA", c.size, (255, 255, 255, 255)); base.alpha_composite(c); rgb = np.asarray(base)[..., :3].copy(); rgb[~keep] = 255
    Image.fromarray(np.dstack([rgb, (m * 255).astype(np.uint8)])).save(f"{D}{n}_solid.png")
