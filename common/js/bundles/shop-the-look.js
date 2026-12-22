// Entry for assets/shop-the-look.js (webpack). Loaded only on pages that use it, by sections/mc-shop-the-look.liquid.
import Feature from '../modules/mc-shop-the-look.js';

const run = () => Feature.init();
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, { once: true });
else run();
// theme editor: the section was re-rendered
document.addEventListener('shopify:section:load', () => setTimeout(run, 50));
