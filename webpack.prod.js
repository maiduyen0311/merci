const { merge } = require('webpack-merge');
const common = require('./webpack.common.js');

// Production bundle stays readable: Envato asks for readable code in the download, so assets/common.js and
// the separate bundles (assets/restock-form.js, try-on.js, video-reels.js, shop-the-look.js) are not minified (Shopify serves them gzip/brotli-compressed anyway).
module.exports = merge(common, {
  mode: 'production',
  devtool: false,
  optimization: {
    minimize: false,
    concatenateModules: false,
    moduleIds: 'named',
  },
});
