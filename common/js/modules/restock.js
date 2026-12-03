// Back-in-stock "Notify me" form (snippets/addon-restock.liquid) — customization add-on, not in the theme package.
//
// The form is rendered once per product page; it is shown for sold-out variants only and its hidden fields
// follow the selection (`merci:variant-change` from sections/main-product.liquid). It is updated in place, never
// re-rendered, so Shopify's bot protection (captcha bound to contact / customer forms) keeps working.

function bind(box) {
  if (box.dataset.bound === '1') return;
  box.dataset.bound = '1';
  const section = box.closest('[id^="MainProduct-"]') || document;

  // sold-out values stay selectable (still crossed out) so shoppers can reach the form
  section.querySelectorAll('.main-product__option-pill.is-disabled input[disabled]').forEach((input) => {
    input.disabled = false;
  });

  const form = box.querySelector('[data-notify-form]');
  const set = (name, value) => {
    const input = box.querySelector(`[data-restock-field="${name}"]`);
    if (input) input.value = value;
  };
  section.addEventListener('merci:variant-change', (e) => {
    const variant = e.detail && e.detail.variant;
    const soldOut = !!(variant && !variant.available);
    box.hidden = !soldOut;
    if (!soldOut) return;
    set('title', variant.title);
    set('sku', variant.sku || '');
    set('id', variant.id);
    set('link', `${window.location.origin}${window.location.pathname}?variant=${variant.id}`);
    if (form && form.dataset.handle) set('tags', `restock, restock-${variant.id}, restock-${form.dataset.handle}`);
    // a message from an earlier post belongs to the variant it was sent for
    box.querySelector('[data-restock-posted]')?.remove();
  });

  // after a post (normal form submit + redirect back), bring the success / error message into view
  const posted = box.querySelector('[data-restock-posted]');
  if (posted) {
    posted.scrollIntoView({ block: 'center' });
    posted.focus({ preventScroll: true });
  }
}

export default {
  init() {
    document.querySelectorAll('[data-restock]').forEach(bind);
  },
};
