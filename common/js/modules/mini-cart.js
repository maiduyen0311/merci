// Mini cart tools — snippets/cart-drawer.liquid (the drawer itself, adding and changing lines: cart.js).
//   • tool panels: order note (saved to cart.note), shipping estimate,
//     coupon code (kept in localStorage, applied at checkout via /discount/<code>)
//   • gift wrap "ADD"
//   • toast(message) — short status message, used when there is no drawer to open
//
// Everything is event-delegated, so it keeps working after the drawer HTML is re-rendered.

import { fillProvinces, preselectCountry, estimateShippingHtml } from './cart-page.js';
import { addToCart } from './cart.js';

const COUPON_KEY = 'tm_coupon';
const drawer = () => document.querySelector('[data-mini-cart]');

const readCoupon = () => {
  try { return localStorage.getItem(COUPON_KEY) || ''; } catch (_) { return ''; }
};
const writeCoupon = (code) => {
  try {
    if (code) localStorage.setItem(COUPON_KEY, code);
    else localStorage.removeItem(COUPON_KEY);
  } catch (_) { /* storage blocked */ }
};

export function toast(message) {
  let el = document.getElementById('TmToast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'TmToast';
    el.className = 'tm-toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add('is-visible');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('is-visible'), 2400);
}

// ---------------------------------------------------------------------------
// Coupon chip
// ---------------------------------------------------------------------------
function refreshCoupon(root = drawer()) {
  if (!root) return;
  const code = readCoupon();
  const chip = root.querySelector('[data-mini-coupon-chip]');
  if (chip) {
    chip.hidden = !code;
    const out = chip.querySelector('[data-mini-coupon-code]');
    if (out) out.textContent = code;
  }
  const input = root.querySelector('[data-mini-coupon]');
  if (input && !input.value) input.value = code;
  root.querySelector('[data-mini-panel-open="coupon"]')?.classList.toggle('has-value', !!code);
}

// ---------------------------------------------------------------------------
// Panels + actions (delegated)
// ---------------------------------------------------------------------------
function openPanel(root, name) {
  root.querySelectorAll('[data-mini-panel]').forEach((p) => { p.hidden = p.dataset.miniPanel !== name; });
  const panel = root.querySelector(`[data-mini-panel="${name}"]`);
  if (!panel) return;
  if (name === 'shipping') {
    const country = panel.querySelector('[data-mini-country]');
    const province = panel.querySelector('[data-mini-province]');
    if (country && province && !province.options.length) {
      preselectCountry(country);
      fillProvinces(country, province);
    }
  }
  if (name === 'coupon') refreshCoupon(root);
  panel.querySelector('textarea, input, select')?.focus({ preventScroll: true });
}

async function onClick(event) {
  const t = event.target.closest(
    '[data-mini-panel-open],[data-mini-panel-close],[data-mini-note-save],[data-mini-estimate],[data-mini-coupon-save],[data-mini-coupon-remove],[data-mini-gift],[data-mini-checkout]'
  );
  if (!t) return;
  const root = t.closest('[data-mini-cart]');
  if (!root) return;

  if (t.matches('[data-mini-panel-open]')) return openPanel(root, t.dataset.miniPanelOpen);

  if (t.matches('[data-mini-panel-close]')) {
    t.closest('[data-mini-panel]').hidden = true;
    return undefined;
  }

  if (t.matches('[data-mini-note-save]')) {
    const note = root.querySelector('[data-mini-note]')?.value || '';
    t.disabled = true;
    try {
      await fetch(`${window.routes?.cart_update_url || '/cart/update'}.js`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ note }),
      });
      root.querySelector('[data-mini-panel-open="note"]')?.classList.toggle('has-value', !!note.trim());
      t.closest('[data-mini-panel]').hidden = true;
    } finally {
      t.disabled = false;
    }
    return undefined;
  }

  if (t.matches('[data-mini-estimate]')) {
    const panel = t.closest('[data-mini-panel]');
    const out = panel.querySelector('[data-mini-rates]');
    out.textContent = '…';
    out.innerHTML = await estimateShippingHtml(
      panel.querySelector('[data-mini-country]'),
      panel.querySelector('[data-mini-province]'),
      panel.querySelector('[data-mini-zip]')
    );
    return undefined;
  }

  if (t.matches('[data-mini-coupon-save]')) {
    writeCoupon((root.querySelector('[data-mini-coupon]')?.value || '').trim());
    refreshCoupon(root);
    t.closest('[data-mini-panel]').hidden = true;
    return undefined;
  }

  if (t.matches('[data-mini-coupon-remove]')) {
    writeCoupon('');
    const input = root.querySelector('[data-mini-coupon]');
    if (input) input.value = '';
    refreshCoupon(root);
    return undefined;
  }

  if (t.matches('[data-mini-gift]')) {
    t.disabled = true;
    try {
      await addToCart([{ id: Number(t.dataset.miniGift), quantity: 1 }]);
    } catch (e) {
      toast(e.message);
      t.disabled = false;
    }
    return undefined;
  }

  if (t.matches('[data-mini-checkout]')) {
    const code = readCoupon();
    if (!code) return undefined; // normal form submit → /cart → checkout
    event.preventDefault();
    window.location.href = `/discount/${encodeURIComponent(code)}?redirect=${encodeURIComponent('/checkout')}`;
  }
  return undefined;
}

function onChange(event) {
  const country = event.target.closest('[data-mini-country]');
  if (!country) return;
  const province = country.closest('[data-mini-panel]')?.querySelector('[data-mini-province]');
  if (province) fillProvinces(country, province);
}

const MiniCart = {
  init() {
    if (document.documentElement.dataset.miniCartBound === '1') return;
    document.documentElement.dataset.miniCartBound = '1';
    document.addEventListener('click', onClick);
    document.addEventListener('change', onChange);
    // the coupon chip shows the saved code each time the drawer opens
    document.addEventListener('tm:mini-cart-open', (e) => refreshCoupon(e.detail.drawer));
  },
  toast,
};

export default MiniCart;
