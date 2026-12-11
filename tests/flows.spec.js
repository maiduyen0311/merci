// Core shopper flows on the Merci markup. Session cart only — nothing is written to the store.
const { test, expect } = require('@playwright/test');
const { PAGES, SELECTORS: S, visit, cartCount } = require('./helpers');

test('product: add to cart opens the drawer and fills the cart', async ({ page }) => {
  await visit(page, PAGES.product);
  const before = await cartCount(page);
  await page.locator(S.productAddToCart).first().click();
  await expect(page.locator(S.cartDrawer)).toBeVisible();
  await expect.poll(() => cartCount(page)).toBeGreaterThan(before);
});

test('product: choosing another colour updates the label, the URL and the main image', async ({ page }) => {
  await visit(page, PAGES.product);
  const option = page.locator(`${S.variantPicker} .main-product__option`).filter({ has: page.locator('.is-color') }).first();
  test.skip(!(await option.count()), 'no colour option');
  const next = option.locator('.main-product__option-pill:not(.is-selected):not(.is-disabled)').first();
  test.skip(!(await next.count()), 'no other available colour');
  const value = await next.locator('input').getAttribute('value');
  const urlBefore = page.url();
  const mainImage = page.locator('[id^="MainProductImage-"]').first();
  const srcBefore = await mainImage.getAttribute('src');
  await next.click();
  await expect(option.locator('[data-selected-value]')).toHaveText(value);
  await expect.poll(() => page.url()).not.toBe(urlBefore);
  // user 2026-11-18: every colour has its own photo, so the gallery must change
  await expect.poll(() => mainImage.getAttribute('src')).not.toBe(srcBefore);
});

test('collection: Merci card hover shows the action strip', async ({ page, isMobile }) => {
  test.skip(isMobile, 'touch devices show the add link under the price instead');
  await visit(page, PAGES.collection);
  const card = page.locator(S.card).first();
  await card.hover();
  await expect(card.locator('.mc-card__strip')).toBeVisible();
});

test('collection: hover box reads "Add to cart" for single-variant / colour-only products, "Select options" otherwise', async ({ page, isMobile }) => {
  test.skip(isMobile, 'touch devices only show the wishlist heart on the image');
  await visit(page, PAGES.collection);
  const labels = page.locator('main .card-wrapper--merci .mc-card__strip-label');
  await expect(labels.first()).toBeAttached();

  // markup contract: add button ↔ "Add to cart", quick view ↔ "Select options"
  for (const el of await labels.all()) {
    const text = ((await el.textContent()) || '').trim().toLowerCase();
    // pre-order products (Nhóm 3 #10) read "Pre-order" instead of "Add to cart"
    const preorder = (await el.locator('xpath=ancestor::*[contains(@class,"card-wrapper")]//*[contains(@class,"badge--preorder")]').count()) > 0;
    if ((await el.getAttribute('data-card-add')) || (await el.getAttribute('data-quick-color-add')) !== null) expect(text).toBe(preorder ? 'pre-order' : 'add to cart');
    else if ((await el.getAttribute('data-quick-view-trigger')) !== null) expect(text).toBe('select options');
  }

  // data contract on two real products: variant count decides the label
  const cards = page.locator('main .card-wrapper--merci');
  for (let i = 0; i < Math.min(2, await cards.count()); i++) {
    const card = cards.nth(i);
    const href = await card.locator('a[href*="/products/"]').first().getAttribute('href');
    const product = await page.evaluate(async (u) => (await fetch(u.split('?')[0] + '.js')).json(), href);
    const label = ((await card.locator('.mc-card__strip-label').textContent()) || '').trim().toLowerCase();
    const preorder = (await card.locator('.badge--preorder').count()) > 0;
    // single variant, or colour is the only option (quick add, theme setting card_quick_add) → Add to cart
    const single = product.variants.length === 1 || (product.options.length === 1 && /^colou?r$/i.test(product.options[0].name || product.options[0]));
    if (!product.available) expect(label).toBe('sold out');
    else expect(label).toBe(single ? (preorder ? 'pre-order' : 'add to cart') : 'select options');
  }
});

test('collection: quick view opens and closes with Escape', async ({ page }) => {
  await visit(page, PAGES.collection);
  // visible one: the hover box on desktop, the "Select options +" link on touch screens
  const trigger = page.locator(S.quickViewTrigger + ':visible').first();
  test.skip(!(await trigger.count()), 'no quick view');
  // a click EVENT on the trigger, not a click at its position: on phones the fixed bottom bar can sit over it
  await trigger.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await page.locator(S.card).first().hover().catch(() => {});
  await trigger.dispatchEvent('click');
  await expect(page.locator(S.quickViewModal)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator(S.quickViewModal)).toHaveCount(0);
});

