#!/usr/bin/env node
/**
 * Storefront screenshots for the add-on manual → documentation-addons/images/*.jpg
 *
 *   node scripts/addons-shots.js            all shots
 *   node scripts/addons-shots.js <name> ... only these
 *
 * Taken from the live demo with the add-ons visible (themeforest/shoot.js `addons: true`). The try-on shots use
 * "Use a photo instead" with a Pexels portrait (themeforest/faces/, Pexels licence) instead of a camera.
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { shot } = require('../themeforest/shoot');

const OUT = path.join(__dirname, '..', 'documentation-addons', 'images');
const FACES = path.join(__dirname, '..', 'themeforest', 'faces');
const ONLY = process.argv.slice(2);
const desk = { width: 1440, height: 900 };
const phone = { width: 390, height: 844 };

const soldOutSize = async (p) => {
  // pick the first crossed-out (sold-out) size: the add-on shows the form for it
  await p.locator('.main-product__option-pill.is-disabled').first().click();
  await p.waitForTimeout(600);
};
const tryOn = (face) => async (p) => {
  await p.click('[data-try-on-open]');
  await p.waitForFunction(() => window.__tryOnLoadMs, null, { timeout: 60000 });
  await p.setInputFiles('[data-try-on-file]', path.join(FACES, face));
  await p.waitForTimeout(2500);
};

const SHOTS = {
  'restock-form': ['/products/ribbed-knit-tank', { act: soldOutSize, el: '.main-product__info', pad: 0 }],
  'restock-mobile': ['/products/ribbed-knit-tank', { vp: phone, scale: 2, act: soldOutSize, el: '[data-restock]', pad: 120 }],
  'reels-section': ['/', { scrollTo: '.mc-reels', el: '.mc-reels', pad: 0 }],
  'reels-viewer': ['/', { scrollTo: '.mc-reels', act: async (p) => { await p.locator('.mc-reel__shop').first().click(); await p.waitForTimeout(1500); } }],
  'reels-mobile': ['/', { vp: phone, scale: 2, scrollTo: '.mc-reels' }],
  'look-section': ['/', { scrollTo: '.mc-look', el: '.mc-look', pad: 0, act: async (p) => { await p.locator('[data-look-dot]').first().click(); await p.waitForTimeout(500); } }],
  'look-mobile': ['/', { vp: phone, scale: 2, scrollTo: '.mc-look' }],
  'tryon-button': ['/products/bold-cherry-lipstick', { scrollTo: '.main-product__price, .main-product__prices', el: '.try-on__open', pad: 90 }],
  'tryon-lips': ['/products/velvet-matte-lipstick', { act: async (p) => { await tryOn('415829.jpg')(p); await p.locator('[data-try-on-shade]').nth(2).click(); await p.waitForTimeout(1200); }, el: '.try-on__inner', pad: 0 }],
  'tryon-glasses': ['/products/square-shield-sunglasses', { act: tryOn('415829.jpg'), el: '.try-on__inner', pad: 0 }],
  'tryon-mobile': ['/products/cat-eye-sunglasses', { vp: phone, scale: 2, act: tryOn('415829.jpg') }],
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome' });
  for (const [name, [url, opts]] of Object.entries(SHOTS)) {
    if (ONLY.length && !ONLY.includes(name)) continue;
    try {
      await shot(browser, path.join(OUT, `${name}.jpg`), url, { vp: desk, ...opts, type: 'jpeg', quality: 80, addons: true });
      console.log('✔', name);
    } catch (e) { console.warn('✗', name, e.message.split('\n')[0]); }
  }
  await browser.close();
})();
