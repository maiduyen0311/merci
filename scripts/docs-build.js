#!/usr/bin/env node
/**
 * Buyer documentation → documentation/index.html (one self-contained page, also published at
 * https://iphoenixthemes.com/themes/merci/documentation/).
 *
 *   node scripts/docs-build.js
 *
 * Written for store owners, not developers. The guide chapters are written here (GUIDE); the reference
 * chapters (every Theme setting, every section with its settings and blocks) are generated from the theme's
 * schemas, so they always match the code that ships. The customization add-ons (Notify me, Shoppable videos, Shop
 * the look, Virtual try-on — not in the download) are only listed, as such; their install guide is
 * documentation-addons/ (scripts/addons-build.js). Videos: themeforest/videos.js (YouTube ids).
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'documentation');
const load = (p) => {
  const raw = fs.readFileSync(path.join(ROOT, p), 'utf8').replace(/^﻿/, '');
  return JSON.parse(raw.replace(/^\s*\/\*[\s\S]*?\*\/\s*/, ''));
};
const schema = load('config/settings_schema.json');
const tr = load('locales/en.default.schema.json');
const info = schema.find((g) => g.name === 'theme_info') || {};
const VERSION = info.theme_version || '1.0.0';
const DEMO_ONLY_SECTIONS = ['mc-video-reels', 'mc-shop-the-look']; // customization add-ons (documentation-addons/)
const DEMO_ONLY_SETTINGS = [];
const C = require('../themeforest/content');
const VIDEOS = require('../themeforest/videos');
const DEMO = C.demo;
const ext = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const t = (v) => {
  if (typeof v !== 'string' || !v.startsWith('t:')) return v;
  let cur = tr;
  for (const k of v.slice(2).split('.')) cur = cur && typeof cur === 'object' ? cur[k] : undefined;
  return typeof cur === 'string' ? cur : v.split('.').pop().replace(/_/g, ' ');
};
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const TYPE_LABEL = {
  checkbox: 'On / off', text: 'Text', textarea: 'Text', richtext: 'Rich text', inline_richtext: 'Text', html: 'HTML',
  range: 'Slider', number: 'Number', select: 'Choice', radio: 'Choice', color: 'Colour', color_background: 'Colour / gradient',
  color_scheme: 'Colour scheme', image_picker: 'Image', video: 'Video', video_url: 'Video link', url: 'Link', link_list: 'Menu',
  collection: 'Collection', collection_list: 'Collections', product: 'Product', product_list: 'Products', blog: 'Blog',
  article: 'Blog post', page: 'Page', font_picker: 'Font', text_alignment: 'Alignment', liquid: 'Liquid code', metaobject: 'Metaobject',
};

function settingRows(settings) {
  const rows = [];
  for (const st of settings || []) {
    if (DEMO_ONLY_SETTINGS.includes(st.id)) continue;
    if (st.type === 'header') {
      if (st.content === 'Back-in-stock form') continue;
      rows.push(`<tr class="sub"><th colspan="3">${esc(t(st.content))}${st.info ? `<span>${esc(t(st.info))}</span>` : ''}</th></tr>`);
      continue;
    }
    if (st.type === 'paragraph') { rows.push(`<tr class="note"><td colspan="3">${esc(t(st.content)).replace(/\n/g, '<br>')}</td></tr>`); continue; }
    let def = st.default;
    if (st.type === 'checkbox') def = def ? 'On' : 'Off';
    else if ((st.type === 'select' || st.type === 'radio') && st.options) {
      const opt = st.options.find((o) => o.value === st.default);
      def = [opt ? t(opt.label) : st.default, `<small>Options: ${st.options.map((o) => esc(t(o.label))).join(' · ')}</small>`];
    } else if (st.type === 'range') def = `${st.default ?? ''}${st.unit ? ' ' + st.unit : ''} <small>(${st.min}–${st.max})</small>`;
    const defHtml = Array.isArray(def) ? `${esc(def[0])}<br>${def[1]}` : (st.type === 'range' ? def : esc(typeof def === 'string' && def.length > 80 ? def.slice(0, 80) + '…' : def ?? ''));
    rows.push(`<tr><td><b>${esc(t(st.label) || st.id)}</b>${st.info ? `<div class="info">${esc(t(st.info))}</div>` : ''}</td><td>${TYPE_LABEL[st.type] || esc(st.type)}</td><td>${defHtml}</td></tr>`);
  }
  return rows.length ? `<table class="ref"><thead><tr><th>Setting</th><th>Type</th><th>Default</th></tr></thead><tbody>${rows.join('')}</tbody></table>` : '<p class="muted">No settings.</p>';
}

