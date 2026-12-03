/**
 * Build the ThemeForest download package.
 *
 *   npm run release            (node scripts/release.js --theme-only: just the theme zip)
 *
 * dist/merci-v<version>/
 *   merci-theme-v<version>.zip   ← the upload-ready Shopify theme (Online Store → Themes → Add theme → Upload zip)
 *   documentation/               ← buyer guide (open documentation/index.html)
 *   licenses/                    ← third-party licences (Dawn, Mandali font)
 *   README.txt
 * dist/merci-themeforest-v<version>.zip ← everything above = the ThemeForest "main file"
 * dist/themeforest-upload/              ← every file for the upload form (themeforest/build.js): main file,
 *                                         thumbnail, theme preview zip, description, UPLOAD-GUIDE.md
 *
 * Buyers are store owners, not developers: the package holds only what goes into Shopify plus the guide —
 * no source, package.json, webpack or build tooling.
 *
 * Demo-only features are cut out of the shipped theme (user 2026-11-26, .claude/memory/packaging-scope.md):
 *   - "Notify me" back-in-stock form (snippets/restock-form.liquid + code between demo-only:restock markers)
 *   - Shoppable videos (sections/mc-video-reels.liquid) and Shop the look (sections/mc-shop-the-look.liquid)
 *   - Virtual try-on, lipstick + glasses (snippets/try-on.liquid, common/js/modules/try-on.js, assets/tryon-*.png,
 *     demo-only:try-on blocks)
 * Markers: a block between `demo-only:<name>` and `/demo-only:<name>` lines (Liquid comment, // or /* … *\/)
 * and single lines ending in `// demo-only` are removed — from the Liquid files and from a copy of common/
 * that the CSS / JS bundle is built from (TM_SRC). The working tree is never modified.
 *
 * Each step is checked: Shopify Theme Check on the staged theme (errors stop the release) and a scan for any
 * leftover reference to the removed features.
 *
 * Requires: Shopify CLI (`shopify`, otherwise `npx @shopify/cli` is used), `tar` (bundled with Windows 10+,
 * macOS and Linux) for the zips (`zip` on macOS / Linux).
 */
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const run = (cmd, opts = {}) => execSync(cmd, { cwd: root, stdio: 'inherit', ...opts });
const works = (cmd) => {
  try { execSync(cmd, { cwd: root, stdio: 'ignore' }); return true; } catch (_) { return false; }
};
// Global Shopify CLI when installed, otherwise a one-off npx copy (nothing added to package.json)
const shopify = works('shopify version') ? 'shopify' : 'npx -y @shopify/cli@latest';

const readJson = (file) => {
  const raw = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const m = raw.match(/^\s*\/\*[\s\S]*?\*\/\s*/);
  return { head: m ? m[0] : '', data: JSON.parse(m ? raw.slice(m[0].length) : raw) };
};
const writeJson = (file, { head, data }) => fs.writeFileSync(file, head + JSON.stringify(data, null, 2) + '\n');

const schema = readJson(path.join(root, 'config/settings_schema.json')).data;
const info = schema.find((g) => g.name === 'theme_info') || {};
const version = info.theme_version || require('../package.json').version;
const slug = 'merci';
const name = info.theme_name || 'Merci';

const THEME_DIRS = ['assets', 'config', 'layout', 'locales', 'sections', 'snippets', 'templates'];
// Demo-only pieces (see header)
const DROP_FILES = [
  'sections/mc-video-reels.liquid',
  'sections/mc-shop-the-look.liquid',
  'snippets/restock-form.liquid',
  'snippets/try-on.liquid', // virtual try-on, lipstick + glasses (demo-only, customization service)
];
const DROP_SECTION_TYPES = ['mc-video-reels', 'mc-shop-the-look'];
const DROP_PRODUCT_SETTINGS = ['show_restock_form', 'restock_mode', 'restock_consent', 'notify_me_sub', 'notify_me_placeholder', 'notify_me_label', 'notify_me_success'];
const DROP_LOCALE_KEYS = /^restock_/; // templates.contact.form.restock_* (the contact-form fields of the restock form)
const LEFTOVER = /restock-form|mc-video-reels|mc-shop-the-look|McVideoReels|McShopTheLook|data-restock|show_restock_form|try-on|tryon-|TryOn|mediapipe/;

