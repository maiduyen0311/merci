// Quick add on product cards (user 2026-11-25 "Nhóm 1 #1", reworked 2026-11-30).
//
// Markup (snippets/card-product.liquid, Merci card, theme setting card_quick_add):
//   <script type="application/json" data-card-variants>[{"id":1,"o":["Blush","S"],"a":true,"m":"…/img.jpg"}, …]</script>
//   [data-quick-sizes data-color-index data-size-index data-default-color]
//       > button[data-quick-size="S"]           SELECTS that size (aria-pressed) + shows that variant
//   button[data-quick-strip …labels]           the hover box button: no size picked → "Select options" (product
//                                              page); size picked → "Add to cart" / "Pre-order", click adds the
//                                              picked colour + size; "Sold out" (disabled) when that one is sold out
//                                              (user 2026-11-30, final: colour dots + size chips pick the variant)
//   button[data-quick-color-add …labels]       colour-only products: adds the picked colour, "Sold out" when it is
// The colour = the active colour dot (.card-product__swatch-item.is-active[data-value]), else the card's
// first available variant. Picking a size (or a colour) shows that variant's image.

import { addToCart, toast } from './mini-cart.js';

const CARD = '.card-wrapper, .product-card-wrapper, .card-product, [data-card-product]';

function variantsOf(card) {
  if (card._qaVariants) return card._qaVariants;
  const el = card.querySelector('[data-card-variants]');
  try { card._qaVariants = el ? JSON.parse(el.textContent) : []; } catch (e) { card._qaVariants = []; }
  return card._qaVariants;
}

function colourOf(card, holder) {
  const active = card.querySelector('.card-product__swatch-item.is-active[data-value]');
  return active ? active.dataset.value : holder.dataset.defaultColor || '';
}

function find(card, holder, size) {
  const ci = Number(holder.dataset.colorIndex);
  const si = Number(holder.dataset.sizeIndex);
  const colour = colourOf(card, holder);
  return variantsOf(card).find((v) => (ci < 0 || v.o[ci] === colour) && (size == null || si < 0 || v.o[si] === size));
}

const pickedSize = (card) => {
  const btn = card.querySelector('[data-quick-size][aria-pressed="true"]');
  return btn ? btn.dataset.quickSize : null;
};

// the card image follows the picked variant (same contract as swatch-hover.js: later hovers revert here)
function showImage(card, variant) {
  if (!variant || !variant.m) return;
  const img = card.querySelector('[data-card-image] img') || card.querySelector('.card__media img');
  if (!img) return;
  img.setAttribute('src', variant.m);
  img.removeAttribute('srcset');
  img.dataset.swatchOrigSrc = variant.m;
  delete img.dataset.swatchOrigSrcset;
  if (img.parentElement) img.parentElement.classList.add('is-swatch-picked');
}

function setButton(btn, label, disabled) {
  btn.textContent = label;
  btn.disabled = disabled;
  btn.classList.toggle('is-sold-out', disabled);
}

// size chips marked sold out per colour; the hover box button follows the picked colour + size
function refresh(card) {
  const holder = card.querySelector('[data-quick-sizes]');
  if (holder) {
    holder.querySelectorAll('[data-quick-size]').forEach((btn) => {
      const v = find(card, holder, btn.dataset.quickSize);
      btn.classList.toggle('is-sold-out', !(v && v.a));
    });
    const strip = card.querySelector('[data-quick-strip]');
    const size = pickedSize(card);
    if (strip) {
      const v = size == null ? null : find(card, holder, size);
      let label = strip.dataset.selectLabel;
      if (size != null) {
        if (!(v && v.a)) label = strip.dataset.soldOutLabel;
        else label = (v.p && strip.dataset.preorderLabel) || strip.dataset.addLabel || label;
      }
      setButton(strip, label, size != null && !(v && v.a));
      // aria-label "<label>: <product title>"
      if (strip.dataset.ariaSuffix == null) {
        const al = strip.getAttribute('aria-label') || '';
        const i = al.indexOf(': ');
        strip.dataset.ariaSuffix = i >= 0 ? al.slice(i) : '';
      }
      strip.setAttribute('aria-label', label + strip.dataset.ariaSuffix);
    }
  }
  const colourBtn = card.querySelector('[data-quick-color-add]');
  if (colourBtn && colourBtn.dataset.addLabel) {
    const v = find(card, colourBtn, null);
    setButton(colourBtn, v && v.a ? colourBtn.dataset.addLabel : colourBtn.dataset.soldOutLabel, !(v && v.a));
  }
}

