"""CRISPR documentary: name the supplied images, paint out the corner sparkle mark on the scene plates,
and cut the stickers out of their cream backgrounds (flood fill from the border -> alpha, crop to the die-cut)."""
import sys, cv2, numpy as np
from PIL import Image
from scipy import ndimage
U = "/root/.claude/uploads/f188e89a-14f6-5d7d-9dd6-28169a384edc/"
OUT = "/home/user/sensonrmarak.github.io/video/public/crispr/"
SCENES = ["7f43530f:dna_instruction_manual", "6c4cb058:single_letter_typo", "d60ab4e5:bacterial_defense", "95964027:crispr_cas9_scissors",
          "055da9db:cellular_repair_crew", "f00fcfb0:sickle_cell_transformation", "78f49c0d:double_strand_break", "66647347:base_editing_pencil",
          "30407a91:car_t_cell_therapy", "15addbdf:prime_editing_word_processor", "da757ab0:future_applications", "ef44eab3:delivery_and_ethics",
          "da44e50a:writing_genetic_future"]
STICKERS = ["80e24276:guide_rna", "c2805349:nobel_2020", "c3ab9940:pencil_eraser", "9a9e1e5a:lipid_nanoparticle", "e1b890ef:price_tag"]

for i, s in enumerate(SCENES, 1):
    h, name = s.split(":")
    a = np.asarray(Image.open(U + h + "-image.png").convert("RGB")).astype(np.float32)
    H, W = a.shape[:2]
    # sparkle mark sits at ~ (0.909 W, 0.845 H) on plain paper: inpaint only the pixels brighter than the local paper
    cx, cy, r = int(W * 0.909), int(H * 0.845), 34
    win = a[cy - r: cy + r, cx - r: cx + r]
    lum = win.mean(-1)
    # the sparkle is a small bright 4-point star: white top-hat isolates it from paper AND from artwork under it
    th = lum - ndimage.grey_opening(lum, size=(23, 23))
    mask = np.zeros(a.shape[:2], np.uint8)
    mask[cy - r: cy + r, cx - r: cx + r] = ndimage.binary_dilation(th > 5, iterations=4)
    a = cv2.inpaint(a.clip(0, 255).astype(np.uint8), mask, 7, cv2.INPAINT_TELEA).astype(np.float32)
    Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(f"{OUT}img/scene_{i}_{name}.png")
    print("scene", i, name, W, H)

for s in STICKERS:
    h, name = s.split(":")
    im = Image.open(U + h + "-image.png").convert("RGB"); a = np.asarray(im).astype(np.int32)
    bg = np.median(np.concatenate([a[:8].reshape(-1, 3), a[-8:].reshape(-1, 3), a[:, :8].reshape(-1, 3), a[:, -8:].reshape(-1, 3)]), axis=0)
    near = np.abs(a - bg).sum(-1) < 26            # cream-paper pixels
    lab, _ = ndimage.label(near)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bgmask = np.isin(lab, list(border))
    fg = ~bgmask
    lab2, n = ndimage.label(fg)
    sizes = ndimage.sum(fg, lab2, range(1, n + 1))
    keep = lab2 == (1 + int(np.argmax(sizes)))    # largest blob = the die-cut sticker (drops the corner sparkle)
    keep = ndimage.binary_fill_holes(keep)
    alpha = ndimage.gaussian_filter(keep.astype(np.float32), 0.8)
    ys, xs = np.where(keep); pad = 6
    rgba = np.dstack([a.astype(np.uint8), (alpha * 255).astype(np.uint8)])
    crop = rgba[max(0, ys.min() - pad): ys.max() + pad, max(0, xs.min() - pad): xs.max() + pad]
    Image.fromarray(crop).save(f"{OUT}stickers/sticker_{name}.png")
    print("sticker", name, crop.shape[1], crop.shape[0])
