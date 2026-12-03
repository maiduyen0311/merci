#!/usr/bin/env node
/**
 * Node version of make-camera.py (for machines without Python + Pillow): the same swaying portrait as a Y4M
 * fake webcam, drawn on a canvas in headless Chromium (Playwright, already a dev dependency).
 *
 *   node themeforest/faces/make-camera.js <portrait.jpg> <out.y4m>
 *
 * 640×480, 30 fps, 4 s loop, 4:2:0 full-range YCbCr (C420jpeg).
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const [src, out] = process.argv.slice(2);
if (!src || !out) { console.error('usage: make-camera.js <portrait.jpg> <out.y4m>'); process.exit(1); }
const W = 640, H = 480, FPS = 30, SECONDS = 4;

(async () => {
  const b = await chromium.launch();
  const page = await b.newPage();
  const dataUrl = `data:image/jpeg;base64,${fs.readFileSync(src).toString('base64')}`;
  await page.evaluate(async ({ dataUrl, W, H }) => {
    const img = new Image();
    img.src = dataUrl;
    await img.decode();
    // 4:3 crop around the face, scaled to 115 % of the frame
    const w = img.naturalWidth, h = img.naturalHeight;
    const ch = Math.min(h, Math.floor(w * 3 / 4));
    const top = Math.max(0, Math.floor((h - ch) * 0.25));
    const bw = Math.floor(W * 1.15), bh = Math.floor(H * 1.15);
    const base = document.createElement('canvas'); base.width = bw; base.height = bh;
    const bctx = base.getContext('2d'); bctx.imageSmoothingQuality = 'high';
    bctx.drawImage(img, 0, top, w, ch, 0, 0, bw, bh);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    window.__frame = (i, n) => {
      const t = 2 * Math.PI * i / n;
      const angle = 4 * Math.sin(t), dx = 18 * Math.sin(2 * t), dy = 8 * Math.sin(t + 1), zoom = 1 + 0.04 * Math.sin(t);
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      ctx.translate(W / 2, H / 2); ctx.scale(zoom, zoom); ctx.translate(-dx, -dy);
      ctx.rotate(-angle * Math.PI / 180); // PIL rotates counter-clockwise
      ctx.drawImage(base, -bw / 2, -bh / 2);
      const px = ctx.getImageData(0, 0, W, H).data;
      const yuv = new Uint8Array(W * H * 3 / 2);
      const cbOff = W * H, crOff = cbOff + (W * H) / 4;
      for (let p = 0, k = 0; p < W * H; p++, k += 4) yuv[p] = Math.round(0.299 * px[k] + 0.587 * px[k + 1] + 0.114 * px[k + 2]);
      for (let y = 0; y < H / 2; y++) {
        for (let x = 0; x < W / 2; x++) {
          let r = 0, g = 0, bl = 0;
          for (const [ox, oy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
            const k = ((2 * y + oy) * W + 2 * x + ox) * 4; r += px[k]; g += px[k + 1]; bl += px[k + 2];
          }
          r /= 4; g /= 4; bl /= 4;
          const c = y * (W / 2) + x;
          yuv[cbOff + c] = Math.max(0, Math.min(255, Math.round(128 - 0.168736 * r - 0.331264 * g + 0.5 * bl)));
          yuv[crOff + c] = Math.max(0, Math.min(255, Math.round(128 + 0.5 * r - 0.418688 * g - 0.081312 * bl)));
        }
      }
      let s = ''; for (let j = 0; j < yuv.length; j += 0x8000) s += String.fromCharCode.apply(null, yuv.subarray(j, j + 0x8000));
      return btoa(s);
    };
  }, { dataUrl, W, H });

  const n = FPS * SECONDS;
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const fd = fs.openSync(out, 'w');
  fs.writeSync(fd, `YUV4MPEG2 W${W} H${H} F${FPS}:1 Ip A1:1 C420jpeg\n`);
  for (let i = 0; i < n; i++) {
    const frame = Buffer.from(await page.evaluate(([i, n]) => window.__frame(i, n), [i, n]), 'base64');
    fs.writeSync(fd, 'FRAME\n');
    fs.writeSync(fd, frame);
  }
  fs.closeSync(fd);
  await b.close();
  console.log(`${out}: ${n} frames`);
})().catch((e) => { console.error(e); process.exit(1); });
