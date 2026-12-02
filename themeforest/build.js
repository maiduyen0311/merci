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
for (const d of ['main-file', 'banners', 'preview', 'intro/images']) fs.mkdirSync(path.join(OUT, d), { recursive: true });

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

  // --- description.html ----------------------------------------------------------------------------------
  const bImg = (n, alt) => `<p><img src="${C.bannerBase}${n}.jpg" alt="${esc(alt)}" width="900"></p>`;
  const description = `${bImg('01-hero', 'Merci Shopify theme')}
<h2>${esc(C.tagline)}</h2>
<p><a href="${C.demo}">Live demo</a> · <a href="${C.docs}">Documentation</a> · <a href="${C.support}">Support</a></p>
${bImg('02-highlights', 'Highlights')}
${bImg('03-quick-add', 'Quick add on product cards')}
${bImg('04-cart', 'Cart drawer with rewards and recommendations')}
${bImg('05-search', 'Smart search')}
${bImg('06-palettes', 'Style panel with colour palettes')}
${bImg('07-palettes-row', 'Colour palettes')}
${bImg('08-layouts', 'Layout options')}
${bImg('09-mobile', 'Mobile')}
${C.included.map(([h, list]) => `<h3>${esc(h)}</h3>\n<ul>\n${list.map((x) => `  <li>${esc(x)}</li>`).join('\n')}\n</ul>`).join('\n')}
<h3>Customization services (not included in the download)</h3>
<p>The live demo also shows features we build to order. They are <strong>not part of the theme files</strong>:</p>
<ul>
${C.customization.map(([h, p]) => `  <li><strong>${esc(h)}</strong> — ${esc(p)}</li>`).join('\n')}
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

  // --- intro page ----------------------------------------------------------------------------------------
  for (const f of fs.readdirSync(path.join(OUT, 'banners'))) fs.copyFileSync(path.join(OUT, 'banners', f), path.join(OUT, 'intro/images', f));
  for (const f of ['02_home.jpg', '03_collection.jpg', '06_product.jpg', '17_mobile.jpg']) fs.copyFileSync(path.join(OUT, 'preview', f), path.join(OUT, 'intro/images', f));
  fs.writeFileSync(path.join(OUT, 'intro', 'index.html'), introPage());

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

function introPage() {
  const list = (items) => `<ul>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(C.title)} · iPhoenix Themes</title>