test('wishlist toggle is stored on the device', async ({ page }) => {
  await visit(page, PAGES.collection);
  const toggle = page.locator(S.wishlistToggle + ':visible').first();
  test.skip(!(await toggle.count()), 'no wishlist');
  await page.locator(S.card).first().hover().catch(() => {});
  await toggle.click({ force: true });
  await expect.poll(() => page.evaluate(() => localStorage.getItem('merci:wishlist') || '')).toMatch(/\w/);
});

test('predictive search shows results', async ({ page }) => {
  test.skip(page.viewportSize().width < 992, 'below 992px the mobile header search is used — covered manually');
  await visit(page, PAGES.home);
  await page.locator(S.searchToggle).first().click();
  const input = page.locator(S.searchInput).first();
  await input.fill('dress');
  await expect(page.locator(S.predictiveResults).first()).toBeVisible();
});

test('collection: sort changes product order', async ({ page }) => {
  const sep = PAGES.collection.includes('?') ? '&' : '?';
  await visit(page, PAGES.collection + sep + 'sort_by=price-ascending');
  const firstAsc = await page.locator(S.card).first().textContent();
  await visit(page, PAGES.collection + sep + 'sort_by=price-descending');
  const firstDesc = await page.locator(S.card).first().textContent();
  expect(firstAsc).not.toBe(firstDesc);
});

test('collection: pagination reaches page 2', async ({ page }) => {
  await visit(page, PAGES.collection);
  const next = page.locator('.pagination__item--prev').first(); // the "next" arrow carries --prev (snippets/pagination.liquid)
  test.skip(!(await next.count()), 'single page');
  await next.click();
  await expect(page).toHaveURL(/page=2/);
  await expect(page.locator(S.card).first()).toBeVisible();
});

// Nhóm 3 #9 — search suggestions (Theme settings → Search behavior)
test('search suggestions: empty box shows popular terms + products; a used term becomes a recent search', async ({ page }) => {
  await visit(page, PAGES.home);
  const desktop = page.viewportSize().width >= 992;
  if (desktop) await page.locator(S.searchToggle).first().click();
  else await page.locator('[data-mobile-search-open]').filter({ visible: true }).first().click();
  const scope = page.locator(desktop ? '.header-middle__search' : '#MobileSearch');
  const input = scope.locator('input[type="search"]');
  await input.click();
  const panel = scope.locator('[data-search-discovery]');
  await expect(panel).toBeVisible();
  const chip = panel.locator('.search-discovery__chip').first();
  test.skip(!(await chip.count()), 'no popular terms set');
  const term = (await chip.getAttribute('data-search-term')) || '';
  await chip.click();
  await page.waitForURL(/\/search\?/);
  const recent = await page.evaluate(() => JSON.parse(localStorage.getItem('mc_recent_searches') || '[]'));
  expect(recent[0]).toBe(term);
});

test('search page: no results suggests popular terms / products', async ({ page }) => {
  await visit(page, '/search?q=xyzzyplugh7741'); // typo-tolerant search: a nonsense word + digits matches nothing
  const panel = page.locator('main .search-discovery--no-results');
  test.skip(!(await panel.count()), 'search suggestions are turned off');
  await expect(panel).toContainText(/no results/i);
  expect(await panel.locator('.search-discovery__chip, .search-discovery__product').count()).toBeGreaterThan(0);
});

// Search by category (user 2026-12-01): the dropdown hides products outside the picked collection and
// "Search for" opens /search?category=… where only that collection's products are listed
test('search by category: dropdown and results page keep only that collection', async ({ page }) => {
  test.skip(page.viewportSize().width < 992, 'the category box is on the desktop header search');
  await visit(page, PAGES.home);
  await page.locator(S.searchToggle).first().click();
  const select = page.locator('#HeaderMiddleSearchCategory');
  const handle = await select.evaluate((s) => [...s.options].map((o) => o.value).find((v) => v === 'cornershops') || s.options[1]?.value || '');
  test.skip(!handle, 'no category in the list');
  await select.selectOption(handle);
  const input = page.locator(S.searchInput).first();
  await input.fill('a');
  await expect(page.locator('.mc-ps__item').first()).toBeAttached({ timeout: 10000 });
  const visible = page.locator('.mc-ps__item:not([hidden])');
  for (const c of await visible.evaluateAll((ls) => ls.map((l) => l.dataset.collections))) expect(c).toContain(`,${handle},`);
  await input.press('Enter');
  await page.waitForURL(new RegExp(`category=${handle}`));
  await expect(page.locator(`[data-category-ready="${handle}"]`)).toBeAttached({ timeout: 20000 });
  const items = page.locator('#product-grid > li:not([hidden])');
  await expect.poll(() => items.count(), { timeout: 15000 }).toBeGreaterThan(0);
  for (const c of await items.evaluateAll((ls) => ls.map((l) => l.dataset.collections))) expect(c).toContain(`,${handle},`);
  await expect(page.locator('.mc-search__title')).toHaveText(new RegExp(`^${await items.count()} result`));
  await expect(page.locator('#Search-Category')).toHaveValue(handle);
});

