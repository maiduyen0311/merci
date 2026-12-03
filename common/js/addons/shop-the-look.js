// Merci add-on → assets/addon-shop-the-look.js (webpack). Loaded by the add-on's own Liquid file; not in the theme package.
import Addon from '../modules/mc-shop-the-look.js';

const run = () => Addon.init();
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, { once: true });
else run();
// theme editor: the section was re-rendered
document.addEventListener('shopify:section:load', () => setTimeout(run, 50));
