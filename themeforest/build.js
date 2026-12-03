#!/usr/bin/env node
/**
 * ThemeForest upload folder + intro page, built from the demo screenshots (themeforest/capture.js).
 *
 *   node themeforest/build.js [path/to/merci-themeforest-vX.zip]     (run by `npm run release`)
 *
 * dist/themeforest-upload/
 *   main-file/merci-themeforest-vX.zip   "Main file" of the upload form (the buyer download)
 *   thumbnail.png                        80×80
 *   theme-preview.zip                    01_preview.jpg (590×300) + numbered screenshots
 *   banners/*.jpg                        images used in the description → upload to iphoenixthemes.com/themes/merci/themeforest/
 *   description.html                     paste into the item description (HTML)
 *   listing.md                           title, tags, fields of the upload form
 *   UPLOAD-GUIDE.md                      step-by-step upload checklist (Vietnamese, for the team)
 *   intro/                               the intro page → upload to iphoenixthemes.com/themes/merci/
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { chromium } = require('playwright');
const C = require('./content');
const VIDEOS = require('./videos');
const ADDON_IMG = path.join(__dirname, '..', 'documentation-addons', 'images');
const jpg = (file) => 'data:image/jpeg;base64,' + fs.readFileSync(file).toString('base64');

const ROOT = path.join(__dirname, '..');
const SHOTS = path.join(ROOT, 'dist', '.shots');
const OUT = path.join(ROOT, 'dist', 'themeforest-upload');
const mainZip = process.argv[2] || path.join(ROOT, 'dist', `merci-themeforest-v${C.version}.zip`);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const img = (name) => 'data:image/png;base64,' + fs.readFileSync(path.join(SHOTS, `${name}.png`)).toString('base64');

if (!fs.existsSync(path.join(SHOTS, 'home.png'))) {
  console.log('▶ No screenshots yet — capturing the demo first');
  execSync(`node "${path.join(__dirname, 'capture.js')}"`, { stdio: 'inherit' });
}
fs.rmSync(OUT, { recursive: true, force: true });
for (const d of ['main-file', 'banners', 'preview']) fs.mkdirSync(path.join(OUT, d), { recursive: true });

const FONT = `font-family: Mandali, system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;`;
const BASE_CSS = `*{box-sizing:border-box} body{margin:0;${FONT} color:#231e17;-webkit-font-smoothing:antialiased}
  .eyebrow{color:#9c524c;font-size:12px;font-weight:700;letter-spacing:.2em;text-transform:uppercase}
  .shot{display:block;border-radius:10px;box-shadow:0 18px 40px rgba(35,30,23,.18);object-fit:cover;object-position:top}
  .phone{display:block;border:6px solid #231e17;border-radius:26px;box-shadow:0 18px 40px rgba(35,30,23,.22);object-fit:cover;object-position:top}`;

async function render(page, html, file, { width, height, type = 'jpeg' }) {
  await page.setViewportSize({ width, height });
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}</style></head><body>${html}</body></html>`, { waitUntil: 'load' });
  await page.waitForTimeout(150);
  await page.screenshot({ path: file, type, quality: type === 'jpeg' ? 88 : undefined, clip: { x: 0, y: 0, width, height } });
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await (await browser.newContext({ deviceScaleFactor: 1 })).newPage();

  // --- thumbnail 80×80 -----------------------------------------------------------------------------------
  await render(page, `<div style="width:80px;height:80px;display:grid;place-items:center;background:#f2d0d0">
      <div style="text-align:center;line-height:1"><div style="font-size:21px;letter-spacing:.06em;font-weight:500">MERCI</div>
      <div style="margin-top:5px;font-size:8px;letter-spacing:.18em;color:#9c524c;font-weight:700">SHOPIFY 2.0</div></div></div>`,
  path.join(OUT, 'thumbnail.png'), { width: 80, height: 80, type: 'png' });

  // --- inline preview 590×300 ----------------------------------------------------------------------------
  await render(page, `<div style="position:relative;width:590px;height:300px;overflow:hidden;background:linear-gradient(120deg,#f9f1ef,#f2d0d0)">
      <div style="position:absolute;left:30px;top:44px;width:230px">
        <div class="eyebrow">Shopify OS 2.0 theme</div>
        <div style="margin-top:10px;font-size:46px;letter-spacing:.04em;font-weight:500">MERCI.</div>
        <div style="margin-top:6px;font-size:15px;line-height:1.45">Fashion &amp; accessories store with app-level selling tools built in</div>
        <div style="margin-top:18px;display:flex;gap:6px;flex-wrap:wrap;font-size:10.5px">
          ${['Quick add', 'Cart rewards', 'Pre-order', '5 palettes'].map((x) => `<span style="padding:4px 9px;border-radius:99px;background:#fff">${x}</span>`).join('')}</div>
      </div>
      <img class="shot" src="${img('home')}" style="position:absolute;left:280px;top:34px;width:380px;height:238px">
      <img class="phone" src="${img('mobile-product')}" style="position:absolute;left:468px;top:96px;width:104px;height:200px;border-width:4px;border-radius:16px">
    </div>`, path.join(OUT, 'preview', '01_preview.jpg'), { width: 590, height: 300 });

  // --- screenshots (theme preview zip) ------------------------------------------------------------------
  const SCREENS = [
    ['02_home', 'home-full', 'Homepage'], ['03_collection', 'collection', 'Collection page — sidebar right'],
    ['04_collection-grid', 'collection-grid', 'Product grid with promo tile'], ['05_card-quick-add', 'card-hover', 'Quick add with size chips'],
    ['06_product', 'product', 'Product page'], ['07_quick-view', 'quick-view', 'Quick view'], ['08_cart', 'cart', 'Cart drawer with rewards and recommendations'],
    ['09_mega-menu', 'mega-menu', 'Mega menu'], ['10_search', 'search', 'Smart search'], ['11_style-panel', 'style-panel', 'Style panel — colour palettes'],
    ['12_palette-sage', 'palette-sage', 'Sage palette'], ['13_palette-ocean', 'palette-ocean', 'Ocean palette'], ['14_palette-terracotta', 'palette-terracotta', 'Terracotta palette'],
    ['15_layout-filter-drawer', 'layout-drawer', 'Layout: filters in a drawer'], ['16_layout-header-inline', 'layout-header-inline', 'Layout: inline header'],
  ];
  for (const [file, shot] of SCREENS) {
    await render(page, `<img src="${img(shot)}" style="display:block;width:1200px">`, path.join(OUT, 'preview', `${file}.jpg`),
      { width: 1200, height: shot === 'home-full' ? Math.min(9000, Math.round(await imgHeight(page, shot) * 1200 / 1440)) : 750 });
  }
  await render(page, `<div style="display:flex;gap:28px;justify-content:center;align-items:flex-start;padding:40px;background:#f9f1ef">
      ${['mobile-home', 'mobile-collection', 'mobile-product', 'mobile-menu'].map((s) => `<img class="phone" src="${img(s)}" style="width:240px;height:520px">`).join('')}</div>`,
  path.join(OUT, 'preview', '17_mobile.jpg'), { width: 1200, height: 600 });

  // --- description banners (900 wide) -------------------------------------------------------------------
  const banners = [];
  const banner = async (name, height, html) => {
    await render(page, `<div style="position:relative;width:900px;height:${height}px;overflow:hidden">${html}</div>`, path.join(OUT, 'banners', `${name}.jpg`), { width: 900, height });
    banners.push(name);
  };
  await banner('01-hero', 520, `<div style="position:absolute;inset:0;background:linear-gradient(120deg,#f9f1ef,#f2d0d0)"></div>
    <div style="position:absolute;left:50px;top:70px;width:320px"><div class="eyebrow">Shopify Online Store 2.0</div>
    <div style="margin-top:14px;font-size:64px;letter-spacing:.04em;font-weight:500">MERCI.</div>
    <div style="margin-top:10px;font-size:20px;line-height:1.45">${esc(C.tagline)}</div></div>
    <img class="shot" src="${img('home')}" style="position:absolute;left:400px;top:60px;width:560px;height:350px">
    <img class="phone" src="${img('mobile-home')}" style="position:absolute;left:700px;top:200px;width:150px;height:300px">`);
  await banner('02-highlights', 470, `<div style="position:absolute;inset:0;background:#fff"></div>
    <div style="position:absolute;inset:44px 44px;display:grid;grid-template-columns:1fr 1fr;gap:26px 34px">
    ${C.highlights.map(([h, p], i) => `<div><div style="font-size:30px;color:#bf7069;font-weight:300">0${i + 1}</div><div style="margin-top:4px;font-size:22px;font-weight:600">${esc(h)}</div><div style="margin-top:8px;font-size:15px;line-height:1.55;color:#4b4541">${esc(p)}</div></div>`).join('')}</div>`);
  const featureBanner = async (name, eyebrow, title, text, shotName) => banner(name, 470, `<div style="position:absolute;inset:0;background:#f9f1ef"></div>
    <div style="position:absolute;left:44px;top:60px;width:300px"><div class="eyebrow">${eyebrow}</div><div style="margin-top:12px;font-size:30px;line-height:1.2;font-weight:500">${title}</div>
    <div style="margin-top:14px;font-size:15px;line-height:1.6;color:#4b4541">${text}</div></div>
    <img class="shot" src="${img(shotName)}" style="position:absolute;left:370px;top:48px;width:600px;height:375px">`);
  await featureBanner('03-quick-add', 'Product cards', 'Add to cart right from the grid', 'Hover a product, pick a size — the photo follows the colour you chose — and add it without opening the product page.', 'card-hover');
  await featureBanner('04-cart', 'Cart drawer', 'Rewards and recommendations', 'A three-step rewards bar shows how close the shopper is to free shipping or a discount, and “complete the look” products sit right under the cart.', 'cart');
  await featureBanner('05-search', 'Smart search', 'Search that helps people buy', 'Recent and popular searches, live product results with prices, and a category box that keeps only the collection the shopper chose.', 'search');
  await featureBanner('06-palettes', 'Style panel', 'Five colour palettes for your shoppers', 'Turn on the style panel and let customers pick the palette they like. You choose the colours; the store remembers their choice.', 'style-panel');
  await banner('07-palettes-row', 300, `<div style="position:absolute;inset:0;background:#fff"></div><div style="position:absolute;inset:28px;display:grid;grid-template-columns:repeat(3,1fr);gap:18px">
    ${[['palette-sage', 'Sage'], ['palette-ocean', 'Ocean'], ['palette-terracotta', 'Terracotta']].map(([s, n]) => `<div><img class="shot" src="${img(s)}" style="width:100%;height:200px"><div style="margin-top:10px;text-align:center;font-size:15px">${n}</div></div>`).join('')}</div>`);
  await featureBanner('08-layouts', 'Layouts', 'Switch the layout, not the theme', 'Centered or inline header, sidebar left or right or filters in a drawer, three card styles and two product galleries — plus ready-made templates.', 'layout-drawer');
  await banner('09-mobile', 520, `<div style="position:absolute;inset:0;background:linear-gradient(120deg,#f2d0d0,#f9f1ef)"></div>
    <div style="position:absolute;left:44px;top:60px;width:250px"><div class="eyebrow">Mobile first</div><div style="margin-top:12px;font-size:30px;line-height:1.2;font-weight:500">Made for thumbs</div>
    <div style="margin-top:14px;font-size:15px;line-height:1.6;color:#4b4541">Bottom navigation bar, sticky add to cart, swipe galleries and a full-screen menu.</div></div>
    ${['mobile-home', 'mobile-collection', 'mobile-product'].map((s, i) => `<img class="phone" src="${img(s)}" style="position:absolute;left:${320 + i * 190}px;top:${40 + (i % 2) * 30}px;width:170px;height:400px">`).join('')}`);

  // customization add-ons: clearly labelled as a service, not part of the download
  if (C.customization.every((a) => fs.existsSync(path.join(ADDON_IMG, `${a.img}.jpg`)))) {
    await banner('10-addons', 470, `<div style="position:absolute;inset:0;background:#231e17"></div>
      <div style="position:absolute;left:40px;top:34px;right:40px;display:flex;align-items:baseline;gap:16px;color:#fff">
        <div style="font-size:28px;font-weight:500">Add-ons on request</div>
        <div style="padding:4px 12px;border-radius:99px;background:#f2d0d0;color:#9c524c;font-size:12px;font-weight:700;letter-spacing:.08em">CUSTOMIZATION SERVICE · NOT IN THE DOWNLOAD</div></div>
      <div style="position:absolute;left:40px;right:40px;top:96px;display:grid;grid-template-columns:repeat(4,1fr);gap:16px">
      ${C.customization.map((a) => `<div><img src="${jpg(path.join(ADDON_IMG, `${a.img}.jpg`))}" style="display:block;width:100%;height:250px;object-fit:cover;object-position:top;border-radius:8px">
        <div style="margin-top:10px;color:#fff;font-size:16px;font-weight:600">${esc(a.title)}</div></div>`).join('')}</div>`);
  }

  // --- description.html ----------------------------------------------------------------------------------
  const bImg = (n, alt) => `<p><img src="${C.bannerBase}${n}.jpg" alt="${esc(alt)}" width="900"></p>`;
  const description = `${bImg('01-hero', 'Merci Shopify theme')}
<h2>${esc(C.tagline)}</h2>
<p><a href="${C.demo}">Live demo</a> · <a href="${C.docs}">Documentation</a> · <a href="${C.intro}">Feature tour</a>${VIDEOS.watchUrl('tour') ? ` · <a href="${VIDEOS.watchUrl('tour')}">Video tour</a>` : ''} · <a href="${C.support}">Support</a></p>
${bImg('02-highlights', 'Highlights')}
${bImg('03-quick-add', 'Quick add on product cards')}
${bImg('04-cart', 'Cart drawer with rewards and recommendations')}
${bImg('05-search', 'Smart search')}
${bImg('06-palettes', 'Style panel with colour palettes')}
${bImg('07-palettes-row', 'Colour palettes')}
${bImg('08-layouts', 'Layout options')}
${bImg('09-mobile', 'Mobile')}
<h3>Included features — see each one on the live demo</h3>
<ul>
${C.features.map((f) => `  <li><strong>${esc(f.title)}</strong> — ${esc(f.text)} <a href="${C.demo}${f.demo}">See it live</a> · <a href="${C.docs}#${f.doc}">Guide</a>${f.video && VIDEOS.watchUrl(f.video) ? ` · <a href="${VIDEOS.watchUrl(f.video)}">Video</a>` : ''}</li>`).join('\n')}
</ul>
${C.included.map(([h, list]) => `<h3>${esc(h)}</h3>\n<ul>\n${list.map((x) => `  <li>${esc(x)}</li>`).join('\n')}\n</ul>`).join('\n')}
<h3>Add-ons — customization service (NOT included in the download)</h3>
${banners.includes('10-addons') ? bImg('10-addons', 'Add-ons available as a customization service') : ''}
<p>The live demo also shows these add-ons. They are <strong>not part of the theme files</strong>: we install them for you, or send an add-on pack with a <a href="${C.addonsManual}">step-by-step install guide</a>.</p>
<ul>
${C.customization.map((a) => `  <li><strong>${esc(a.title)}</strong> — ${esc(a.text)} <a href="${C.demo}${a.demo}">See it on the demo</a>${a.video && VIDEOS.watchUrl(a.video) ? ` · <a href="${VIDEOS.watchUrl(a.video)}">Video</a>` : ''}</li>`).join('\n')}
</ul>
<p>Contact us through the <a href="${C.support}">support page</a> for a quote.</p>
<h3>Notes</h3>
<ul>
  <li>${esc(C.imagesNote)}</li>
  <li>Requires a Shopify store. Some features use Shopify settings: Markets (currencies), Discounts (cart rewards), Customer Privacy (cookie banner).</li>
</ul>
<h3>Changelog</h3>
<p><strong>v${C.version}</strong> — Initial release</p>
`;
  fs.writeFileSync(path.join(OUT, 'description.html'), description);

  // --- listing.md ----------------------------------------------------------------------------------------
  fs.writeFileSync(path.join(OUT, 'listing.md'), `# ThemeForest listing — ${C.name} v${C.version}

**Name / title** (max 100 characters): ${C.title}

**Category:** Shopify → Fashion

**Live preview URL:** ${C.demo}
(the store must be open — no password page — while the item is reviewed and sold)

**Tags (max 15):** ${C.tags.join(', ')}

**Short description / tagline:** ${C.tagline}

**Compatible browsers:** Chrome, Edge, Firefox, Safari, Opera
**Software version:** Shopify Online Store 2.0
**Columns:** 4+
**Layout:** Responsive
**Documentation:** Well documented (included in the download + ${C.docs})
**High resolution:** Yes

**Files in the upload form**
- Thumbnail: thumbnail.png (80×80)
- Theme preview: theme-preview.zip (01_preview.jpg 590×300 + screenshots)
- Main file: main-file/merci-themeforest-v${C.version}.zip
- Description: description.html (images hosted at ${C.bannerBase})
`);

  // --- intro page (source/intro/, also copied to the upload folder) ------------------------------------
  // Images: the description banners + the storefront shots of the documentation (scripts/docs-shots.js).
  const INTRO = path.join(ROOT, 'intro');
  fs.rmSync(path.join(INTRO, 'images'), { recursive: true, force: true });
  fs.mkdirSync(path.join(INTRO, 'images'), { recursive: true });
  fs.copyFileSync(path.join(OUT, 'banners', '01-hero.jpg'), path.join(INTRO, 'images', '01-hero.jpg')); // og:image
  const DOC_IMG = path.join(ROOT, 'documentation', 'images');
  const missing = INTRO_SHOTS.filter((f) => !fs.existsSync(path.join(DOC_IMG, `${f}.jpg`)));
  if (missing.length) console.log(`! intro: missing ${missing.join(', ')} — run node scripts/docs-shots.js`);
  for (const f of INTRO_SHOTS) if (!missing.includes(f)) fs.copyFileSync(path.join(DOC_IMG, `${f}.jpg`), path.join(INTRO, 'images', `${f}.jpg`));
  for (const a of C.customization) {
    const src = path.join(ADDON_IMG, `${a.img}.jpg`);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(INTRO, 'images', `addon-${a.img}.jpg`));
    else console.log(`! intro: missing add-on image ${a.img} — run node scripts/addons-shots.js`);
  }
  fs.writeFileSync(path.join(INTRO, 'index.html'), introPage());
  fs.cpSync(INTRO, path.join(OUT, 'intro'), { recursive: true });

  // --- preview zip, main file ----------------------------------------------------------------------------
  zip(path.join(OUT, 'preview'), path.join(OUT, 'theme-preview.zip'));
  if (fs.existsSync(mainZip)) fs.copyFileSync(mainZip, path.join(OUT, 'main-file', path.basename(mainZip)));
  else console.log(`! main file not found (${mainZip}) — run npm run release`);
  fs.copyFileSync(path.join(__dirname, 'UPLOAD-GUIDE.md'), path.join(OUT, 'UPLOAD-GUIDE.md'));

  await browser.close();
  console.log(`✔ dist/themeforest-upload: thumbnail, theme-preview.zip (${SCREENS.length + 2} images), ${banners.length} banners, description.html, listing.md, intro/`);
})();

async function imgHeight(page, shot) {
  return page.evaluate((src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i.naturalHeight); i.src = src; }), img(shot));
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
  const im = (f, alt, cls = '') => `<img src="images/${f}.jpg" alt="${esc(alt)}" loading="lazy"${cls ? ` class="${cls}"` : ''}>`;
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
  const support = C.supportContact.includes('@') ? 'mailto:' + C.supportContact : C.supportContact;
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
  <nav aria-label="Page"><a href="#features">Features</a><a href="#layouts">Layouts</a><a href="#all-features">All features</a><a href="#customization">Add-ons</a><a href="${C.docs}">Documentation</a><a href="#support">Support</a>
  <a class="btn sm" href="${C.demo}">Live demo</a></nav>
</div></header>

<main>
<section class="hero"><div class="wrap">
  <div>
    <div class="eyebrow">Shopify Online Store 2.0 theme</div>
    <h1>Merci.</h1>
    <p class="lead">${esc(C.tagline)}</p>
    <div class="actions"><a class="btn" href="${C.demo}">View the live demo</a><a class="btn alt" href="${C.buyUrl}">Buy on ThemeForest</a>${VIDEOS.embed('tour') ? '<a class="btn alt" href="#tour">Watch the tour</a>' : ''}</div>
    <div class="stats"><div><b>55+</b>sections</div><div><b>5</b>colour palettes</div><div><b>31</b>languages</div><div><b>0</b>Theme Check errors</div></div>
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
  <div class="center"><div class="eyebrow">Add-ons · customization service</div><h2>Want even more?</h2>
  <p class="lead">You will see these on the live demo. They are <strong>not included in the theme download</strong>: we install them on your store, or send an add-on pack with a step-by-step guide.</p></div>
  <div class="custom">${C.customization.map((a) => `<article class="card addon">${im('addon-' + a.img, a.title)}<span class="tag">ON REQUEST · NOT INCLUDED</span><h3>${esc(a.title)}</h3><p class="muted">${esc(a.text)}</p>
    <p class="flinks"><a href="${C.demo}${a.demo}">See it on the demo →</a><a href="${C.addonsManual}#${a.anchor}">Install guide</a></p></article>`).join('')}</div>
  ${['tryon', 'addons'].map((k) => VIDEOS.embed(k)).filter(Boolean).length ? `<div class="vids">${['tryon', 'addons'].map((k) => VIDEOS.embed(k)).join('')}</div>` : ''}
  <div class="actions" style="justify-content:center"><a class="btn" href="${C.support}">Ask for a quote</a></div>
</div></section>

<section class="soft" id="support"><div class="wrap">
  <div class="center"><div class="eyebrow">Help</div><h2>Documentation and support</h2></div>
  <div class="help">
    <div class="card"><h3>Step-by-step documentation</h3><p class="muted">Install, set up like the demo, and every setting and section explained, with screenshots of the store and the theme editor.</p><a href="${C.docs}">Read the documentation →</a></div>
    <div class="card"><h3>Item support</h3><p class="muted">6 months of support come with your ThemeForest purchase. Send us your store URL and purchase code.</p><a href="${support}">Contact support →</a></div>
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
</body>
</html>
`;
}
