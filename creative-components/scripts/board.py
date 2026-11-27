#!/usr/bin/env python3
"""Contact board of screenshots or concept images, with a mono label over each tile.

usage:
  python3 board.py OUT.jpg "Label=path.png" "Label 2=path2.png" ...            # grid, 3 columns
  python3 board.py OUT.jpg --pairs "Label=before.png|after.png" ...            # before | after pairs
options: --cols N  --w 640 (tile width, 16:10 tiles)
"""
import sys
from PIL import Image, ImageDraw, ImageFont

args = sys.argv[1:]
out = args.pop(0)
cols, w, pairs = 3, 640, False
items = []
while args:
    a = args.pop(0)
    if a == '--cols': cols = int(args.pop(0))
    elif a == '--w': w = int(args.pop(0))
    elif a == '--pairs': pairs = True
    else:
        label, _, paths = a.partition('=')
        items.append((label, paths.split('|')))

h = round(w * 10 / 16)
lab, g = 34, 16
try:
    font = ImageFont.truetype('/System/Library/Fonts/Menlo.ttc', max(13, w // 40))
except OSError:
    font = ImageFont.load_default()
per = 2 if pairs else 1
cell_w = per * w + (per - 1) * 8
rows = (len(items) + cols - 1) // cols
board = Image.new('RGB', (cols * cell_w + (cols + 1) * g, rows * (h + lab) + g), (236, 232, 226))
d = ImageDraw.Draw(board)
for i, (label, paths) in enumerate(items):
    x = g + (i % cols) * (cell_w + g)
    y = g // 2 + (i // cols) * (h + lab)
    d.text((x, y + 6), (label + ('   before | after' if pairs else '')).upper(), fill=(40, 34, 28), font=font)
    for j, p in enumerate(paths[:per]):
        board.paste(Image.open(p).convert('RGB').resize((w, h)), (x + j * (w + 8), y + lab - 6))
board.save(out, quality=86)
print(out, board.size)
