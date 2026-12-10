// Filters and sort of the collection and search pages (snippets/filters.liquid, sort-by.liquid,
// filters-price-slider.liquid).
//
// Every [data-filters-form] (sidebar, panel, sort box) changes the same query: its own fields replace theirs in the
// current URL, the rest (the price of the slider, the sort of another box) stays. The section is fetched with
// ?section_id= and each [data-filters-part] of [data-filters-section] takes the content of the same part; the URL
// follows (history), back / forward render that URL again. Without JavaScript the forms are plain GET forms.
//
// The panel ([data-filters-panel]): a dialog opened by [data-filters-open], closed by [data-filters-close] / Esc;
// [data-filters-sub] opens one filter's values over the list, [data-filters-back] returns.
import { holdFocus, releaseFocus } from './focus.js';

const pages = new Map(); // fetched sections by URL
let controller = null;
let timer = 0;
let shownQuery = window.location.search; // the query the page shows (popstate on a #hash change keeps it)

const sectionOf = (el) => el.closest('[data-filters-section]');

// "1,250.50" / "12,5" / "$ 40" → "1250.50" / "12.5" / "40"
function cleanPrice(value) {
  let v = value.replace(/[^\d.,]/g, '');
  if (v.includes('.') && v.includes(',')) v = v.replace(/,/g, '');
  else if (/,\d{1,2}$/.test(v)) v = v.replace(',', '.');
  else v = v.replace(/,/g, '');
  return v;
}

function queryFor(form) {
  const params = new URLSearchParams(window.location.search);
  [...form.elements].forEach((el) => { if (el.name) params.delete(el.name); });
  params.delete('page');
  for (const el of form.elements) {
    if (!el.name || el.disabled) continue;
    if ((el.type === 'checkbox' || el.type === 'radio') && !el.checked) continue;
    let value = String(el.value).trim();
    if ('filtersPrice' in el.dataset || /\.(gte|lte)$/.test(el.name)) value = cleanPrice(value);
    if (value !== '') params.append(el.name, value);
  }
  return params.toString();
}

function swap(root, html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const focusId = document.activeElement && root.contains(document.activeElement) ? document.activeElement.id : '';
  const openSub = root.querySelector('[data-filters-subpanel].is-open');
  const openMore = [...root.querySelectorAll('[data-filters-more][aria-expanded="true"]')].map((b) => b.getAttribute('aria-controls'));

  root.querySelectorAll('[data-filters-part]').forEach((part) => {
    const fresh = doc.querySelector(`[data-filters-part="${part.dataset.filtersPart}"]`);
    if (fresh) part.innerHTML = fresh.innerHTML;
  });

  if (openSub) {
    const sub = root.querySelector(`#${CSS.escape(openSub.id)}`);
    if (sub) {
      sub.classList.add('is-open', 'is-instant');
      const btn = root.querySelector(`[data-filters-sub="${sub.id}"]`);
      if (btn) btn.setAttribute('aria-expanded', 'true');
      levelOneInert(sub, true);
      requestAnimationFrame(() => sub.classList.remove('is-instant'));
    }
  }
  openMore.forEach((id) => {
    const btn = root.querySelector(`[data-filters-more][aria-controls="${id}"]`);
    if (btn) toggleMore(btn, true);
  });
  if (focusId) {
    const el = document.getElementById(focusId);
    if (el) el.focus({ preventScroll: true });
  }
}

async function render(root, query, push = true) {
  const path = window.location.pathname;
  const pageUrl = query ? `${path}?${query}` : path;
  if (push) window.history.pushState({ filters: true }, '', pageUrl);
  shownQuery = window.location.search;
  const url = `${path}?${query ? `${query}&` : ''}section_id=${root.dataset.filtersSection}`;

  root.classList.add('is-loading');
  root.setAttribute('aria-busy', 'true');
  let html = pages.get(url);
  if (!html) {
    if (controller) controller.abort();
    controller = new AbortController();
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error(String(res.status));
      html = await res.text();
      pages.set(url, html);
    } catch (error) {
      if (error.name === 'AbortError') return;
      window.location.href = pageUrl; // let the server render it
      return;
    }
  }
  swap(root, html);
  root.classList.remove('is-loading');
  root.removeAttribute('aria-busy');
  document.dispatchEvent(new CustomEvent('tm:content-loaded'));
  document.dispatchEvent(new CustomEvent('mc:filters-rendered', { detail: { section: root } }));
}

function submit(form, wait = 0) {
  const root = sectionOf(form);
  if (!root) return;
  const query = queryFor(form);
  clearTimeout(timer);
  timer = setTimeout(() => render(root, query), wait);
}

