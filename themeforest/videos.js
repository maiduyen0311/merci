/**
 * Demo videos (themeforest/record-videos.js → dist/videos/*.webm). After uploading a video to YouTube, paste its
 * id (the part after watch?v= or youtu.be/) in `youtube`, then rebuild: node scripts/docs-build.js,
 * node scripts/addons-build.js, node themeforest/build.js. An empty id = the video is simply not shown.
 *
 * `addon: true` = the video shows customization add-ons (never presented as included in the theme).
 * `description` + `tags` = what to paste on YouTube when uploading: `node themeforest/videos.js` prints them all
 * (YouTube settings: Made for kids = No, category Science & Technology, Unlisted or Public).
 */
const C = require('./content');

const LINKS = [`Live demo: ${C.demo}`, `Theme overview: ${C.intro}`, `Documentation: ${C.docs}`, `Support: ${C.support}`].join('\n');
const ADDON_LINKS = [`Live demo: ${C.demo}`, `Add-ons: ${C.addonsManual}`, `Contact: ${C.support}`].join('\n');
const ADDON_NOTE = (it) => `NOT included in the theme download. Contact us to have ${it} added to your store.`;

const VIDEOS = {
  tour: {
    file: 'merci-theme-tour.webm',
    title: 'Merci Shopify theme — quick tour',
    youtube: '',
    description: `A one-minute tour of Merci, a Shopify Online Store 2.0 theme for fashion & accessories stores.

In this video: mega menu with a featured product and banner, 55+ sections, collection page with filters, sort and three card styles, quick add from the card, quick view / wishlist / compare, product page with gallery, swatches, delivery dates and size finder, cart drawer with a rewards bar and recommendations, and the optional colour style panel.

${LINKS}`,
    tags: ['shopify theme', 'shopify 2.0', 'fashion shopify theme', 'online store 2.0', 'ecommerce theme', 'merci theme', 'themeforest', 'shopify store design', 'clothing store theme', 'accessories store'],
  },
  transitions: {
    file: 'merci-page-transitions.webm',
    title: 'Merci — smooth page transitions and instant navigation',
    youtube: '',
    description: `Merci Shopify theme: smooth page transitions and instant navigation.

The product photo flies from the collection into the product page and back, pages cross-fade instead of flashing white, and the next page starts loading while you hover a link. Turn it on or off in Theme settings → Animations. Cart, checkout and account pages are excluded.

${LINKS}`,
    tags: ['shopify theme', 'page transitions', 'view transitions', 'instant navigation', 'shopify speed', 'shopify 2.0', 'merci theme', 'themeforest'],
  },
  tryon: {
    file: 'merci-virtual-try-on.webm',
    title: 'Merci add-on — virtual try-on for lipstick and glasses',
    youtube: '',
    addon: true,
    description: `Virtual try-on for Shopify — a customization add-on for the Merci theme.

Shoppers see a lipstick shade on their own face (live camera, switch shades, adjust intensity, hold to compare) or try glasses that follow the eyes and the face width. No camera? They can use a photo instead. Everything runs on the device — the picture never leaves the browser. Add the shade to the cart straight from the try-on.

Note: this is a customization service, ${ADDON_NOTE('it')}

${ADDON_LINKS}

Portraits: Pexels (free licence).`,
    tags: ['virtual try-on', 'shopify try on', 'lipstick try on', 'glasses try on', 'AR shopify', 'shopify customization', 'beauty store shopify', 'merci theme'],
  },
  addons: {
    file: 'merci-addons.webm',
    title: 'Merci add-ons — shoppable videos, shop the look, back-in-stock form',
    youtube: '',
    addon: true,
    description: `Customization add-ons for the Merci Shopify theme:

• Shoppable videos — short vertical clips with the products in them; watch, pick a variant and add to cart.
• Shop the look — hotspots on a styled photo, plus "Add the whole look" in one click.
• Back-in-stock form — shoppers ask to be notified when a size or colour is sold out.

Note: these are a customization service, ${ADDON_NOTE('them')}

${ADDON_LINKS}

Video clips: Pexels (free licence).`,
    tags: ['shoppable video shopify', 'shop the look', 'back in stock', 'notify me shopify', 'shopify customization', 'shopify add-on', 'merci theme'],
  },
};

/** Responsive YouTube embed (privacy-enhanced domain), or '' while the id is empty. */
const embed = (key, { caption = true } = {}) => {
  const v = VIDEOS[key];
  if (!v || !v.youtube) return '';
  return `<figure class="video"><div class="video__frame"><iframe src="https://www.youtube-nocookie.com/embed/${v.youtube}?rel=0" title="${v.title}" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe></div>${caption ? `<figcaption>${v.title}</figcaption>` : ''}</figure>`;
};
const watchUrl = (key) => (VIDEOS[key] && VIDEOS[key].youtube ? `https://www.youtube.com/watch?v=${VIDEOS[key].youtube}` : '');
const VIDEO_CSS = `.video { margin: 1.2rem 0; } .video__frame { position: relative; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 10px; background: #000; }
  .video__frame iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
  .video figcaption { margin-top: .5rem; color: #6b6461; font-size: .88rem; text-align: center; }`;

module.exports = VIDEOS;
module.exports.embed = embed;
module.exports.watchUrl = watchUrl;
module.exports.VIDEO_CSS = VIDEO_CSS;

// node themeforest/videos.js [key …] → the YouTube upload details (file, title, description, tags)
if (require.main === module) {
  const keys = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(VIDEOS).filter((k) => VIDEOS[k].file);
  for (const k of keys) {
    const v = VIDEOS[k];
    console.log(`${'='.repeat(80)}
[${k}] dist/videos/${v.file}${v.youtube ? `  (youtube: ${v.youtube})` : ''}

TITLE
${v.title}

DESCRIPTION
${v.description}

TAGS
${v.tags.join(', ')}
`);
  }
}
