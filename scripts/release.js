/**
 * Build the ThemeForest download package.
 *
 *   npm run release            (node scripts/release.js --theme-only: just the theme zip)
 *
 * dist/merci-v<version>/
 *   merci-theme-v<version>.zip   ← the upload-ready Shopify theme (Online Store → Themes → Add theme → Upload zip)
 *   documentation/               ← buyer guide (open documentation/index.html)
 *   licenses/                    ← third-party licences (Bootstrap, Mandali font)
 *   README.txt
 * dist/merci-themeforest-v<version>.zip ← everything above = the ThemeForest "main file"
 * dist/themeforest-upload/              ← every file for the upload form (themeforest/build.js), same layout as
 *                                         Top Market / Occasion: 1-main-file, 2-thumbnail, 3-theme-preview,
 *                                         4-description-images, 5-listing (themeforest/content/), UPLOAD-GUIDE.md
 *
 * Buyers are store owners, not developers: the package holds only what goes into Shopify plus the guide —
 * no source, package.json, webpack or build tooling.
 *
 * Every feature of the demo ships in the theme, including the back-in-stock form, shoppable videos, shop the look
 * and the virtual try-on (Envato: all advertised features must be in the download). Only demo content is left out:
 * the glasses overlays of the demo products (assets/tryon-*.png; buyers set their own in a product metafield).
 * Code marked `demo-only:<name>` … `/demo-only:<name>` (Liquid comment, // or /* … *\/) or a line ending in
 * `// demo-only` is still removed — from the Liquid files and from a copy of common/ that the CSS / JS bundle is
 * built from (TM_SRC). The working tree is never modified. CSS / JS are built readable (not minified).
 *
 * Each step is checked: Shopify Theme Check on the staged theme (errors stop the release) and a scan for any
 * internal note (design files, specs) left in the shipped files, and scripts/dawn-check.js on the staged theme and
 * on the package (no Dawn file, licence, custom element, schema key or theme variable).
 *
 * Requires: Shopify CLI (`shopify`, otherwise `npx @shopify/cli` is used), `tar` (bundled with Windows 10+,
 * macOS and Linux) for the zips (`zip` on macOS / Linux).
 */
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const dawnCheck = require('./dawn-check');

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
// Demo content left out of the package (see header)
const DROP_FILES = [];
const DROP_ASSETS = /^tryon-/; // the demo products' glasses overlays
const DROP_SECTION_TYPES = [];
// Internal notes that must not reach buyers (Envato review: comments about design files)
const LEFTOVER = /design\/|SPEC §|SPEC Appendix|Top ?Market|TopMarket|\.psd\b|Nhóm \d|[Uu]ser 20\d\d-\d\d|demo-only|documentation-addons|customization service/;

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
  run('npm run build', { env: { ...process.env, TM_SRC: src } });

  // 2. Stage the theme
  fs.rmSync(stage, { recursive: true, force: true });
  for (const dir of THEME_DIRS) {
    fs.cpSync(path.join(root, dir), path.join(stage, dir), { recursive: true, filter: (p) => !/\.map$/.test(p) });
  }
  for (const f of DROP_FILES) fs.rmSync(path.join(stage, f), { force: true });
  for (const f of fs.readdirSync(path.join(stage, 'assets'))) if (DROP_ASSETS.test(f)) fs.rmSync(path.join(stage, 'assets', f));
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

  // settings: the style panel ships switched off (the merchant turns it on: Theme settings → Style switcher)
  const dataFile = path.join(stage, 'config/settings_data.json');
  const settingsData = readJson(dataFile);
  const current = typeof settingsData.data.current === 'string'
    ? settingsData.data.presets[settingsData.data.current] : settingsData.data.current;
  current.style_switcher = 'off';
  writeJson(dataFile, settingsData);

  // no internal notes in the shipped files
  const leftovers = [];
  walk(stage, (p) => {
    if (!/\.(liquid|json|js|css)$/.test(p)) return;
    const text = fs.readFileSync(p, 'utf8');
    if (LEFTOVER.test(text)) leftovers.push(`${path.relative(stage, p)}: ${text.match(LEFTOVER)[0]}`);
  });
  if (leftovers.length) throw new Error(`internal notes left in the package:\n  ${leftovers.join('\n  ')}`);

  // no Dawn code: its licence allows distribution through the Shopify Theme Store only (scripts/dawn-check.js)
  failOnDawn([stage]);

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
for (const f of fs.readdirSync(path.join(root, 'licenses'))) fs.copyFileSync(path.join(root, 'licenses', f), path.join(out, 'licenses', f));
const C = require('../themeforest/content.js');
fs.writeFileSync(path.join(out, 'README.txt'), [
  `${name} — Shopify theme v${version} by iPhoenix Themes`,
  '',
  'PACKAGE CONTENTS',
  `  ${slug}-theme-v${version}.zip   The theme. Upload this zip file to Shopify as it is.`,
  '  documentation/              The guide: open documentation/index.html in your browser (works offline).',
  '  licenses/                   Licences of third-party parts (Bootstrap grid, Mandali font).',
  '  README.txt                  This file.',
  '',
  'INSTALLATION',
  '  1. Shopify admin → Online Store → Themes.',
  `  2. Click "Add theme" → "Upload zip file" and choose ${slug}-theme-v${version}.zip.`,
  '     If your computer unzipped it into a folder, zip that folder again so that assets/, config/, layout/,',
  '     locales/, sections/, snippets/ and templates/ are at the top level of the zip, then upload it.',
  '  3. When the upload has finished, click "Customize" to set the theme up, then "Publish".',
  '  4. Follow documentation/index.html → "Set it up like the demo".',
  '',
  'SUPPORT',
  `  Use the Support tab on the item page on ThemeForest (${C.support}).`,
  '',
  'Demo images and videos are not included: the theme shows placeholders until you add your own.',
  '',
].join('\r\n'));

// the guide, licences and read-me name no Dawn file or licence either
failOnDawn([out]);

// 5. Final ThemeForest zip
const finalZip = path.join(dist, `${slug}-themeforest-v${version}.zip`);
zipDir(dist, finalZip, path.basename(out));
console.log(`\n✔ Package ready: ${path.relative(root, finalZip)}`);

// 6. ThemeForest upload folder: main file, thumbnail, theme preview, description, upload guide
run(`node themeforest/build.js "${finalZip}"`);

function failOnDawn(dirs) {
  const found = dawnCheck.scan(dirs);
  if (found.length) throw new Error(`Dawn traces in the package (Dawn code may only ship through the Shopify Theme Store):\n  ${found.map((x) => `${x.file} — ${x.what}: ${x.sample}`).join('\n  ')}`);
  console.log(`✔ Dawn check: ${dirs.map((d) => path.relative(root, d)).join(', ')}`);
}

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