function toggleMore(btn, open) {
  const group = document.getElementById(btn.getAttribute('aria-controls'));
  if (!group) return;
  group.querySelectorAll('[data-filters-extra]').forEach((li) => { li.hidden = !open; });
  btn.setAttribute('aria-expanded', String(open));
  btn.querySelector('[data-more-label]').hidden = open;
  btn.querySelector('[data-less-label]').hidden = !open;
}

// --- panel -----------------------------------------------------------------------------------------------------
let openPanel = null;

function showPanel(panel, trigger) {
  panel.hidden = false;
  panel.offsetWidth; // start the slide from the closed position
  panel.classList.add('is-open');
  document.body.classList.add('mc-filters-open');
  if (trigger) trigger.setAttribute('aria-expanded', 'true');
  openPanel = { panel, trigger };
  holdFocus(panel.querySelector('.mc-filters__drawer'), { returnTo: trigger });
}

function hidePanel() {
  if (!openPanel) return;
  const { panel, trigger } = openPanel;
  openPanel = null;
  panel.classList.remove('is-open');
  panel.querySelectorAll('[data-filters-subpanel].is-open').forEach((sub) => closeSub(sub));
  document.body.classList.remove('mc-filters-open');
  if (trigger) trigger.setAttribute('aria-expanded', 'false');
  releaseFocus({ restore: true });
  setTimeout(() => { if (!panel.classList.contains('is-open')) panel.hidden = true; }, 300);
}

// while a filter's values are open, the list under them is out of reach (Tab, screen readers)
function levelOneInert(sub, on) {
  const main = sub.closest('.mc-filters__main');
  if (!main) return;
  [...main.children].forEach((row) => {
    if (!row.contains(sub)) row.inert = on;
    else row.querySelectorAll('[data-filters-sub]').forEach((b) => { b.inert = on; });
  });
}

function openSub(btn) {
  const sub = document.getElementById(btn.dataset.filtersSub);
  if (!sub) return;
  sub.classList.add('is-open');
  btn.setAttribute('aria-expanded', 'true');
  levelOneInert(sub, true);
  const back = sub.querySelector('[data-filters-back]');
  if (back) setTimeout(() => back.focus(), 50);
}

function closeSub(sub) {
  sub.classList.remove('is-open');
  levelOneInert(sub, false);
  const btn = document.querySelector(`[data-filters-sub="${sub.id}"]`);
  if (btn) {
    btn.setAttribute('aria-expanded', 'false');
    if (openPanel) btn.focus();
  }
}

// --- events ----------------------------------------------------------------------------------------------------
function onChange(event) {
  const form = event.target.form;
  if (!form || !form.matches('[data-filters-form]')) return;
  // typed prices wait a little: the visitor may still be typing the other one
  submit(form, event.target.type === 'text' ? 500 : 150);
}

function onSubmit(event) {
  const form = event.target;
  if (!form.matches('[data-filters-form]')) return;
  event.preventDefault();
  submit(form);
}

function onClick(event) {
  const opener = event.target.closest('[data-filters-open]');
  if (opener) {
    const panel = document.getElementById(opener.getAttribute('aria-controls'));
    if (panel) showPanel(panel, opener);
    return;
  }
  if (event.target.closest('[data-filters-close]')) { hidePanel(); return; }

  const subBtn = event.target.closest('[data-filters-sub]');
  if (subBtn) { openSub(subBtn); return; }
  const back = event.target.closest('[data-filters-back]');
  if (back) { closeSub(back.closest('[data-filters-subpanel]')); return; }

  const more = event.target.closest('[data-filters-more]');
  if (more) { toggleMore(more, more.getAttribute('aria-expanded') !== 'true'); return; }

  const link = event.target.closest('a[data-filters-link]');
  if (link && sectionOf(link) && !event.metaKey && !event.ctrlKey && !event.shiftKey) {
    event.preventDefault();
    render(sectionOf(link), new URL(link.href, window.location.origin).searchParams.toString());
  }
}

function onKey(event) {
  if (event.key !== 'Escape' || !openPanel) return;
  const sub = openPanel.panel.querySelector('[data-filters-subpanel].is-open');
  if (sub) closeSub(sub);
  else hidePanel();
}

function onHistory() {
  if (window.location.search === shownQuery) return;
  shownQuery = window.location.search;
  const root = document.querySelector('[data-filters-section]');
  if (root) render(root, window.location.search.slice(1), false);
}

const Filters = {
  init() {
    if (document.documentElement.dataset.filtersBound) return;
    document.documentElement.dataset.filtersBound = '1';
    document.addEventListener('change', onChange);
    document.addEventListener('submit', onSubmit);
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    window.addEventListener('popstate', onHistory);
  },
};

export default Filters;
