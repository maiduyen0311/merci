#!/usr/bin/env node
/**
 * Demo videos (no sound) for YouTube → dist/videos/<name>.webm (1280×720, VP8: YouTube accepts .webm as is).
 *
 *   node themeforest/record-videos.js              every video
 *   node themeforest/record-videos.js tour ...     only these
 *
 * Recorded from the live demo in headless Chrome. Playwright does not draw the mouse, so a fake cursor (with a
 * click ring) and a caption bar are injected into every page. After uploading, put the YouTube ids in
 * themeforest/videos.js: the documentation, the add-on manual, the intro page and the ThemeForest description
 * embed them from there.
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const VIDEOS = require('./videos');

const BASE = 'https://merci-demo.myshopify.com';
const OUT = path.join(__dirname, '..', 'dist', 'videos');
const FACES = path.join(__dirname, 'faces');
const SIZE = { width: 1280, height: 720 };
const ONLY = process.argv.slice(2);

// cursor + caption, re-created on every page load
const OVERLAY = () => {
  const add = () => {
    if (document.getElementById('vid-cursor')) return;
    const st = document.createElement('style');
    st.textContent = `
      #vid-cursor { position: fixed; z-index: 2147483647; left: 0; top: 0; width: 22px; height: 22px; margin: -3px 0 0 -3px; pointer-events: none;
        background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 24 24'%3E%3Cpath d='M4 2l15 9-6.5 1.6L16 20l-3 1.4-3.4-7.2L4 19z' fill='%23111' stroke='%23fff' stroke-width='1.5' stroke-linejoin='round'/%3E%3C/svg%3E") no-repeat; }
      #vid-ring { position: fixed; z-index: 2147483646; width: 44px; height: 44px; margin: -22px 0 0 -22px; border: 3px solid rgba(191,112,105,.9); border-radius: 50%;
        pointer-events: none; opacity: 0; transform: scale(.4); }
      #vid-ring.on { animation: vidring .5s ease-out; }
      @keyframes vidring { 0% { opacity: 1; transform: scale(.4); } 100% { opacity: 0; transform: scale(1.4); } }
      #vid-cap { position: fixed; z-index: 2147483645; left: 50%; bottom: 28px; transform: translateX(-50%); max-width: 80%; padding: 12px 22px; border-radius: 999px;
        background: rgba(35,30,23,.88); color: #fff; font: 600 20px/1.3 system-ui, sans-serif; letter-spacing: .01em; text-align: center; pointer-events: none;
        opacity: 0; transition: opacity .3s; }
      #vid-cap.on { opacity: 1; }
      .shopify-preview-bar, #preview-bar-iframe, #PBarNextFrameWrapper { display: none !important; }`;
    document.head.appendChild(st);
    const c = document.createElement('div'); c.id = 'vid-cursor'; document.body.appendChild(c);
    const r = document.createElement('div'); r.id = 'vid-ring'; document.body.appendChild(r);
    const cap = document.createElement('div'); cap.id = 'vid-cap'; document.body.appendChild(cap);
    const pos = JSON.parse(sessionStorage.getItem('vid-pos') || '[640,360]');
    c.style.transform = `translate(${pos[0]}px, ${pos[1]}px)`;
    document.addEventListener('mousemove', (e) => { c.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; sessionStorage.setItem('vid-pos', JSON.stringify([e.clientX, e.clientY])); }, true);
    document.addEventListener('mousedown', (e) => { r.style.left = `${e.clientX}px`; r.style.top = `${e.clientY}px`; r.classList.remove('on'); void r.offsetWidth; r.classList.add('on'); }, true);
    const text = sessionStorage.getItem('vid-cap');
    if (text) { cap.textContent = text; cap.classList.add('on'); }
  };
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
};

async function start(browser, name, { vp = SIZE, mobile = false, hideAddons = false } = {}) {
  const ctx = await browser.newContext({
    viewport: vp, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile,
    recordVideo: { dir: path.join(OUT, '.tmp'), size: vp },
  });
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem('tm_newsletter_popup', JSON.stringify({ never: true }));
      localStorage.setItem('tm_cookie_consent', JSON.stringify({ v: 1, analytics: true, marketing: true, preferences: true, ts: Date.now() }));
      sessionStorage.setItem('tm_sales_popup_dismissed', '1');
    } catch (e) { /* ignore */ }
  });
  await ctx.addInitScript(OVERLAY);
  // videos of the theme itself never show the customization add-ons
  if (hideAddons) {
    await ctx.addInitScript(() => {
      const css = '.shopify-section:has(.mc-reels), .shopify-section:has(.mc-look), [data-restock], .try-on__open { display: none !important; }';
      const add = () => { const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); };
      if (document.head) add(); else document.addEventListener('DOMContentLoaded', add);
    });
  }
  const page = await ctx.newPage();
  let last = { x: 640, y: 360 };
  const h = {
    page,
    wait: (ms) => page.waitForTimeout(ms),
    // `cap` = the caption of the next page, set before leaving so the old one never shows there ('' hides it)
    go: async (url, cap) => { if (cap !== undefined) await h.caption(cap); await page.goto(BASE + url, { waitUntil: 'load' }); await page.waitForTimeout(800); },
    caption: async (text) => {
      await page.evaluate((t) => {
        sessionStorage.setItem('vid-cap', t || '');
        const cap = document.getElementById('vid-cap');
        if (cap) { cap.textContent = t || ''; cap.classList.toggle('on', !!t); }
      }, text);
    },
    // glide the cursor to an element (or {x, y})
    to: async (target, { dx = 0, dy = 0, steps = 28 } = {}) => {
      let x; let y;
      if (typeof target === 'string') {
        if (process.env.VID_DEBUG) console.log('  →', target);
        const loc = page.locator(target).first();
        await loc.scrollIntoViewIfNeeded().catch(() => {});
        const b = await loc.boundingBox();
        if (!b) throw new Error(`not visible: ${target}`);
        x = b.x + b.width / 2 + dx; y = b.y + b.height / 2 + dy;
      } else ({ x, y } = target);
      await page.mouse.move(x, y, { steps });
      last = { x, y };
    },
    click: async (target, opts) => { await h.to(target, opts); await page.waitForTimeout(250); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(700); },
    // smooth scroll by `dy` pixels (or to a selector)
    scroll: async (dy, ms = 1400) => {
      if (typeof dy === 'string') dy = await page.evaluate((s) => document.querySelector(s).getBoundingClientRect().top - 110, dy);
      const n = Math.max(1, Math.round(ms / 40));
      for (let i = 0; i < n; i++) { await page.mouse.wheel(0, dy / n); await page.waitForTimeout(40); }
      await page.waitForTimeout(400);
    },
  };
  h.finish = async () => {
    await page.waitForTimeout(800);
    const video = page.video();
    await ctx.close();
    fs.mkdirSync(OUT, { recursive: true });
    const dest = path.join(OUT, `${VIDEOS[name].file}`);
    fs.rmSync(dest, { force: true });
    fs.renameSync(await video.path(), dest);
    console.log('✔', path.relative(process.cwd(), dest));
  };
  return h;
}

