#!/usr/bin/env node
/**
 * Dawn check: the theme must not contain code taken from Shopify's Dawn theme.
 *
 * Dawn's licence only allows distributing Dawn-derived themes through the Shopify Theme Store ("All other uses of the
 * Software are strictly prohibited"), so a theme sold on ThemeForest must be own code. A ThemeForest reviewer rejected
 * Merci 1.0.0 for global.js / pubsub.js / the Dawn web components and the bundled Dawn licence (Dec 2026).
 *
 *   node scripts/dawn-check.js                    scan the theme folders of this repo (npm run check:dawn)
 *   node scripts/dawn-check.js <dir> [<dir>…]     scan other folders (release: the staged theme, then the package)
 *   node scripts/dawn-check.js --ref <dawnDir>    also report files whose meaningful lines are ≥ 50 % Dawn
 *                                                 (a Dawn copy for comparison only, e.g. `shopify theme pull` of a
 *                                                 Dawn theme into a scratch folder — never into the repo)
 *   DAWN_REF=<dawnDir> works like --ref.
 *
 * Fails (exit 1) on: a file named like a Dawn asset, a Dawn licence file, Dawn's JS plumbing (pubsub, constants,
 * custom element classes / tags), Dawn schema translation keys ("t:sections.…") and Dawn's theme CSS variables, or the
 * word "Dawn" in a shipped file. The overlap report (--ref) only warns: generic lines (CSS properties, Liquid loops,
 * form field names) are shared by every Shopify theme, so a share is a pointer to read the file, not proof.
 *
 * Used by scripts/release.js; run it alone before a release or after porting code into a new theme.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const THEME_DIRS = ['assets', 'config', 'layout', 'locales', 'sections', 'snippets', 'templates', 'blocks'];

// File names of Dawn 16 assets (names only). A theme of ours never needs these exact names.
const DAWN_ASSETS = new Set(`animations.js base.css cart.js cart-disclosure-modal.js cart-disclosure-tooltip.js cart-drawer.js
cart-notification.js collage.css collapsible-content.css component-accordion.css component-article-card.css component-card.css
component-cart.css component-cart-drawer.css component-cart-items.css component-cart-notification.css component-collection-hero.css
component-complementary-products.css component-deferred-media.css component-disclosures.css component-discounts.css
component-facets.css component-image-with-text.css component-list-menu.css component-list-payment.css component-list-social.css
component-localization-form.css component-mega-menu.css component-menu-drawer.css component-modal-video.css
component-model-viewer-ui.css component-newsletter.css component-pagination.css component-pickup-availability.css
component-predictive-search.css component-price.css component-product-model.css component-product-variant-picker.css
component-progress-bar.css component-rating.css component-search.css component-show-more.css component-slider.css
component-slideshow.css component-swatch.css component-swatch-input.css component-totals.css component-volume-pricing.css
constants.js customer.js details-disclosure.js details-modal.js disclosures.js facets.js global.js localization-form.js magnify.js
main-search.js mask-blobs.css media-gallery.js newsletter-section.css password-modal.js pickup-availability.js predictive-search.js
price-per-item.js product-form.js product-info.js product-modal.js product-model.js pubsub.js quantity-popover.css
quantity-popover.js quick-add.css quick-add.js quick-add-bulk.js quick-order-list.css quick-order-list.js recipient-form.js
search-form.js section-blog-post.css section-collection-list.css section-contact-form.css section-email-signup-banner.css
section-featured-blog.css section-featured-product.css section-footer.css section-image-banner.css section-main-blog.css
section-main-page.css section-main-product.css section-multicolumn.css section-password.css section-related-products.css
section-rich-text.css share.js show-more.js standard-actions-override.js template-collection.css template-giftcard.css
theme-editor.js video-section.css`.split(/\s+/));

const ELEMENTS = 'cart-drawer|cart-drawer-items|cart-items|cart-notification|cart-remove-button|product-form|product-info|'
  + 'predictive-search|facet-filters-form|facet-remove|localization-form|quantity-input|quantity-popover|details-modal|'
  + 'details-disclosure|media-gallery|variant-selects|slider-component|slideshow-component|deferred-media|modal-dialog|'
  + 'modal-opener|menu-drawer|header-drawer|sticky-header|show-more-button|quick-add-modal|quick-add-bulk|'
  + 'quick-order-list|pickup-availability|share-button|recipient-form|product-modal|password-modal|price-per-item|'
  + 'bulk-add|cart-note|search-form|main-search|product-recommendations|volume-pricing';

const MARKERS = [
  ['Dawn licence file', { file: /(LICENSE|LICENCE)[-_.]?DAWN|DAWN[-_.]?(LICENSE|LICENCE)/i }],
  ['Dawn pub/sub or constants', /\bPUB_SUB_EVENTS\b|\bON_CHANGE_DEBOUNCE_TIMER\b|\bHTMLUpdateUtility\b|\bSectionId\.(parse|getIdForSection)/],
  ['Dawn custom element', new RegExp(`<(${ELEMENTS})[\\s>]|customElements\\.define\\(\\s*['"](${ELEMENTS})['"]`)],
  ['Dawn schema translation key', /"t:(sections|settings_schema|names|options|info|content|actions)\./],
  ['Dawn theme CSS variable', /--(buttons-border-width|inputs-radius|card-corner-radius|media-shadow-opacity|popup-corner-radius|drawer-shadow-opacity|badge-corner-radius|variant-pills-|product-card-|collection-card-|blog-card-|text-boxes-)/],
  ['the word "Dawn"', /\bDawn\b/],
];

const TEXT = /\.(liquid|json|js|css|scss|md|txt|html)$/i;
const walk = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)])) : []);

/** Every Dawn trace in the given folders → [{ file, what, sample }] (empty = clean). */
function scan(dirs) {
  const found = [];
  for (const dir of dirs) {
    for (const file of walk(dir)) {
      const rel = path.relative(root, file).split(path.sep).join('/');
      const base = path.basename(file);
      if (path.basename(path.dirname(file)) === 'assets' && DAWN_ASSETS.has(base)) found.push({ file: rel, what: 'file named like a Dawn asset', sample: base });
      for (const [what, re] of MARKERS) if (re.file && re.file.test(base)) found.push({ file: rel, what, sample: base });
      if (!TEXT.test(file) || /\.map$/.test(file)) continue;
      const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
      for (const [what, re] of MARKERS) {
        if (re.file) continue;
        const i = lines.findIndex((l) => re.test(l));
        if (i >= 0) found.push({ file: `${rel}:${i + 1}`, what, sample: lines[i].trim().slice(0, 100) });
      }
    }
  }
  return found;
}

