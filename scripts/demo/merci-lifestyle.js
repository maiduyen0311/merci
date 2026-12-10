#!/usr/bin/env node
/**
 * Merci demo — lifestyle images (slideshow, parallax, video poster, image tiles, Instagram strip,
 * lookbook, blog) built from Pexels photos only (Pexels License: free for commercial use).
 *
 *   node scripts/demo/merci-lifestyle.js            download missing sources + build every image
 *   node scripts/demo/merci-lifestyle.js slide-2    build only these keys
 *
 * Sources: demos/merci/images/px-life/<pexels id>.jpg (downloaded once, gitignored).
 * Output:  demos/merci/images/life/<key>.jpg (uploaded to the store Files as merci-demo-life-<key>.jpg).
 * Every photo id is listed in design/IMAGE-CREDITS.md.
 *
 * Job kinds (drawn on a headless Chrome canvas, no image library):
 *   cover  — the photo fills the frame; fx / fy (0–1) pick which part stays when it is cropped.
 *   place  — studio photos on a plain backdrop, made wider: each layer is drawn at full height,
 *            centred at cx (fraction of the width), its sides feathered into a backdrop built
 *            from the colours along the photo's own edges (`sides`: which edges to sample).
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..', '..');
const SRC = path.join(ROOT, 'demos', 'merci', 'images', 'px-life');
const OUT = path.join(ROOT, 'demos', 'merci', 'images', 'life');

const JOBS = {
  // homepage slideshow (desktop 1920 × 840, mobile 750 × 880)
  'slide-1': { w: 1920, h: 840, place: [{ id: 4831634, cx: 0.7 }] },
  'slide-1-mobile': { w: 750, h: 880, cover: { id: 4831634, fx: 0.5, fy: 0.2 } },
  'slide-2': { w: 1920, h: 840, place: [{ id: 23531830, cx: 0.28 }] },
  'slide-2-mobile': { w: 750, h: 880, cover: { id: 23531830, fx: 0.5, fy: 0.35 } },
  'slide-3': { w: 1920, h: 840, place: [{ id: 12324556, cx: 0.17 }, { id: 12324553, cx: 0.83 }] },
  'slide-3-mobile': { w: 750, h: 880, cover: { id: 12324553, fx: 0.5, fy: 0.3 } },
  // parallax banner, video poster
  parallax: { w: 1920, h: 640, cover: { id: 31084870, fx: 0.6, fy: 0.08 } },
  'parallax-mobile': { w: 750, h: 640, cover: { id: 31084870, fx: 0.05, fy: 0.15 } },
  'video-poster': { w: 1600, h: 840, cover: { id: 2448750, fx: 0.55, fy: 0.4 } },
  // homepage image tiles (ratio 1.65)
  'tile-1': { w: 1200, h: 727, place: [{ id: 34164721, cx: 0.72 }] },
  'tile-2': { w: 1200, h: 727, place: [{ id: 30471931, cx: 0.7 }] },
  // Instagram strip
  'ig-1': { w: 1080, h: 1080, cover: { id: 12324556, fx: 0.5, fy: 0 } },
  'ig-2': { w: 1080, h: 1080, cover: { id: 9489048, fx: 0.5, fy: 0.3 } },
  'ig-3': { w: 1080, h: 1080, cover: { id: 4036896, fx: 0.5, fy: 0.2 } },
  'ig-4': { w: 1080, h: 1080, cover: { id: 8058671, fx: 0.5, fy: 0.3 } },
  'ig-5': { w: 1080, h: 1080, cover: { id: 12983847, fx: 0.5, fy: 0.35 } },
  'ig-6': { w: 1080, h: 1080, cover: { id: 17742457, fx: 0.5, fy: 0.3 } },
  // lookbook page (also the mega menu banner and the newsletter popup)
  'look-1': { w: 1200, h: 1800, cover: { id: 13780818, fx: 0.5, fy: 0.5 } },
  'look-2': { w: 1200, h: 1800, cover: { id: 28174872, fx: 0.5, fy: 0.5 }, patch: [[0.394, 0.6056, 0.184, 0.0244, 'rgb(222,236,252)']] }, // brand name on the top painted out
  'look-3': { w: 1200, h: 1800, cover: { id: 5490747, fx: 0.56, fy: 0.5 } },
  // blog articles
  'blog-1': { w: 1200, h: 800, cover: { id: 7588581, fx: 0.5, fy: 0.55 } },
  'blog-2': { w: 1200, h: 800, cover: { id: 8484082, fx: 0.5, fy: 0.22 } },
  'blog-3': { w: 1200, h: 800, cover: { id: 19401640, fx: 0.5, fy: 0.5 } },
};

const ids = (job) => (job.cover ? [job.cover.id] : job.place.map((l) => l.id));

function download(id) {
  const file = path.join(SRC, `${id}.jpg`);
  if (fs.existsSync(file)) return file;
  fs.mkdirSync(SRC, { recursive: true });
  console.log(`↓ pexels ${id}`);
  execFileSync('curl', ['-s', '-f', '-L', '-o', file, `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=2400`]);
  return file;
}

/** Runs in the page: draws one job and returns a JPEG data URL. */
async function draw({ job, srcs }) {
  const load = (src) => new Promise((ok, fail) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fail; i.src = src; });
  const c = document.createElement('canvas');
  c.width = job.w; c.height = job.h;
  const g = c.getContext('2d');
  if (job.cover) {
    const img = await load(srcs[job.cover.id]);
    const s = Math.max(job.w / img.width, job.h / img.height);
    const dw = img.width * s; const dh = img.height * s;
    g.drawImage(img, -(dw - job.w) * job.cover.fx, -(dh - job.h) * job.cover.fy, dw, dh);
  } else {
    const imgs = await Promise.all(job.place.map((l) => load(srcs[l.id])));
    // backdrop: average colour of the outer 3 % of every photo, per band of rows → vertical gradient
    const BANDS = 12;
    const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const sums = Array.from({ length: BANDS }, () => [0, 0, 0, 0]);
    for (const [k, img] of imgs.entries()) {
      const sides = job.place[k].sides || ['left', 'right'];
      probe.canvas.width = img.width; probe.canvas.height = img.height;
      probe.drawImage(img, 0, 0);
      const edge = Math.max(2, Math.round(img.width * 0.03));
      for (const x0 of sides.map((s) => (s === 'left' ? 0 : img.width - edge))) {
        const d = probe.getImageData(x0, 0, edge, img.height).data;
        for (let y = 0; y < img.height; y++) {
          const band = Math.min(BANDS - 1, Math.floor((y / img.height) * BANDS));
          for (let x = 0; x < edge; x++) {
            const i = (y * edge + x) * 4;
            sums[band][0] += d[i]; sums[band][1] += d[i + 1]; sums[band][2] += d[i + 2]; sums[band][3]++;
          }
        }
      }
    }
    const grad = g.createLinearGradient(0, 0, 0, job.h);
    sums.forEach(([r, gg, b, n], i) => grad.addColorStop(i / (BANDS - 1), `rgb(${Math.round(r / n)},${Math.round(gg / n)},${Math.round(b / n)})`));
    g.fillStyle = grad;
    g.fillRect(0, 0, job.w, job.h);
    // photos: full height, sides feathered into the backdrop (not on a side that touches the frame)
    job.place.forEach((l, k) => {
      const img = imgs[k];
      const s = job.h / img.height;
      const dw = img.width * s;
      const x = Math.round(l.cx * job.w - dw / 2);
      const layer = document.createElement('canvas');
      layer.width = Math.ceil(dw); layer.height = job.h;
      const lg = layer.getContext('2d');
      lg.drawImage(img, 0, 0, dw, job.h);
      const f = dw * 0.32;
      const mask = lg.createLinearGradient(0, 0, dw, 0);
      const featherLeft = x > 0; const featherRight = x + dw < job.w;
      mask.addColorStop(0, featherLeft ? 'rgba(0,0,0,0)' : '#000');
      mask.addColorStop(f / dw, '#000');
      mask.addColorStop(1 - f / dw, '#000');
      mask.addColorStop(1, featherRight ? 'rgba(0,0,0,0)' : '#000');
      lg.globalCompositeOperation = 'destination-in';
      lg.fillStyle = mask;
      lg.fillRect(0, 0, dw, job.h);
      g.drawImage(layer, x, 0);
    });
  }
  // patch: paint out a brand name — the box (fractions of the frame) is filled with the average
  // colour of the pixels just above and below it, blended top → bottom, or one given colour
  for (const [x, y, w, h, colour] of job.patch || []) {
    const px = Math.round(x * job.w); const py = Math.round(y * job.h);
    const pw = Math.round(w * job.w); const ph = Math.round(h * job.h);
    const avg = (yy) => {
      const d = g.getImageData(px, yy, pw, 3).data; const s = [0, 0, 0];
      for (let i = 0; i < d.length; i += 4) { s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; }
      const n = d.length / 4; return `rgb(${Math.round(s[0] / n)},${Math.round(s[1] / n)},${Math.round(s[2] / n)})`;
    };
    const fill = g.createLinearGradient(0, py, 0, py + ph);
    fill.addColorStop(0, colour || avg(py - 4)); fill.addColorStop(1, colour || avg(py + ph + 1));
    g.save(); g.filter = 'blur(3px)'; g.fillStyle = fill; g.fillRect(px, py, pw, ph); g.restore();
  }
  return c.toDataURL('image/jpeg', 0.86);
}

if (require.main === module) {
  (async () => {
    const only = process.argv.slice(2);
    const keys = Object.keys(JOBS).filter((k) => !only.length || only.includes(k));
    if (!keys.length) throw new Error(`unknown key(s): ${only.join(', ')}`);
    fs.mkdirSync(OUT, { recursive: true });
    const browser = await chromium.launch();
    const page = await browser.newPage();
    for (const key of keys) {
      const job = JOBS[key];
      const srcs = {};
      for (const id of ids(job)) srcs[id] = `data:image/jpeg;base64,${fs.readFileSync(download(id)).toString('base64')}`;
      const url = await page.evaluate(draw, { job, srcs });
      const file = path.join(OUT, `${key}.jpg`);
      fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
      console.log(`✔ ${path.relative(ROOT, file)} ${job.w}×${job.h} (pexels ${ids(job).join(' + ')})`);
    }
    await browser.close();
  })().catch((e) => { console.error(e); process.exit(1); });
}

module.exports = { JOBS };
