// Entry for assets/video-reels.js (webpack). Loaded only on pages that use it, by sections/mc-video-reels.liquid.
import Feature from '../modules/mc-video-reels.js';

const run = () => Feature.init();
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, { once: true });
else run();
// theme editor: the section was re-rendered
document.addEventListener('shopify:section:load', () => setTimeout(run, 50));