// Nhóm 3 #12 — announcement bar (rotating messages + countdown)
test('announcement bar: messages rotate and the countdown ticks', async ({ page }) => {
  await visit(page, PAGES.home);
  const bar = page.locator('[data-announcement-bar]').first();
  test.skip(!(await bar.count()), 'no announcement bar');
  await expect(bar).toBeVisible();
  const active = bar.locator('.mc-announce__item.is-active');
  await expect(active).toHaveCount(1);
  test.skip((await bar.locator('[data-announce-item]').count()) < 2, 'single message');
  // rotates on its own (no arrows on the demo, user 2026-11-30) — keep the mouse away: hover pauses it
  await page.mouse.move(5, 600);
  const first = await active.innerText();
  const interval = Number(await bar.getAttribute('data-interval')) || 5;
  await expect.poll(() => active.innerText(), { timeout: (interval + 3) * 1000 }).not.toBe(first);
  const next = bar.locator('[data-announce-next]');
  if (await next.count()) {
    const now = await active.innerText();
    await next.click();
    await expect.poll(() => active.innerText()).not.toBe(now);
  }
  const timer = bar.locator('[data-announce-timer]').filter({ hasText: /\d{2}:\d{2}:\d{2}/ }).first();
  if (await timer.count()) {
    const t1 = await timer.innerText();
    await expect.poll(() => timer.innerText(), { timeout: 3000 }).not.toBe(t1);
  }
});

// Nhóm 3 #10 — pre-order (demo: Cable Knit Cardigan in Sage = stock 0 + continue selling)
test('pre-order: the variant switches the button, the note and the order line property', async ({ page }) => {
  await visit(page, '/products/cable-knit-cardigan');
  const note = page.locator('[data-preorder-note]');
  test.skip(!(await note.count()), 'no pre-order variants on this product');
  const sage = page.locator('.main-product__option-pill', { has: page.locator('input[value="Sage"]') }).first();
  test.skip(!(await sage.count()), 'no Sage colour');
  const label = page.locator('.main-product__add-to-cart [data-add-text]');
  await sage.click();
  await expect(note).toBeVisible();
  await expect(label).toHaveText(/pre-?order/i);
  await expect(page.locator('[data-preorder-prop]')).toBeEnabled();
  await expect(page.locator('[data-preorder-hide]')).toBeHidden();
  // back to an in-stock colour → normal add to cart again
  const other = page.locator('.main-product__option').filter({ has: page.locator('.is-color') })
    .locator('.main-product__option-pill:not(.is-disabled)').filter({ hasNot: page.locator('input[value="Sage"]') }).first();
  await expect(other).toHaveCount(1);
  await other.click();
  await expect(note).toBeHidden();
  await expect(label).not.toHaveText(/pre-?order/i);
  await expect(page.locator('[data-preorder-prop]')).toBeDisabled();
  await expect(page.locator('[data-preorder-hide]')).toBeVisible();
});

