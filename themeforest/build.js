#!/usr/bin/env node
/**
 * Everything for the ThemeForest upload form, in one folder (not part of the buyer package), + the intro page.
 * Same layout as the Top Market and Occasion upload kits.
 *
 *   node themeforest/build.js [path/to/merci-themeforest-vX.zip]     (run at the end of `npm run release`)
 *
 * dist/themeforest-upload/
 *   1-main-file/merci-themeforest-v<version>.zip     "Main File(s)"   (built by npm run release)
 *   2-thumbnail/thumbnail.png                        "Thumbnail"      80 × 80
 *   3-theme-preview/merci-preview-v<version>.zip     "Theme Preview"  01_preview.jpg (590 × 300) + gallery screenshots
 *   3-theme-preview/inline-preview-590x300.jpg       the same 01_preview.jpg, to check it
 *   4-description-images/01-hero.jpg … 11-addons.jpg banners used by the description, 1180 px wide
 *                                                    (host them at iphoenixthemes.com/themes/merci/themeforest/)
 *   5-listing/                                       copies of themeforest/content/: name, description HTML, tags,
 *                                                    reviewer message, changelog, pre-sale FAQ
 *   UPLOAD-GUIDE.md                                  which file goes into which form field
 * intro/                                             the intro page → iphoenixthemes.com/themes/merci/
 *
 * Images are drawn in headless Chrome from the demo screenshots (dist/.shots, themeforest/capture.js) and the
 * documentation images (documentation/images: scripts/docs-shots.js, themeforest/capture-admin.js).
 * Every image the description HTML loads must be one of the banners built here (checked before anything is written).
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { chromium } = require('playwright');
const C = require('./content');
const VIDEOS = require('./videos');

const ROOT = path.join(__dirname, '..');
const SHOTS = path.join(ROOT, 'dist', '.shots');
const DOC_IMG = path.join(ROOT, 'documentation', 'images');

const CONTENT = path.join(__dirname, 'content');
const OUT = path.join(ROOT, 'dist', 'themeforest-upload');
const mainZip = process.argv[2] || path.join(ROOT, 'dist', `merci-themeforest-v${C.version}.zip`);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const dir = (name) => { const d = path.join(OUT, name); fs.mkdirSync(d, { recursive: true }); return d; };
const dataUrl = (file) => `data:image/${file.endsWith('.png') ? 'png' : 'jpeg'};base64,${fs.readFileSync(file).toString('base64')}`;
const img = (name) => dataUrl(path.join(SHOTS, `${name}.png`)); // demo screenshot (1440 × 900, phones 780 × 1688)
const doc = (name) => dataUrl(path.join(DOC_IMG, `${name}.jpg`)); // documentation screenshot
const jpg = (file) => dataUrl(file);

// Description banners: [file, height]. 02-item-description.html may only load these.
const BANNERS = [
  ['01-hero.jpg', 900], ['02-highlights.jpg', 500], ['03-demo-home.jpg', 1420], ['04-built-in.jpg', 700],
  ['05-features.jpg', 1960], ['06-palettes.jpg', 900], ['07-layouts.jpg', 900], ['08-theme-editor.jpg', 800],
  ['09-inner-pages.jpg', 1400], ['10-mobile.jpg', 900], ['11-addons.jpg', 700],
];
const description = fs.readFileSync(path.join(CONTENT, '02-item-description.html'), 'utf8');
const used = [...description.matchAll(/<img[^>]+src="([^"]+)"/g)].map((m) => m[1]);
const unknown = used.filter((src) => !BANNERS.some(([f]) => src === C.bannerBase + f));
if (unknown.length) throw new Error(`02-item-description.html loads images that BANNERS does not build:\n  ${unknown.join('\n  ')}`);

if (!fs.existsSync(path.join(SHOTS, 'home.png'))) {
  console.log('▶ No screenshots yet — capturing the demo first');
  execSync(`node "${path.join(__dirname, 'capture.js')}"`, { stdio: 'inherit' });
}

// Merci look (not the espresso / charcoal of Top Market and Occasion): blush and rose from the theme, italic accent
// words like the demo headings ("Summer edit"); Mandali (the theme font, Google Fonts)
const ROSE = 'linear-gradient(135deg,#c27a73 0%,#ab615a 55%,#8f4a45 100%)';
const BLUSH = 'linear-gradient(135deg,#fdf6f4 0%,#f8e4e0 50%,#f2d0d0 100%)';
const BASE_CSS = `*{box-sizing:border-box} html,body{margin:0}
  body{font-family:Mandali,system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;line-height:1.3;color:#231e17;-webkit-font-smoothing:antialiased}
  .eyebrow{display:flex;align-items:center;justify-content:center;gap:14px;color:#9c524c;font-size:15px;letter-spacing:.24em;text-transform:uppercase}
  .eyebrow::before,.eyebrow::after{content:"";width:34px;height:1px;background:currentColor}
  .dark .eyebrow{color:#fde3de}
  h2.t{margin:14px 0 0;text-align:center;font-size:52px;line-height:1.12;font-weight:400;letter-spacing:-.01em}
  h2.t em{font-style:italic;color:#bf7069} .dark h2.t{color:#fff} .dark h2.t em{color:#fde3de}
  p.sub{margin:14px auto 0;max-width:820px;text-align:center;font-size:21px;line-height:1.5;color:#5b534e} .dark p.sub{color:#fdeeeb}
  .bf{border-radius:12px;overflow:hidden;background:#fff;box-shadow:0 30px 60px -22px rgba(35,30,23,.45)}
  .bf>i{display:flex;gap:7px;align-items:center;height:30px;padding:0 14px;background:#f3ece9}
  .bf>i b{width:10px;height:10px;border-radius:50%;background:#e0b4ae} .bf>i b+b{background:#ead3c9} .bf>i b+b+b{background:#d9d0cb}
  .bf.sm>i{height:12px;padding:0 6px;gap:3px} .bf.sm>i b{width:5px;height:5px}
  .bf img{display:block;width:100%;object-fit:cover;object-position:top}
  .ph{border:9px solid #17120e;border-radius:34px;overflow:hidden;background:#17120e;box-shadow:0 30px 60px -20px rgba(0,0,0,.55)}
  .ph img{display:block;width:100%;height:100%;object-fit:cover;object-position:top;border-radius:24px}
  .ph.sm{border-width:4px;border-radius:14px} .ph.sm img{border-radius:10px}
  .chip{display:inline-block;padding:9px 18px;border-radius:99px;border:1px solid rgba(35,30,23,.2);background:rgba(255,255,255,.6);color:#231e17;font-size:18px}
  .chip.on{background:#bf7069;border-color:#bf7069;color:#fff}
  .tile{background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 14px 34px -18px rgba(35,30,23,.35)}
  .tile img{display:block;width:100%;object-fit:cover;object-position:top}
  .tile div{padding:14px 18px 16px} .tile b{display:block;font-size:21px;font-weight:400} .tile span{display:block;margin-top:4px;font-size:15px;line-height:1.45;color:#6b6461}`;
const FONT_LINK = '<link href="https://fonts.googleapis.com/css2?family=Mandali&display=block" rel="stylesheet">';

async function render(page, html, file, { width, height, type = 'jpeg', quality = 82 }) {
  await page.setViewportSize({ width, height });
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8">${FONT_LINK}<style>${BASE_CSS}</style></head><body>${html}</body></html>`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(100);
  await page.screenshot({ path: file, type, quality: type === 'jpeg' ? quality : undefined, clip: { x: 0, y: 0, width, height } });
}
const frame = (src, h, cls = '', pos = 'top') => `<div class="bf ${cls}"><i><b></b><b></b><b></b></i><img src="${src}" style="height:${h}px;object-position:${pos}"></div>`;
const phone = (src, w, h, cls = '') => `<div class="ph ${cls}" style="width:${w}px;height:${h}px"><img src="${src}"></div>`;
const head = (eyebrow, title, sub = '') => `<div style="position:absolute;left:60px;right:60px;top:58px"><div class="eyebrow">${eyebrow}</div><h2 class="t">${title}</h2>${sub ? `<p class="sub">${sub}</p>` : ''}</div>`;

// 24 × 24 stroke icons (rose) for the "built in" tiles
const ICON = {
  bag: '<path d="M6 7h12l-1 13H7z"/><path d="M9 7a3 3 0 0 1 6 0"/><path d="M12 11v4M10 13h4"/>',
  gift: '<rect x="4" y="9" width="16" height="11" rx="1"/><path d="M3 9h18M12 9v11M12 9c-2-4-6-4-6-1s6 1 6 1 6 2 6-1-4-3-6 1"/>',
  spark: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
  truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  ruler: '<path d="M4 15 15 4l5 5L9 20z"/><path d="M8 11l1.5 1.5M11 8l1.5 1.5M14 5l1.5 1.5"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="1.5"/><path d="m4 7 8 6 8-6"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M10.5 18h3"/>',
};
const icon = (k) => `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>`;
// The four extras (back-in-stock form, videos, shop the look, try-on): content.js features with docs images
const EXTRAS = C.features.filter((f) => ['restock', 'video-reels', 'shop-the-look', 'try-on'].includes(f.doc));
const BUILT_IN = [
  ['bag', 'Quick add with sizes'], ['gift', 'Cart rewards bar'], ['spark', 'Complete the look'], ['truck', 'Delivery dates'],
  ['clock', 'Pre-order'], ['ruler', 'Find my size'], ['search', 'Smart search'], ['grid', 'Mega menu'],
  ['heart', 'Wishlist & compare'], ['bell', 'Countdown bar'], ['mail', 'Popups & cookies'], ['phone', 'Mobile bottom bar'],
];

(async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await (await browser.newContext({ deviceScaleFactor: 1 })).newPage();

  // 1. Main file ---------------------------------------------------------------------------------------------
  if (fs.existsSync(mainZip)) fs.copyFileSync(mainZip, path.join(dir('1-main-file'), path.basename(mainZip)));
  else console.warn(`! main file not found (${path.relative(ROOT, mainZip)}): run npm run release (1-main-file left empty)`);

  // 2. Thumbnail 80 × 80 ------------------------------------------------------------------------------------
  await render(page, `<div style="position:relative;width:80px;height:80px;overflow:hidden;background:${ROSE};display:grid;place-items:center">
      <div style="position:absolute;right:-20px;bottom:-20px;width:56px;height:56px;border-radius:50%;background:rgba(191,112,105,.35)"></div>
      <div style="position:relative;margin-top:6px;color:#fff;font-size:17px;letter-spacing:.06em;line-height:1">MERCI<span style="color:#fde3de">.</span></div>
      <b style="position:absolute;right:4px;top:4px;padding:1px 4px;border-radius:4px;background:#fff;color:#9c524c;font:700 8px/1.3 Arial,sans-serif">2.0</b></div>`,
  path.join(dir('2-thumbnail'), 'thumbnail.png'), { width: 80, height: 80, type: 'png' });

  // 3. Theme preview: 01_preview.jpg (inline preview) + gallery ---------------------------------------------
  const stage = dir('.preview');
  // The listing's first image: what makes Merci different, readable at 590 × 300 — close-ups of the try-on, a
  // shoppable video and shop the look (cropped from the docs screenshots, shown at ≤ 3× reduction, never a whole
  // page shrunk 6×), big text in a sturdy system face (Mandali has one thin weight that blurs at small sizes), JPEG 100.
  const crop = (file, w, h, sx, sy, sw, iw) => { const k = w / sw; return `<div style="width:${w}px;height:${h}px;background:url(${doc(file)}) ${Math.round(-sx * k)}px ${Math.round(-sy * k)}px/${Math.round(iw * k)}px auto no-repeat"></div>`; };
  const SANS = "'Segoe UI',system-ui,-apple-system,Roboto,Arial,sans-serif";
  const tag = (t, x, y, dark) => `<span style="position:absolute;left:${x}px;top:${y}px;padding:4px 9px;border-radius:30px;background:${dark ? '#231e17' : '#fff'};color:${dark ? '#fff' : '#231e17'};font:700 10.5px/1 ${SANS};letter-spacing:.06em;box-shadow:0 4px 12px -4px rgba(35,30,23,.35);white-space:nowrap">${t}</span>`;
  const PREVIEW_FEATURES = [['Virtual try-on', 'glasses & lipstick'], ['Shoppable videos', 'add to cart from a clip'], ['Shop the look', 'one tap, whole outfit'], ['Notify me', 'back-in-stock alerts']];
  await render(page, `<div style="position:relative;width:590px;height:300px;overflow:hidden;background:radial-gradient(60% 80% at 100% 0%,rgba(191,112,105,.30),transparent 70%),${BLUSH};color:#231e17">
      <div style="position:absolute;left:24px;top:20px;font-size:30px;letter-spacing:.06em;line-height:1">MERCI<span style="color:#bf7069">.</span></div>
      <div style="position:absolute;left:24px;top:58px;font:700 10px/1 ${SANS};letter-spacing:.16em;color:#9c524c">SHOPIFY THEME · ONLINE STORE 2.0</div>
      <div style="position:absolute;left:24px;top:74px;width:240px;font-size:23px;line-height:1.12">Fashion &amp; beauty,<br><span style="color:#bf7069;font-style:italic;white-space:nowrap">try-on built in</span></div>
      <ul style="position:absolute;left:24px;top:134px;width:236px;margin:0;padding:0;list-style:none;font-family:${SANS}">
        ${PREVIEW_FEATURES.map(([t, d]) => `<li style="position:relative;height:28px;padding-left:14px"><span style="position:absolute;left:0;top:5px;width:7px;height:7px;border-radius:50%;background:#bf7069"></span><b style="display:block;font-size:13.5px;line-height:15px">${t}</b><span style="display:block;font-size:11px;line-height:12px;color:#6b6461">${d}</span></li>`).join('')}
      </ul>
      <div style="position:absolute;left:24px;bottom:18px;width:236px;font:600 11px/1.35 ${SANS};color:#5b534e">+ quick add, cart rewards, pre-order, size finder &amp; 5 palettes — <span style="color:#9c524c">no apps</span></div>

      <div style="position:absolute;left:270px;top:18px;border-radius:14px;overflow:hidden;box-shadow:0 18px 34px -16px rgba(35,30,23,.55)">${crop('fe-tryon', 150, 262, 170, 62, 230, 980)}</div>
      ${tag('VIRTUAL TRY-ON', 280, 30, true)}
      <div style="position:absolute;left:280px;top:240px;display:flex;gap:5px">${['#b3122e', '#c2185b', '#6b2346', '#5a3127', '#c07a68'].map((c, i) => `<i style="width:17px;height:17px;border-radius:50%;background:${c};box-shadow:0 0 0 2px ${i === 2 ? '#231e17' : '#fff'}"></i>`).join('')}</div>

      <div style="position:absolute;left:436px;top:14px;padding:4px;border-radius:16px;background:#17120e;box-shadow:0 18px 34px -16px rgba(0,0,0,.6)"><div style="border-radius:12px;overflow:hidden">${crop('fe-reels', 96, 168, 255, 50, 450, 1440)}</div></div>
      ${tag('SHOPPABLE VIDEO', 430, 160)}

      <div style="position:absolute;left:404px;top:192px;border-radius:12px;overflow:hidden;box-shadow:0 18px 34px -16px rgba(35,30,23,.5)">${crop('fe-look', 172, 92, 140, 222, 660, 1440)}</div>
      ${tag('SHOP THE LOOK', 416, 268, true)}
    </div>`, path.join(stage, '01_preview.jpg'), { width: 590, height: 300, quality: 100 });

  // Envato preview rules (soft rejection, December 2026): landscape screenshots exactly 1280 × 720 (16:9), portrait
  // screenshots 700–900 px high, at least two images. The full homepage is cut into 1280 × 720 slices.
  const W = 1280; const H = 720;
  const landscape = (src, file, offset = 0) => render(page, `<div style="width:${W}px;height:${H}px;overflow:hidden"><img src="${src}" style="display:block;width:${W}px;margin-top:-${offset}px"></div>`,
    path.join(stage, file), { width: W, height: H, quality: 86 });
  let n = 2; const num = () => String(n++).padStart(2, '0');
  const homeH = Math.round((await imgHeight(page, 'home-full')) * W / 1440);
  const slices = Math.min(6, Math.ceil(homeH / H));
  // slices spread over the whole page (top, …, footer), not just the first screens
  // what sets Merci apart, right after the first homepage screen: one 1280 × 720 slide per extra (real screenshots)
  const card = (inner, x, y) => `<div style="position:absolute;left:${x}px;top:${y}px;border-radius:16px;overflow:hidden;background:#fff;box-shadow:0 30px 60px -24px rgba(35,30,23,.5)">${inner}</div>`;
  const slide = (file, eyebrow, title, lines, visual) => render(page, `<div style="position:relative;width:${W}px;height:${H}px;overflow:hidden;background:radial-gradient(55% 70% at 100% 100%,rgba(191,112,105,.25),transparent 70%),${BLUSH}">
      <div style="position:absolute;left:72px;top:0;bottom:0;width:360px;display:flex;flex-direction:column;justify-content:center">
        <div style="font:700 15px/1 ${SANS};letter-spacing:.18em;color:#9c524c">${eyebrow}</div>
        <div style="margin-top:18px;font-size:50px;line-height:1.08;color:#231e17">${title}</div>
        <ul style="margin:26px 0 0;padding:0;list-style:none;font:500 19px/1.45 ${SANS};color:#4a4340">${lines.map((l) => `<li style="position:relative;padding-left:22px;margin-bottom:10px"><span style="position:absolute;left:0;top:10px;width:9px;height:9px;border-radius:50%;background:#bf7069"></span>${l}</li>`).join('')}</ul>
        <div style="margin-top:22px;display:inline-flex;align-self:flex-start;padding:9px 18px;border-radius:99px;background:#231e17;color:#fff;font:700 14px/1 ${SANS};letter-spacing:.08em">IN THE DOWNLOAD · NO APP</div>
      </div>${visual}</div>`, path.join(stage, file), { width: W, height: H, quality: 90 });
  const featureSlides = async () => {
    await slide(`${num()}_virtual-try-on.jpg`, 'BUILT IN', 'Virtual <em style="color:#bf7069">try-on</em>',
      ['Glasses and lipstick on the shopper’s own face', 'Live camera or a photo — runs in the browser, nothing is uploaded', 'Pick a shade, add it to the cart'],
      card(crop('fe-tryon', 760, 382, 0, 0, 980, 980), 470, 54) + card(crop('fe-tryon-lips', 520, 261, 0, 0, 980, 980), 430, 404));
    await slide(`${num()}_shoppable-videos.jpg`, 'BUILT IN', 'Shoppable <em style="color:#bf7069">videos</em>',
      ['Short vertical clips with the products in them', 'Watch with sound, swipe to the next clip', 'Choose a size and add to cart from the video'],
      card(crop('fe-reels', 720, 619, 255, 50, 930, 1440), 488, 50));
    await slide(`${num()}_shop-the-look.jpg`, 'BUILT IN', 'Shop the <em style="color:#bf7069">look</em>',
      ['A styled photo with a dot on each product', 'Pick each item’s size or colour on the spot', '“Add the whole look” in one tap'],
      card(crop('fe-look', 760, 476, 135, 60, 1170, 1440), 470, 122));
    await slide(`${num()}_notify-me.jpg`, 'BUILT IN', 'Notify me <em style="color:#bf7069">when back</em>',
      ['Email form on sold-out sizes and colours', 'Requests reach your inbox or your Customers list', 'Pre-order and delivery dates built in too'],
      card(crop('fe-restock', 600, 555, 0, 0, 780, 780), 560, 82));
  };
  for (let i = 0; i < slices; i++) {
    await landscape(img('home-full'), `${num()}_home-${i + 1}.jpg`, Math.max(0, Math.round((i * (homeH - H)) / Math.max(1, slices - 1))));
    if (i === 0) await featureSlides();
  }
  const GALLERY = [
    ['collection', 'collection'], ['collection-grid', 'collection-grid'], ['card-quick-add', 'card-hover'],
    ['product', 'product'], ['quick-view', 'quick-view'], ['cart', 'cart'], ['mega-menu', 'mega-menu'], ['search', 'search'],
    ['style-panel', 'style-panel'], ['palette-sage', 'palette-sage'], ['palette-ocean', 'palette-ocean'], ['palette-terracotta', 'palette-terracotta'],
    ['layout-filter-drawer', 'layout-drawer'], ['layout-header-inline', 'layout-header-inline'],
  ];
  for (const [file, shot] of GALLERY) await landscape(img(shot), `${num()}_${file}.jpg`);
  await render(page, `<div style="display:flex;gap:34px;justify-content:center;align-items:center;width:${W}px;height:${H}px;background:#f9f1ef">
      ${['mobile-home', 'mobile-collection', 'mobile-product', 'mobile-menu'].map((s) => phone(img(s), 262, 566)).join('')}</div>`,
  path.join(stage, `${num()}_mobile.jpg`), { width: W, height: H, quality: 86 });
  await landscape(doc('admin-editor'), `${num()}_theme-editor.jpg`);
  // portrait phone screenshots: 420 × 860
  for (const s of ['mobile-home', 'mobile-product']) {
    await render(page, `<div style="width:420px;height:860px;overflow:hidden"><img src="${img(s)}" style="display:block;width:420px"></div>`,
      path.join(stage, `${num()}_${s}-portrait.jpg`), { width: 420, height: 860, quality: 86 });
  }
  const preview = dir('3-theme-preview');
  zip(stage, path.join(preview, `merci-preview-v${C.version}.zip`));
  fs.copyFileSync(path.join(stage, '01_preview.jpg'), path.join(preview, 'inline-preview-590x300.jpg'));
  const galleryCount = fs.readdirSync(stage).length;
  fs.rmSync(stage, { recursive: true, force: true });

  // 4. Description banners (1180 px wide) -------------------------------------------------------------------
  const banners = dir('4-description-images');
  const B = {};
  B['01-hero.jpg'] = `<div style="position:absolute;inset:0;background:radial-gradient(50% 55% at 100% 100%,rgba(191,112,105,.3),transparent 70%),${BLUSH}">
      <div style="position:absolute;left:70px;top:84px;width:560px">
        <div style="color:#231e17;font-size:86px;letter-spacing:.06em;line-height:1">MERCI<span style="color:#bf7069">.</span></div>
        <div style="display:inline-block;margin-top:26px;padding:8px 20px;border-radius:99px;background:#bf7069;color:#fff;font-size:17px;letter-spacing:.14em">SHOPIFY ONLINE STORE 2.0</div>
        <div style="margin-top:26px;color:#231e17;font-size:62px;line-height:1.08">Fashion &amp; accessories, <span style="color:#bf7069;font-style:italic">apps built in</span></div>
        <p style="margin:24px 0 0;color:#5b534e;font-size:22px;line-height:1.5">${esc(C.tagline)}</p>
        <div style="margin-top:34px;display:flex;flex-wrap:wrap;gap:12px;width:540px">
          ${['Online Store 2.0', 'No jQuery', '55+ sections', 'Translation-ready', 'Free updates'].map((x, i) => `<span class="chip${i ? '' : ' on'}">${x}</span>`).join('')}</div>
      </div>
      <div style="position:absolute;left:700px;top:160px;width:460px;transform:rotate(6deg)">${frame(img('collection'), 520)}</div>
      <div style="position:absolute;left:650px;top:96px;width:480px;z-index:2">${frame(img('home-full'), 680)}</div>
      <div style="position:absolute;left:960px;top:470px;z-index:3">${phone(img('mobile-product'), 180, 380)}</div></div>`;
  B['02-highlights.jpg'] = `<div style="position:absolute;inset:0;background:#f9f1ef">${head('Merci in numbers', 'Everything below ships in the theme')}
      <div style="position:absolute;left:60px;right:60px;top:250px;display:grid;grid-template-columns:repeat(4,1fr);gap:20px;text-align:center">
      ${[['55+', 'sections & templates'], ['15+', 'built-in selling tools'], ['5', 'shopper colour palettes'], ['4', 'try-on, videos, looks, notify me']].map(([n, l]) => `<div style="padding:30px 10px;border-radius:16px;background:#fff">
        <div style="color:#bf7069;font-size:84px;line-height:1">${n}</div><div style="margin-top:12px;font-size:21px;color:#4b4541">${l}</div></div>`).join('')}</div></div>`;
  B['03-demo-home.jpg'] = `<div style="position:absolute;inset:0;background:linear-gradient(180deg,#f9f1ef,#f2d0d0)">${head('Fashion &amp; accessories · live demo', 'A calm, <em>editorial</em> fashion store')}
      <div style="position:absolute;left:80px;top:230px;width:495px">${frame(img('home-full'), 1110)}</div>
      <div style="position:absolute;left:605px;top:230px;width:495px">${frame(img('home-full'), 1110, '', 'bottom')}</div></div>`;
  B['04-built-in.jpg'] = `<div class="dark" style="position:absolute;inset:0;background:${ROSE}">${head('Built in, not bolted on', 'Skip a dozen apps. <em>It\'s all in the theme.</em>', 'Features that usually need paid apps and monthly fees, ready to switch on in the theme editor.')}
      <div style="position:absolute;left:70px;right:70px;top:300px;display:grid;grid-template-columns:repeat(4,1fr);gap:18px">
      ${BUILT_IN.map(([k, t]) => `<div style="display:flex;align-items:center;gap:16px;height:96px;padding:0 22px;border-radius:14px;border:1px solid rgba(255,255,255,.38);background:rgba(255,255,255,.12);color:#fff;font-size:20px;line-height:1.2">${icon(k)}${t}</div>`).join('')}</div></div>`;
  const FEATS = [
    ['fe-card-merci', 'Quick add', 'Pick a size on hover, the photo follows the colour.'], ['fe-cart', 'Cart drawer', 'Rewards bar with three goals + “complete the look”.'],
    ['fe-delivery', 'Delivery dates', '“Order within 3h 20m — ships today”.'], ['fe-size-finder', 'Find my size', 'Height, weight and fit in, a size out.'],
    ['fe-preorder', 'Pre-order', 'Sold-out variants keep selling, with a ship date.'], ['fe-search', 'Smart search', 'Recent and popular searches, search by category.'],
    ['fe-mega-menu', 'Mega menu', 'Link columns with a featured product and a banner.'], ['fe-quick-view', 'Quick view', 'Options, gallery and add to cart from any card.'],
  ];
  B['05-features.jpg'] = `<div style="position:absolute;inset:0;background:#fff">${head('Features', 'Built to <em>sell more</em>')}
      <div style="position:absolute;left:70px;right:70px;top:210px;display:grid;grid-template-columns:1fr 1fr;gap:28px 30px">
      ${FEATS.map(([s, t, d]) => `<div class="tile" style="background:#f9f1ef"><img src="${doc(s)}" style="height:322px"><div><b>${t}</b><span>${d}</span></div></div>`).join('')}</div></div>`;
  B['06-palettes.jpg'] = `<div style="position:absolute;inset:0;background:linear-gradient(180deg,#f9f1ef,#fff)">${head('Style panel', 'Let your shoppers <em>pick the colours</em>', 'Up to five palettes you choose — bars, header, footer and logo change together.')}
      <div style="position:absolute;left:60px;top:300px;width:700px">${frame(img('style-panel'), 520)}</div>
      <div style="position:absolute;left:790px;top:300px;width:330px;display:grid;gap:16px">
      ${[['palette-sage', 'Sage'], ['palette-ocean', 'Ocean'], ['palette-terracotta', 'Terracotta']].map(([s, n]) => `<div class="tile"><img src="${img(s)}" style="height:130px"><div style="padding:8px 14px"><b style="font-size:18px">${n}</b></div></div>`).join('')}</div></div>`;
  const LAYOUTS = [['fe-header-inline', 'Inline header'], ['fe-filter-drawer', 'Filters in a drawer'], ['fe-collection-left', 'Sidebar left or right'],
    ['fe-card-classic', 'Classic card'], ['fe-card-minimal', 'Minimal card'], ['fe-product-classic', 'Classic product gallery']];
  B['07-layouts.jpg'] = `<div style="position:absolute;inset:0;background:#fff">${head('Layouts', 'Switch the layout, <em>not the theme</em>', 'Two headers, three collection layouts, three card styles, two product galleries — plus ready-made templates.')}
      <div style="position:absolute;left:70px;right:70px;top:290px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
      ${LAYOUTS.map(([s, t]) => `<div class="tile" style="background:#f9f1ef"><img src="${doc(s)}" style="height:206px"><div><b>${t}</b></div></div>`).join('')}</div></div>`;
  B['08-theme-editor.jpg'] = `<div class="dark" style="position:absolute;inset:0;background:${ROSE}">${head('Theme editor', 'Change everything. <em>Write no code.</em>')}
      <div style="position:absolute;left:60px;top:220px;width:760px">${frame(doc('admin-editor'), 470)}</div>
      <div style="position:absolute;left:860px;top:236px;width:270px;display:grid;gap:11px">
      ${['55+ sections', 'Color schemes', 'Shopper palettes', 'Cart rewards goals', 'Delivery cut-off', 'Pre-order & size finder', 'Layout templates'].map((x) => `<div style="padding:11px 18px;border-radius:12px;border:1px solid rgba(255,255,255,.38);background:rgba(255,255,255,.1);color:#fff;font-size:19px"><span style="color:#fde3de">✓</span>&nbsp; ${x}</div>`).join('')}</div></div>`;
  const PAGES = [['fe-collection', 'Collection'], ['fe-filter-drawer', 'Filter drawer'], ['fe-product', 'Product'], ['fe-product-classic', 'Product — Classic'],
    ['fe-quick-view', 'Quick view'], ['fe-cart', 'Cart drawer'], ['fe-search', 'Search'], ['fe-search-empty', 'Search suggestions'],
    ['fe-wishlist', 'Wishlist'], ['fe-compare', 'Compare'], ['fe-lookbook', 'Lookbook'], ['fe-newsletter', 'Newsletter popup']];
  B['09-inner-pages.jpg'] = `<div style="position:absolute;inset:0;background:#f9f1ef">${head('Inner pages', 'Every page, <em>designed</em>')}
      <div style="position:absolute;left:70px;right:70px;top:210px;display:grid;grid-template-columns:repeat(3,1fr);gap:24px 28px">
      ${PAGES.map(([s, t]) => `<div class="tile"><img src="${doc(s)}" style="height:212px"><div style="padding:12px 16px"><b style="font-size:19px">${t}</b></div></div>`).join('')}</div></div>`;
  B['10-mobile.jpg'] = `<div class="dark" style="position:absolute;inset:0;background:${ROSE}">${head('Mobile first', 'Made for <em>thumbs</em>', 'Bottom navigation bar, full-screen menu, filter drawer, sticky add to cart and swipe galleries.')}
      ${['mobile-home', 'mobile-collection', 'mobile-product', 'mobile-menu'].map((s, i) => `<div style="position:absolute;left:${110 + i * 250}px;top:${320 + (i % 2) * 40}px">${phone(img(s), 220, 520)}</div>`).join('')}</div>`;
  B['11-addons.jpg'] = `<div class="dark" style="position:absolute;inset:0;background:${ROSE}">${head('Also built in', 'More ways <em>to sell</em>', 'In the download and set up in the theme editor — no apps.')}
      <div style="position:absolute;left:60px;right:60px;top:300px;display:grid;grid-template-columns:repeat(4,1fr);gap:22px">
      ${EXTRAS.map((a) => `<div><img src="${doc(a.img)}" style="display:block;width:100%;height:280px;object-fit:cover;object-position:top;border-radius:12px">
        <div style="margin-top:14px;color:#fff;font-size:19px;line-height:1.3">${esc(a.title)}</div></div>`).join('')}</div></div>`;
  for (const [file, height] of BANNERS) {
    await render(page, `<div style="position:relative;width:1180px;height:${height}px;overflow:hidden">${B[file]}</div>`, path.join(banners, file), { width: 1180, height });
    const kb = fs.statSync(path.join(banners, file)).size / 1024;
    if (kb > 600) console.warn(`! ${file} is ${kb.toFixed(0)} KB (ThemeForest description images should stay under 600 KB)`);
  }

  // 5. Listing: copy-ready text for the form (themeforest/content/) -----------------------------------------
  const listing = dir('5-listing');
  for (const f of fs.readdirSync(CONTENT).filter((f) => f !== 'README.md')) fs.copyFileSync(path.join(CONTENT, f), path.join(listing, f));

  fs.writeFileSync(path.join(OUT, 'UPLOAD-GUIDE.md'), `# ${C.name} v${C.version} — ThemeForest upload

| Upload form field | File |
|---|---|
| Main File(s) | \`1-main-file/${path.basename(mainZip)}\` |
| Thumbnail (80 × 80) | \`2-thumbnail/thumbnail.png\` |
| Theme Preview (ZIP) | \`3-theme-preview/merci-preview-v${C.version}.zip\` (01_preview.jpg 590 × 300 + ${galleryCount - 1} screenshots: landscape 1280 × 720, portrait 420 × 860) |
| Name, Key features, Tags, Price, Attributes, URLs | \`5-listing/01-item-details.md\` |
| Description | \`5-listing/02-item-description.html\` (paste the HTML between START and END) |
| Message to the reviewer | \`5-listing/05-message-to-reviewer.md\` |

Before submitting, upload \`4-description-images/*.jpg\` to
${C.bannerBase} — the description HTML loads the banners from there.
Also publish the intro page (\`intro/\` in the repository) at ${C.intro} and the documentation at ${C.docs}, and keep
them online (the reviewer checks the links). The demo store ${C.demo} must stay open (no password).
Keyword notes, changelog and pre-sale answers: \`5-listing/04-seo-keywords.md\`, \`06-changelog.md\`, \`07-presale-faq.md\`.
`);

  // Intro page (intro/ in the repository) --------------------------------------------------------------------
  // Images: the hero banner (og:image) + the storefront shots of the documentation (scripts/docs-shots.js).
  const INTRO = path.join(ROOT, 'intro');
  fs.rmSync(path.join(INTRO, 'images'), { recursive: true, force: true });
  fs.mkdirSync(path.join(INTRO, 'images'), { recursive: true });
  fs.copyFileSync(path.join(banners, '01-hero.jpg'), path.join(INTRO, 'images', '01-hero.jpg'));
  const missing = INTRO_SHOTS.filter((f) => !fs.existsSync(path.join(DOC_IMG, `${f}.jpg`)));
  if (missing.length) console.log(`! intro: missing ${missing.join(', ')} — run node scripts/docs-shots.js`);
  for (const f of INTRO_SHOTS) if (!missing.includes(f)) fs.copyFileSync(path.join(DOC_IMG, `${f}.jpg`), path.join(INTRO, 'images', `${f}.jpg`));
  fs.writeFileSync(path.join(INTRO, 'index.html'), introPage());

  await browser.close();
  console.log(`✔ dist/themeforest-upload: main file, thumbnail, theme preview (${galleryCount} images), ${BANNERS.length} description banners, listing (${fs.readdirSync(listing).length} files); intro/`);
})();

async function imgHeight(page, shot) {
  return page.evaluate((src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i.naturalHeight); i.src = src; }), img(shot));
}

/** [width, height] of a JPEG (SOF marker), or [] when the file is missing. */
function jpgSize(file) {
  if (!fs.existsSync(file)) return [];
  const d = fs.readFileSync(file);
  for (let i = 2; i + 9 < d.length;) {
    const m = d[i + 1];
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [d.readUInt16BE(i + 7), d.readUInt16BE(i + 5)];
    i += 2 + d.readUInt16BE(i + 2);
  }
  return [];
}