// ---------------------------------------------------------------------------------------------------------
// Reference: Theme settings
const themeGroups = schema.filter((g) => g.name !== 'theme_info').map((g) => ({ name: t(g.name).replace(/�/g, '–'), settings: g.settings }));
const themeRef = themeGroups.map((g) => `<section class="ref-group" id="ts-${slug(g.name)}"><h3>${esc(g.name)}</h3>${settingRows(g.settings)}</section>`).join('');

// Reference: sections
const sections = [];
for (const file of fs.readdirSync(path.join(ROOT, 'sections')).filter((f) => f.endsWith('.liquid')).sort()) {
  const id = file.slice(0, -7);
  if (DEMO_ONLY_SECTIONS.includes(id)) continue;
  const m = fs.readFileSync(path.join(ROOT, 'sections', file), 'utf8').match(/\{%-?\s*schema\s*-?%\}([\s\S]*?)\{%-?\s*endschema\s*-?%\}/);
  if (!m) continue;
  let s;
  try { s = JSON.parse(m[1]); } catch (e) { continue; }
  const name = t(s.name) || id;
  const where = s.enabled_on?.templates ? `Only on: ${s.enabled_on.templates.join(', ')} pages`
    : s.enabled_on?.groups ? `Can be added to: ${s.enabled_on.groups.join(' / ')} area` : (s.presets ? 'Add from “Add section” on any page' : 'Part of a page template (always there)');
  const blocks = (s.blocks || []).filter((b) => b.type !== '@app' && b.name);
  sections.push({ id, name, where, settings: s.settings, blocks, hasApp: (s.blocks || []).some((b) => b.type === '@app') });
}
sections.sort((a, b) => a.name.localeCompare(b.name));
const sectionRef = sections.map((s) => `
  <details class="ref-section" id="sec-${s.id}">
    <summary><b>${esc(s.name)}</b> <code>${esc(s.id)}</code><span>${esc(s.where)}</span></summary>
    ${settingRows(s.settings)}
    ${s.blocks.map((b) => `<h4>Block: ${esc(t(b.name))}${b.limit ? ` <small>(up to ${b.limit})</small>` : ''}</h4>${settingRows(b.settings)}`).join('')}
    ${s.hasApp ? '<p class="muted">Also accepts app blocks (Add block → Apps).</p>' : ''}
  </details>`).join('');

