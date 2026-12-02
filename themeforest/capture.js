#!/usr/bin/env node
/**
 * Screenshots of the live demo for the ThemeForest listing and the intro page.
 *
 *   node themeforest/capture.js            → dist/.shots/*.png
 *   node themeforest/capture.js home cart  → only these shots
 *
 * Demo-only sections (Shoppable videos, Shop the look) and the "Notify me" form are hidden while capturing:
 * the listing must only show what the buyer downloads. Popups are dismissed, the style panel stays closed
 * unless a shot is about it.
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE = 'https://merci-demo.myshopify.com';
const OUT = path.join(__dirname, '..', 'dist', '.shots');
const HIDE = `
  .shopify-section:has(.mc-reels), .shopify-section:has(.mc-look), [data-restock],
  .tm-style-switcher:not(.keep), #preview-bar-iframe, #PBarNextFrameWrapper, .cookie-banner, [data-sales-popup], .sales-popup,
  .shopify-section-group-overlay-group, .back-to-top { display: none !important; }
  *, *::before, *::after { animation-duration: 0s !important; animation-delay: 0s !important; transition-duration: 0s !important; }`;

const prepare = async (ctx, palette) => {
  await ctx.addInitScript((pal) => {
    try {
      localStorage.setItem('tm_newsletter_popup', JSON.stringify({ never: true }));
      localStorage.setItem('tm_cookie_consent', JSON.stringify({ v: 1, analytics: true, marketing: true, preferences: true, ts: Date.now() }));
      sessionStorage.setItem('tm_sales_popup_dismissed', '1');
      if (pal) localStorage.setItem('tm_palette', pal); else localStorage.removeItem('tm_palette');
    } catch (e) { /* sandboxed frame */ }
  }, palette || '');
};

const ONLY = process.argv.slice(2);

async function shot(browser, name, url, { vp = { width: 1440, height: 900 }, scale = 1, palette, full = false, scrollTo, act, clip } = {}) {
  if (ONLY.length && !ONLY.includes(name)) return;
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: scale, isMobile: vp.width < 600, hasTouch: vp.width < 600 });
  await prepare(ctx, palette);
  const page = await ctx.newPage();
  await page.goto(BASE + url, { waitUntil: 'load' });
  await page.addStyleTag({ content: HIDE });
  // lazy images: scroll through the page once so every image is loaded
  await page.evaluate(async () => {
    document.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
    for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); }
    window.scrollTo(0, 0);
    await Promise.all([...document.images].map((img) => (img.complete ? 0 : new Promise((r) => { img.onload = img.onerror = r; }))));
  });
  if (scrollTo) await page.evaluate((sel) => { const el = typeof sel === 'number' ? null : document.querySelector(sel); window.scrollTo(0, el ? el.getBoundingClientRect().top + window.scrollY - 90 : sel); }, scrollTo);
  await page.waitForTimeout(600);
  if (act) await act(page);
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: full, clip });
  await ctx.close();
  console.log('✔', name);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome' });
  const desk = { width: 1440, height: 900 };
  const phone = { width: 390, height: 844 };
  const product = '/products/camp-collar-shirt';

  await shot(browser, 'home', '/', { vp: desk });
  await shot(browser, 'home-full', '/', { vp: desk, full: true });
  await shot(browser, 'collection', '/collections/all', { vp: desk });
  await shot(browser, 'collection-grid', '/collections/all', { vp: desk, scrollTo: 430 });
  await shot(browser, 'product', product, { vp: desk });
  await shot(browser, 'mega-menu', '/', { vp: desk, act: async (p) => { await p.hover('.mc-header .header-inline-nav__item.is-mega'); } });
  await shot(browser, 'search', '/', { vp: desk, act: async (p) => { await p.click('.header-search-toggle__btn'); await p.keyboard.type('bag', { delay: 60 }); await p.waitForTimeout(2500); } });
  await shot(browser, 'card-hover', '/collections/all', { vp: desk, act: async (p) => {
    // a card with sizes (Cable Knit Cardigan), scrolled into the upper half, then hovered
    const card = p.locator('#product-grid > li', { hasText: 'Cable Knit Cardigan' }).first();
    await card.scrollIntoViewIfNeeded();
    await p.evaluate(() => window.scrollBy(0, -140));
    await card.locator('.card-wrapper').hover();
  } });
  await shot(browser, 'cart', product, { vp: desk, act: async (p) => { await p.click('.main-product__add-to-cart'); await p.waitForTimeout(2500); } });
  await shot(browser, 'quick-view', '/collections/all', { vp: desk, scrollTo: '#product-grid', act: async (p) => { await p.hover('#product-grid li:nth-child(5) .card-wrapper'); await p.click('#product-grid li:nth-child(5) [data-quick-view-trigger]', { force: true }); await p.waitForTimeout(2500); } });
  await shot(browser, 'layout-drawer', '/collections/all?view=filter-drawer', { vp: desk, scrollTo: 260 });
  await shot(browser, 'layout-header-inline', '/?view=header-inline', { vp: desk });
  await shot(browser, 'style-panel', '/collections/all', { vp: desk, palette: '2', act: async (p) => { await p.evaluate(() => document.querySelector('.tm-style-switcher').classList.add('keep')); await p.click('[data-style-switcher-toggle]'); } });
  for (const [pal, name] of [['2', 'sage'], ['3', 'ocean'], ['4', 'terracotta']]) {
    await shot(browser, `palette-${name}`, '/', { vp: desk, palette: pal, scrollTo: '.mc-image-tiles' });
  }
  await shot(browser, 'mobile-home', '/', { vp: phone, scale: 2 });
  await shot(browser, 'mobile-collection', '/collections/all', { vp: phone, scale: 2, scrollTo: '#product-grid' });
  await shot(browser, 'mobile-product', product, { vp: phone, scale: 2 });
  await shot(browser, 'mobile-menu', '/', { vp: phone, scale: 2, act: async (p) => { await p.click('.header-mobile__menu-toggle, [data-mobile-drawer-open]'); } });
  await browser.close();
})();
