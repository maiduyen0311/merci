/**
 * Build the ThemeForest download package.
 *
 *   npm run release            (node scripts/release.js --theme-only: just the theme zip)
 *
 * dist/merci-v<version>/
 *   merci-theme-v<version>.zip   ← the upload-ready Shopify theme (Online Store → Themes → Add theme → Upload zip)
 *   documentation/               ← buyer guide (open documentation/index.html)
 *   licenses/                    ← third-party licences (Bootstrap, Mandali font)
 *   source/                      ← SCSS + JavaScript sources of the assets, with a build set-up
 *   README.txt
 * dist/merci-themeforest-v<version>.zip ← everything above = the ThemeForest "main file"
 * dist/themeforest-upload/              ← every file for the upload form (themeforest/build.js), same layout as
 *                                         Top Market / Occasion: 1-main-file, 2-thumbnail, 3-theme-preview,
 *                                         4-description-images, 5-listing (themeforest/content/), UPLOAD-GUIDE.md
 *
 * Buyers are store owners: the theme zip holds only what goes into Shopify. For developers (Envato: original,
 * readable source) source/ holds the SCSS / JavaScript the assets are built from, with a minimal package.json +
 * webpack.config.js (writeSourceFolder).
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
const LEFTOVER = /design\/|design #|\(design\b|\bDesign:|SPEC §|SPEC Appendix|Top ?Market|TopMarket|\.psd\b|Nhóm \d|[Uu]ser 20\d\d-\d\d|user's request|demo-only|documentation-addons|customization service|\bv1\b(?!\.\d)|add-?ons?\b|merci-addons|ThemeForest buyers|(?<![a-z])scripts\/|(?<![a-z])tests\//i;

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
  writeSourceFolder(path.join(src, 'common'), path.join(out, 'source'));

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

  // no internal notes in the shipped files (theme + source/)
  failOnLeftovers([stage, path.join(out, 'source')]);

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
  `  ${`${slug}-theme-v${version}.zip`.padEnd(28)}The theme. Upload this zip file to Shopify as it is.`,
  '  documentation/              The guide: open documentation/index.html in your browser (works offline).',
  '  licenses/                   Licences of third-party parts: Bootstrap-LICENSE.txt (Bootstrap 5 grid and',
  '                              utilities, MIT) and Mandali-OFL.txt (Mandali font, SIL Open Font License).',
  '  source/                     Original source of the stylesheet and scripts (SCSS + JavaScript) for developers;',
  '                              not needed to use the theme. See source/README.txt.',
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

/**
 * source/ in the download: the original SCSS + JavaScript (the same demo-free copy the assets are built from) and a
 * small build set-up, so a developer can change them and rebuild assets/styles.css, assets/common.js and the
 * separate bundles. Plain configs written here (not the workspace's own scripts, which deploy to the demo store).
 */