// ---------------------------------------------------------------------------------------------------------
// Guide (written for store owners)
const GUIDE = [
  ['Getting started', [
    ['welcome', 'Welcome', `
      <p>Thank you for choosing <b>Merci</b> — a fashion &amp; accessories theme for Shopify Online Store 2.0 by iPhoenix Themes.
      Everything in this guide is done in your Shopify admin: no code and no developer needed.</p>
      <ul class="facts">
        <li><b>Version</b> ${VERSION}</li>
        <li><b>Shopify</b> Online Store 2.0 — sections and blocks on every page, app blocks, metafields</li>
        <li><b>Languages</b> 31 storefront languages included (English, German and French complete; others ready to translate)</li>
        <li><b>Browsers</b> latest Chrome, Edge, Firefox, Safari (macOS + iOS), Samsung Internet</li>
      </ul>
      ${VIDEOS.embed('tour')}
      <p>Need help? Open a ticket at <a href="https://iphoenixthemes.com/themes/merci/#support">iphoenixthemes.com/themes/merci/#support</a> — please add your store URL and the item purchase code.</p>`],
    ['overview', 'Features at a glance', `
      <p>Everything below is <b>included in the theme</b>. Click <i>Set up</i> for the guide, or <i>Demo</i> to see it on the live store.</p>
      <table class="ref feat"><thead><tr><th>Feature</th><th>What it does</th><th></th></tr></thead><tbody>
        ${C.features.map((f) => `<tr><td><b>${esc(f.title)}</b></td><td>${esc(f.text)}</td><td class="links"><a href="#${f.doc}">Set up</a> · ${ext(DEMO + f.demo, 'Demo')}</td></tr>`).join('')}
      </tbody></table>
      <h4>Add-ons (customization service, not in the download)</h4>
      <p>The live demo also shows these extras. They are installed separately — see the ${ext(C.addonsManual, 'add-on install guide')} and <a href="#customization">Customization services</a>.</p>
      <table class="ref feat"><tbody>
        ${C.customization.map((a) => `<tr><td><b>${esc(a.title)}</b> <span class="pill">Add-on</span></td><td>${esc(a.text)}</td><td class="links">${ext(C.addonsManual + '#' + a.anchor, 'Guide')} · ${ext(DEMO + a.demo, 'Demo')}</td></tr>`).join('')}
      </tbody></table>`],
    ['package', 'What is in the download', `
      <ul>
        <li><code>merci-theme-v${VERSION}.zip</code> — the theme. Upload this file to Shopify (do not unzip it).</li>
        <li><code>documentation/</code> — this guide.</li>
        <li><code>licenses/</code> — third-party licences (Shopify Dawn, Mandali font).</li>
      </ul>
      <p class="callout">Demo photos and videos are <b>not included</b>. Until you add your own, the theme shows neutral placeholder graphics.</p>`],
    ['install', 'Install the theme', `
      <ol>
        <li>In Shopify admin go to <b>Online Store → Themes</b>.</li>
        <li>In the <b>Theme library</b> click <b>Add theme → Upload zip file</b> and choose <code>merci-theme-v${VERSION}.zip</code>.</li>
        <li>When it has uploaded, click <b>Customize</b> to set it up, then <b>Publish</b> when you are ready.</li>
      </ol>
      <p>Updating later? Upload the new zip the same way: it arrives as a new theme in your library. Your settings stay in the old copy — see <a href="#update">Updating</a>.</p>`],
    ['demo-setup', 'Set it up like the demo', `
      <p>The theme opens with the same page layouts as the <a href="https://merci-demo.myshopify.com">live demo</a>. Fill them with your own content in this order:</p>
      <ol>
        <li><b>Collections</b> (Products → Collections): e.g. New arrival, Trending, Accessories, Shoes, Jeans… The homepage product rows and the collection page sidebar read them.</li>
        <li><b>Menus</b> (Online Store → Navigation): a <i>Main menu</i> (with sub-links for the mega menu), a <i>Footer</i> menu, and optionally a <i>Categories</i> menu for the search category box and the collection sidebar.</li>
        <li><b>Pages</b> (Online Store → Pages): create About, Contact, FAQ, Lookbook, Wishlist and Compare pages and pick the matching template under <b>Theme template</b> (page.about, page.contact, page.faq, page.lookbook, page.wishlist, page.compare).</li>
        <li><b>Theme editor</b>: open each page in Customize and replace the images and texts of the sections. Every section can be moved, hidden or removed.</li>
      </ol>`],
  ]],
  ['Design', [
    ['colours', 'Colours, fonts, logo', `
      <p><b>Theme settings → Merci – Colors</b> holds the brand colours: accent (buttons, badges), soft accent (light panels, NEW badge),
      <i>accent text on light backgrounds</i> (links and prices written in the accent colour — keep it dark enough to read, 4.5:1 on white), price colour and the dark menu bar.
      <b>Merci – Typography</b> and <b>Typography</b> set the fonts; <b>Logo</b> sets the logo and favicon.</p>`],
    ['mega-menu', 'Menus and the mega menu', `
      <p>The header menu is your <b>Main menu</b> (Online Store → Navigation). Nest links under a top-level link to get a dropdown.</p>
      <p>To turn a top-level link into a full-width <b>mega menu</b>: in Customize open the <b>Header</b> section, click <b>Add block → Mega menu (menu row)</b> and type the exact title of the link (e.g. <i>Shop</i>).
      Pick a style: <i>link columns + featured product + banner</i>, <i>links + products from a collection</i>, or <i>image cards</i> (one per sub-link). Each sub-link with its own sub-links becomes a column.</p>`],
    ['style-switcher', 'Style panel (colour palettes for shoppers)', `
      <p>Merci can show a small round button that opens a <b>Style</b> panel. Your shoppers pick a colour palette and the whole store changes colour; their choice is saved in their browser.</p>
      <ol>
        <li>Go to <b>Theme settings → Style switcher</b> and set <b>Show the style panel</b> to <i>Colour palettes for shoppers</i>.</li>
        <li>Palette 1 is always your theme colours. Name palettes 2–5 and pick their accent, soft accent and accent-text colours (leave a name empty to hide that palette).</li>
      </ol>
      <p><i>Theme demo</i> mode also lists links to the layout examples below — handy on a showcase store.</p>`],
    ['layouts', 'Layout options', `
      <p>Most layout choices are settings of the section that draws the page:</p>
      <ul>
        <li><b>Header</b> (Header section): <i>Centered</i> logo with the menu below, <i>Inline</i> logo left with the menu beside it, or <i>Classic</i>; header over the homepage slideshow; sticky header.</li>
        <li><b>Collection page</b> (Product grid section): sidebar left or right, filters in the sidebar or in a drawer, 1–6 columns, image ratio, card style, a promo tile inside the grid.</li>
        <li><b>Product cards</b> (Theme settings → Product cards): Merci, Classic or Minimal card, image fit, badges, quick add.</li>
        <li><b>Product page</b> (Product information section): Merci or Classic gallery layout, thumbnails, sticky add to cart and many blocks.</li>
      </ul>
      <p>The theme also ships <b>ready-made layout templates</b> you can assign or copy:</p>
      <table class="ref two"><thead><tr><th>Template</th><th>What it shows</th></tr></thead><tbody>
        <tr><td><code>index.header-inline</code></td><td>Homepage with the inline header (any template whose name ends in <code>header-inline</code> uses that header)</td></tr>
        <tr><td><code>collection.sidebar-left</code></td><td>Collection page with the sidebar on the left</td></tr>
        <tr><td><code>collection.filter-drawer</code></td><td>No sidebar, filters open in a drawer, 4 columns</td></tr>
        <tr><td><code>collection.card-classic</code></td><td>Classic product cards with square images</td></tr>
        <tr><td><code>collection.card-minimal</code></td><td>Minimal product cards</td></tr>
        <tr><td><code>product.classic</code></td><td>Classic product gallery</td></tr>
      </tbody></table>
      <p>Assign one to a collection or product in its admin page (<b>Theme template</b>), or preview it by adding <code>?view=sidebar-left</code> (etc.) to the page address.</p>`],
  ]],
  ['Selling features', [
    ['quick-add', 'Quick add on product cards', `
      <p>On the Merci card, hovering shows the sizes of the selected colour. Clicking a size selects it (the photo switches to that variant) and the button becomes <i>Add to cart</i>; products with colours only can be added straight away. Sold-out sizes are marked.
      Turn it on or off in <b>Theme settings → Merci – Quick view → Quick add on product cards</b>.</p>`],
    ['quick-view', 'Quick view, wishlist, compare, recently viewed', `
      <ul>
        <li><b>Quick view</b>: a product window from any card (Theme settings → Merci – Quick view).</li>
        <li><b>Wishlist</b> and <b>Compare</b>: heart and arrows on cards and product pages; lists are kept in the shopper's browser. Create pages with the <code>page.wishlist</code> and <code>page.compare</code> templates.</li>
        <li><b>Recently viewed</b>: add the <i>Recently viewed</i> section to the product page (it is there by default).</li>
      </ul>`],
    ['cart-drawer', 'Cart drawer, recommendations and rewards', `
      <p>Adding to cart opens the mini cart. <b>Theme settings → Cart → Show product recommendations</b> lists products from Shopify's recommendations under the cart lines, each with a quick add button.</p>
      <p><b>Cart rewards</b> (Theme settings → Trust strip → Cart rewards) shows a progress bar with up to three goals, e.g. free shipping at $75, 10% off at $150. The bar only <i>shows</i> progress:
      create the matching discounts yourself in <b>Admin → Discounts</b> (automatic discount, minimum purchase amount). Thresholds are entered in cents (7500 = $75).</p>`],
    ['delivery', 'Delivery estimate and dispatch countdown', `
      <p>The product page can show “Order within 3h 20m — ships today” and an estimated delivery date range, calculated in your store's time zone and business days.
      Settings: <b>Product information section → Estimated delivery</b> (fastest / slowest business days, same-day cut-off hour, weekends).</p>`],
    ['preorder', 'Pre-order', `
      <p><b>Theme settings → Pre-order</b>. A variant becomes a pre-order when it is out of stock but <i>Continue selling when out of stock</i> is ticked on the product, or when the product has the tag you choose (default <code>pre-order</code>).
      The button reads PRE-ORDER, a note shows the ship date and the order line gets a <i>Pre-order: ships …</i> property.</p>
      <p>Ship date: create a product metafield <code>custom.preorder_date</code> (type <i>Date</i>) in <b>Settings → Custom data → Products</b> and fill it per product; without it the fallback text is used (e.g. “in 3–4 weeks”).</p>`],
    ['size-finder', 'Find my size', `
      <p>A <i>Find my size</i> button on the product page asks for height, weight and fit and suggests a size. Set it up in <b>Theme settings → Size finder</b>.
      The size table has one line per size: <code>M | 165-172 | 58-66</code> (size | height in cm | weight in kg). The button appears on products whose size option has at least two sizes from the table.</p>`],
    ['search', 'Search suggestions and categories', `
      <p>The search box shows recent searches, popular terms and popular products while empty, live results while typing, and helpful suggestions when nothing matches (<b>Theme settings → Search behavior</b>).
      The category box next to the search field lists the collections of the menu chosen in the Header section (or all collections); results then show only that collection.</p>`],
    ['announcement', 'Announcement bar with countdown', `
      <p>The <i>Announcement bar</i> section (top of the header area) rotates several messages or scrolls them as a ticker. Put <code>[timer]</code> in a message to show a countdown — to a fixed date or every day to a cut-off hour (e.g. “Order within [timer] for same-day dispatch”).</p>`],
    ['popups', 'Newsletter popup, cookie banner, sales popup', `
      <ul>
        <li><b>Newsletter popup</b> (section in the footer area): image, text, delay — counted from the visitor's first scroll or tap, so it never covers a page that is still loading — and how many days to wait after it is closed.</li>
        <li><b>Cookie consent</b> (Theme settings): banner with Accept / Reject / Customise, connected to Shopify's Customer Privacy API.</li>
        <li><b>Sales popup</b> (section) and <b>Social proof popup</b> (Theme settings): “Someone in Paris bought …” messages.</li>
      </ul>`],
    ['transitions', 'Page transitions and instant navigation', `
      <p><b>Theme settings → Animations</b>:</p>
      <ul>
        <li><b>Smooth page transitions</b> — pages cross-fade instead of flashing white, and the photo of the product card the shopper clicked grows into the product page (and back when they press Back). Works in Chrome, Edge and Safari 18.2+; other browsers load pages as usual. Visitors who ask their device for reduced motion get normal page loads.</li>
        <li><b>Instant navigation</b> — when the shopper hovers or presses a link, the next page is loaded in the background so it opens immediately (Chrome, Edge). <i>Prefetch</i> (recommended) downloads the page; <i>Prerender</i> also renders it — the fastest, but it uses more data and may count a page view before the shopper arrives. Cart, checkout and account pages are never preloaded. Add <code>data-no-instant</code> to a link to skip it.</li>
      </ul>
      ${VIDEOS.embed('transitions')}`],
    ['mobile', 'Mobile bottom bar and back to top', `
      <p><b>Theme settings → Mobile bottom bar</b>: Home · Menu · Search · Cart (and optional wishlist / account) fixed at the bottom on phones, hidden while scrolling down.
      <b>Back to top</b>: a round button with a progress ring after the visitor scrolls 800px.</p>`],
    ['currency', 'Currencies and languages', `
      <p>The currency and language selectors list the markets and languages enabled in <b>Settings → Markets</b> and <b>Settings → Languages</b>.
      If your payment provider supports only one currency, turn on <b>Header → Currency converter</b>: prices are shown converted (display only, with a note that checkout is in your store currency).</p>`],
  ]],
  ['Pages', [
    ['homepage', 'Homepage sections', `<p>The demo homepage uses: Merci slideshow, Merci text columns, Merci video banner, Merci products (New arrival / Trending), Merci image tiles, Merci parallax banner, Merci blog posts and Merci image strip (Instagram + brand logos).
      More sections are available under <b>Add section</b> — see the <a href="#ref-sections">section reference</a>.</p>`],
    ['product-page', 'Product page', `<p>The <i>Product information</i> section has blocks you can reorder: title, price, variant picker (buttons, colour swatches, dropdown), quantity, buy buttons, description, size guide, delivery info, share, custom text and app blocks.
      Colour swatches use the swatch colours or images you set on the option values in Shopify (Products → product → Variants → option values), and fall back to the colour name (e.g. Black, Sage).</p>`],
    ['reviews', 'Product reviews', `<p>The <i>Product reviews</i> section shows the rating from Shopify's standard product rating metafields (<code>reviews.rating</code>, <code>reviews.rating_count</code>), which review apps such as Judge.me or Shopify Product Reviews fill in. Add the review app's block to the section for the review list.</p>`],
    ['blog', 'Blog and Lookbook', `<p>Blog pages use the <i>Blog</i> and <i>Blog post</i> sections. The <b>Lookbook</b> template (<code>page.lookbook</code>) shows a large photo with product hotspots and a product list beside it.</p>`],
  ]],
  ['More', [
    ['translations', 'Translations', `<p>Edit any storefront text in <b>Online Store → Themes → … → Edit default theme content</b>. For your own content (products, pages, menus) in other languages use Shopify's free <i>Translate &amp; Adapt</i> app.</p>`],
    ['update', 'Updating the theme', `
      <ol>
        <li>Upload the new zip: it is added as a new, unpublished theme.</li>
        <li>Re-apply your settings: in the old theme <b>Edit code → config/settings_data.json</b> holds all of them — copy it into the new theme, then check the pages in Customize.</li>
        <li>Publish the new theme. Keep the old one for a few days as a backup.</li>
      </ol>`],
    ['faq', 'FAQ', `
      <dl>
        <dt>My homepage shows grey pictures.</dt><dd>These are placeholders: choose your own images in Customize. Demo photos are not included.</dd>
        <dt>The category box in search is empty.</dt><dd>Choose a menu in <b>Header → Category menu (collections)</b>, or create collections — without a menu the box lists your collections.</dd>
        <dt>Cart rewards say I unlocked a discount but checkout does not apply it.</dt><dd>Create the automatic discount in Admin → Discounts with the same minimum amount.</dd>
        <dt>Can I use the theme on several stores?</dt><dd>A Regular licence covers one store (one end product). Buy a licence per store.</dd>
      </dl>`],
    ['customization', 'Customization services and add-ons', `
      <p>The live demo shows four extras that are <b>not included in the theme download</b>. They are available as paid customization work: we send you an add-on pack with a step-by-step install guide, or install it for you.</p>
      <ul>${C.customization.map((a) => `<li><b>${esc(a.title)}</b> — ${esc(a.text)} ${ext(DEMO + a.demo, 'See it on the demo')}</li>`).join('')}</ul>
      <p>Merci is ready for them: the product page has an empty add-on slot (<code>snippets/merci-addons.liquid</code>) where an add-on pack adds one line. Install guide: ${ext(C.addonsManual, C.addonsManual.replace('https://', ''))}. Ask for a quote on the <a href="https://iphoenixthemes.com/themes/merci/#support">support page</a>.</p>`],
    ['credits', 'Credits and changelog', `
      <ul>
        <li>Based on Shopify's Dawn theme — © Shopify Inc., licence in <code>licenses/Dawn-LICENSE.md</code>.</li>
        <li>Mandali font — SIL Open Font License (<code>licenses/Mandali-OFL.txt</code>).</li>
        <li>Icons drawn for this theme.</li>
      </ul>
      <h4>Changelog</h4>
      <p><b>${VERSION}</b> — first release.</p>`],
  ]],
];

