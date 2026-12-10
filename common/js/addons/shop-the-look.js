// Entry for assets/addon-shop-the-look.js (webpack). Loaded only on pages that use it, by its own section / snippet.
import Addon from '../modules/mc-shop-the-look.js';

const run = () => Addon.init();
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, { once: true });
else run();
// theme editor: the section was re-rendered
document.addEventListener('shopify:section:load', () => setTimeout(run, 50));
