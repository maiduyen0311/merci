// Merci cart: every cart change on the storefront goes through this module (add, line quantity, remove, note),
// and the cart markup on the page is re-rendered from the same request (Section Rendering API).
//
// Markup contract
//   [data-cart-section="<section id>"]  re-rendered after each change (innerHTML replaced by the element with the
//                                        same attribute in the rendered section). Ids: cart-drawer, cart-icon-bubble,
//                                        and the cart page sections (main-cart-items / main-cart-footer → section.id)
//   [data-cart-root]                    gets .is-empty when the cart is empty, .is-busy while a change is running
//   [data-cart-line="<n>"]              a cart line (1-based); .is-busy while that line changes
//   [data-cart-line-qty="<n>"]          quantity input of line n (inside a [data-qty] stepper, see qty.js)
//   [data-cart-remove="<n>"]            removes line n
//   [data-cart-line-error="<n>"]        error text of line n;  [data-cart-errors] error text of the whole cart
//   [data-cart-status]                  polite live region: new total after a change (sections/cart-live-region-text)
//   [data-cart-note]                    textarea saved to the cart note while typing
//   [data-mini-cart]                    the drawer (snippets/cart-drawer.liquid); [data-cart-drawer-toggle] opens it,
//                                        [data-mini-cart-close] closes it
// Events: document 'tm:cart-updated' (detail: { cart } or { items }) after every change.

import { holdFocus, releaseFocus } from './focus.js';

const routes = () => window.routes || {};
const strings = () => window.tmStrings || {};
const MAX_SECTIONS = 5; // Section Rendering API limit per request

const drawerEl = () => document.querySelector('[data-mini-cart]');

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------
function sectionIds(extra = []) {
  const ids = new Set(extra);
  document.querySelectorAll('[data-cart-section]').forEach((el) => ids.add(el.dataset.cartSection));
  if (document.querySelector('[data-cart-status]')) ids.add('cart-live-region-text');
  return [...ids].slice(0, MAX_SECTIONS);
}

function renderSections(sections) {
  if (!sections) return;
  const parser = new DOMParser();
  const focusedId = document.activeElement?.id;
  Object.entries(sections).forEach(([id, html]) => {
    if (!html) return;
    const doc = parser.parseFromString(html, 'text/html');
    if (id === 'cart-live-region-text') {
      const text = doc.body.textContent.trim();
      document.querySelectorAll('[data-cart-status]').forEach((el) => { el.textContent = text; });
      return;
    }
    const fresh = doc.querySelector(`[data-cart-section="${id}"]`);
    if (!fresh) return;
    document.querySelectorAll(`[data-cart-section="${id}"]`).forEach((el) => {
      el.innerHTML = fresh.innerHTML;
      // state classes the section carries on the rendered element (e.g. is-empty) follow along
      ['is-empty'].forEach((c) => el.classList.toggle(c, fresh.classList.contains(c)));
    });
  });
  // keep keyboard users where they were (same line's quantity input)
  if (focusedId) document.getElementById(focusedId)?.focus({ preventScroll: true });
}

function syncCount(count) {
  if (count == null) return;
  const value = String(count);
  document.querySelectorAll('[data-cart-count]').forEach((el) => {
    if (el.textContent.trim() !== value) el.textContent = value;
  });
}

function syncEmpty(count) {
  document.querySelectorAll('[data-cart-root]').forEach((el) => el.classList.toggle('is-empty', count === 0));
}

const announce = (cart) => {
  syncCount(cart?.item_count);
  if (cart) syncEmpty(cart.item_count);
  document.dispatchEvent(new CustomEvent('tm:cart-updated', { detail: cart ? { cart } : {} }));
};

async function postJson(url, body) {
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await resp.json().catch(() => ({}));
  if (!resp.ok || json.status) {
    const error = new Error(json.description || json.message || json.errors || strings().cartError || 'Error');
    error.json = json;
    throw error;
  }
  return json;
}

