"""Detect trees from the difference between LiDAR surface and terrain hillshades.
usage: python3 trees.py mns.png mnt.png tillet.json
Adds a "trees" flat list [x, y, height, forest_flag, ...] to tillet.json."""
import sys, json, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

mpath, jpath = sys.argv[1:3]
canopy = np.asarray(Image.open(mpath).convert('L')) < 128
d = json.load(open(jpath))
g = d['grid']
H, W = canopy.shape
x0, y0 = g['x0'], g['y0']
Wm, Hm = (g['nx'] - 1) * g['step'], (g['ny'] - 1) * g['step']
mx, my = W / Wm, H / Hm  # pixels per metre

def to_px(x, y):
    return (x - x0) * mx, (y0 + Hm - y) * my

mask = ndi.binary_opening(canopy, iterations=1)

# masks of buildings (dilated) and forests
bimg = Image.new('L', (W, H), 0); bd = ImageDraw.Draw(bimg)
for b in d['b']:
    a = b[0]
    if len(a) >= 6:
        bd.polygon([to_px(a[k], a[k + 1]) for k in range(0, len(a), 2)], fill=1)
bmask = ndi.binary_dilation(np.asarray(bimg, bool), iterations=3)
fimg = Image.new('L', (W, H), 0); fd = ImageDraw.Draw(fimg)
for kind, a, _ in d['l']:
    if kind in ('forest', 'wood') and len(a) >= 6:
        fd.polygon([to_px(a[k], a[k + 1]) for k in range(0, len(a), 2)], fill=1)
fmask = np.asarray(fimg, bool)

rimg = Image.new('L', (W, H), 0); rd = ImageDraw.Draw(rimg)
RWID = {'primary': 11, 'secondary': 10, 'tertiary': 9, 'unclassified': 8, 'residential': 8, 'living_street': 7, 'service': 6, 'track': 5, 'path': 3, 'footway': 3, 'cycleway': 4, 'bridleway': 3}
for k, a, _ in d['r']:
    if len(a) >= 4:
        rd.line([to_px(a[i], a[i + 1]) for i in range(0, len(a), 2)], fill=1, width=max(1, int(RWID.get(k, 5) * mx)))
rmask = np.asarray(rimg, bool)
bmask = ndi.binary_dilation(np.asarray(bimg, bool), iterations=4)
near_b = ndi.binary_dilation(bmask, iterations=int(18 * mx))
mask &= ~bmask & ~rmask
dens = ndi.uniform_filter(mask.astype(np.float32), int(9 * mx))
rng = np.random.default_rng(3)
out = []

def scan(spacing, inside, thr, flag):
    step = spacing
    for y in np.arange(y0 + step / 2, y0 + Hm, step):
        for x in np.arange(x0 + step / 2, x0 + Wm, step):
            px, py = to_px(x, y)
            i0, j0 = int(px - step * mx / 2), int(py - step * my / 2)
            i1, j1 = int(px + step * mx / 2), int(py + step * my / 2)
            if i0 < 0 or j0 < 0 or i1 >= W or j1 >= H:
                continue
            ci, cj = int(px), int(py)
            if fmask[cj, ci] != inside:
                continue
            frac = mask[j0:j1, i0:i1].mean()
            if near_b[cj, ci] and (frac < 0.6 or rng.random() < 0.6):
                continue
            if near_b[cj, ci]:
                h = 5 + 4 * rng.random() - 1.5
            if frac < thr:
                continue
            h = (9 + 12 * dens[cj, ci]) if flag else (6 + 11 * dens[cj, ci])
            jx, jy = rng.uniform(-0.3, 0.3, 2) * step
            out.extend([int(round(x + jx)), int(round(y + jy)), int(round(h + rng.uniform(-1.5, 1.5))), 0 if near_b[cj, ci] else flag])

# forêt = canopée dense sur ~20 m (OSM ou non)
dense = ndi.uniform_filter(mask.astype(np.float32), int(20 * mx)) > 0.55
fmask = ndi.binary_closing(dense | (fmask & (dens > 0.2)), iterations=3)
scan(7.5, False, 0.5, 0)   # arbres isolés, haies, bosquets
n_out = len(out) // 4
scan(24.0, True, 0.25, 1)    # forêts (clairières respectées)
# masque de canopée pour la carte (1024 px de large)
cm = Image.fromarray((ndi.binary_opening(mask | fmask, iterations=1) * 255).astype(np.uint8)).resize((1024, round(1024 * H / W)), Image.BILINEAR)
cm.save(sys.argv[3] if len(sys.argv) > 3 else 'canopy.png', optimize=True)
print('isolés/haies:', n_out, 'forêt:', len(out) // 4 - n_out)
d['trees'] = out
json.dump(d, open(jpath, 'w'), separators=(',', ':'), ensure_ascii=False)
Image.fromarray((mask * 255).astype(np.uint8)).resize((W // 4, H // 4)).save('/tmp/t3/mask_small.png')
