"""
Crops the rendered PNG frames to one shared bounding box and encodes them as WebP
with alpha. Needs Pillow (pip install pillow).

  python tools/crop_bike_frames.py <render_dir> ../client/public/bike-sequence

If the printed aspect (width x height) changes, update FRAME_ASPECT in
client/src/lib/bikeFrames.ts.
"""
import sys, glob, os
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
files = sorted(glob.glob(os.path.join(SRC, '*.png')))
print(len(files), 'frames')

# Union of the visible area across every frame, so all frames share one crop and
# the bike never jumps between frames.
x0 = y0 = 10**9
x1 = y1 = 0
for f in files:
    a = Image.open(f).getchannel('A').point(lambda v: 255 if v > 6 else 0)
    bb = a.getbbox()
    if bb:
        x0, y0, x1, y1 = min(x0, bb[0]), min(y0, bb[1]), max(x1, bb[2]), max(y1, bb[3])
m = 6
box = (x0 - m, y0 - m, x1 + m, y1 + m)
w, h = box[2] - box[0], box[3] - box[1]
print('crop', box, 'size', w, h, 'aspect', round(w / h, 4))

total = 0
for f in files:
    im = Image.open(f).convert('RGBA').crop(box)
    p = os.path.join(OUT, os.path.basename(f).replace('.png', '.webp'))
    im.save(p, 'WEBP', quality=84, method=6, alpha_quality=92)
    total += os.path.getsize(p)
print('total MB', round(total / 1e6, 2), 'avg KB', round(total / len(files) / 1e3))
print('ASPECT', w, h)
