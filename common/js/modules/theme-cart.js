// Cart helpers for the customization add-ons (assets/addon-*.js are separate bundles): they use the theme's
// own mini cart through window.TmCart (set in common.js) instead of bundling a second copy of it.
export const addToCart = (...args) => window.TmCart.addToCart(...args);
export const toast = (...args) => window.TmCart.toast(...args);