// ---------------------------------------------------------------------------------------------------------
// Screenshots per guide topic: documentation/images/fe-*.jpg (storefront, scripts/docs-shots.js) and admin-*.jpg
// (Shopify admin / theme editor, themeforest/capture-admin.js). A missing image is simply left out.
const IMG_DIR = path.join(OUT, 'images');
const FIGS = {
  welcome: [['fe-home', 'The Merci homepage (demo store)']],
  install: [['admin-themes', 'Online Store → Themes: Add theme → Upload zip file'], ['admin-editor', 'Customize opens the theme editor: sections on the left, live preview on the right']],
  'demo-setup': [['admin-add-section', 'Add section: every Merci section is listed here'], ['admin-page-template', 'Pages: choose the Theme template (e.g. page.wishlist)']],
  colours: [['admin-colors', 'Theme settings → Merci – Colors']],
  'mega-menu': [['fe-mega-menu', 'Mega menu on the storefront'], ['admin-navigation', 'Online Store → Navigation: the Main menu with nested links'], ['admin-mega-menu', 'Header section → Mega menu block']],
  'style-switcher': [['fe-style-panel', 'The style panel your shoppers see'], ['admin-style-switcher', 'Theme settings → Style switcher']],
  layouts: [['admin-header', 'Header section: layout and options'], ['admin-collection-grid', 'Collection page → Product grid section: sidebar, filters, columns, card style'],
    ['admin-templates', 'Switch templates from the top bar of the theme editor'], ['admin-product-template', 'Products → product: Theme template'],
    ['fe-header-inline', 'index.header-inline: inline header'], ['fe-collection-left', 'collection.sidebar-left'], ['fe-filter-drawer', 'collection.filter-drawer: filters in a drawer'],
    ['fe-card-classic', 'collection.card-classic'], ['fe-card-minimal', 'collection.card-minimal'], ['fe-product-classic', 'product.classic']],
  'quick-add': [['fe-card-merci', 'Quick add: sizes of the selected colour on hover'], ['admin-product-cards', 'Theme settings → Product cards']],
  'quick-view': [['fe-quick-view', 'Quick view'], ['fe-wishlist', 'Wishlist page'], ['fe-compare', 'Compare page'], ['admin-quick-view', 'Theme settings → Merci – Quick view']],
  'cart-drawer': [['fe-cart', 'Cart drawer with the rewards bar and recommendations'], ['admin-cart', 'Theme settings → Cart'], ['admin-cart-rewards', 'Theme settings → Trust strip → Cart rewards']],
  delivery: [['fe-delivery', 'Estimated delivery and the dispatch countdown'], ['admin-product-section', 'Product information section: blocks and Estimated delivery settings']],
  preorder: [['fe-preorder', 'A pre-order product: button, ship date note'], ['admin-preorder', 'Theme settings → Pre-order']],
  'size-finder': [['fe-size-finder', 'Find my size'], ['admin-size-finder', 'Theme settings → Size finder']],
  search: [['fe-search-empty', 'Search before typing: recent and popular searches, popular products'], ['fe-search', 'Live results while typing'], ['admin-search', 'Theme settings → Search behavior']],
  announcement: [['fe-header', 'Announcement bar above the header'], ['admin-announcement', 'Announcement bar section']],
  popups: [['fe-newsletter', 'Newsletter popup'], ['fe-cookie', 'Cookie consent banner']],
  mobile: [['fe-mobile-home', 'Mobile bottom bar'], ['fe-mobile-menu', 'Mobile menu'], ['admin-mobile-bar', 'Theme settings → Mobile bottom bar']],
  homepage: [['admin-editor', 'Homepage sections in the theme editor']],
  'product-page': [['fe-product', 'Product page (Merci layout)'], ['fe-mobile-product', 'Product page on a phone']],
  blog: [['fe-lookbook', 'Lookbook page with product hotspots']],
  translations: [['admin-theme-content', 'Edit default theme content']],
};
const figure = ([name, caption]) => (fs.existsSync(path.join(IMG_DIR, `${name}.jpg`))
  ? `<figure class="${name.startsWith('fe-mobile') ? 'phone' : ''}"><a href="images/${name}.jpg" target="_blank" rel="noopener"><img src="images/${name}.jpg" alt="${esc(caption)}" loading="lazy"></a><figcaption>${esc(caption)}</figcaption></figure>` : '');
