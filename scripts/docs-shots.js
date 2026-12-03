#!/usr/bin/env node
/**
 * Storefront screenshots for the buyer documentation → documentation/images/fe-*.jpg
 * (admin screenshots: themeforest/capture-admin.js → documentation/images/admin-*.jpg).
 *
 *   node scripts/docs-shots.js              all shots
 *   node scripts/docs-shots.js fe-cart ...  only these
 *
 * Taken from the live demo (merci-demo.myshopify.com); demo-only features are hidden (themeforest/shoot.js).
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { shot, rehide } = require('../themeforest/shoot');

const OUT = path.join(__dirname, '..', 'documentation', 'images');
const ONLY = process.argv.slice(2);
const desk = { width: 1440, height: 900 };
const phone = { width: 390, height: 844 };
const product = '/products/camp-collar-shirt';

const addToWishAndCompare = async (p) => {
  // add the first three cards to the wishlist and the compare list (kept in localStorage)
  for (let i = 1; i <= 3; i++) {
    const card = p.locator(`#product-grid > li:nth-child(${i})`);
    await card.scrollIntoViewIfNeeded();
    await card.locator('.card-wrapper').hover();
    await card.locator('.card-product__wishlist').first().click({ force: true }).catch(() => {});
    await card.locator('.card-product__compare, [data-compare-toggle]').first().click({ force: true }).catch(() => {});
    await p.waitForTimeout(300);
  }
};

const SHOTS = {
  'fe-home': ['/', {}],
  'fe-header': ['/', { clip: { x: 0, y: 0, width: 1440, height: 230 } }],
  'fe-mega-menu': ['/', { act: async (p) => { await p.hover('.mc-header .header-inline-nav__item.is-mega'); } }],
  'fe-header-inline': ['/?view=header-inline', {}],
  'fe-collection': ['/collections/all', {}],
  'fe-collection-left': ['/collections/all?view=sidebar-left', { scrollTo: 260 }],
  'fe-filter-drawer': ['/collections/all?view=filter-drawer', { scrollTo: 260, act: async (p) => { await p.click('.mc-facets-bar--drawer button, .mc-facets-bar--drawer summary'); await p.waitForTimeout(800); } }],
  'fe-card-merci': ['/collections/all', { act: async (p) => {
    const card = p.locator('#product-grid > li', { hasText: 'Cable Knit Cardigan' }).first();
    await card.scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, -140)); await card.locator('.card-wrapper').hover();
  } }],
  'fe-card-classic': ['/collections/all?view=card-classic', { scrollTo: '#product-grid' }],
  'fe-card-minimal': ['/collections/all?view=card-minimal', { scrollTo: '#product-grid' }],
  'fe-product': [product, {}],
  'fe-preorder': ['/products/chunky-knit-beanie', { scrollTo: '.main-product__preorder', clip: { x: 726, y: 40, width: 680, height: 470 }, act: async (p) => { await p.addStyleTag({ content: '.shopify-section-group-header-group { visibility: hidden !important; }' }); } }],
  'fe-product-classic': [`${product}?view=classic`, {}],
  'fe-delivery': [product, { scrollTo: '.main-product__add-to-cart', clip: { x: 726, y: 70, width: 680, height: 470 }, act: async (p) => { await p.addStyleTag({ content: '.shopify-section-group-header-group { visibility: hidden !important; }' }); } }],
  'fe-size-finder': [product, { act: async (p) => { await p.click('[data-size-finder-open]'); await p.waitForTimeout(600); } }],
  'fe-quick-view': ['/collections/all', { scrollTo: '#product-grid', act: async (p) => { await p.hover('#product-grid li:nth-child(5) .card-wrapper'); await p.click('#product-grid li:nth-child(5) [data-quick-view-trigger]', { force: true }); await p.waitForTimeout(2500); } }],
  'fe-cart': [product, { act: async (p) => { await p.click('.main-product__add-to-cart'); await p.waitForTimeout(3000); } }],
  'fe-search': ['/', { act: async (p) => { await p.click('.header-search-toggle__btn'); await p.keyboard.type('bag', { delay: 60 }); await p.waitForTimeout(2500); } }],
  'fe-search-empty': ['/', { act: async (p) => { await p.click('.header-search-toggle__btn'); await p.waitForTimeout(1800); } }],
  'fe-style-panel': ['/', { palette: '3', act: async (p) => { await p.evaluate(() => document.querySelector('.tm-style-switcher').classList.add('keep')); await p.click('[data-style-switcher-toggle]'); } }],
  'fe-cookie': ['/', { popups: true, act: async (p) => { await p.addStyleTag({ content: '.shopify-section-group-overlay-group:not(:has(.cookie-banner)), .tm-style-switcher, [data-sales-popup], .newsletter-popup { display: none !important; }' }); await p.waitForTimeout(1500); } }],
  'fe-newsletter': ['/', { popups: true, act: async (p) => {
    await p.addStyleTag({ content: '.cookie-banner, .tm-style-switcher, [data-sales-popup] { display: none !important; }' });
    await p.mouse.wheel(0, 200); await p.mouse.wheel(0, -200);
    await p.locator('.newsletter-popup__dialog').waitFor({ state: 'visible', timeout: 20000 });
    await p.waitForTimeout(800);
  } }],
  'fe-wishlist': ['/collections/all', { act: async (p) => { await addToWishAndCompare(p); await p.goto('https://merci-demo.myshopify.com/pages/wishlist', { waitUntil: 'load' }); await rehide(p); await p.waitForTimeout(2500); } }],
  'fe-compare': ['/collections/all', { act: async (p) => { await addToWishAndCompare(p); await p.goto('https://merci-demo.myshopify.com/pages/compare', { waitUntil: 'load' }); await rehide(p); await p.waitForTimeout(2500); } }],
  'fe-lookbook': ['/pages/lookbook', {}],
  'fe-mobile-home': ['/', { vp: phone, scale: 2 }],
  'fe-mobile-menu': ['/', { vp: phone, scale: 2, act: async (p) => { await p.click('.header-mobile__menu-toggle, [data-mobile-drawer-open]'); } }],
  'fe-mobile-product': [product, { vp: phone, scale: 2, scrollTo: 500 }],
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome' });
  for (const [name, [url, opts]] of Object.entries(SHOTS)) {
    if (ONLY.length && !ONLY.includes(name)) continue;
    await shot(browser, path.join(OUT, `${name}.jpg`), url, { vp: desk, type: 'jpeg', ...opts });
  }
  await browser.close();
})();