// ---------------------------------------------------------------------------
// Add (product cards, product page, quick view, shoppable videos, shop the look, try-on)
// ---------------------------------------------------------------------------
// items: [{ id, quantity, properties?, selling_plan? }] or a FormData of a product form
export async function addToCart(items) {
  const drawer = drawerEl();
  const ids = sectionIds(drawer ? ['cart-drawer', 'cart-icon-bubble'] : ['cart-icon-bubble']);
  let json;
  if (items instanceof FormData) {
    items.append('sections', ids.join(','));
    items.append('sections_url', window.location.pathname);
    const resp = await fetch(`${routes().cart_add_url || '/cart/add'}.js`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
      body: items,
    });
    json = await resp.json().catch(() => ({}));
    if (!resp.ok || json.status) throw new Error(json.description || json.message || strings().cartError || 'Error');
  } else {
    json = await postJson(`${routes().cart_add_url || '/cart/add'}.js`, {
      items,
      sections: ids.join(','),
      sections_url: window.location.pathname,
    });
  }
  renderSections(json.sections);
  const count = document.querySelector('[data-cart-section="cart-icon-bubble"] [data-cart-count]')?.textContent;
  if (count != null) syncCount(count.trim());
  document.dispatchEvent(new CustomEvent('tm:cart-updated', { detail: { items: json.items || [json] } }));
  if (drawer) openDrawer();
  else if (window.TmCart?.toast) window.TmCart.toast(strings().addedToCart || 'Added to cart');
  return json;
}

// ---------------------------------------------------------------------------
// Line changes (drawer + cart page)
// ---------------------------------------------------------------------------
const lineEls = (line) => document.querySelectorAll(`[data-cart-line="${line}"]`);

function setBusy(line, busy) {
  document.querySelectorAll('[data-cart-root]').forEach((el) => el.classList.toggle('is-busy', busy));
  lineEls(line).forEach((el) => el.classList.toggle('is-busy', busy));
}

function lineError(line, message) {
  document.querySelectorAll(`[data-cart-line-error="${line}"]`).forEach((el) => { el.textContent = message || ''; });
}

export async function changeLine(line, quantity) {
  setBusy(line, true);
  lineError(line, '');
  document.querySelectorAll('[data-cart-errors]').forEach((el) => { el.textContent = ''; });
  try {
    const cart = await postJson(`${routes().cart_change_url || '/cart/change'}.js`, {
      line: Number(line),
      quantity,
      sections: sectionIds().join(','),
      sections_url: window.location.pathname,
    });
    renderSections(cart.sections);
    announce(cart);
    // Shopify caps the quantity at the stock → say so on that line
    const item = cart.items[line - 1];
    if (quantity > 0 && item && item.quantity < quantity) {
      lineError(line, (strings().quantityError || '').replace('[quantity]', item.quantity));
    }
  } catch (error) {
    // a rejected change leaves the cart as it was: put the input back and show why
    document.querySelectorAll(`[data-cart-line-qty="${line}"]`).forEach((input) => { input.value = input.defaultValue; });
    lineError(line, error.message);
  } finally {
    setBusy(line, false);
  }
}

function validate(input) {
  const value = Number(input.value);
  const min = Number(input.dataset.min || 0);
  const max = input.max ? Number(input.max) : null;
  const step = Number(input.step || 1);
  const s = strings();
  if (value > 0 && value < min) return (s.minError || '').replace('[min]', min);
  if (max != null && value > max) return (s.maxError || '').replace('[max]', max);
  if (step > 1 && value % step !== 0) return (s.stepError || '').replace('[step]', step);
  return '';
}

const timers = new Map();
function onQuantityChange(event) {
  const input = event.target.closest('[data-cart-line-qty]');
  if (!input) return;
  const line = input.dataset.cartLineQty;
  const message = validate(input);
  if (message) {
    lineError(line, message);
    input.value = input.defaultValue;
    return;
  }
  if (Number(input.value) === Number(input.defaultValue)) return;
  clearTimeout(timers.get(line));
  timers.set(line, setTimeout(() => changeLine(line, Number(input.value)), 300));
}

function onRemove(event) {
  const btn = event.target.closest('[data-cart-remove]');
  if (!btn) return;
  event.preventDefault();
  changeLine(btn.dataset.cartRemove, 0);
}