/** Remove demo-only blocks / lines from a text file. */
function stripDemoOnly(text) {
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const out = [];
  let skip = null;
  for (const line of text.split(/\r?\n/)) {
    if (skip) {
      if (line.includes(`/demo-only:${skip}`)) skip = null;
      continue;
    }
    const open = line.match(/(^|[^/])demo-only:([a-z0-9-]+)/);
    if (open) { skip = open[2]; continue; }
    if (/\/\/ demo-only\b(?!:)/.test(line)) continue;
    out.push(line);
  }
  if (skip) throw new Error(`unclosed demo-only:${skip} block`);
  return out.join(eol);
}
const walk = (dir, fn) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, fn);
    else fn(p);
  }
};

const dist = path.join(root, 'dist');
const out = path.join(dist, `${slug}-v${version}`);
const src = path.join(dist, '.src');
const stage = path.join(dist, `.theme-${slug}`);
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

console.log(`\n▶ Building ${name} v${version}\n`);

try {
  // 1. CSS / JS bundle from a copy of common/ without the demo-only code
  fs.rmSync(src, { recursive: true, force: true });
  fs.cpSync(path.join(root, 'common'), path.join(src, 'common'), { recursive: true });
  walk(path.join(src, 'common'), (p) => {
    if (/\.(js|scss)$/.test(p)) fs.writeFileSync(p, stripDemoOnly(fs.readFileSync(p, 'utf8')));
  });
  for (const f of ['common/js/modules/mc-video-reels.js', 'common/js/modules/mc-shop-the-look.js', 'common/js/modules/try-on.js',
    'common/scss/section/_mc-video-reels.scss', 'common/scss/section/_mc-shop-the-look.scss', 'common/scss/section/_try-on.scss']) {
    fs.rmSync(path.join(src, f), { force: true });
  }
  run('npm run build', { env: { ...process.env, TM_SRC: src } });

  // 2. Stage the theme
  fs.rmSync(stage, { recursive: true, force: true });
  for (const dir of THEME_DIRS) {
    fs.cpSync(path.join(root, dir), path.join(stage, dir), { recursive: true, filter: (p) => !/\.map$/.test(p) });
  }
  for (const f of DROP_FILES) fs.rmSync(path.join(stage, f), { force: true });
  // try-on glasses overlays (demo-only)
  for (const f of fs.readdirSync(path.join(stage, 'assets'))) if (/^tryon-/.test(f)) fs.rmSync(path.join(stage, 'assets', f));
  walk(stage, (p) => {
    if (p.endsWith('.liquid')) fs.writeFileSync(p, stripDemoOnly(fs.readFileSync(p, 'utf8')));
  });

  // templates: no demo-only sections (and no stale `order` entries)
  for (const file of fs.readdirSync(path.join(stage, 'templates')).filter((f) => f.endsWith('.json'))) {
    const p = path.join(stage, 'templates', file);
    const tpl = readJson(p);
    const drop = Object.keys(tpl.data.sections || {}).filter((k) => DROP_SECTION_TYPES.includes(tpl.data.sections[k].type));
    if (!drop.length) continue;
    drop.forEach((k) => delete tpl.data.sections[k]);
    tpl.data.order = (tpl.data.order || []).filter((k) => !drop.includes(k));
    writeJson(p, tpl);
  }

  // main-product: the back-in-stock settings, and sold-out values are disabled again (no form to show)
  const pdp = path.join(stage, 'sections/main-product.liquid');
  let liquid = fs.readFileSync(pdp, 'utf8');
  liquid = liquid.replace('{% unless value_available or section.settings.show_restock_form %}', '{% unless value_available %}');
  liquid = liquid.replace(/\{% schema %\}([\s\S]*?)\{% endschema %\}/, (all, json) => {
    const s = JSON.parse(json);
    s.settings = s.settings.filter((st) => !DROP_PRODUCT_SETTINGS.includes(st.id) && st.content !== 'Back-in-stock form');
    return `{% schema %}\n${JSON.stringify(s, null, 2)}\n{% endschema %}`;
  });
  fs.writeFileSync(pdp, liquid);

  // locales: the restock contact-form keys
  for (const file of fs.readdirSync(path.join(stage, 'locales'))) {
    if (file.includes('.schema.')) continue;
    const p = path.join(stage, 'locales', file);
    const loc = readJson(p);
    const prune = (o) => {
      for (const k of Object.keys(o)) {
        if (DROP_LOCALE_KEYS.test(k)) delete o[k];
        else if (o[k] && typeof o[k] === 'object') prune(o[k]);
      }
    };
    prune(loc.data);
    writeJson(p, loc);
  }

  // settings: the style panel ships switched off (the merchant turns it on: Theme settings → Style switcher)
  const dataFile = path.join(stage, 'config/settings_data.json');
  const settingsData = readJson(dataFile);
  const current = typeof settingsData.data.current === 'string'
    ? settingsData.data.presets[settingsData.data.current] : settingsData.data.current;
  current.style_switcher = 'off';
  writeJson(dataFile, settingsData);

  // nothing may still point at the removed features
  const leftovers = [];
  walk(stage, (p) => {
    if (!/\.(liquid|json|js|css)$/.test(p)) return;
    const text = fs.readFileSync(p, 'utf8');
    if (LEFTOVER.test(text)) leftovers.push(`${path.relative(stage, p)}: ${text.match(LEFTOVER)[0]}`);
  });
  if (leftovers.length) throw new Error(`demo-only code left in the package:\n  ${leftovers.join('\n  ')}`);

  // 3. Validate the exact files that ship, then package
  run(`${shopify} theme check --path "${stage}" --fail-level error`);
  const seen = (dir) => new Set(fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.zip')) : []);
  const beforeRoot = seen(root);
  const beforeStage = seen(stage);
  run(`${shopify} theme package --path "${stage}"`);
  const fresh = (dir, before) => [...seen(dir)].filter((f) => !before.has(f)).map((f) => path.join(dir, f));
  const created = [...fresh(root, beforeRoot), ...fresh(stage, beforeStage)][0];
  if (!created) throw new Error('shopify theme package did not create a zip');
  fs.renameSync(created, path.join(out, `${slug}-theme-v${version}.zip`));
  console.log(`✔ ${name}: ${slug}-theme-v${version}.zip`);
} finally {
  fs.rmSync(stage, { recursive: true, force: true });
  fs.rmSync(src, { recursive: true, force: true });
  // the working tree's assets go back to the full (demo) build
  run('npm run build');
}

// `--theme-only`: stop after the theme zip (check the packaging without docs / ThemeForest files)
if (process.argv.includes('--theme-only')) process.exit(0);

// 4. Documentation (rebuilt from the schemas; screenshots: scripts/docs-shots.js + themeforest/capture-admin.js), licences, read-me
run('node scripts/docs-build.js');
fs.cpSync(path.join(root, 'documentation'), path.join(out, 'documentation'), { recursive: true });
fs.mkdirSync(path.join(out, 'licenses'), { recursive: true });
fs.copyFileSync(path.join(root, 'LICENSE-DAWN.md'), path.join(out, 'licenses', 'Dawn-LICENSE.md'));
for (const f of fs.readdirSync(path.join(root, 'licenses'))) fs.copyFileSync(path.join(root, 'licenses', f), path.join(out, 'licenses', f));
fs.writeFileSync(path.join(out, 'README.txt'), [
  `${name} — Shopify theme v${version} by iPhoenix Themes`,
  '',
  `1. Install: Shopify admin → Online Store → Themes → Add theme → Upload zip file → ${slug}-theme-v${version}.zip`,
  '2. Set up: open documentation/index.html (also online: https://iphoenixthemes.com/themes/merci/documentation/)',
  '3. Support: https://iphoenixthemes.com/themes/merci/#support',
  '',
  'Demo images are not included: the theme shows placeholders until you add your own images.',
  '',
].join('\r\n'));

// 5. Final ThemeForest zip
const finalZip = path.join(dist, `${slug}-themeforest-v${version}.zip`);
zipDir(dist, finalZip, path.basename(out));
console.log(`\n✔ Package ready: ${path.relative(root, finalZip)}`);

// 6. ThemeForest upload folder: main file, thumbnail, theme preview, description, upload guide
run(`node themeforest/build.js "${finalZip}"`);

/** Zip the folder `entry` (a name inside `cwd`) into `dest`. */
function zipDir(cwd, dest, entry) {
  fs.rmSync(dest, { force: true });
  if (process.platform === 'win32') {
    // Windows' own bsdtar writes standard zips with "/" separators. PowerShell 5.1
    // Compress-Archive writes "\" separators, which breaks the folders on macOS / Linux.
    const tar = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe');
    run(`"${tar}" -a -c -f "${dest}" "${entry}"`, { cwd });
  } else {
    run(`zip -rq "${dest}" "${entry}"`, { cwd });
  }
  if (!fs.existsSync(dest)) throw new Error(`Zip was not created: ${dest}`);
}
