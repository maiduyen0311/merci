/**
 * Listing copy shared by the ThemeForest description, the intro page (iphoenixthemes.com/themes/merci/) and
 * listing.md. Audience: shop owners comparing themes on ThemeForest.
 *
 * Rule (Envato: the description must match the download, .claude/memory/packaging-scope.md): features under
 * `included` ship in the zip; `customization` items are on the live demo only and are always labelled as a paid
 * service, never shown as included.
 */
const VERSION = require('../config/settings_schema.json').find((g) => g.name === 'theme_info').theme_version;

module.exports = {
  version: VERSION,
  name: 'Merci',
  title: 'Merci — Fashion & Accessories Shopify Theme (OS 2.0)',
  tagline: 'A soft, editorial Shopify theme for fashion and accessories — with the selling tools usually bought as apps already built in.',
  demo: 'https://merci-demo.myshopify.com',
  intro: 'https://iphoenixthemes.com/themes/merci/',
  docs: 'https://iphoenixthemes.com/themes/merci/documentation/',
  support: 'https://iphoenixthemes.com/themes/merci/#support',
  bannerBase: 'https://iphoenixthemes.com/themes/merci/themeforest/',
  // TODO before publishing the intro page: the real support contact and the ThemeForest item URL (known after approval)
  supportContact: 'TODO-support-email-or-form',
  buyUrl: 'https://themeforest.net/user/iphoenixthemes/portfolio',
  tags: ['shopify', 'shopify theme', 'fashion', 'clothing', 'accessories', 'apparel', 'boutique', 'online store 2.0', 'minimal', 'mega menu', 'quick view', 'wishlist', 'pre-order', 'multi language', 'responsive'],
  highlights: [
    ['Sells like it has apps', 'Quick add with size chips, cart recommendations, a 3-step rewards bar, delivery dates with a dispatch countdown, pre-order and Find my size — built into the theme, no monthly app fees.'],
    ['Shopper colour palettes', 'An optional style panel lets your customers switch the store between five colour palettes you choose. Their pick is remembered on every page.'],
    ['Layouts you can switch', 'Two header styles, sidebar left or right or filters in a drawer, three product card styles, two product galleries — plus ready-made layout templates.'],
    ['Built for Online Store 2.0', 'Sections and blocks on every page, app blocks, metafields, Shopify Search & Discovery filters, 31 languages, no jQuery.'],
  ],
  included: [
    ['Design & layout', [
      'Centered or inline header, transparent over the homepage slideshow, sticky',
      'Mega menu: link columns with a featured product and a banner, product rows or image cards',
      'Collection page: sidebar left or right, or filters in a drawer; 1–6 columns; promo tile in the grid',
      'Product cards: Merci (hover box), Classic or Minimal; colour swatches that switch the photo',
      'Product page: Merci or Classic gallery, zoom, swipe, sticky add to cart, size guide',
      'Style panel with 5 colour palettes for shoppers (optional)',
      'Ready-made layout templates: inline header, sidebar left, filter drawer, Classic / Minimal cards, Classic product page',
      '55+ sections to add anywhere: slideshow, video banner, layered banners, parallax, image tiles, lookbook with hotspots, deal of the week, flash deals, brand logos, Instagram strip, testimonials, FAQ, comparison table…',
    ]],
    ['Selling tools', [
      'Quick add on cards: pick a size, add to cart without leaving the page',
      'Quick view, wishlist, compare and recently viewed',
      'Cart drawer with “complete the look” recommendations and quick add',
      'Cart rewards bar with up to three goals (free shipping, % off…)',
      'Estimated delivery dates and same-day dispatch countdown (store time zone, business days)',
      'Pre-order: automatic for sold-out variants that keep selling, or by product tag; ship date from a metafield',
      'Find my size from height and weight, with your own size table',
      'Smart search: recent searches, popular terms and products, search by category, no-result suggestions',
      'Announcement bar with rotating messages and countdown timers',
      'Newsletter popup, cookie consent (Shopify Customer Privacy API), sales / social-proof popup, trust strip',
      'Currency and language selectors; display currency converter for single-currency stores',
      'Mobile bottom navigation bar and back-to-top button',
    ]],
    ['Quality', [
      'Shopify Theme Check: no errors',
      'Accessibility checked against WCAG 2.2 AA (keyboard navigation, focus, labels, contrast)',
      'Smooth page transitions (the product photo flies into the product page) and instant page loads on hover — View Transitions + Speculation Rules',
      'Fast: one CSS and one JS bundle, lazy images with exact sizes, no jQuery',
      '31 storefront languages (English, German and French complete)',
      'Detailed documentation and support',
    ]],
  ],
  customization: [
    ['Back-in-stock “Notify me” form', 'Shoppers leave their email on sold-out variants.'],
    ['Shoppable videos', 'Short vertical videos with products and add to cart.'],
    ['Shop the look', 'A styled photo with hotspots and “add the whole look”.'],
    ['Virtual try-on', 'Shoppers see a lipstick shade on their lips, or a pair of glasses on their face, with the live camera or a photo. Runs on the device; no photo is uploaded.'],
  ],
  imagesNote: 'Demo images are for preview only and are not included in the download.',
};
