const path = require('path');

// Theme JavaScript bundle: common/js/common.js (+ modules) → assets/common.js.
// Vanilla ES modules only — styles are compiled separately by scripts/sass-build.js.

// TM_SRC: build from another copy of the sources (scripts/release.js builds from a copy without the
// demo-only code); the bundle is still written to ./assets.
const src = process.env.TM_SRC ? path.resolve(process.env.TM_SRC) : __dirname;

// Customization add-ons: common/js/addons/<name>.js → assets/addon-<name>.js, loaded by the add-on's own
// section / snippet (not in the theme package: scripts/release.js removes them, scripts/addons-build.js packs them)
const fs = require('fs');
const addonDir = path.join(src, 'common/js/addons');
const addons = fs.existsSync(addonDir)
  ? Object.fromEntries(fs.readdirSync(addonDir).filter((f) => f.endsWith('.js')).map((f) => [`addon-${f.slice(0, -3)}`, path.join(addonDir, f)]))
  : {};

module.exports = {
  entry: {
    common: path.join(src, 'common/js/common.js'),
    ...addons,
  },
  output: {
    path: path.join(__dirname, 'assets'),
    filename: '[name].js',
  },
  optimization: {
    splitChunks: false,
  },
  performance: {
    hints: false,
  },
};