function writeSourceFolder(common, dest) {
  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(dest, { recursive: true });
  // images are already in assets/; only the code goes in
  for (const dir of ['js', 'scss']) fs.cpSync(path.join(common, dir), path.join(dest, 'common', dir), { recursive: true });
  const dev = require('../package.json').devDependencies;
  const bundlesCss = fs.readdirSync(path.join(common, 'scss/bundles')).filter((f) => /^[^_].*\.scss$/.test(f))
    .map((f) => `common/scss/bundles/${f}:assets/${f.replace(/\.scss$/, '.css')}`);
  const pkg = {
    name: `${slug}-theme-source`,
    version,
    private: true,
    description: `Source of the ${name} theme stylesheet and scripts. Copy this folder's contents into the unzipped theme folder, then npm install and npm run build.`,
    scripts: {
      build: 'npm run build:css && npm run build:js',
      'build:css': `sass common/scss/styles.scss:assets/styles.css ${bundlesCss.join(' ')} --style=expanded --no-source-map --load-path=node_modules --quiet-deps`,
      'build:js': 'webpack --config webpack.config.js',
      'watch:css': 'npm run build:css -- --watch',
      'watch:js': 'webpack --config webpack.config.js --watch',
    },
    devDependencies: Object.fromEntries(['bootstrap', 'sass', 'webpack', 'webpack-cli'].map((d) => [d, dev[d]])),
  };
  fs.writeFileSync(path.join(dest, 'package.json'), JSON.stringify(pkg, null, 2) + '\n');
  fs.writeFileSync(path.join(dest, 'webpack.config.js'), `// Builds assets/common.js (common/js/common.js) and one script per file in common/js/bundles/
// (assets/<name>.js). Readable output: not minified, module names kept.
const fs = require('fs');
const path = require('path');

const bundles = Object.fromEntries(
  fs.readdirSync(path.join(__dirname, 'common/js/bundles'))
    .filter((f) => f.endsWith('.js'))
    .map((f) => [f.slice(0, -3), './common/js/bundles/' + f]),
);

module.exports = {
  mode: 'production',
  context: __dirname,
  entry: { common: './common/js/common.js', ...bundles },
  output: { path: path.join(__dirname, 'assets'), filename: '[name].js' },
  devtool: false,
  optimization: { minimize: false, concatenateModules: false, moduleIds: 'named', splitChunks: false },
  performance: { hints: false },
};
`);
  fs.writeFileSync(path.join(dest, 'README.txt'), [
    `${name} v${version} — source of the stylesheet and scripts`,
    '',
    'You do not need this folder to use the theme. The theme zip already contains the compiled, readable files:',
    '  assets/styles.css       built from common/scss/styles.scss',
    '  assets/common.js        built from common/js/common.js (+ common/js/modules/)',
    '  assets/<name>.js|css    built from common/js/bundles/<name>.js and common/scss/bundles/<name>.scss',
    '                          (restock-form, try-on, video-reels, shop-the-look: loaded only by their own',
    '                          snippet / section)',
    '',
    'FOLDERS',
    '  common/scss/            SCSS: _tokens.scss (default colours, sizes), _foundation.scss (base styles),',
    '                          section/, header/, footer/, nav/ (one partial per part of the theme),',
    '                          _bootstrap-subset.scss (the Bootstrap 5 grid and utilities the theme uses)',
    '  common/js/              common.js (entry: starts every module), modules/ (one vanilla JavaScript module per',
    '                          feature, each with an idempotent init() that also runs after a theme editor change),',
    '                          bundles/ (entries of the separately loaded scripts)',
    '',
    'REBUILD AFTER A CHANGE (needs Node.js 18 or newer)',
    `  1. Unzip ${slug}-theme-v${version}.zip into a folder (assets/, config/, layout/ … at its top level).`,
    '  2. Copy the contents of this source/ folder into that same folder (common/, package.json, webpack.config.js).',
    '  3. In that folder run:  npm install',
    '                          npm run build        (or npm run watch:css / npm run watch:js while you work)',
    '  4. Upload the changed files in assets/ (Online Store → Themes → … → Edit code → assets), or zip',
    '     assets/ config/ layout/ locales/ sections/ snippets/ templates/ and upload the zip as a new theme.',
    '',
    'Keep a copy of the original theme before you change code. Code changes are not part of item support.',
    '',
  ].join('\r\n'));
  console.log(`✔ source/: ${pkg.scripts.build}`);
}

function failOnLeftovers(dirs) {
  const leftovers = [];
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) continue;
    walk(dir, (p) => {
      if (!/\.(liquid|json|js|css|scss|txt)$/.test(p)) return;
      const text = fs.readFileSync(p, 'utf8');
      const m = text.match(LEFTOVER);
      if (m) leftovers.push(`${path.relative(root, p)}: ${m[0]} — ${text.split(/\r?\n/).find((l) => LEFTOVER.test(l)).trim().slice(0, 120)}`);
    });
  }
  if (leftovers.length) throw new Error(`internal notes left in the package:\n  ${leftovers.join('\n  ')}`);
  console.log(`✔ No internal notes: ${dirs.map((d) => path.relative(root, d)).join(', ')}`);
}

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