async function add(btn, variant, card) {
  if (!variant || !variant.a) return;
  btn.classList.add('is-loading');
  btn.setAttribute('aria-busy', 'true');
  const item = { id: variant.id, quantity: 1 };
  // pre-order variant (Nhóm 3 #10): same "Pre-order" line property as the product page
  const po = variant.p && card && card.querySelector('[data-preorder-prop-name]');
  if (po) item.properties = { [po.dataset.preorderPropName]: po.dataset.preorderPropValue };
  try {
    await addToCart([item]);
  } catch (err) {
    toast(err.message);
  } finally {
    btn.classList.remove('is-loading');
    btn.removeAttribute('aria-busy');
  }
}

function onClick(e) {
  // 1. a size chip: select it (toggle), show that variant — no add
  const sizeBtn = e.target.closest('[data-quick-size]');
  if (sizeBtn) {
    e.preventDefault();
    e.stopPropagation();
    const card = sizeBtn.closest(CARD);
    if (!card) return;
    const on = sizeBtn.getAttribute('aria-pressed') !== 'true';
    card.querySelectorAll('[data-quick-size]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b === sizeBtn && on));
      b.classList.toggle('is-selected', b === sizeBtn && on);
    });
    const holder = sizeBtn.closest('[data-quick-sizes]');
    if (on) showImage(card, find(card, holder, sizeBtn.dataset.quickSize));
    refresh(card);
    return;
  }
  // 2. the hover box button: size picked → add that variant (colour = active dot); none → the product page
  const strip = e.target.closest('[data-quick-strip]');
  if (strip) {
    e.preventDefault();
    e.stopPropagation();
    if (strip.disabled || strip.classList.contains('is-loading')) return;
    const card = strip.closest(CARD);
    const holder = card && card.querySelector('[data-quick-sizes]');
    const size = card && pickedSize(card);
    const v = holder && size != null ? find(card, holder, size) : null;
    if (v) {
      if (v.a) add(strip, v, card);
      return;
    }
    window.location.href = new URL(strip.dataset.productUrl, window.location.origin).pathname;
    return;
  }
  // 3. colour-only products: add the picked colour
  const colourBtn = e.target.closest('[data-quick-color-add]');
  if (colourBtn) {
    e.preventDefault();
    e.stopPropagation();
    const card = colourBtn.closest(CARD);
    if (card) add(colourBtn, find(card, colourBtn, null), card);
    return;
  }
  // 4. a colour dot: sold-out sizes + the button follow the new colour (swatch-hover.js swaps the image)
  const dot = e.target.closest('.card-product__swatch-item');
  if (dot) {
    const card = dot.closest(CARD);
    if (card) {
      setTimeout(() => {
        refresh(card);
        const holder = card.querySelector('[data-quick-sizes]');
        const size = pickedSize(card);
        if (holder && size != null) showImage(card, find(card, holder, size));
      }, 0);
    }
  }
}

const CardQuickAdd = {
  init() {
    document.querySelectorAll('[data-quick-sizes], [data-quick-color-add]').forEach((el) => {
      const card = el.closest(CARD);
      if (card) refresh(card);
    });
    if (this.bound) return;
    this.bound = true;
    // capture: runs before the card link / quick view / other card handlers
    document.addEventListener('click', onClick, true);
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const dot = e.target.closest && e.target.closest('.card-product__swatch-item');
      const card = dot && dot.closest(CARD);
      if (card) setTimeout(() => refresh(card), 0);
    });
  },
};

export default CardQuickAdd;
