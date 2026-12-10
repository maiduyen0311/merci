const { merge } = require('webpack-merge');
const common = require('./webpack.common.js');

// Production bundle stays readable: Envato asks for readable code in the download, so assets/common.js and
// assets/addon-*.js are not minified (Shopify serves them gzip/brotli-compressed anyway).
module.exports = merge(common, {
  mode: 'production',
  devtool: false,
  optimization: {
    minimize: false,
    concatenateModules: false,
    moduleIds: 'named',
  },
});