const figures = (id) => {
  const list = (FIGS[id] || []).map(figure).filter(Boolean);
  return list.length ? `<div class="figs${list.length > 1 ? ' many' : ''}">${list.join('')}</div>` : '';
};
const figCount = Object.values(FIGS).flat().filter(([n]) => fs.existsSync(path.join(IMG_DIR, `${n}.jpg`))).length;

const nav = GUIDE.map(([chapter, items]) => `<p class="nav-h">${esc(chapter)}</p><ul>${items.map(([id, title]) => `<li><a href="#${id}">${esc(title)}</a></li>`).join('')}</ul>`).join('')
  + `<p class="nav-h">Reference</p><ul><li><a href="#ref-theme">Theme settings</a></li><li><a href="#ref-sections">Sections</a></li></ul>`;
// "See it live" link per guide topic (themeforest/content.js features + a few pages)
const DEMO_LINKS = Object.fromEntries(C.features.map((f) => [f.doc, f.demo]));
Object.assign(DEMO_LINKS, { welcome: '/', 'demo-setup': '/', layouts: '/collections/all?view=sidebar-left', homepage: '/', 'product-page': '/products/camp-collar-shirt', reviews: '/products/camp-collar-shirt', currency: '/', colours: '/' });
const demoLink = (id) => (DEMO_LINKS[id] ? `<p class="demo-link">${ext(DEMO + DEMO_LINKS[id], 'See it live on the demo →')}</p>` : '');
const body = GUIDE.map(([chapter, items]) => `<h2 class="chapter">${esc(chapter)}</h2>${items.map(([id, title, html]) => `<section id="${id}"><h3>${esc(title)}</h3>${html}${demoLink(id)}${figures(id)}</section>`).join('')}`).join('')
  + `<h2 class="chapter" id="ref-theme">Reference — Theme settings</h2><p>Customize → <b>Theme settings</b> (gear icon). Every group in the order it appears.</p>${themeRef}`
  + `<h2 class="chapter" id="ref-sections">Reference — Sections (${sections.length})</h2><p>Click a section to see its settings and blocks.</p>${sectionRef}`;

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Merci ${VERSION} — Documentation · iPhoenix Themes</title>
<meta name="description" content="How to install, set up and customise the Merci Shopify theme.">
<style>
  :root { --ink: #231e17; --accent: #9c524c; --soft: #f9f1ef; --line: #ece6e3; --muted: #6b6461; }
  * { box-sizing: border-box; }
  body { margin: 0; color: var(--ink); font: 16px/1.65 system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background: #fff; }
  a { color: var(--accent); }
  code { padding: 0.1em 0.35em; border-radius: 4px; background: #f4f0ee; font-size: 0.9em; }
  .top { position: sticky; top: 0; z-index: 5; display: flex; align-items: center; gap: 1rem; padding: 0.9rem 1.5rem; border-bottom: 1px solid var(--line); background: #fff; }
  .top b { letter-spacing: 0.18em; font-size: 1.15rem; }
  .top span { color: var(--muted); }
  .top a { margin-left: auto; text-decoration: none; }
  .wrap { display: grid; grid-template-columns: 270px minmax(0, 1fr); max-width: 1240px; margin: 0 auto; }
  nav { position: sticky; top: 56px; align-self: start; max-height: calc(100vh - 56px); overflow-y: auto; padding: 1.5rem 1.2rem 3rem 1.5rem; border-right: 1px solid var(--line); font-size: 0.93rem; }
  nav ul { margin: 0 0 1rem; padding: 0; list-style: none; }
  nav a { display: block; padding: 0.25rem 0; color: var(--ink); text-decoration: none; }
  nav a:hover { color: var(--accent); }
  .nav-h { margin: 1rem 0 0.3rem; color: var(--accent); font-size: 0.75rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; }
  main { padding: 1.5rem 2.5rem 6rem; min-width: 0; }
  h1 { margin: 0.5rem 0 0.3rem; font-size: 2.2rem; font-weight: 500; }
  .lead { margin-top: 0; color: var(--muted); font-size: 1.1rem; }
  h2.chapter { margin: 3rem 0 0.5rem; padding-top: 1rem; border-top: 1px solid var(--line); color: var(--accent); font-size: 0.85rem; letter-spacing: 0.16em; text-transform: uppercase; }
  h3 { margin: 1.8rem 0 0.5rem; font-size: 1.35rem; font-weight: 600; }
  section { scroll-margin-top: 70px; }
  .callout { padding: 0.9rem 1.1rem; border-left: 3px solid var(--accent); background: var(--soft); }
  .facts { padding-left: 1.1rem; }
  table.ref { width: 100%; margin: 0.6rem 0 1.2rem; border-collapse: collapse; font-size: 0.92rem; }
  table.ref th, table.ref td { padding: 0.5rem 0.6rem; border-bottom: 1px solid var(--line); text-align: left; vertical-align: top; }
  table.ref thead th { color: var(--muted); font-size: 0.75rem; letter-spacing: 0.1em; text-transform: uppercase; }
  table.ref td:nth-child(2) { width: 9rem; color: var(--muted); }
  table.ref td:nth-child(3) { width: 14rem; }
  table.ref.two td:nth-child(2) { width: auto; color: inherit; }
  table.ref.two td:first-child { width: 16rem; }
  tr.sub th { padding-top: 1rem; background: #fbf8f7; font-size: 0.95rem; }
  tr.sub th span, .info { display: block; color: var(--muted); font-size: 0.85rem; font-weight: 400; }
  tr.note td { color: var(--muted); font-size: 0.88rem; }
  small { color: var(--muted); }
  .ref-group h3 { font-size: 1.15rem; }
  details.ref-section { margin: 0.4rem 0; border: 1px solid var(--line); border-radius: 8px; }
  details.ref-section > summary { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.6rem; padding: 0.7rem 1rem; cursor: pointer; }
  details.ref-section > summary span { margin-left: auto; color: var(--muted); font-size: 0.85rem; }
  details.ref-section[open] { padding-bottom: 0.4rem; }
  details.ref-section > :not(summary) { margin-inline: 1rem; }
  dt { margin-top: 0.8rem; font-weight: 600; }
  dd { margin: 0.2rem 0 0; color: var(--muted); }
  .muted { color: var(--muted); }
  .demo-link { margin: .8rem 0 0; font-weight: 600; }
  table.ref.feat td:nth-child(2) { width: auto; color: inherit; } table.ref.feat td:first-child { width: 15rem; } table.ref.feat td.links { width: 8.5rem; white-space: nowrap; }
  .pill { display: inline-block; margin-left: .3rem; padding: 0 .5rem; border-radius: 99px; background: var(--soft); color: var(--accent); font-size: .72rem; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; }
  ${VIDEOS.VIDEO_CSS}
  .figs { display: grid; gap: 1.4rem; margin: 1.2rem 0 0.6rem; }
  .figs.many { grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); }
  figure { margin: 0; }
  figure img { display: block; width: 100%; height: auto; border: 1px solid var(--line); border-radius: 8px; box-shadow: 0 8px 24px rgba(35, 30, 23, 0.08); }
  figure.phone img { max-width: 260px; margin-inline: auto; }
  figcaption { margin-top: 0.5rem; color: var(--muted); font-size: 0.88rem; text-align: center; }
  @media (max-width: 860px) {
    .wrap { grid-template-columns: 1fr; }
    nav { position: static; max-height: none; border-right: 0; border-bottom: 1px solid var(--line); }
    main { padding: 1rem 1.2rem 4rem; }
    table.ref td:nth-child(2), table.ref th:nth-child(2) { display: none; }
  }
</style>
</head>
<body>
<header class="top"><b>MERCI</b><span>Shopify theme · v${VERSION} · documentation</span><a href="https://iphoenixthemes.com/themes/merci/#support">Support</a></header>
<div class="wrap">
  <nav aria-label="Documentation">${nav}</nav>
  <main>
    <h1>Merci documentation</h1>
    <p class="lead">Install, set up and customise your Merci store — step by step.</p>
    ${body}
  </main>
</div>
</body>
</html>
`;

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'index.html'), html);
console.log(`✔ documentation/index.html — ${GUIDE.reduce((n, [, i]) => n + i.length, 0)} guide topics, ${figCount} screenshots, ${themeGroups.length} setting groups, ${sections.length} sections`);
