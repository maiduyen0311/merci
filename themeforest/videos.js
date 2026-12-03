/**
 * Demo videos (themeforest/record-videos.js → dist/videos/*.webm). After uploading a video to YouTube, paste its
 * id (the part after watch?v= or youtu.be/) in `youtube`, then rebuild: node scripts/docs-build.js,
 * node scripts/addons-build.js, node themeforest/build.js. An empty id = the video is simply not shown.
 *
 * `addon: true` = the video shows customization add-ons (never presented as included in the theme).
 */
const VIDEOS = {
  tour: { file: 'merci-theme-tour.webm', title: 'Merci Shopify theme — quick tour', youtube: '' },
  transitions: { file: 'merci-page-transitions.webm', title: 'Merci — smooth page transitions and instant navigation', youtube: '' },
  tryon: { file: 'merci-virtual-try-on.webm', title: 'Merci add-on — virtual try-on for lipstick and glasses', youtube: '', addon: true },
  addons: { file: 'merci-addons.webm', title: 'Merci add-ons — shoppable videos, shop the look, back-in-stock form', youtube: '', addon: true },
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
