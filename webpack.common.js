const path = require('path');

// Theme JavaScript bundle: common/js/common.js (+ modules) → assets/common.js.
// Vanilla ES modules only — styles are compiled separately by scripts/sass-build.js.

// TM_SRC: build from another copy of the sources (scripts/release.js builds from a copy without the
// demo-only code); the bundle is still written to ./assets.
const src = process.env.TM_SRC ? path.resolve(process.env.TM_SRC) : __dirname;

// Separate bundles: common/js/bundles/<name>.js → assets/<name>.js, loaded by the feature's own
// section / snippet (part of the theme package, like every other asset)
const fs = require('fs');
const bundleDir = path.join(src, 'common/js/bundles');
const bundles = fs.existsSync(bundleDir)
  ? Object.fromEntries(fs.readdirSync(bundleDir).filter((f) => f.endsWith('.js')).map((f) => [f.slice(0, -3), path.join(bundleDir, f)]))
  : {};

module.exports = {
  // module names in the readable bundle read "./common/js/modules/…" (the source path), whichever copy is built
  context: src,
  entry: {
    common: path.join(src, 'common/js/common.js'),
    ...bundles,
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