const SCRIPTS = {
  // ~90 s: what is in the theme
  async tour(b) {
    const v = await start(b, 'tour', { hideAddons: true });
    await v.go('/');
    await v.caption('Merci — a Shopify theme for fashion & accessories');
    await v.wait(2500);
    await v.caption('Mega menu: link columns, a featured product and a banner');
    await v.to('.mc-header .header-inline-nav__item.is-mega');
    await v.wait(2800);
    await v.to({ x: 640, y: 600 });
    await v.caption('55+ sections: slideshow, video banner, product rows, image tiles…');
    await v.scroll(700); await v.scroll(800); await v.scroll(800); await v.scroll(900);
    await v.wait(600);
    await v.caption('Collection page: filters, sort, three card styles');
    await v.go('/collections/all');
    await v.wait(1200);
    await v.scroll('#product-grid');
    await v.caption('Quick add: pick a size and add to cart right from the card');
    const card = '#product-grid > li:nth-child(2) .card-wrapper';
    await v.to(card); await v.wait(1200);
    const size = v.page.locator('#product-grid > li:nth-child(2) [data-quick-size], #product-grid > li:nth-child(2) .card-quick-add__size').first();
    if (await size.count()) {
      const bb = await size.boundingBox();
      if (bb) { await v.click({ x: bb.x + bb.width / 2, y: bb.y + bb.height / 2 }); await v.wait(800); }
    }
    await v.caption('Quick view, wishlist and compare on every card');
    await v.wait(1800);
    await v.caption('Product page: gallery, swatches, delivery dates, size finder');
    await v.go('/products/camp-collar-shirt');
    await v.wait(1500);
    await v.scroll(350);
    await v.wait(1800);
    await v.caption('Cart drawer: rewards bar and “complete the look” recommendations');
    await v.click('.main-product__add-to-cart');
    await v.wait(3200);
    await v.page.keyboard.press('Escape');
    await v.wait(600);
    await v.caption('Optional style panel: shoppers switch the colour palette');
    await v.page.evaluate(() => window.scrollTo(0, 0));
    await v.go('/');
    const sw = '.tm-style-switcher__toggle, [data-style-switcher-toggle]';
    if (await v.page.locator(sw).count()) {
      await v.click(sw); await v.wait(1000);
      const pal = v.page.locator('[data-palette]');
      const n = await pal.count();
      for (let i = 1; i < Math.min(n, 4); i++) {
        const bb = await pal.nth(i).boundingBox();
        if (bb) { await v.click({ x: bb.x + bb.width / 2, y: bb.y + bb.height / 2 }); await v.wait(1500); }
      }
      if (n) { const bb = await pal.nth(0).boundingBox(); if (bb) await v.click({ x: bb.x + bb.width / 2, y: bb.y + bb.height / 2 }); }
      await v.wait(800);
      await v.page.keyboard.press('Escape');
    }
    await v.caption('Merci · Online Store 2.0 · 31 languages · no jQuery');
    await v.wait(2500);
    await v.finish();
  },

  // ~25 s: View Transitions + instant navigation
  async transitions(b) {
    const v = await start(b, 'transitions', { hideAddons: true });
    await v.go('/collections/all');
    await v.scroll('#product-grid');
    await v.caption('Smooth page transitions: the photo flies into the product page');
    await v.wait(1200);
    await v.click('#product-grid > li:has(.card__media img) >> nth=2 >> .card__heading a >> visible=true');
    await v.wait(2500);
    await v.caption('…and back to the collection');
    await v.page.goBack(); await v.wait(2500);
    await v.click('#product-grid > li:has(.card__media img) >> nth=4 >> .card__heading a >> visible=true');
    await v.wait(2500);
    await v.caption('Pages cross-fade instead of flashing white');
    await v.click('a.header-middle__logo-link');
    await v.wait(2500);
    await v.caption('Instant navigation: the next page loads while you hover');
    await v.wait(2500);
    await v.finish();
  },

  // ~45 s: virtual try-on (add-on)
  async tryon() {
    // a browser whose camera plays a swaying portrait (themeforest/faces/make-camera.py)
    const cam = path.join(OUT, '.camera.y4m');
    if (!fs.existsSync(cam)) {
      fs.mkdirSync(OUT, { recursive: true });
      const { execFileSync } = require('child_process');
      const args = [path.join(FACES, '415829.jpg'), cam];
      try { execFileSync('python', ['-c', 'import PIL'], { stdio: 'ignore' }); execFileSync('python', [path.join(FACES, 'make-camera.py'), ...args], { stdio: 'inherit' }); }
      catch (e) { execFileSync(process.execPath, [path.join(FACES, 'make-camera.js'), ...args], { stdio: 'inherit' }); } // no Python/Pillow: same clip via headless Chromium
    }
    const b = await chromium.launch({ channel: 'chrome', args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${cam}`] });
    const v = await start(b, 'tryon');
    await v.go('/products/velvet-matte-lipstick');
    await v.caption('Virtual try-on (add-on): see the lipstick shade on your face');
    await v.wait(1500);
    await v.click('[data-try-on-open]');
    await v.page.waitForFunction(() => window.__tryOnLoadMs, null, { timeout: 60000 });
    await v.caption('Live camera — the shade follows the lips, processed on the device');
    await v.wait(4000);
    const shades = v.page.locator('[data-try-on-shade]');
    if (await shades.count() > 1) {
      await v.caption('Switch shades');
      for (let i = 1; i < Math.min(await shades.count(), 5); i++) { await v.click(`[data-try-on-shade] >> nth=${i}`); await v.wait(1600); }
      await v.caption('Adjust the intensity');
      const range = await v.page.locator('[data-try-on-intensity]').boundingBox();
      if (range) { await v.to({ x: range.x + range.width * 0.55, y: range.y + range.height / 2 }); await v.page.mouse.down(); await v.page.mouse.move(range.x + range.width * 0.95, range.y + range.height / 2, { steps: 20 }); await v.page.mouse.up(); await v.wait(1500); }
    }
    await v.caption('Hold to compare with and without');
    await v.to('[data-try-on-compare]'); await v.page.mouse.down(); await v.wait(1500); await v.page.mouse.up(); await v.wait(1000);
    await v.page.keyboard.press('Escape');
    await v.caption('');
    await v.go('/products/square-shield-sunglasses', 'Glasses: the frame follows the eyes and the face width');
    await v.click('[data-try-on-open]');
    await v.page.waitForFunction(() => window.__tryOnLoadMs, null, { timeout: 60000 });
    await v.wait(5000);
    await v.caption('No camera? Shoppers can use a photo instead');
    await v.page.setInputFiles('[data-try-on-file]', path.join(FACES, '774909.jpg'));
    await v.wait(3000);
    await v.caption('Add to cart from the try-on');
    await v.to('[data-try-on-add]'); await v.wait(1500);
    await v.caption('Available as a customization for your store');
    await v.wait(2500);
    await v.finish();
    await b.close();
  },

  // ~45 s: shoppable videos, shop the look, back-in-stock (add-ons)
  async addons(b) {
    const v = await start(b, 'addons');
    await v.go('/');
    await v.scroll('.mc-reels', 2200);
    await v.caption('Shoppable videos (add-on): short clips with products');
    await v.wait(2500);
    await v.click('.mc-reel__shop >> nth=1');
    await v.wait(2500);
    await v.caption('Watch, then add the product to the cart');
    await v.click('.mc-reel-viewer [data-reel-next], [data-reel-next]').catch(() => {});
    await v.wait(2500);
    await v.page.keyboard.press('Escape');
    await v.caption(''); // no video caption over the product rows on the way down
    await v.wait(600);
    await v.scroll('.mc-look', 1800);
    await v.caption('Shop the look (add-on): hotspots on a styled photo');
    for (let i = 0; i < 3; i++) { await v.click(`[data-look-dot] >> nth=${i}`); await v.wait(1300); }
    await v.caption('“Add the whole look” in one click');
    await v.to('.mc-look [data-look-add-all], .mc-look__add-all'); await v.wait(1800);
    await v.go('/products/ribbed-knit-tank', 'Back-in-stock form (add-on): shoppers ask to be notified');
    await v.wait(1200);
    await v.click('.main-product__option-pill.is-disabled');
    await v.wait(1500);
    await v.to('.main-product__notify-input');
    await v.page.locator('.main-product__notify-input').pressSequentially('anna@example.com', { delay: 70 });
    await v.wait(1500);
    await v.caption('Available as a customization for your store');
    await v.wait(2500);
    await v.finish();
  },
};

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  for (const [name, run] of Object.entries(SCRIPTS)) {
    if (ONLY.length && !ONLY.includes(name)) continue;
    try { await run(browser); } catch (e) { console.warn('✗', name, e.message.split('\n')[0]); }
  }
  await browser.close();
  try { fs.rmSync(path.join(OUT, '.tmp'), { recursive: true, force: true }); } catch (e) { /* Windows: a file still locked */ }
})();
