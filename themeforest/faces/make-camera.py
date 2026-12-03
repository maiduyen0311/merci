"""
Fake webcam for the try-on video (themeforest/record-videos.js): a Y4M clip made from a still portrait that sways
and tilts a little, so the recording shows the overlay following the face. Chrome plays it as the camera with
--use-file-for-fake-video-capture=<file>.y4m (looped).

  python themeforest/faces/make-camera.py <portrait.jpg> <out.y4m>

Pillow only (no numpy). 640×480, 30 fps, 4 s loop (≈55 MB — written to dist/, never committed).
"""
import math
import sys

from PIL import Image

src, out = sys.argv[1], sys.argv[2]
W, H, FPS, SECONDS = 640, 480, 30, 4
im = Image.open(src).convert('RGB')
# 4:3 crop around the face (portraits are taller than a webcam frame)
w, h = im.size
ch = min(h, int(w * 3 / 4))
top = max(0, int((h - ch) * 0.25))
base = im.crop((0, top, w, top + ch)).resize((int(W * 1.15), int(H * 1.15)), Image.LANCZOS)

n = FPS * SECONDS
with open(out, 'wb') as f:
    f.write(f'YUV4MPEG2 W{W} H{H} F{FPS}:1 Ip A1:1 C420jpeg\n'.encode())
    for i in range(n):
        t = 2 * math.pi * i / n
        angle = 4 * math.sin(t)
        dx = 18 * math.sin(2 * t)
        dy = 8 * math.sin(t + 1)
        zoom = 1 + 0.04 * math.sin(t)
        fr = base.rotate(angle, resample=Image.BICUBIC, expand=False)
        bw, bh = fr.size
        cw, chh = W / zoom, H / zoom
        cx, cy = bw / 2 + dx, bh / 2 + dy
        fr = fr.crop((int(cx - cw / 2), int(cy - chh / 2), int(cx + cw / 2), int(cy + chh / 2))).resize((W, H), Image.BILINEAR)
        y, cb, cr = fr.convert('YCbCr').split()
        f.write(b'FRAME\n')
        f.write(y.tobytes())
        f.write(cb.resize((W // 2, H // 2), Image.BILINEAR).tobytes())
        f.write(cr.resize((W // 2, H // 2), Image.BILINEAR).tobytes())
print(f'{out}: {n} frames')
