// Visual regression. Take the baseline only after the user approved the design:
//   npm run qa:visual:update
// Dynamic parts (countdowns, sales popups, carousels autoplay) are masked / frozen.
// Pages: every template of the demo. States: the cart drawer, quick view, mega menu, search dropdown and the
// mobile menu — the screens that depend on the theme JavaScript.
const { test, expect } = require('@playwright/test');
const { PAGES, visit } = require('./helpers');

const MASK = ['[data-countdown]', '.sales-popup', '.flash-deals__timer', 'iframe', 'video', '.mc-slideshow', '.mc-pdp__timer', '[data-delivery-estimate]', '[data-announcement-bar]'];
const FREEZE = '*{animation:none!important;transition:none!important;caret-color:transparent!important}';

const VISUAL_PAGES = {
  home: PAGES.home,
  collection: PAGES.collection,
  product: PAGES.product,
  cart: PAGES.cart,
  search: '/search?q=tote',
  'list-collections': '/collections',
  blog: PAGES.blog,
  article: '/blogs/news/winter-2019-2020-trends',
  lookbook: '/pages/lookbook',
  about: '/pages/about-us',
  faq: '/pages/faqs',
  contact: '/pages/contact',
  wishlist: '/pages/wishlist',
  compare: '/pages/compare',
  login: '/account/login',
  register: '/account/register',
  'not-found': PAGES.notFound,
};

/** Load every lazy image and let it decode, so a full-page shot is the same run to run. */
async function settle(page) {
  await page.waitForLoadState('networkidle');
  await page.addStyleTag({ content: FREEZE });
  await page.evaluate(async () => {
    document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; });
    for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
    window.scrollTo(0, 0);
  });
  await page.waitForLoadState('networkidle');
  await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 20_000 }).catch(() => {});
  // decode() never settles for a lazy image the browser has not fetched (hidden menus, drawers) → cap each wait
  await page.evaluate(() => Promise.all([...document.images].map((i) => Promise.race([
    i.decode ? i.decode().catch(() => {}) : null,
    new Promise((r) => setTimeout(r, 3000)),
  ]))));
  await page.waitForTimeout(800);
}

for (const [name, url] of Object.entries(VISUAL_PAGES)) {
  test(`visual: ${name}`, async ({ page }) => {
    await visit(page, url);
    await settle(page);
    await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true, mask: MASK.map((s) => page.locator(s)) });
  });
}

// recommendations in the cart drawer come from Shopify and change between loads → masked
const stateShot = (page, name, mask = [...MASK, '[data-upsell-list]']) =>
  expect(page).toHaveScreenshot(`${name}.png`, { mask: mask.map((s) => page.locator(s)) });

test('visual state: cart drawer', async ({ page }) => {
  await visit(page, PAGES.product);
  await page.evaluate(async () => {
    const id = document.querySelector('form[action*="/cart/add"] [name="id"]').value;
    await fetch('/cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: Number(id), quantity: 1 }) });
  });
  await visit(page, PAGES.product);
  await settle(page);
  await page.locator('.header-middle-actions [href$="/cart"], .header-mobile [href$="/cart"], [data-cart-drawer-toggle]').filter({ visible: true }).first().click();
  await page.locator('[data-mini-cart].active').waitFor();
  await page.waitForTimeout(800);
  await stateShot(page, 'state-cart-drawer');
});

test('visual state: quick view', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'the card actions are hover-only on touch screens (covered by flows)');
  await visit(page, PAGES.collection);
  await settle(page);
  const card = page.locator('main .card-wrapper').first();
  await card.scrollIntoViewIfNeeded();
  await card.hover();
  await card.locator('[data-quick-view-trigger]').first().click({ force: true });
  await page.locator('.quick-view-modal.is-open').waitFor();
  await page.waitForTimeout(1200);
  await stateShot(page, 'state-quick-view');
});

test('visual state: mega menu', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'desktop navigation only');
  await visit(page, PAGES.home);
  await settle(page);
  await page.hover('.mc-header .header-inline-nav__item.is-mega');
  await page.waitForTimeout(900);
  await stateShot(page, 'state-mega-menu');
});

test('visual state: search dropdown', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'tablet / mobile search opens a full-screen panel (covered by flows)');
  await visit(page, PAGES.home);
  await settle(page);
  const toggle = page.locator('.header-search-toggle__btn').filter({ visible: true }).first();
  if (await toggle.count()) await toggle.click();
  const input = page.locator('#HeaderMiddleSearchInput').filter({ visible: true }).first();
  await input.fill('tote');
  await page.locator('#predictive-search-results, [data-predictive-search] [id^="predictive-search-results"]').filter({ visible: true }).first().waitFor({ timeout: 15_000 });
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1200);
  await stateShot(page, 'state-search-dropdown');
});

test('visual state: mobile menu', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'mobile only');
  await visit(page, PAGES.home);
  await settle(page);
  await page.locator('.header-mobile [aria-controls], .header-mobile__menu-toggle, [data-mobile-menu-toggle]').filter({ visible: true }).first().click();
  await page.waitForTimeout(900);
  await stateShot(page, 'state-mobile-menu');
});

// Filter panel: the drawer on the search page (desktop) and the collection filters on a phone
const FILTERS_OPEN = '[data-filters-open], summary.mobile-facets__open-wrapper';
test('visual state: filters panel', async ({ page }, info) => {
  test.skip(info.project.name === 'tablet', 'desktop + mobile cover both layouts');
  const url = info.project.name === 'mobile' ? PAGES.collection : '/search?q=tote';
  await visit(page, url);
  await settle(page);
  await page.locator(FILTERS_OPEN).filter({ visible: true }).first().click();
  await page.waitForTimeout(1000);
  await stateShot(page, 'state-filters-panel');
});
