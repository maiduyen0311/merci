// Merci add-on → assets/addon-video-reels.js (webpack). Loaded by the add-on's own Liquid file; not in the theme package.
import Addon from '../modules/mc-video-reels.js';

const run = () => Addon.init();
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, { once: true });
else run();
// theme editor: the section was re-rendered
document.addEventListener('shopify:section:load', () => setTimeout(run, 50));