// ---------------------------------------------------------------------------
// Cart note (cart page)
// ---------------------------------------------------------------------------
let noteTimer = 0;
function onNoteInput(event) {
  const note = event.target.closest('[data-cart-note]');
  if (!note) return;
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => {
    postJson(`${routes().cart_update_url || '/cart/update'}.js`, { note: note.value }).catch(() => {});
  }, 400);
}

// ---------------------------------------------------------------------------
// Drawer (desktop: dropdown under the header cart icon · < 992px: side panel)
// ---------------------------------------------------------------------------
const isSidePanel = () => window.matchMedia('(max-width: 991.98px)').matches;

export function placeUnderIcon(el) {
  const icons = [...document.querySelectorAll('[data-cart-icon]')];
  const icon = icons.find((i) => i.getBoundingClientRect().width > 0);
  if (!icon) return;
  const r = icon.getBoundingClientRect();
  const top = Math.max(8, Math.round(r.bottom + 14));
  const right = Math.max(8, Math.round(window.innerWidth - r.right - 16));
  el.style.setProperty('--mini-cart-top', `${top}px`);
  el.style.setProperty('--mini-cart-right', `${right}px`);
  el.style.setProperty('--mini-cart-arrow', `${Math.round(window.innerWidth - (r.left + r.width / 2) - right)}px`);
}

let openedBy = null;

export function openDrawer(trigger = null) {
  const drawer = drawerEl();
  if (!drawer) return false;
  if (trigger) openedBy = trigger;
  const side = isSidePanel();
  if (!side) placeUnderIcon(drawer);
  document.dispatchEvent(new CustomEvent('tm:mini-cart-open', { detail: { drawer } }));
  // next frame: the panel transition starts from the closed state
  requestAnimationFrame(() => {
    drawer.classList.add('active');
    // the side panel locks the page like the menu drawer; the desktop dropdown leaves it scrollable
    if (side) document.body.classList.add('overflow-hidden');
    const panel = drawer.querySelector('.mini-cart__inner') || drawer;
    holdFocus(panel, { returnTo: openedBy || document.activeElement });
  });
  document.querySelectorAll('[data-cart-drawer-toggle]').forEach((t) => t.setAttribute('aria-expanded', 'true'));
  return true;
}

export function closeDrawer() {
  const drawer = drawerEl();
  if (!drawer || !drawer.classList.contains('active')) return;
  drawer.classList.remove('active');
  document.body.classList.remove('overflow-hidden');
  drawer.querySelectorAll('[data-mini-panel]').forEach((p) => { p.hidden = true; });
  document.querySelectorAll('[data-cart-drawer-toggle]').forEach((t) => t.setAttribute('aria-expanded', 'false'));
  releaseFocus();
  openedBy = null;
}

function onClick(event) {
  if (event.target.closest('[data-cart-remove]')) return onRemove(event);
  if (event.target.closest('[data-mini-cart-close]')) return closeDrawer();
  const toggle = event.target.closest('[data-cart-drawer-toggle]');
  if (toggle && drawerEl()) {
    event.preventDefault();
    if (drawerEl().classList.contains('active')) closeDrawer();
    else openDrawer(toggle);
  }
  return undefined;
}

const Cart = {
  init() {
    if (document.documentElement.dataset.cartBound === '1') return;
    document.documentElement.dataset.cartBound = '1';
    document.addEventListener('click', onClick);
    document.addEventListener('change', onQuantityChange);
    document.addEventListener('input', onNoteInput);
    document.addEventListener('keyup', (event) => {
      if (event.key === 'Escape') closeDrawer();
    });
    // follow the sticky header while the page scrolls under the open dropdown
    let raf = 0;
    const follow = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const d = drawerEl();
        if (d?.classList.contains('active') && !isSidePanel()) placeUnderIcon(d);
      });
    };
    window.addEventListener('resize', follow);
    window.addEventListener('scroll', follow, { passive: true });
  },
  addToCart,
  changeLine,
  open: openDrawer,
  close: closeDrawer,
};

export default Cart;
