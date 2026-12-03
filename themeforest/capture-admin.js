#!/usr/bin/env node
/**
 * Shopify admin / theme editor screenshots for the buyer documentation → documentation/images/admin-*.jpg
 *
 *   node themeforest/admin-login.js            once: log in (profile kept in dist/.admin-profile-chrome, git-ignored)
 *   node themeforest/capture-admin.js          all shots
 *   node themeforest/capture-admin.js admin-colors ...   only these
 *   node themeforest/capture-admin.js --explore <url-path>   list the buttons of a page (to write new shots)
 *
 * Uses a normal Chrome window with its own profile (themeforest/admin-chrome.js); Playwright only attaches to it.
 * Read-only: the script opens pages and panels but never saves. Leaving the editor discards anything unsaved.
 */
const fs = require('fs');
const path = require('path');
const { PROFILE, openChrome, closeChrome } = require('./admin-chrome');

const OUT = path.join(__dirname, '..', 'documentation', 'images');
const ADMIN = 'https://admin.shopify.com/store/merci-demo';
const THEME = '161508261959';
const EDITOR = `${ADMIN}/themes/${THEME}/editor`;
const args = process.argv.slice(2);

const PREVIEW_HIDE = `.cookie-banner, [data-sales-popup], .sales-popup, .social-proof, .newsletter-popup, .tm-style-switcher, .back-to-top,
  .shopify-section:has(.mc-reels), .shopify-section:has(.mc-look), [data-restock] { display: none !important; }`;
const DEMO_ONLY_ROWS = ['Shop the look', 'Shoppable videos'];

/** The theme editor UI lives in an iframe (online-store-web.shopifyapps.com). */
const ed = (page) => page.frames().find((f) => /online-store-web\.shopifyapps\.com\/themes\/\d+\/editor/.test(f.url()));

/** Hide demo-only rows in the section list and popups in the preview (the docs show only what buyers get). */
async function tidy(page) {
  const e = ed(page);
  if (e) await e.evaluate((names) => {
    for (const el of document.querySelectorAll('li, [role="treeitem"]')) {
      const own = [...el.querySelectorAll('*')].find((c) => c.children.length === 0 && names.includes(c.textContent.trim()));
      if (own && !el.querySelector('li')) el.style.display = 'none';
    }
  }, DEMO_ONLY_ROWS).catch(() => {});
  for (const pv of page.frames().filter((f) => /myshopify\.com/.test(f.url()))) await pv.addStyleTag({ content: PREVIEW_HIDE }).catch(() => {});
}

async function editor(page, previewPath = '/') {
  await page.goto(`${EDITOR}?previewPath=${encodeURIComponent(previewPath)}`, { waitUntil: 'domcontentloaded' });
  for (let i = 0; i < 60 && !(ed(page) && await ed(page).getByRole('button', { name: 'Open theme settings panel' }).count().catch(() => 0)); i++) await page.waitForTimeout(1000);
  await page.waitForTimeout(5000);
  await tidy(page);
}

/** Click the first visible button/link in the editor frame whose accessible name (or text) matches. */
async function click(page, name, { role = 'button', text = false } = {}) {
  const f = ed(page) || page.mainFrame();
  const loc = (text ? f.getByText(name) : f.getByRole(role, { name })).filter({ visible: true }).first();
  await loc.click({ timeout: 15000, force: text });
  await page.waitForTimeout(2500);
  if (text) await loc.evaluate((el) => el.scrollIntoView({ block: 'start' })).catch(() => {});
  await tidy(page);
}

/** Expand the block list of a section row in the editor sidebar. */
async function expand(page, sectionName) {
  await ed(page).evaluate((name) => {
    const label = [...document.querySelectorAll('span')].find((s) => s.textContent.trim() === name && s.closest('li'));
    const row = label && label.closest('li');
    const btn = row && row.querySelector('button[aria-label="Open sub items menu"]');
    if (btn) btn.click();
  }, sectionName);
  await page.waitForTimeout(1500);
}

/** Open a section row of the editor sidebar (its primary action); `child` opens its n-th block instead. */
async function row(page, sectionName, child) {
  const ok = await ed(page).evaluate(([name, n]) => {
    const label = [...document.querySelectorAll('span')].find((s) => s.textContent.trim() === name && s.offsetParent);
    let li = label;
    while (li && !(li.querySelector && li.querySelector('button[class*="NavItem__PrimaryAction"]'))) li = li.parentElement;
    if (!li) return false;
    if (n !== undefined && n !== null) li = li.querySelectorAll('li')[n];
    const btn = li && li.querySelector('button[class*="NavItem__PrimaryAction"]');
    if (btn) btn.click();
    return !!btn;
  }, [sectionName, child]);
  if (!ok) throw new Error(`row not found: ${sectionName}`);
  await page.waitForTimeout(3000);
  await tidy(page);
}

/** Scroll the admin page so that a heading (e.g. "Theme template") is visible. */
async function reveal(page, text) {
  const loc = page.getByText(text).first();
  await loc.waitFor({ timeout: 20000 });
  await loc.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(1500);
}

async function themeSettings(page, group) {
  await click(page, 'Open theme settings panel');
  if (group) await click(page, group, { text: true });
}

