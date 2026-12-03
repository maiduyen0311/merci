// Merci add-on → assets/addon-try-on.js (webpack). Loaded by the add-on's own Liquid file; not in the theme package.
import Addon from '../modules/try-on.js';

const run = () => Addon.init();
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, { once: true });
else run();
// theme editor: the section was re-rendered
document.addEventListener('shopify:section:load', () => setTimeout(run, 50));
