// Customer address book (sections/main-addresses.liquid, snippets/address-form-fields.liquid).
//
// [data-address-book]
//   [data-address-toggle][aria-controls=<form box id>]   opens / closes a form box [data-address-form] (aria-expanded;
//                                                        CSS hides the closed box)
//   [data-address-cancel]                                the form's Cancel (type=reset): closes the box again
//   [data-address-delete][data-url][data-confirm]       asks, then posts _method=delete to the address URL
//   [data-address-country][data-province=<select id>]   fills that province select from the country's data-provinces;
//                                                        the province field ([data-province-field]) hides when empty
// The sidebar link …/addresses#add-address opens the "add" form.
import { fillProvinces, preselectCountry } from './cart-page.js';

function setOpen(toggle, open) {
  toggle.setAttribute('aria-expanded', String(open));
}

function syncProvince(country, first = false) {
  const province = document.getElementById(country.dataset.province);
  if (!province) return;
  fillProvinces(country, province);
  province.hidden = false; // the field box hides, not the select
  if (first && province.dataset.default) {
    const wanted = province.dataset.default;
    const match = [...province.options].find((o) => o.value === wanted || o.textContent.trim() === wanted);
    if (match) province.value = match.value;
  }
  const field = province.closest('[data-province-field]');
  if (field) field.hidden = province.disabled;
}

function deleteAddress(button) {
  if (!window.confirm(button.dataset.confirm)) return;
  const form = document.createElement('form');
  form.method = 'post';
  form.action = button.dataset.url;
  const method = document.createElement('input');
  method.type = 'hidden';
  method.name = '_method';
  method.value = 'delete';
  form.append(method);
  document.body.append(form);
  form.submit();
}

function openFromHash(book) {
  if (window.location.hash !== '#add-address') return;
  const toggle = book.querySelector('#add-address [data-address-toggle]');
  if (!toggle || toggle.getAttribute('aria-expanded') === 'true') return;
  setOpen(toggle, true);
  toggle.closest('#add-address').scrollIntoView({ block: 'start' });
  const first = book.querySelector('#add-address input:not([type="hidden"])');
  if (first) first.focus({ preventScroll: true });
}

function init() {
  const book = document.querySelector('[data-address-book]:not([data-address-bound])');
  if (!book) return;
  book.setAttribute('data-address-bound', '');

  book.querySelectorAll('[data-address-country]').forEach((country) => {
    preselectCountry(country);
    syncProvince(country, true);
    country.addEventListener('change', () => syncProvince(country));
    // Cancel resets the form: the province list follows the country it goes back to
    if (country.form) country.form.addEventListener('reset', () => setTimeout(() => syncProvince(country, true)));
  });

  book.addEventListener('click', (event) => {
    const toggle = event.target.closest('[data-address-toggle]');
    if (toggle) {
      setOpen(toggle, toggle.getAttribute('aria-expanded') !== 'true');
      return;
    }
    const cancel = event.target.closest('[data-address-cancel]');
    if (cancel) {
      const box = cancel.closest('[data-address-form]');
      const opener = box && book.querySelector(`[data-address-toggle][aria-controls="${box.id}"]`);
      if (opener) {
        setOpen(opener, false);
        opener.focus();
      }
      return;
    }
    const remove = event.target.closest('[data-address-delete]');
    if (remove) deleteAddress(remove);
  });

  openFromHash(book);
  window.addEventListener('hashchange', () => openFromHash(book));
}

export default { init };