function zip(dir, dest) {
  fs.rmSync(dest, { force: true });
  if (process.platform === 'win32') {
    const tar = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe');
    execSync(`"${tar}" -a -c -f "${dest}" *`, { cwd: dir });
  } else execSync(`zip -rq "${dest}" .`, { cwd: dir });
}


// Storefront shots (documentation/images) used by the intro page. Read after the first await of the build,
// so defining them down here is fine.
const INTRO_SHOTS = [...new Set(['fe-home', 'fe-card-merci', 'fe-cart', 'fe-search', 'fe-mega-menu', 'fe-size-finder', 'fe-delivery',
  'fe-style-panel', 'fe-header-inline', 'fe-collection', 'fe-collection-left', 'fe-filter-drawer',
  'fe-card-classic', 'fe-card-minimal', 'fe-product', 'fe-product-classic', 'fe-mobile-home', 'fe-mobile-menu', 'fe-mobile-product',
  ...C.features.map((f) => f.img)])];

/** The intro page (iphoenixthemes.com/themes/merci/). Audience: shop owners deciding whether to buy. */
function introPage() {
  const list = (items) => `<ul class="ticks">${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  // width/height from the file: the browser reserves the space, so lazy images do not push the anchors (menu links) down
  const im = (f, alt, cls = '') => {
    const [w, h] = jpgSize(path.join(ROOT, 'intro', 'images', `${f}.jpg`));
    return `<img src="images/${f}.jpg" alt="${esc(alt)}"${w ? ` width="${w}" height="${h}"` : ''} loading="lazy"${cls ? ` class="${cls}"` : ''}>`;
  };
  const FEATURES = [
    ['fe-card-merci', 'Product cards', 'Add to cart right from the grid', 'Hover a product to see its sizes, pick one — the photo follows the colour — and add it to the cart without opening the product page.'],
    ['fe-cart', 'Cart drawer', 'Rewards that lift the order value', 'A three-step rewards bar (free shipping, 10% off…) and “complete the look” products with quick add, right inside the mini cart.'],
    ['fe-search', 'Smart search', 'Search that helps people buy', 'Recent and popular searches, live results with prices and images, a category filter and helpful suggestions when nothing matches.'],
    ['fe-delivery', 'Product page', 'Delivery dates and a dispatch countdown', '“Order within 3h 20m to ship today” and an estimated delivery range, calculated in your time zone and business days. Pre-order is built in too.'],
    ['fe-size-finder', 'Fewer returns', 'Find my size', 'Shoppers enter height, weight and preferred fit; Merci suggests a size from your own size table.'],
    ['fe-mega-menu', 'Navigation', 'A mega menu with products and banners', 'Link columns with a featured product and a promo banner, product rows or image cards — set up from your Shopify menus.'],
  ];
  const LAYOUTS = [
    ['fe-collection', 'Sidebar right', '/collections/all'],
    ['fe-collection-left', 'Sidebar left', '/collections/all?view=sidebar-left'],
    ['fe-filter-drawer', 'Filters in a drawer', '/collections/all?view=filter-drawer'],
    ['fe-card-classic', 'Classic product cards', '/collections/all?view=card-classic'],
    ['fe-card-minimal', 'Minimal product cards', '/collections/all?view=card-minimal'],
    ['fe-header-inline', 'Inline header', '/?view=header-inline'],
    ['fe-product', 'Product page — Merci', '/products/camp-collar-shirt'],
    ['fe-product-classic', 'Product page — Classic', '/products/camp-collar-shirt?view=classic'],
  ];
  const support = C.support;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(C.title)} · iPhoenix Themes</title>
<meta name="description" content="${esc(C.tagline)}">
<meta property="og:title" content="${esc(C.title)}">
<meta property="og:description" content="${esc(C.tagline)}">
<meta property="og:image" content="${C.intro}images/01-hero.jpg">
<style>
  :root{--ink:#231e17;--accent:#9c524c;--rose:#bf7069;--pink:#f2d0d0;--soft:#f9f1ef;--muted:#5f5955;--line:#eee5e2}
  *{box-sizing:border-box} html{scroll-behavior:smooth} body{margin:0;color:var(--ink);font:17px/1.65 system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased}
  a{color:var(--accent)} img{max-width:100%;height:auto;display:block}
  .wrap{max-width:1180px;margin:0 auto;padding:0 24px}
  .top{position:sticky;top:0;z-index:10;background:rgba(255,255,255,.94);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
  .top .wrap{display:flex;align-items:center;gap:20px;height:64px}
  .logo{font-size:22px;letter-spacing:.14em;font-weight:600;text-decoration:none;color:var(--ink)} .logo small{margin-left:8px;color:var(--muted);font-size:13px;letter-spacing:0;font-weight:400}
  .top nav{margin-left:auto;display:flex;gap:22px;align-items:center} .top nav a{color:var(--ink);text-decoration:none;font-size:15px} .top nav a:hover{color:var(--accent)}
  .top nav a:not(.btn){position:relative} .top nav a:not(.btn)::after{content:"";position:absolute;left:0;right:0;bottom:-6px;height:2px;border-radius:2px;background:var(--accent);transform:scaleX(0);transition:transform .2s}
  .top nav a.is-active{color:var(--accent)} .top nav a.is-active::after{transform:scaleX(1)}
  section[id]{scroll-margin-top:72px}
  .btn{display:inline-block;padding:13px 26px;border-radius:999px;background:var(--ink);color:#fff!important;text-decoration:none;font-weight:600;font-size:15px;letter-spacing:.02em}
  .btn:hover{background:var(--accent)} .btn.alt{background:transparent;color:var(--ink)!important;box-shadow:inset 0 0 0 1px var(--ink)} .btn.alt:hover{background:var(--ink);color:#fff!important}
  .btn.sm{padding:9px 18px;font-size:14px}
  .eyebrow{color:var(--accent);font-size:13px;font-weight:700;letter-spacing:.18em;text-transform:uppercase}
  h1{margin:.25em 0 .2em;font-size:clamp(48px,7vw,84px);font-weight:500;letter-spacing:.04em;line-height:1}
  h2{margin:.2em 0 .5em;font-size:clamp(28px,3.4vw,40px);font-weight:500;line-height:1.2} h3{margin:.3em 0;font-size:21px;line-height:1.3}
  .lead{font-size:20px;color:#3f3935;max-width:34em} .muted{color:var(--muted)} .center{text-align:center} .center .lead{margin-inline:auto}
  .actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:28px} .center .actions{justify-content:center}
  section{padding:88px 0} .soft{background:var(--soft)}
  .hero{padding:72px 0 80px;background:linear-gradient(120deg,var(--soft),var(--pink))}
  .hero .wrap{display:grid;grid-template-columns:1fr 1.25fr;gap:48px;align-items:center}
  .hero-shot{position:relative} .hero-shot .desk{border-radius:12px;box-shadow:0 24px 60px rgba(35,30,23,.22)}
  .hero-shot .phone{position:absolute;right:-12px;bottom:-40px;width:24%;border:6px solid var(--ink);border-radius:24px;box-shadow:0 18px 40px rgba(35,30,23,.3)}
  .stats{display:flex;gap:34px;flex-wrap:wrap;margin-top:34px;font-size:14px;color:var(--muted)} .stats b{display:block;color:var(--ink);font-size:26px;font-weight:500}
  .grid4{display:grid;grid-template-columns:repeat(4,1fr);gap:30px} .num{font-size:34px;color:var(--rose);font-weight:300}
  .feature{display:grid;grid-template-columns:1fr 1.35fr;gap:56px;align-items:center;margin-top:72px}
  .feature.flip .copy{order:2}
  .feature img,.shot{border-radius:12px;box-shadow:0 20px 50px rgba(35,30,23,.16)}
  .layouts{display:grid;grid-template-columns:repeat(4,1fr);gap:26px;margin-top:40px}
  .layouts a{color:var(--ink);text-decoration:none} .layouts img{aspect-ratio:16/10;object-fit:cover;object-position:top;border-radius:10px;box-shadow:0 12px 30px rgba(35,30,23,.12);transition:transform .25s}
  .layouts a:hover img{transform:translateY(-4px)} .layouts span{display:block;margin-top:12px;font-weight:600} .layouts small{color:var(--accent)}
  .palette{display:grid;grid-template-columns:1fr 1.2fr;gap:56px;align-items:center}
  .dots{display:flex;gap:10px;margin:20px 0} .dots i{width:34px;height:34px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}
  .phones{display:flex;gap:28px;justify-content:center;align-items:flex-start;margin-top:44px}
  .phones img{width:250px;border:7px solid var(--ink);border-radius:30px;box-shadow:0 20px 44px rgba(35,30,23,.2)} .phones img:nth-child(2){margin-top:40px}
  .cols{display:grid;grid-template-columns:repeat(3,1fr);gap:40px;margin-top:30px}
  .ticks{margin:0;padding:0;list-style:none} .ticks li{position:relative;margin:.55em 0;padding-left:28px}
  .ticks li::before{content:'';position:absolute;left:2px;top:.45em;width:12px;height:7px;border-left:2px solid var(--rose);border-bottom:2px solid var(--rose);transform:rotate(-45deg)}
  .custom,.help{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-top:30px} .custom{grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
  .card{padding:28px;border-radius:14px;background:#fff;box-shadow:0 6px 20px rgba(35,30,23,.06)}
  .tag{display:inline-block;padding:3px 10px;border-radius:99px;background:var(--pink);color:var(--accent);font-size:12px;font-weight:700;letter-spacing:.08em}
  .help .card{background:var(--soft);box-shadow:none}
  .cta{background:var(--ink);color:#fff} .cta .lead{color:#d9d2cd} .cta .btn{background:#fff;color:var(--ink)!important} .cta .btn:hover{background:var(--pink)}
  .cta .btn.alt{background:transparent;color:#fff!important;box-shadow:inset 0 0 0 1px #fff}
  .narrow{max-width:900px;margin-inline:auto}
  .fgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:28px;margin-top:44px}
  .fcard{display:flex;flex-direction:column;border-radius:14px;background:#fff;box-shadow:0 6px 22px rgba(35,30,23,.08);overflow:hidden}
  .fcard img{aspect-ratio:16/10;object-fit:cover;object-position:top} .fcard>div{padding:20px 22px 22px} .fcard h3{font-size:19px} .fcard p{margin:.4em 0}
  .flinks{display:flex;gap:18px;flex-wrap:wrap;font-size:15px;font-weight:600} .flinks a{text-decoration:none}
  .dark{background:var(--ink);color:#fff} .dark .lead,.dark .muted{color:#d9d2cd} .dark .eyebrow{color:var(--pink)}
  .card.addon{display:flex;flex-direction:column;gap:6px;padding:0 0 22px;overflow:hidden;background:#2f2923;box-shadow:none}
  .card.addon img{aspect-ratio:4/3;object-fit:cover;object-position:50% 40%;margin-bottom:12px} .card.addon .tag{white-space:nowrap;font-size:11px} .card.addon>:not(img){margin-inline:22px} .card.addon .tag{align-self:flex-start}
  .card.addon a{color:var(--pink)} .dark .btn{background:#fff;color:var(--ink)!important} .dark .btn:hover{background:var(--pink)}
  .vids{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:44px} .dark .video figcaption{color:#d9d2cd}
  ${VIDEOS.VIDEO_CSS}
  footer{padding:36px 0;color:var(--muted);font-size:14px} footer .wrap{display:flex;gap:20px;flex-wrap:wrap;justify-content:space-between}
  @media (max-width:900px){
    .top nav a:not(.btn){display:none}
    .hero .wrap,.feature,.palette,.cols,.custom,.help,.vids{grid-template-columns:1fr} .feature.flip .copy{order:0} .fgrid{grid-template-columns:1fr 1fr}
    .grid4,.layouts{grid-template-columns:1fr 1fr} .phones img{width:30%} section{padding:64px 0}
  }
  @media (max-width:560px){.grid4,.layouts,.fgrid{grid-template-columns:1fr}}
  @media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}.layouts img{transition:none}}
</style>
</head>
<body>
<header class="top"><div class="wrap">
  <a class="logo" href="#">MERCI.<small>by iPhoenix Themes</small></a>
  <nav aria-label="Page"><a href="#features">Features</a><a href="#all-features">All features</a><a href="#layouts">Layouts</a><a href="#customization">More built in</a><a href="${C.docs}">Documentation</a><a href="#support">Support</a>
  <a class="btn sm" href="${C.demo}">Live demo</a></nav>
</div></header>

<main>
<section class="hero"><div class="wrap">
  <div>
    <div class="eyebrow">Shopify Online Store 2.0 theme</div>
    <h1>Merci.</h1>
    <p class="lead">${esc(C.tagline)}</p>
    <div class="actions"><a class="btn" href="${C.demo}">View the live demo</a><a class="btn alt" href="${C.buyUrl}">Buy on ThemeForest</a>${VIDEOS.embed('tour') ? '<a class="btn alt" href="#tour">Watch the tour</a>' : ''}</div>
    <div class="stats"><div><b>55+</b>sections</div><div><b>5</b>colour palettes</div><div><b>3</b>complete languages</div><div><b>0</b>Theme Check errors</div></div>
  </div>
  <div class="hero-shot">${im('fe-home', 'Merci homepage on desktop', 'desk')}${im('fe-mobile-home', 'Merci homepage on a phone', 'phone')}</div>
</div></section>

<section><div class="wrap"><div class="grid4">
  ${C.highlights.map(([h, p], i) => `<div><div class="num">0${i + 1}</div><h3>${esc(h)}</h3><p class="muted">${esc(p)}</p></div>`).join('')}
</div></div></section>

${VIDEOS.embed('tour') ? `<section id="tour"><div class="wrap narrow"><div class="center"><div class="eyebrow">Video tour</div><h2>Merci in one minute</h2></div>${VIDEOS.embed('tour', { caption: false })}</div></section>` : ''}

<section class="soft" id="features"><div class="wrap">
  <div class="center"><div class="eyebrow">Selling tools</div><h2>The apps you would have bought, already built in</h2>
  <p class="lead">No monthly app fees and no extra scripts slowing the store down. Every tool is a theme setting you can switch on or off.</p></div>
  ${FEATURES.map(([f, eb, h, p], i) => `<div class="feature${i % 2 ? ' flip' : ''}"><div class="copy"><div class="eyebrow">${esc(eb)}</div><h2>${esc(h)}</h2><p class="muted">${esc(p)}</p></div>${im(f, h)}</div>`).join('\n  ')}
</div></section>

<section id="all-features"><div class="wrap">
  <div class="center"><div class="eyebrow">All included</div><h2>Every feature, live on the demo</h2>
  <p class="lead">Open any feature on the demo store, or jump to its set-up guide in the documentation.</p></div>
  <div class="fgrid">
    ${C.features.map((f) => `<article class="fcard">${im(f.img, f.title)}<div><h3>${esc(f.title)}</h3><p class="muted">${esc(f.text)}</p>
      <p class="flinks"><a href="${C.demo}${f.demo}">See it live →</a><a href="${C.docs}#${f.doc}">Set-up guide</a></p></div></article>`).join('\n    ')}
  </div>
  ${VIDEOS.embed('transitions') ? `<div class="narrow" style="margin-top:56px">${VIDEOS.embed('transitions')}</div>` : ''}
</div></section>

<section id="palettes" class="soft"><div class="wrap palette">
  <div><div class="eyebrow">Style panel</div><h2>Let shoppers pick their colours</h2>
    <p class="muted">Turn on the style panel and your customers can switch the whole store between five palettes you choose. Buttons, badges, panels and banners change together, and the choice is remembered on every page.
    Prefer a fixed look? Set your brand colours once in Theme settings and keep the panel off.</p>
    <div class="dots" aria-hidden="true"><i style="background:#bf7069"></i><i style="background:#6f8f7a"></i><i style="background:#4f6d8f"></i><i style="background:#c0714f"></i><i style="background:#3b3b3b"></i></div>
    <a class="btn alt" href="${C.demo}">Try it on the demo</a></div>
  ${im('fe-style-panel', 'Style panel with five colour palettes', 'shot')}
</div></section>

<section id="layouts"><div class="wrap">
  <div class="center"><div class="eyebrow">Layouts</div><h2>Switch the layout, not the theme</h2>
  <p class="lead">Two headers, three collection layouts, three product cards and two product galleries. Each one is a setting, and ready-made templates are included. Click a layout to open it on the demo.</p></div>
  <div class="layouts">
    ${LAYOUTS.map(([f, label, url]) => `<a href="${C.demo}${url}">${im(f, label)}<span>${esc(label)}</span><small>View on the demo →</small></a>`).join('\n    ')}
  </div>
</div></section>

<section class="soft"><div class="wrap center">
  <div class="eyebrow">Mobile first</div><h2>Made for thumbs</h2>
  <p class="lead">Bottom navigation bar, sticky add to cart, swipe galleries and a full-screen menu, because most of your shoppers are on a phone.</p>
  <div class="phones">${im('fe-mobile-home', 'Homepage on a phone')}${im('fe-mobile-product', 'Product page on a phone')}${im('fe-mobile-menu', 'Menu on a phone')}</div>
</div></section>

<section id="included"><div class="wrap">
  <div class="center"><div class="eyebrow">What's included</div><h2>Everything in the download</h2></div>
  <div class="cols">${C.included.map(([h, items]) => `<div><h3>${esc(h)}</h3>${list(items)}</div>`).join('')}</div>
</div></section>

<section id="customization" class="dark"><div class="wrap">
  <div class="center"><div class="eyebrow">Also built in</div><h2>More ways to sell</h2>
  <p class="lead">A back-in-stock form, shoppable videos, shop the look and a virtual try-on — all in the theme download, set up in the theme editor.</p></div>
  <div class="custom">${EXTRAS.map((a) => `<article class="card addon">${im(a.img, a.title)}<span class="tag">INCLUDED</span><h3>${esc(a.title)}</h3><p class="muted">${esc(a.text)}</p>
    <p class="flinks"><a href="${C.demo}${a.demo}">See it on the demo →</a><a href="${C.docs}#${a.doc}">Set-up guide</a></p></article>`).join('')}</div>
  ${['tryon', 'addons'].map((k) => VIDEOS.embed(k)).filter(Boolean).length ? `<div class="vids">${['tryon', 'addons'].map((k) => VIDEOS.embed(k)).join('')}</div>` : ''}
</div></section>

<section class="soft" id="support"><div class="wrap">
  <div class="center"><div class="eyebrow">Help</div><h2>Documentation and support</h2></div>
  <div class="help">
    <div class="card"><h3>Step-by-step documentation</h3><p class="muted">Install, set up like the demo, and every setting and section explained, with screenshots of the store and the theme editor.</p><a href="${C.docs}">Read the documentation →</a></div>
    <div class="card"><h3>Item support</h3><p class="muted">6 months of support come with your ThemeForest purchase, through the Support tab of the item.</p><a href="${support}">Contact support →</a></div>
    <div class="card"><h3>Free updates</h3><p class="muted">Updates are free for buyers. Download them from your ThemeForest account.</p><a href="${C.docs}#update">How to update →</a></div>
  </div>
</div></section>

<section class="cta" id="buy"><div class="wrap center">
  <h2>Ready to sell in style?</h2>
  <p class="lead">One licence, one store. Free updates and 6 months of support included.</p>
  <div class="actions"><a class="btn" href="${C.buyUrl}">Buy Merci on ThemeForest</a><a class="btn alt" href="${C.demo}">View the live demo</a></div>
</div></section>
</main>

<footer><div class="wrap"><span>© iPhoenix Themes · Merci v${C.version}</span><span>${esc(C.imagesNote)}</span></div></footer>
<script>
/* Menu: the link of the section on screen is active (click + scroll spy) */
(() => {
  const links = [...document.querySelectorAll('.top nav a[href^="#"]')];
  const byId = new Map(links.map((a) => [a.hash.slice(1), a]));
  const sections = [...document.querySelectorAll('section[id]')].filter((s) => byId.has(s.id));
  let lock = 0;
  const set = (id) => links.forEach((a) => {
    const on = a === byId.get(id);
    a.classList.toggle('is-active', on);
    if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
  });
  const spy = () => {
    if (Date.now() < lock) return;
    let id = null;
    for (const s of sections) if (s.getBoundingClientRect().top <= 120) id = s.id;
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 && sections.length) id = sections[sections.length - 1].id;
    set(id);
  };
  links.forEach((a) => a.addEventListener('click', () => { set(a.hash.slice(1)); lock = Date.now() + 1200; }));
  window.addEventListener('scrollend', () => { lock = 0; });
  window.addEventListener('hashchange', () => { if (byId.has(location.hash.slice(1))) { set(location.hash.slice(1)); lock = Date.now() + 1200; } });
  let raf = 0;
  window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; spy(); }); }, { passive: true });
  // opened with #section: keep that link active while the browser scrolls there
  if (location.hash && byId.has(location.hash.slice(1))) { set(location.hash.slice(1)); lock = Date.now() + 2000; } else spy();
})();
</script>
</body>
</html>
`;
}
