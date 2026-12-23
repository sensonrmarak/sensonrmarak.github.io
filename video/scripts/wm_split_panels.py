"""Cuts the multi-panel pictures (scenes 1, 3, 9, 10) into one photo per panel, so only one is ever on screen; writes src/worldmodels/panels.ts."""
from PIL import Image
P = {1: [(0, .491), (.509, 1)], 3: [(0, .4925), (.508, 1)], 9: [(0, .324), (.3385, .6625), (.677, 1)], 10: [(0, .4955), (.5055, 1)]}; out = []
for n, cs in P.items():
    im = Image.open(f"public/worldmodels/scene_{n}.jpg")
    for i, (a, b) in enumerate(cs):
        c = im.crop((round(a * im.width), 0, round(b * im.width), im.height)); k = f"{n}{'abc'[i]}"; c.save(f"public/worldmodels/panel_{k}.jpg", quality=94); out.append(f'  "{k}": {c.width / c.height:.4f}')
open("src/worldmodels/panels.ts", "w").write("/** width / height of each single-panel photo (written by scripts/wm_split_panels.py) */\nexport const PANEL: Record<string, number> = {\n" + ",\n".join(out) + ",\n};\n")