// Card size chips (user 2026-11-30, final): no size picked → "Select options"; picking a size (colour = the
// active dot) shows that variant and turns the button into "Add to cart", which adds it; a sold-out size → "Sold out"
test('card: picking a size turns the button into Add to cart and adds that variant; sold-out size says so', async ({ page, isMobile }) => {
  test.skip(isMobile, 'size chips show on hover only');
  await visit(page, PAGES.collection);
  const card = page.locator('main .card-wrapper').filter({ has: page.locator('[data-quick-sizes]') }).first();
  test.skip(!(await card.count()), 'no card with size chips');
  await card.scrollIntoViewIfNeeded();
  await card.hover();
  const strip = card.locator('[data-quick-strip]');
  await expect(strip).toHaveText(/select options/i);
  const count = () => page.evaluate(async () => (await (await fetch('/cart.js')).json()).item_count);
  const before = await count();

  const soldOut = card.locator('[data-quick-size].is-sold-out').first();
  if (await soldOut.count()) {
    await soldOut.click();
    await expect(strip).toHaveText(/sold out/i);
    await expect(strip).toBeDisabled();
  }
  const inStock = card.locator('[data-quick-size]:not(.is-sold-out)').first();
  await inStock.click();
  await expect(inStock).toHaveAttribute('aria-pressed', 'true');
  await expect(strip).toHaveText(/add to cart|pre-?order/i);
  await expect(strip).toBeEnabled();
  await page.waitForTimeout(500);
  expect(await count()).toBe(before); // picking a size alone does not add

  await strip.dispatchEvent('click');
  await expect.poll(count, { timeout: 10000 }).toBe(before + 1);
});

// Cart lines (cart.js + qty.js): stepper changes the quantity, the totals follow, remove empties the cart.
async function addOne(page) {
  await page.evaluate(async () => {
    const p = await (await fetch('/products/short-sleeve-poplin-shirt.js')).json();
    const v = p.variants.find((x) => x.available);
    await fetch('/cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: v.id, quantity: 1 }) });
  });
}

test('cart page: + raises the quantity and the subtotal, remove empties the cart', async ({ page }) => {
  await visit(page, PAGES.home);
  await addOne(page);
  await visit(page, PAGES.cart);
  const total = page.locator('.cart-page-footer__total');
  const before = await total.textContent();
  await page.locator('[data-cart-line="1"] [data-qty-step="1"]').click();
  await expect(page.locator('[data-cart-line-qty="1"]')).toHaveValue('2');
  await expect.poll(() => cartCount(page)).toBe(2);
  await expect(total).not.toHaveText(before);
  await page.locator('[data-cart-remove="1"]').click();
  await expect.poll(() => cartCount(page)).toBe(0);
  await expect(page.locator('.cart-page')).toHaveClass(/is-empty/);
});

test('mini cart: + / remove update the drawer and the header count', async ({ page, isMobile }) => {
  await visit(page, PAGES.product);
  await addOne(page);
  await visit(page, PAGES.product);
  await page.locator('[data-cart-drawer-toggle]').filter({ visible: true }).first().click();
  const drawer = page.locator(S.cartDrawer);
  await expect(drawer).toBeVisible();
  await drawer.locator('[data-cart-line="1"] [data-qty-step="1"]').click();
  await expect(drawer.locator('[data-cart-line-qty="1"]')).toHaveValue('2');
  // the header hides behind the drawer on tablet (as on the live theme): check the count text, not its visibility
  await expect(page.locator('[data-cart-count]').first()).toHaveText('2');
  await drawer.locator('[data-cart-remove="1"]').click();
  await expect.poll(() => cartCount(page)).toBe(0);
  await expect(drawer.locator('.mini-cart__empty')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator(S.cartDrawer)).toHaveCount(0);
  void isMobile;
});

// Filters: ticking a value reloads the grid with that filter in the URL; unticking it brings the full grid back.
test('collection: a filter value narrows the grid and unticking it clears it', async ({ page, isMobile }) => {
  void isMobile;
  await visit(page, PAGES.collection);
  const count = () => page.locator('main .card-wrapper').count();
  const before = await count();
  // < 992px there is no sidebar: open the Filter panel and its first filter group
  let scope = page.locator('.mc-filters__sidebar');
  if (!(await scope.isVisible())) {
    await page.locator('[data-filters-open]').filter({ visible: true }).first().click();
    // first group with tick boxes (Price has number fields)
    const sub = await page.locator('[data-filters-subpanel]:has(input[type="checkbox"]:not([disabled]))').first().getAttribute('id');
    await page.locator(`[data-filters-sub="${sub}"]`).click();
    scope = page.locator(`#${sub}`);
    await expect(scope).toBeVisible();
  }
  const box = scope.locator('input[type="checkbox"]:not([disabled])').first();
  const id = await box.getAttribute('id');
  await box.locator('xpath=ancestor::label[1]').click();
  await expect(page).toHaveURL(/filter\./);
  await expect.poll(count).not.toBe(before);
  // the filters are re-rendered: find the same value again by its id
  await page.locator(`label[for="${id}"]`).filter({ visible: true }).first().click();
  await expect(page).not.toHaveURL(/filter\.[^=]+=[^&]/); // no filter with a value (empty price fields may stay)
  await expect.poll(count).toBe(before);
});
