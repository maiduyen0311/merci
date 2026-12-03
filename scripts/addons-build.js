#!/usr/bin/env node
/**
 * Merci customization add-ons: installable packs + the install manual.
 *
 *   npm run build && node scripts/addons-build.js
 *
 * dist/merci-addons-v<version>/
 *   merci-addon-<slug>-v<version>.zip   one per add-on: the theme files it adds (sections/, snippets/, assets/) +
 *                                        README.txt — upload them into a Merci theme (Edit code) and paste one line
 *   documentation/                       the install manual (also: documentation-addons/index.html in the repo,
 *                                        published at https://iphoenixthemes.com/themes/merci/addons/)
 *
 * The add-ons are NOT in the ThemeForest package (scripts/release.js removes them): they are a paid customization
 * service, live on the demo. Audience of the manual: the store owner who bought an add-on (or the developer doing
 * the customization) — comfortable with the Shopify admin, not necessarily with code.
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const VIDEOS = require('../themeforest/videos');

const ROOT = path.join(__dirname, '..');
const VERSION = require('../config/settings_schema.json').find((g) => g.name === 'theme_info').theme_version;
const DEMO = 'https://merci-demo.myshopify.com';
const SUPPORT = 'https://iphoenixthemes.com/themes/merci/#support';
const DOCS_OUT = path.join(ROOT, 'documentation-addons');
const DIST = path.join(ROOT, 'dist', `merci-addons-v${VERSION}`);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const SLOT_FILE = 'snippets/merci-addons.liquid';
const ADDONS = [
  {
    slug: 'restock',
    name: 'Back-in-stock “Notify me” form',
    short: 'Shoppers leave their email on a sold-out size or colour; you get the request (or a tagged customer) and email them when it is back.',
    demo: `${DEMO}/products/ribbed-knit-tank`,
    demoNote: 'pick the crossed-out size XL',
    video: 'addons',
    files: ['snippets/addon-restock.liquid', 'assets/addon-restock.js', 'assets/addon-restock.css'],
    slot: "{%- render 'addon-restock', position: position, product: product, variant: variant, section: section -%}",
    figs: [['restock-form', 'The form appears when a sold-out variant is selected'], ['restock-mobile', 'On a phone']],
    setup: `
      <p>No theme editor setting is needed: the form shows on every product that has at least one sold-out variant (sold-out sizes stay selectable, crossed out).</p>
      <p><b>Texts and mode</b> are at the top of <code>snippets/addon-restock.liquid</code> (Edit code), between the <i>Settings</i> lines — change the words between the quotes and save:</p>
      <ul>
        <li><code>mode</code> — <code>'contact'</code> (default): each request is emailed to your store email with the product, variant, SKU and link, like the contact form.
          <code>'customer'</code>: the shopper is added to <b>Customers</b> with the tags <code>restock</code>, <code>restock-&lt;variant ID&gt;</code> and <code>restock-&lt;product handle&gt;</code> (Shopify subscribes them to email marketing, so the consent note is shown).</li>
        <li><code>subline</code>, <code>placeholder</code>, <code>button_label</code>, <code>success_text</code>, <code>consent_note</code> — the texts shoppers see. The heading uses the product section's <i>Sold-out heading</i> setting.</li>
      </ul>
      <p><b>When stock is back</b>: Shopify cannot email shoppers automatically from a theme. In <i>customer</i> mode, filter <b>Customers</b> by the tag <code>restock-&lt;variant ID&gt;</code> and send them an email with Shopify Email (or your email app). In <i>contact</i> mode, reply to the requests from your inbox.</p>`,
    test: ['Open a product with a sold-out size and select it: the form appears; select an in-stock size: it disappears.', 'Send the form with your email: a green “Thanks!” message shows, and the request arrives in your store inbox (or in Customers).'],
  },
  {
    slug: 'video-reels',
    name: 'Shoppable videos',
    short: 'A row of short vertical videos (like social reels). Shoppers open a video, watch it with sound and add the products shown to the cart.',
    demo: `${DEMO}/#shopify-section-template--23713441349703__reels`,
    demoNote: 'homepage, “Seen on you”',
    video: 'addons',
    files: ['sections/mc-video-reels.liquid', 'assets/addon-video-reels.js', 'assets/addon-video-reels.css'],
    slot: null,
    figs: [['reels-section', 'The section on the homepage'], ['reels-viewer', 'The viewer: video with sound, products and add to cart'], ['reels-mobile', 'On a phone']],
    setup: `
      <ol>
        <li>Upload your videos in <b>Content → Files</b> (portrait 9:16, 5–15 seconds, MP4, ideally under 10 MB each).</li>
        <li>In <b>Online Store → Themes → Customize</b>, open the page (e.g. the homepage), click <b>Add section</b> and choose <b>Shoppable videos</b>.</li>
        <li>Click <b>Add block → Video</b> for each clip (up to 12): choose the video, an optional caption and the <b>Products in the video</b> (the first product shows on the card).</li>
        <li>Section settings: eyebrow, heading, text, videos per row on desktop / mobile, <i>Play videos while they are on screen</i>, button labels and spacing.</li>
      </ol>
      <p>Clips play muted while visible and pause off-screen; visitors who ask their device for reduced motion get still covers until they press play.</p>`,
    test: ['The cards play muted when you scroll to them.', 'Click Shop: the viewer opens with sound, arrows / swipe go to the next video, Escape closes it.', 'Add a product from the viewer: the cart drawer opens with it.'],
  },
  {
    slug: 'shop-the-look',
    name: 'Shop the look',
    short: 'A styled photo with numbered dots on the products; shoppers add one item or the whole look to the cart.',
    demo: `${DEMO}/#shopify-section-template--23713441349703__look`,
    demoNote: 'homepage, “Sunny day edit”',
    video: 'addons',
    files: ['sections/mc-shop-the-look.liquid', 'assets/addon-shop-the-look.js', 'assets/addon-shop-the-look.css'],
    slot: null,
    figs: [['look-section', 'Dots on the photo and the product list with “Add the whole look”'], ['look-mobile', 'On a phone']],
    setup: `
      <ol>
        <li>In <b>Customize</b>, click <b>Add section → Shop the look</b> on any page.</li>
        <li>Choose the <b>Image</b> (a flat lay or a styled photo works best), image position (left / right) and the colours of the panel.</li>
        <li><b>Add block → Hotspot</b> for each product (up to 8): pick the <b>Product</b>, then move the dot with <b>Left (%)</b> and <b>Top (%)</b> until it sits on the item in the preview.</li>
        <li>Texts: eyebrow, heading, text and the <i>Add all</i> button label.</li>
      </ol>`,
    test: ['Hover a dot: its product is highlighted in the list; click it: a small product card opens on the photo.', 'Choose a size in the list and press +: the product is added.', '“Add the whole look” adds every product (in the selected variants) at once.'],
  },
  {
    slug: 'try-on',
    name: 'Virtual try-on (lipstick and glasses)',
    short: 'A “Try it on” button on the product page opens the camera (or a photo): the lipstick shade is painted on the lips, or the glasses are placed on the face — live, on the shopper’s device.',
    demo: `${DEMO}/products/velvet-matte-lipstick`,
    demoNote: `lipstick; glasses: ${DEMO}/products/square-shield-sunglasses`,
    video: 'tryon',
    files: ['snippets/addon-try-on.liquid', 'assets/addon-try-on.js', 'assets/addon-try-on.css'],
    slot: "{%- render 'addon-try-on', position: position, product: product, section: section -%}",
    setupFigs: [['admin-product', 'A pair of glasses with the try-on-glasses tag'], ['admin-metafields', 'Settings → Custom data → Products: the try-on metafield definitions']],
    figs: [['tryon-button', 'The button under the variant picker'], ['tryon-lips', 'Lipstick: shades, intensity, hold to compare'], ['tryon-glasses', 'Glasses on the face'], ['tryon-mobile', 'On a phone']],
    setup: `
      <h4>Lipstick</h4>
      <ul>
        <li>Products whose <b>Type</b> contains <i>Lipstick</i>, or that have the tag <code>try-on-lips</code>, get the button.</li>
        <li>The shade colours come from the <b>Color</b> (or Colour / Shade) option: set a swatch colour on each option value (Products → product → Variants → click the option → the colour circle). Without a swatch the colour name is used (Cherry, Plum, Nude…).</li>
      </ul>
      <h4>Glasses</h4>
      <ol>
        <li>Make a <b>front-view PNG</b> of each frame with a transparent background: the frame seen straight on, temples (arms) removed, about 700–900 px wide, cropped tight to the frame. A product photo taken from the front can be cut out with any background remover.</li>
        <li>Add the tag <code>try-on-glasses</code> to the product.</li>
        <li>Give it the PNG, either way:
          <ul>
            <li><b>Product metafield</b> (recommended): in <b>Settings → Custom data → Products → Add definition</b> create <i>Try-on image</i> — namespace and key <code>custom.try_on_image</code>, type <b>File</b> (images). Then upload the PNG in the product's <i>Metafields</i> box.</li>
            <li>or a <b>theme asset</b>: Edit code → Assets → Add a new asset → upload it named <code>tryon-glasses-&lt;product handle&gt;.png</code> (e.g. <code>tryon-glasses-cat-eye-sunglasses.png</code>).</li>
          </ul></li>
        <li>Optional fine-tuning (two more product metafields, type <b>Decimal</b>): <code>custom.try_on_eye_line</code> — where the pupils are in the PNG, 0 = top edge, 1 = bottom edge (default 0.47); <code>custom.try_on_width</code> — frame width compared with the face width (default 1.0; 1.1 = 10% wider).</li>
      </ol>
      <h4>Good to know</h4>
      <ul>
        <li><b>Privacy</b>: the picture never leaves the shopper's browser — nothing is uploaded or stored. Face tracking uses Google's MediaPipe (Apache-2.0), downloaded from a CDN (about 7 MB) only when a shopper opens the try-on.</li>
        <li>The camera needs HTTPS (every Shopify store has it) and the shopper's permission; without a camera, <i>Use a photo instead</i> works everywhere.</li>
        <li>Works in current Chrome, Edge, Safari (macOS, iPhone, iPad) and Firefox.</li>
      </ul>`,
    test: ['Open a lipstick: the Try it on button shows under the colours; allow the camera: your lips take the shade; switch shades and move the intensity slider.', 'Open a pair of glasses: the frame sits on your eyes and follows your head; adjust the metafields if it sits too high / low or too wide.', '“Add to cart” in the try-on adds the selected shade / product.'],
  },
];

// ---------------------------------------------------------------------------------------------------------
// 1. Packs
const assetsReady = ADDONS.every((a) => a.files.every((f) => fs.existsSync(path.join(ROOT, f))));
if (!assetsReady) {
  console.error('✖ assets/addon-*.js|css missing — run `npm run build` first.');
  process.exit(1);
}
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
const zip = (dir, file) => {
  // Windows' own bsdtar (not Git Bash's GNU tar) writes standard zips
  const tar = path.join(process.env.SystemRoot || 'C:\Windows', 'System32', 'tar.exe');
  if (process.platform === 'win32') execSync(`"${tar}" -a -c -f "${file}" ${fs.readdirSync(dir).map((f) => `"${f}"`).join(' ')}`, { cwd: dir });
  else execSync(`zip -qr "${file}" .`, { cwd: dir });
};
for (const a of ADDONS) {
  const dir = path.join(DIST, `.${a.slug}`);
  for (const f of a.files) {
    fs.mkdirSync(path.join(dir, path.dirname(f)), { recursive: true });
    fs.copyFileSync(path.join(ROOT, f), path.join(dir, f));
  }
  const readme = [
    `Merci add-on — ${a.name} (v${VERSION})`,
    '',
    a.short,
    '',
    'Files (add them to your Merci theme: Online Store → Themes → … → Edit code):',
    ...a.files.map((f) => `  ${f}`),
    '',
    a.slot ? `Then open ${SLOT_FILE} and paste this line at the end:\n  ${a.slot}\n` : 'No line to paste: the section appears under “Add section” in the theme editor.\n',
    'Step-by-step guide with pictures: documentation/index.html (in the add-ons download) or',
    'https://iphoenixthemes.com/themes/merci/addons/',
    '',
    `Support: ${SUPPORT}`,
  ].join('\r\n');
  fs.writeFileSync(path.join(dir, 'README.txt'), readme);
  a.zip = `merci-addon-${a.slug}-v${VERSION}.zip`;
  zip(dir, path.join(DIST, a.zip));
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`✔ ${a.zip}`);
}

// ---------------------------------------------------------------------------------------------------------
// 2. Manual
const IMG = path.join(DOCS_OUT, 'images');
const fig = ([name, caption], cls = '') => (fs.existsSync(path.join(IMG, `${name}.jpg`))
  ? `<figure class="${/mobile/.test(name) ? 'phone' : ''} ${cls}"><a href="images/${name}.jpg" target="_blank" rel="noopener"><img src="images/${name}.jpg" alt="${esc(caption)}" loading="lazy"></a><figcaption>${esc(caption)}</figcaption></figure>` : '');
const figs = (list) => { const f = list.map((x) => fig(x)).filter(Boolean); return f.length ? `<div class="figs${f.length > 1 ? ' many' : ''}">${f.join('')}</div>` : ''; };
const shownVideos = new Set();
const video = (key) => { if (shownVideos.has(key)) return ''; const html = VIDEOS.embed(key); if (html) shownVideos.add(key); return html; };

const fileRows = (a) => a.files.map((f) => {
  const [dir, name] = f.split('/');
  const how = dir === 'assets' ? '<b>Assets → Add a new asset → Upload file</b>' : `<b>${dir === 'sections' ? 'Sections' : 'Snippets'} → Add a new ${dir.slice(0, -1)}</b>, name it <code>${name.replace(/\.liquid$/, '')}</code>, replace the sample code with the file's content, <b>Save</b>`;
  return `<tr><td><code>${f}</code></td><td>${how}</td></tr>`;
}).join('');

const addonHtml = ADDONS.map((a, i) => `
  <section id="${a.slug}">
    <h2><span class="num">${i + 1}</span>${esc(a.name)}</h2>
    <p class="lead">${esc(a.short)}</p>
    <p class="demo">See it live: <a href="${a.demo}" target="_blank" rel="noopener">${a.demo.replace('https://', '')}</a> <span>(${esc(a.demoNote).replace(/(https:\/\/\S+)/, '<a href="$1" target="_blank" rel="noopener">$1</a>')})</span></p>
    ${video(a.video)}
    ${figs(a.figs)}
    <h3>Install</h3>
    <ol class="steps">
      <li>Download <code>${a.zip}</code> and unzip it on your computer.</li>
      <li>In Shopify admin go to <b>Online Store → Themes</b>, click <b>…</b> next to your Merci theme → <b>Edit code</b>. (Tip: install on a <b>duplicate</b> of your live theme first — <b>…</b> → <b>Duplicate</b> — then publish it.)</li>
      <li>Add the files:
        <table class="ref"><thead><tr><th>File</th><th>How</th></tr></thead><tbody>${fileRows(a)}</tbody></table></li>
      ${a.slot ? `<li>Open <code>${SLOT_FILE}</code> and paste this line at the very end, then <b>Save</b>:
        <pre><code>${esc(a.slot)}</code></pre></li>` : '<li>Nothing to paste: the section is now listed under <b>Add section</b> in the theme editor.</li>'}
    </ol>
    <h3>Set up</h3>
    ${a.setup}
    ${figs(a.setupFigs || [])}
    <h3>Check that it works</h3>
    <ul class="checks">${a.test.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
    <h3>Remove</h3>
    <p>${a.slot ? `Delete the line from <code>${SLOT_FILE}</code>, then the files listed above.` : 'Remove the section from your pages in the theme editor, then delete the files listed above.'}</p>
  </section>`).join('');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Merci add-ons — install guide · iPhoenix Themes</title>
<meta name="description" content="How to install the Merci customization add-ons: back-in-stock form, shoppable videos, shop the look and virtual try-on.">
<style>
  :root { --ink: #231e17; --accent: #9c524c; --soft: #f9f1ef; --line: #ece6e3; --muted: #6b6461; }
  * { box-sizing: border-box; }
  body { margin: 0; color: var(--ink); font: 16px/1.65 system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  a { color: var(--accent); }
  code { padding: .1em .35em; border-radius: 4px; background: #f4f0ee; font-size: .9em; }
  pre { overflow-x: auto; margin: .6rem 0; padding: .9rem 1rem; border-radius: 8px; background: #231e17; color: #f9f1ef; }
  pre code { padding: 0; background: none; color: inherit; font-size: .88rem; }
  .top { position: sticky; top: 0; z-index: 5; display: flex; align-items: center; gap: 1rem; padding: .9rem 1.5rem; border-bottom: 1px solid var(--line); background: #fff; }
  .top b { letter-spacing: .18em; font-size: 1.15rem; } .top span { color: var(--muted); } .top a { margin-left: auto; text-decoration: none; }
  .wrap { display: grid; grid-template-columns: 250px minmax(0, 1fr); max-width: 1200px; margin: 0 auto; }
  nav { position: sticky; top: 56px; align-self: start; padding: 1.5rem 1.2rem; border-right: 1px solid var(--line); font-size: .93rem; }
  nav ul { margin: 0 0 1rem; padding: 0; list-style: none; } nav a { display: block; padding: .3rem 0; color: var(--ink); text-decoration: none; } nav a:hover { color: var(--accent); }
  .nav-h { margin: 1rem 0 .3rem; color: var(--accent); font-size: .75rem; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
  main { min-width: 0; padding: 1.5rem 2.5rem 6rem; }
  h1 { margin: .5rem 0 .3rem; font-size: 2.2rem; font-weight: 500; }
  h2 { display: flex; align-items: center; gap: .7rem; margin: 3.5rem 0 .4rem; padding-top: 1.5rem; border-top: 1px solid var(--line); font-size: 1.7rem; font-weight: 500; }
  h2 .num { display: inline-grid; place-items: center; width: 2.2rem; height: 2.2rem; border-radius: 50%; background: var(--accent); color: #fff; font-size: 1.1rem; }
  h3 { margin: 1.8rem 0 .5rem; font-size: 1.2rem; } h4 { margin: 1.2rem 0 .3rem; }
  section { scroll-margin-top: 70px; }
  .lead { color: var(--muted); font-size: 1.08rem; }
  .demo span { color: var(--muted); }
  .callout { padding: .9rem 1.1rem; border-left: 3px solid var(--accent); background: var(--soft); }
  .steps > li { margin-bottom: .7rem; }
  .checks { list-style: none; padding-left: 0; } .checks li { position: relative; padding-left: 1.6rem; } .checks li::before { content: '✓'; position: absolute; left: 0; color: var(--accent); font-weight: 700; }
  table.ref { width: 100%; margin: .6rem 0; border-collapse: collapse; font-size: .92rem; }
  table.ref th, table.ref td { padding: .5rem .6rem; border-bottom: 1px solid var(--line); text-align: left; vertical-align: top; }
  table.ref thead th { color: var(--muted); font-size: .75rem; letter-spacing: .1em; text-transform: uppercase; }
  table.ref td:first-child { white-space: nowrap; }
  .figs { display: grid; gap: 1.4rem; margin: 1.2rem 0; } .figs.many { grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); }
  figure { margin: 0; } figure img { display: block; width: 100%; height: auto; border: 1px solid var(--line); border-radius: 8px; box-shadow: 0 8px 24px rgba(35, 30, 23, .08); }
  figure.phone img { max-width: 260px; margin-inline: auto; }
  figcaption { margin-top: .5rem; color: var(--muted); font-size: .88rem; text-align: center; }
  ${VIDEOS.VIDEO_CSS}
  @media (max-width: 860px) { .wrap { grid-template-columns: 1fr; } nav { position: static; border-right: 0; border-bottom: 1px solid var(--line); } main { padding: 1rem 1.2rem 4rem; } }
</style>
</head>
<body>
<header class="top"><b>MERCI</b><span>add-ons · v${VERSION} · install guide</span><a href="${SUPPORT}">Support</a></header>
<div class="wrap">
  <nav aria-label="Add-ons">
    <p class="nav-h">Start here</p><ul><li><a href="#about">About the add-ons</a></li><li><a href="#before">Before you install</a></li><li><a href="#slot">The add-on slot</a></li></ul>
    <p class="nav-h">Add-ons</p><ul>${ADDONS.map((a) => `<li><a href="#${a.slug}">${esc(a.name)}</a></li>`).join('')}</ul>
    <p class="nav-h">More</p><ul><li><a href="#updates">Theme updates</a></li><li><a href="#help">Help</a></li></ul>
  </nav>
  <main>
    <h1>Merci add-ons — install guide</h1>
    <p class="lead">Four extra features for the Merci Shopify theme, sold as a customization service and shown on the <a href="${DEMO}">live demo</a>. Each one installs in a few minutes from the Shopify admin — no app, no monthly fee.</p>
    <section id="about">
      <h3>About the add-ons</h3>
      <p class="callout">The add-ons are <b>not part of the Merci theme download</b> from ThemeForest. You receive them as a separate download (one zip per add-on) when you order the customization — or we install them for you. Contact us on the <a href="${SUPPORT}">support page</a>.</p>
      <table class="ref"><thead><tr><th>Add-on</th><th>What it does</th><th>Demo</th></tr></thead><tbody>
        ${ADDONS.map((a) => `<tr><td><a href="#${a.slug}"><b>${esc(a.name)}</b></a></td><td>${esc(a.short)}</td><td><a href="${a.demo}" target="_blank" rel="noopener">View</a></td></tr>`).join('')}
      </tbody></table>
    </section>
    <section id="before">
      <h3>Before you install</h3>
      <ul>
        <li>You need the <b>Merci theme ${VERSION} or later</b> (it has the add-on slot <code>${SLOT_FILE}</code>).</li>
        <li>Work on a copy: <b>Online Store → Themes → … → Duplicate</b> your theme, install and test on the copy (<b>Preview</b>), then <b>Publish</b> it.</li>
        <li>Files are added in <b>Online Store → Themes → … → Edit code</b>. Liquid files (<code>.liquid</code>) are created with <i>Add a new section / snippet</i> and their content pasted in; JavaScript and CSS files are uploaded with <i>Add a new asset</i>.</li>
        <li>Developers can upload a pack with Shopify CLI instead: unzip it into the theme folder and run <code>shopify theme push --only sections/* --only snippets/addon-* --only assets/addon-*</code> (plus the slot line).</li>
      </ul>
      ${figs([['admin-code', 'Edit code: the add-on slot snippet and the add-on files']])}
    </section>
    <section id="slot">
      <h3>The add-on slot</h3>
      <p>Merci's product page renders <code>${SLOT_FILE}</code> under the variant picker, above the stock line and at the end of the section. In the theme package this file is empty (it only has a comment). Add-ons that live on the product page ask you to paste one <code>render</code> line into it — the order of the lines does not matter. When every add-on is installed it ends like this:</p>
      <pre><code>${esc(ADDONS.filter((a) => a.slot).map((a) => a.slot).join('\n'))}</code></pre>
      <p>Section add-ons (Shoppable videos, Shop the look) need no line: they appear under <b>Add section</b>.</p>
    </section>
    ${addonHtml}
    <section id="updates">
      <h2>Theme updates</h2>
      <p>A new Merci version arrives as a new theme in your library. Copy the add-on files to it again and paste the lines into its <code>${SLOT_FILE}</code> (that file is empty in every new version), then move your settings over as described in the theme documentation.</p>
    </section>
    <section id="help">
      <h2>Help</h2>
      <p>Stuck, or want us to install an add-on for you? Open a ticket on the <a href="${SUPPORT}">support page</a> with your store URL and the add-on name.</p>
    </section>
  </main>
</div>
</body>
</html>
`;
fs.mkdirSync(DOCS_OUT, { recursive: true });
fs.writeFileSync(path.join(DOCS_OUT, 'index.html'), html);
fs.cpSync(DOCS_OUT, path.join(DIST, 'documentation'), { recursive: true });
console.log(`✔ documentation-addons/index.html — ${ADDONS.length} add-ons, ${fs.readdirSync(IMG).length} images${shownVideos.size ? `, ${shownVideos.size} videos` : ' (no video ids yet: themeforest/videos.js)'}`);
console.log(`✔ ${path.relative(ROOT, DIST)}`);
