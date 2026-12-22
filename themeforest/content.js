/**
 * Listing copy shared by the ThemeForest description, the intro page (iphoenixthemes.com/themes/merci/) and
 * listing.md. Audience: shop owners comparing themes on ThemeForest.
 *
 * Rule (Envato: the description must match the download, .claude/memory/packaging-scope.md): every feature listed
 * here ships in the theme zip. No paid services outside Envato; support goes through the item's Support tab.
 */
const VERSION = require('../config/settings_schema.json').find((g) => g.name === 'theme_info').theme_version;

// Envato item id (Author dashboard → the item). Envato redirects any slug to the right one, the id is what counts.
const ITEM_ID = '66240187';
const ITEM_URL = `https://themeforest.net/item/merci-shopify-theme/${ITEM_ID}`;
// The item page is public only once the item is approved: until then the Buy buttons of the intro page go to the
// author profile. Set ITEM_LIVE = true after approval and rebuild (intro + docs).
const ITEM_LIVE = false;

module.exports = {
  version: VERSION,
  name: 'Merci',
  // Envato title format: "BrandName | Item Classification" (no niche words, no feature lists)
  title: 'Merci | Shopify Theme',
  tagline: 'A soft, editorial Shopify theme for fashion and accessories — with the selling tools usually bought as apps already built in.',
  demo: 'https://merci-demo.myshopify.com',
  intro: 'https://iphoenixthemes.com/themes/merci/',
  docs: 'https://iphoenixthemes.com/themes/merci/documentation/',
  // Support = the Support tab of the item on ThemeForest (Envato policy); theme_support_url in config/settings_schema.json
  support: `${ITEM_URL}/support`,
  itemUrl: ITEM_URL,
  bannerBase: 'https://iphoenixthemes.com/themes/merci/themeforest/',
  supportContact: `${ITEM_URL}/support`,
  buyUrl: ITEM_LIVE ? ITEM_URL : 'https://themeforest.net/user/i-phoenix',
  tags: ['shopify', 'shopify theme', 'fashion', 'clothing', 'accessories', 'apparel', 'boutique', 'online store 2.0', 'minimal', 'mega menu', 'quick view', 'wishlist', 'pre-order', 'multi language', 'responsive'],
  highlights: [
    ['Sells like it has apps', 'Quick add with size chips, cart recommendations, a 3-step rewards bar, delivery dates with a dispatch countdown, pre-order, Find my size, a back-in-stock form and virtual try-on — built into the theme, no monthly app fees.'],
    ['Shopper colour palettes', 'An optional style panel lets your customers switch the store between five colour palettes you choose. Their pick is remembered on every page.'],
    ['Layouts you can switch', 'Two header styles, sidebar left or right or filters in a drawer, three product card styles, two product galleries — plus ready-made layout templates.'],
    ['Built for Online Store 2.0', 'Sections and blocks on every page, app blocks, metafields, Shopify Search & Discovery filters, English / German / French storefront text, no jQuery.'],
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
      'Shoppable videos: short vertical clips with the products in them, quick add from the video',
      'Shop the look: a photo with product dots, quick add per item and “add the whole look”',
      '55+ sections to add anywhere: slideshow, video banner, layered banners, parallax, image tiles, lookbook with hotspots, deal of the week, flash deals, brand logos, Instagram strip, testimonials, FAQ, comparison table…',
    ]],
    ['Selling tools', [
      'Quick add on cards: pick a size, add to cart without leaving the page',
      'Quick view, wishlist, compare and recently viewed',
      'Cart drawer with “complete the look” recommendations and quick add',
      'Cart rewards bar with up to three goals (free shipping, % off…)',
      'Estimated delivery dates and same-day dispatch countdown (store time zone, business days)',
      'Pre-order: automatic for sold-out variants that keep selling, or by product tag; ship date from a metafield',
      'Back-in-stock “Notify me” form on sold-out sizes and colours (requests come to your inbox or your Customers list)',
      'Virtual try-on for lipstick and glasses with the camera or a photo — runs in the browser, nothing is uploaded',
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
      'Storefront text in English, German and French; add any other language in the theme editor',
      'Detailed documentation and support',
    ]],
  ],
  // Included features with a picture (documentation/images), where to see them on the demo and the guide topic
  // (documentation/index.html#<doc>). Used by the documentation overview, the intro page and the description.
  features: [
    { title: 'Quick add on product cards', text: 'Pick a size on hover — the photo follows the colour — and add to cart without leaving the grid.', img: 'fe-card-merci', demo: '/collections/all', doc: 'quick-add' },
    { title: 'Cart drawer with rewards', text: 'A three-step rewards bar (free shipping, % off) and “complete the look” products with quick add.', img: 'fe-cart', demo: '/products/camp-collar-shirt', doc: 'cart-drawer' },
    { title: 'Delivery dates & dispatch countdown', text: '“Order within 3h 20m — ships today” and a delivery date range, in your time zone and business days.', img: 'fe-delivery', demo: '/products/camp-collar-shirt', doc: 'delivery' },
    { title: 'Pre-order', text: 'Sold-out variants that keep selling become pre-orders, with a ship date note on the page and in the order.', img: 'fe-preorder', demo: '/products/chunky-knit-beanie', doc: 'preorder' },
    { title: 'Find my size', text: 'Height, weight and fit in, a size out — from your own size table.', img: 'fe-size-finder', demo: '/products/camp-collar-shirt', doc: 'size-finder' },
    { title: 'Smart search', text: 'Recent and popular searches, live results, a category filter and suggestions when nothing matches.', img: 'fe-search', demo: '/search?q=dress', doc: 'search' },
    { title: 'Mega menu', text: 'Link columns with a featured product and a banner, product rows or image cards.', img: 'fe-mega-menu', demo: '/', doc: 'mega-menu' },
    { title: 'Quick view, wishlist, compare', text: 'A product window from any card, plus wishlist and compare pages kept on the shopper’s device.', img: 'fe-quick-view', demo: '/collections/all', doc: 'quick-view' },
    { title: 'Style panel with 5 palettes', text: 'Shoppers switch the whole store between colour palettes you choose (optional).', img: 'fe-style-panel', demo: '/', doc: 'style-switcher' },
    { title: 'Layouts you can switch', text: 'Two headers, sidebar left / right or a filter drawer, three card styles, two product galleries.', img: 'fe-filter-drawer', demo: '/collections/all?view=filter-drawer', doc: 'layouts' },
    { title: 'Smooth page transitions', text: 'The product photo flies into the product page, pages cross-fade, and the next page loads while you hover.', img: 'fe-collection', demo: '/collections/all', doc: 'transitions', video: 'transitions' },
    { title: 'Announcement bar with countdown', text: 'Rotating messages or a ticker, with a live countdown to a date or a daily cut-off.', img: 'fe-header', demo: '/', doc: 'announcement' },
    { title: 'Lookbook with hotspots', text: 'A large photo with product dots and the product list beside it (page template).', img: 'fe-lookbook', demo: '/pages/lookbook', doc: 'blog' },
    { title: 'Popups and cookie consent', text: 'Newsletter popup, Customer Privacy cookie banner, sales and social-proof popups.', img: 'fe-newsletter', demo: '/', doc: 'popups' },
    { title: 'Mobile bottom bar', text: 'Home · Menu · Search · Cart at the bottom of the screen, sticky add to cart, swipe galleries.', img: 'fe-mobile-home', demo: '/', doc: 'mobile' },
    { title: 'Back-in-stock “Notify me” form', text: 'Shoppers leave their email on a sold-out size or colour; you get the request and email them when it is back.', img: 'fe-restock', demo: '/products/ribbed-knit-tank', doc: 'restock' },
    { title: 'Shoppable videos', text: 'Short vertical videos with the products in them; shoppers watch with sound and add to cart from the video.', img: 'fe-reels', demo: '/', doc: 'video-reels' },
    { title: 'Shop the look', text: 'A styled photo with dots on each product, a quick add per item and “add the whole look”.', img: 'fe-look', demo: '/', doc: 'shop-the-look' },
    { title: 'Virtual try-on', text: 'Shoppers see a lipstick shade on their lips, or a pair of glasses on their face, with the live camera or a photo. Runs on the device; no photo is uploaded.', img: 'fe-tryon', demo: '/products/square-shield-sunglasses', doc: 'try-on', video: 'tryon' },
  ],
  imagesNote: 'Demo images are for preview only and are not included in the download.',
};
