// Entry for assets/try-on.js (webpack). Loaded only on pages that use it, by snippets/try-on.liquid.
import Feature from '../modules/try-on.js';

const run = () => Feature.init();
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, { once: true });
else run();
// theme editor: the section was re-rendered
document.addEventListener('shopify:section:load', () => setTimeout(run, 50));