<meta name="description" content="${esc(C.tagline)}">
<style>
  :root{--ink:#231e17;--accent:#9c524c;--pink:#f2d0d0;--soft:#f9f1ef;--muted:#5f5955}
  *{box-sizing:border-box} body{margin:0;color:var(--ink);font:17px/1.65 system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif}
  a{color:var(--accent)} img{max-width:100%;height:auto;display:block}
  .wrap{max-width:1120px;margin:0 auto;padding:0 24px}
  header.top{display:flex;align-items:center;gap:24px;padding:18px 24px;border-bottom:1px solid #eee5e2}
  header.top b{letter-spacing:.2em} header.top nav{margin-left:auto;display:flex;gap:20px;flex-wrap:wrap} header.top a{text-decoration:none;color:var(--ink)}
  .btn{display:inline-block;padding:13px 26px;border-radius:999px;background:var(--ink);color:#fff;text-decoration:none;font-weight:600}
  .btn.alt{background:transparent;color:var(--ink);border:1px solid var(--ink)}
  .hero{background:linear-gradient(120deg,var(--soft),var(--pink));padding:72px 0}
  .hero .wrap{display:grid;grid-template-columns:1fr 1.2fr;gap:40px;align-items:center}
  .eyebrow{color:var(--accent);font-size:13px;font-weight:700;letter-spacing:.18em;text-transform:uppercase}
  h1{margin:.3em 0;font-size:clamp(40px,6vw,68px);font-weight:500;letter-spacing:.03em} h2{font-size:32px;font-weight:500;margin:0 0 .5em}
  .hero p{font-size:20px;color:#3f3935} .actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}
  section{padding:70px 0} .grid4{display:grid;grid-template-columns:repeat(4,1fr);gap:28px}
  .num{font-size:34px;color:#bf7069;font-weight:300} .muted{color:var(--muted)}
  .shots{display:grid;grid-template-columns:1fr 1fr;gap:28px} .shots img{border-radius:12px;box-shadow:0 18px 40px rgba(35,30,23,.14)}
  .cols{display:grid;grid-template-columns:repeat(3,1fr);gap:34px} .cols ul{padding-left:1.1em} .cols li{margin:.35em 0}
  .soft{background:var(--soft)} .custom{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
  .card{padding:24px;border-radius:14px;background:#fff;box-shadow:0 6px 20px rgba(35,30,23,.06)} .tag{display:inline-block;padding:3px 10px;border-radius:99px;background:var(--pink);font-size:12px;font-weight:700;letter-spacing:.08em}
  footer{padding:40px 0;border-top:1px solid #eee5e2;color:var(--muted);font-size:15px}
  @media (max-width:860px){.hero .wrap,.shots,.cols,.custom,.grid4{grid-template-columns:1fr}}
</style>
</head>
<body>
<header class="top"><b>MERCI.</b><span class="muted">by iPhoenix Themes</span>
  <nav><a href="#features">Features</a><a href="${C.docs}">Documentation</a><a href="#support">Support</a><a href="${C.demo}">Live demo</a></nav></header>
<div class="hero"><div class="wrap">
  <div><div class="eyebrow">Shopify Online Store 2.0 theme</div><h1>Merci.</h1><p>${esc(C.tagline)}</p>
  <div class="actions"><a class="btn" href="${C.demo}">View the live demo</a><a class="btn alt" href="#buy">Get Merci</a></div></div>
  <img src="images/01-hero.jpg" alt="Merci theme on desktop and mobile">
</div></div>
<section><div class="wrap"><div class="grid4">
  ${C.highlights.map(([h, p], i) => `<div><div class="num">0${i + 1}</div><h3>${esc(h)}</h3><p class="muted">${esc(p)}</p></div>`).join('')}
</div></div></section>
<section class="soft"><div class="wrap shots">
  <img src="images/03-quick-add.jpg" alt="Quick add"><img src="images/04-cart.jpg" alt="Cart drawer">
  <img src="images/05-search.jpg" alt="Smart search"><img src="images/06-palettes.jpg" alt="Style panel">
  <img src="images/08-layouts.jpg" alt="Layouts"><img src="images/09-mobile.jpg" alt="Mobile">
</div></section>
<section id="features"><div class="wrap"><h2>Everything in the download</h2><div class="cols">
  ${C.included.map(([h, items]) => `<div><h3>${esc(h)}</h3>${list(items)}</div>`).join('')}
</div></div></section>
<section class="soft" id="customization"><div class="wrap"><h2>Customization services</h2>
  <p class="muted">Seen on the live demo, built to order for your store — <strong>not included in the theme download</strong>.</p>
  <div class="custom">${C.customization.map(([h, p]) => `<div class="card"><span class="tag">ON REQUEST</span><h3>${esc(h)}</h3><p class="muted">${esc(p)}</p></div>`).join('')}</div>
</div></section>
<section id="buy"><div class="wrap" style="text-align:center"><h2>Ready to sell in style?</h2>
  <p class="muted">One licence = one store. Free updates, 6 months of support included (ThemeForest item support).</p>
  <div class="actions" style="justify-content:center"><a class="btn" href="${C.buyUrl}">Buy on ThemeForest</a><a class="btn alt" href="${C.docs}">Read the documentation</a></div>
</div></section>
<section class="soft" id="support"><div class="wrap"><h2>Support</h2>
  <p>Questions about Merci? Send us your store URL and your ThemeForest purchase code.</p>
  <p><a class="btn" href="${C.supportContact.includes('@') ? 'mailto:' + C.supportContact : C.supportContact}">Contact support</a></p>
</div></section>
<footer><div class="wrap">© iPhoenix Themes · Merci v${C.version} · ${esc(C.imagesNote)}</div></footer>
</body>
</html>
`;
}
