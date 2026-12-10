// Keyboard focus for panels that open over the page (cart drawer, popups):
// Tab / Shift+Tab stay inside the open panel, and closing it gives focus back to the control that opened it.
// One panel holds focus at a time; holding a new one releases the previous one without moving focus.

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'summary',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

const visible = (el) => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length) && !el.closest('[inert]');

export const focusablesIn = (root) => [...root.querySelectorAll(FOCUSABLE)].filter(visible);

let held = null; // { root, onKeydown, returnTo }

export function holdFocus(root, { returnTo = document.activeElement, initial = null } = {}) {
  releaseFocus({ restore: false });
  const onKeydown = (event) => {
    if (event.key !== 'Tab') return;
    const list = focusablesIn(root);
    if (!list.length) {
      event.preventDefault();
      root.focus({ preventScroll: true });
      return;
    }
    const first = list[0];
    const last = list[list.length - 1];
    const inside = root.contains(document.activeElement);
    if (event.shiftKey && (!inside || document.activeElement === first || document.activeElement === root)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (!inside || document.activeElement === last)) {
      event.preventDefault();
      first.focus();
    }
  };
  document.addEventListener('keydown', onKeydown);
  held = { root, onKeydown, returnTo };
  const target = initial || root;
  if (target === root && !root.hasAttribute('tabindex')) root.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
}

export function releaseFocus({ restore = true } = {}) {
  if (!held) return;
  document.removeEventListener('keydown', held.onKeydown);
  const { returnTo } = held;
  held = null;
  if (restore && returnTo && document.contains(returnTo) && typeof returnTo.focus === 'function') {
    returnTo.focus({ preventScroll: true });
  }
}
