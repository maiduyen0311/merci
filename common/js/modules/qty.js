// Quantity steppers: [data-qty] wraps one number input and two [data-qty-step="-1|1"] buttons.
// A button moves the value by the input's step within min / max and fires a bubbling `change`
// (cart lines listen for it in cart.js; product forms just submit the value). Buttons at a limit get .is-disabled.

function limits(input) {
  return {
    min: input.min === '' ? 0 : Number(input.min),
    max: input.max === '' ? Infinity : Number(input.max),
    step: Number(input.step) || 1,
  };
}

function paint(root) {
  const input = root.querySelector('input');
  if (!input) return;
  const { min, max } = limits(input);
  const value = Number(input.value);
  root.querySelector('[data-qty-step="-1"]')?.classList.toggle('is-disabled', value <= min);
  root.querySelector('[data-qty-step="1"]')?.classList.toggle('is-disabled', value >= max);
}

function onClick(event) {
  const btn = event.target.closest('[data-qty-step]');
  if (!btn) return;
  const root = btn.closest('[data-qty]');
  const input = root?.querySelector('input');
  if (!input) return;
  event.preventDefault();
  const { min, max, step } = limits(input);
  const before = Number(input.value) || 0;
  const next = Math.min(max, Math.max(min, before + Number(btn.dataset.qtyStep) * step));
  if (next === before) return;
  input.value = next;
  paint(root);
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

function onChange(event) {
  const root = event.target.closest?.('[data-qty]');
  if (root) paint(root);
}

const Qty = {
  init(scope = document) {
    scope.querySelectorAll('[data-qty]').forEach(paint);
    if (document.documentElement.dataset.qtyBound === '1') return;
    document.documentElement.dataset.qtyBound = '1';
    document.addEventListener('click', onClick);
    document.addEventListener('change', onChange);
    // re-rendered cart lines come with fresh steppers
    document.addEventListener('tm:cart-updated', () => document.querySelectorAll('[data-qty]').forEach(paint));
  },
};

export default Qty;