/** Share of meaningful lines per file that also occur in a Dawn copy → files at ≥ 50 % (warning only). */
function overlap(dirs, dawnDir) {
  const norm = (l) => l.trim().replace(/\s+/g, ' ');
  const keep = (l) => l.length >= 18 && !/^[{}()[\];,<>/\\%\-'"`|*#.:=]+$/.test(l);
  const dawn = new Set();
  for (const f of walk(dawnDir)) if (TEXT.test(f)) for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/)) { const n = norm(l); if (keep(n)) dawn.add(n); }
  const rows = [];
  for (const dir of dirs) {
    for (const f of walk(dir)) {
      if (!TEXT.test(f) || /assets[\\/](common\.js|styles\.css)$/.test(f)) continue;
      const lines = fs.readFileSync(f, 'utf8').split(/\r?\n/).map(norm).filter(keep);
      if (lines.length < 20) continue;
      const hit = lines.filter((l) => dawn.has(l)).length;
      const pct = Math.round((100 * hit) / lines.length);
      if (pct >= 50) rows.push({ file: path.relative(root, f).split(path.sep).join('/'), pct, hit, total: lines.length });
    }
  }
  return rows.sort((a, b) => b.pct - a.pct);
}

module.exports = { scan, overlap };

if (require.main === module) {
  const args = process.argv.slice(2);
  const refAt = args.indexOf('--ref');
  const ref = refAt >= 0 ? args.splice(refAt, 2)[1] : process.env.DAWN_REF;
  const dirs = args.length ? args.map((d) => path.resolve(d)) : [...THEME_DIRS.map((d) => path.join(root, d)), path.join(root, 'licenses')];
  const found = scan(dirs);
  if (ref) {
    const rows = overlap(dirs, path.resolve(ref));
    console.log(rows.length ? `⚠ files with ≥ 50 % of their lines also in Dawn (read them):\n${rows.map((r) => `  ${r.pct}%  ${r.file} (${r.hit}/${r.total})`).join('\n')}` : '✔ no file shares ≥ 50 % of its lines with Dawn');
  }
  if (found.length) {
    console.error(`✖ Dawn traces (Dawn code may only ship through the Shopify Theme Store):\n${found.map((f) => `  ${f.file} — ${f.what}: ${f.sample}`).join('\n')}`);
    process.exit(1);
  }
  console.log('✔ Dawn check: no Dawn files, licence, plumbing, schema keys or theme variables');
}