/** Admin pages outside the editor (Online Store, Products, Content). */
async function admin(page, url, linkText) {
  await page.goto(`${ADMIN}${url}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(8000);
  if (linkText) {
    // follow the link's address (Polaris index rows ignore synthetic clicks on the text)
    const href = await page.evaluate((src) => {
      const re = new RegExp(src.source, src.flags);
      const a = [...document.querySelectorAll('a')].find((x) => re.test(x.textContent.trim()));
      return a && a.href;
    }, { source: linkText.source, flags: linkText.flags });
    if (!href) throw new Error(`link not found: ${linkText}`);
    await page.goto(href, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(8000);
  }
}

const SHOTS = {
  'admin-themes': async (p) => { await admin(p, '/themes'); await p.waitForTimeout(6000); },
  'admin-editor': async (p) => { await editor(p); },
  'admin-add-section': async (p) => { await editor(p); await click(p, 'Add section'); },
  'admin-colors': async (p) => { await editor(p); await themeSettings(p, /^Merci . Colors$/); },
  'admin-style-switcher': async (p) => { await editor(p); await themeSettings(p, /^Style switcher$/); },
  'admin-product-cards': async (p) => { await editor(p, '/collections/all'); await themeSettings(p, /^Product cards$/); },
  'admin-quick-view': async (p) => { await editor(p, '/collections/all'); await themeSettings(p, /^Merci . Quick view$/); },
  'admin-cart': async (p) => { await editor(p); await themeSettings(p, /^Cart$/); },
  'admin-cart-rewards': async (p) => { await editor(p); await themeSettings(p, /^Trust strip$/); },
  'admin-preorder': async (p) => { await editor(p, '/products/camp-collar-shirt'); await themeSettings(p, /^Pre-order$/); },
  'admin-size-finder': async (p) => { await editor(p, '/products/camp-collar-shirt'); await themeSettings(p, /^Size finder$/); },
  'admin-search': async (p) => { await editor(p); await themeSettings(p, /^Search behavior$/); },
  'admin-mobile-bar': async (p) => { await editor(p); await themeSettings(p, /^Mobile bottom bar$/); },
  'admin-header': async (p) => { await editor(p); await row(p, 'Header'); },
  'admin-mega-menu': async (p) => { await editor(p); await expand(p, 'Header'); await row(p, 'Mega menu (menu row) – Cable Knit Cardigan'); },
  'admin-announcement': async (p) => { await editor(p); await click(p, /^Announcement bar$/, { text: true }); },
  'admin-collection-grid': async (p) => { await editor(p, '/collections/all'); await click(p, /^Product grid$/, { text: true }); },
  'admin-product-section': async (p) => { await editor(p, '/products/camp-collar-shirt'); await click(p, /^Product information$/, { text: true }); },
  'admin-templates': async (p) => { await editor(p, '/collections/all'); await click(p, /collection/i); await click(p, /^Collections$/, { text: true }); },
  'admin-navigation': async (p) => { await admin(p, '/menus', /Main menu/); },
  'admin-page-template': async (p) => { await admin(p, '/pages?query=wishlist', /^wishlist$/i); await reveal(p, /Theme template|Template/); },
  'admin-product-template': async (p) => {
    const { product } = await (await fetch('https://merci-demo.myshopify.com/products/camp-collar-shirt.json')).json();
    await admin(p, `/products/${product.id}`); await reveal(p, 'Theme template');
  },
  'admin-theme-content': async (p) => { await admin(p, `/themes/${THEME}/language`); },
  // add-on manual (documentation-addons/images, names starting with addon-)
  'addon-admin-code': async (p) => { await p.goto(`${ADMIN}/themes/${THEME}?key=snippets/merci-addons.liquid`, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(25000); },
  'addon-admin-metafields': async (p) => { await admin(p, '/settings/custom_data/product/metafields'); },
  'addon-admin-product': async (p) => {
    const { product } = await (await fetch('https://merci-demo.myshopify.com/products/square-shield-sunglasses.json')).json();
    await admin(p, `/products/${product.id}`); await reveal(p, /Try-on eye line|Metafields/);
  },
};
const outFor = (name) => (name.startsWith('addon-') ? path.join(__dirname, '..', 'documentation-addons', 'images', name.slice(6)) : path.join(OUT, name));

(async () => {
  if (!fs.existsSync(path.join(PROFILE, 'LOGGED_IN'))) { console.log('✖ Not logged in yet — run node themeforest/admin-login.js'); process.exit(1); }
  fs.mkdirSync(OUT, { recursive: true });
  const { browser, ctx } = await openChrome('about:blank');
  const page = await ctx.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  // "Leave with unsaved changes?": leave (nothing is ever saved by this script)
  page.on('dialog', (d) => d.accept().catch(() => {}));

  if (args[0] === '--explore') {
    const url = args[1] ? (args[1].startsWith('http') ? args[1] : ADMIN + args[1]) : EDITOR;
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(12000);
    for (const step of args.slice(2)) await click(page, new RegExp(step, 'i')).catch((e) => console.log('click failed:', step, e.message.split('\n')[0]));
    const names = await page.evaluate(() => [...document.querySelectorAll('button, a, [role="button"], [role="tab"], [role="treeitem"]')]
      .filter((e) => e.offsetParent).map((e) => `${e.tagName.toLowerCase()}${e.getAttribute('role') ? '[' + e.getAttribute('role') + ']' : ''}: ${(e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 70)}`));
    console.log(names.join('\n'));
    console.log('frames:', page.frames().map((f) => f.url().slice(0, 100)).join('\n  '));
    await page.screenshot({ path: path.join(PROFILE, 'explore.png') });
    console.log('screenshot:', path.join(PROFILE, 'explore.png'));
    await closeChrome(browser);
    return;
  }

  for (const [name, run] of Object.entries(SHOTS)) {
    if (args.length && !args.includes(name)) continue;
    try {
      await run(page);
      await page.screenshot({ path: `${outFor(name)}.jpg`, type: 'jpeg', quality: 82 });
      console.log('✔', name);
    } catch (e) {
      console.log('✖', name, '—', e.message.split('\n')[0]);
      await page.screenshot({ path: path.join(PROFILE, `fail-${name}.png`) }).catch(() => {});
    }
  }
  await closeChrome(browser);
})();
