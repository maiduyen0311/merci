// Header search box with live results (snippets/header-middle-search.liquid, snippets/header-mobile.liquid).
//
// [data-search-box]                 wrapper; data-loading-text, data-discovery-url (set when Theme settings → Search
//                                   behavior shows suggestions for an empty box). State classes on it: is-open,
//                                   is-loading, has-results, is-discovery (styles: common/scss/section/_search-box.scss)
//   input[type=search]              the combobox
//   [data-search-reset]             clears the box (shown while it holds text)
//   [data-category-select]          optional: results outside the picked collection are hidden
//   [data-search-panel]             the dropdown; receives sections/predictive-search.liquid (as you type) or
//                                   sections/search-discovery.liquid (empty box: recent + popular searches)
//   [data-search-status]            live region read out by screen readers
//
// Inside the results: options are a[role=option] / button[role=option] (arrow keys move, Enter opens);
// [data-search-for-text] "Search for “…”"; [data-search-count] text for the live region; products carry
// data-collections=",handle,handle," for the category filter (also used on the search page: search-category.js).
// Recent searches: localStorage 'mc_recent_searches' (6 terms), saved when a result is used or the form is sent.

const RECENT_KEY = 'mc_recent_searches';
const cache = new Map(); // query → results markup, shared by every box (desktop + mobile)
let discovery = null; // Promise<markup> of the suggestions section, fetched once per page

// ---- recent searches -------------------------------------------------------------------------------------
function readRecent() {
  try {
    const list = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(list) ? list.filter((t) => typeof t === 'string') : [];
  } catch (e) {
    return [];
  }
}

function saveRecent(term) {
  const t = String(term || '').trim().slice(0, 60);
  if (!t) return;
  const list = [t, ...readRecent().filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, 6);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(list));
  } catch (e) {
    /* storage off (private mode) */
  }
}

function clearRecent() {
  try {
    localStorage.removeItem(RECENT_KEY);
  } catch (e) {
    /* storage off */
  }
}

// ---- one search box --------------------------------------------------------------------------------------
class SearchBox {
  constructor(root) {
    this.root = root;
    this.input = root.querySelector('input[type="search"]');
    this.form = this.input.form;
    this.panel = root.querySelector('[data-search-panel]');
    this.status = root.querySelector('[data-search-status]');
    this.reset = root.querySelector('[data-search-reset]');
    this.category = this.form.querySelector('[data-category-select]');
    this.term = '';
    this.request = null;
    this.debounce = 0;

    // the combobox controls this box's own panel (the header has a desktop and a mobile search)
    if (!this.panel.id) this.panel.id = `${this.input.id || 'Search'}-results`;
    this.input.setAttribute('aria-controls', this.panel.id);

    this.input.addEventListener('input', () => {
      this.toggleReset();
      clearTimeout(this.debounce);
      this.debounce = setTimeout(() => this.onTyped(), 300);
    });
    this.input.addEventListener('focus', () => this.onFocus());
    this.form.addEventListener('submit', (e) => this.onSubmit(e));
    this.form.addEventListener('reset', (e) => this.onReset(e));
    root.addEventListener('focusout', () => setTimeout(() => {
      if (!root.contains(document.activeElement)) this.close();
    }));
    root.addEventListener('keydown', (e) => this.onKeydown(e));
    this.panel.addEventListener('click', (e) => this.onPanelClick(e));
    if (this.category) {
      this.category.addEventListener('change', () => {
        if (this.root.classList.contains('has-results')) this.filterByCategory();
        if (this.query()) this.input.focus();
      });
    }
  }

  query() {
    return this.input.value.trim();
  }

  toggleReset() {
    if (this.reset) this.reset.classList.toggle('hidden', !this.input.value.length);
  }

  // -- typing ---------------------------------------------------------------------------------------------
  onTyped() {
    const q = this.query();
    if (q === this.term && this.root.classList.contains('has-results')) return;
    // results of an earlier term that this one does not extend are no longer useful
    if (!this.term || !q.startsWith(this.term)) this.panel.querySelector('[data-search-groups]')?.remove();
    this.renameSearchFor(q);
    this.term = q;
    if (!q) {
      this.close(true);
      this.showDiscovery();
      return;
    }
    this.fetchResults(q);
  }

  // keep the "Search for “…”" line in step with the box while the new results load
  renameSearchFor(q) {
    const label = this.panel.querySelector('[data-search-for-text]');
    if (!label || !this.term) return;
    const parts = label.textContent.split(this.term);
    if (parts.length === 2) label.textContent = parts.join(q);
  }

  onFocus() {
    const q = this.query();
    if (!q) {
      this.showDiscovery();
    } else if (q !== this.term) {
      this.onTyped(); // changed in the other box (desktop / mobile share the URL ?q=)
    } else if (this.root.classList.contains('has-results')) {
      this.open();
    } else {
      this.fetchResults(q);
    }
  }

  async fetchResults(q) {
    const key = q.toLowerCase();
    this.loading(true);
    if (cache.has(key)) {
      this.showResults(cache.get(key));
      return;
    }
    if (this.request) this.request.abort();
    this.request = new AbortController();
    try {
      const url = `${window.routes.predictive_search_url}?q=${encodeURIComponent(q)}&section_id=predictive-search`;
      const response = await fetch(url, { signal: this.request.signal });
      if (!response.ok) throw new Error(String(response.status));
      const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
      const markup = doc.querySelector('#shopify-section-predictive-search').innerHTML;
      cache.set(key, markup);
      if (this.query() === q) this.showResults(markup);
    } catch (error) {
      if (error.name === 'AbortError') return;
      this.close();
    }
  }

  showResults(markup) {
    this.root.classList.remove('is-discovery');
    this.panel.innerHTML = markup;
    this.root.classList.add('has-results');
    this.filterByCategory();
    this.loading(false);
    const count = this.panel.querySelector('[data-search-count]');
    if (count) this.announce(count.textContent.trim());
    this.open();
  }

  // -- empty box: recent searches, popular searches and products -----------------------------------------
  showDiscovery() {
    const url = this.root.dataset.discoveryUrl;
    if (!url) return;
    if (!discovery) {
      discovery = fetch(url)
        .then((r) => (r.ok ? r.text() : ''))
        .then((text) => {
          const el = new DOMParser().parseFromString(text, 'text/html').querySelector('[data-search-discovery]');
          return el ? el.outerHTML : '';
        })
        .catch(() => '');
    }
    discovery.then((markup) => {
      // typed something meanwhile, or left the box: not wanted any more
      if (!markup || this.query() || !this.root.contains(document.activeElement)) return;
      this.panel.innerHTML = markup;
      this.fillRecent();
      this.root.classList.add('is-discovery');
      this.open();
    });
  }

  fillRecent() {
    const group = this.panel.querySelector('[data-search-recent]');
    const list = group && group.querySelector('[data-search-recent-list]');
    if (!list) return;
    const terms = readRecent();
    list.replaceChildren(
      ...terms.map((term, i) => {
        const li = document.createElement('li');
        li.setAttribute('role', 'none');
        const a = document.createElement('a');
        a.id = `SearchRecent-${i}`;
        a.className = 'search-discovery__chip';
        a.href = list.dataset.searchBase + encodeURIComponent(term);
        a.textContent = term;
        a.dataset.searchTerm = term;
        a.tabIndex = -1;
        a.setAttribute('role', 'option');
        a.setAttribute('aria-selected', 'false');
        li.append(a);
        return li;
      })
    );
    group.hidden = !terms.length;
  }

  // -- category filter ------------------------------------------------------------------------------------
  filterByCategory() {
    const select = this.category;
    const handle = select ? select.value : '';
    const items = this.panel.querySelectorAll('[data-collections]');
    let shown = 0;
    items.forEach((item) => {
      item.hidden = !!handle && !item.dataset.collections.includes(`,${handle},`);
      if (!item.hidden) shown += 1;
    });
    const label = this.panel.querySelector('[data-ps-category-label]');
    if (label) {
      const name = handle ? select.options[select.selectedIndex].text.trim() : '';
      label.textContent = name ? (label.dataset.template || '[category]').replace('[category]', name) : '';
      label.hidden = !name;
    }
    const none = !!handle && items.length > 0 && shown === 0;
    const empty = this.panel.querySelector('[data-ps-category-empty]');
    if (empty) empty.hidden = !none;
    const grid = this.panel.querySelector('.mc-ps__grid');
    if (grid) grid.hidden = items.length > 0 && shown === 0;
  }

  // -- keyboard -------------------------------------------------------------------------------------------
  options() {
    // hidden options (filtered products, collapsed groups) are skipped
    return [...this.panel.querySelectorAll('[role="option"]')].filter((el) => el.getClientRects().length);
  }

  move(step) {
    if (!this.root.classList.contains('is-open')) return;
    const list = this.options();
    if (!list.length) return;
    const current = list.findIndex((el) => el.getAttribute('aria-selected') === 'true');
    if (step < 0 && current === -1) return;
    const next = current === -1 ? 0 : (current + step + list.length) % list.length;
    if (current !== -1) list[current].setAttribute('aria-selected', 'false');
    list[next].setAttribute('aria-selected', 'true');
    list[next].scrollIntoView({ block: 'nearest' });
    this.input.setAttribute('aria-activedescendant', list[next].id);
    if (this.status) this.status.textContent = '';
  }

  onKeydown(event) {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.move(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.move(-1);
        break;
      case 'Enter': {
        const picked = this.panel.querySelector('[aria-selected="true"]');
        if (picked && this.root.classList.contains('is-open')) {
          event.preventDefault();
          picked.click();
        }
        break;
      }
      case 'Escape':
        // on keydown: the mobile search panel may hide the box before keyup
        if (this.root.classList.contains('is-open')) this.close();
        break;
      default:
    }
  }

  // -- clicks in the panel --------------------------------------------------------------------------------
  onPanelClick(event) {
    if (event.target.closest('[data-search-recent-clear]')) {
      event.preventDefault();
      clearRecent();
      this.fillRecent();
      this.input.focus();
      return;
    }
    // "Search for …" is a button in the panel: it sends the form (submit handler saves the term)
    const link = event.target.closest('a');
    if (link) saveRecent(link.dataset.searchTerm || this.query());
  }

  onSubmit(event) {
    const q = this.query();
    // no keyword but a category picked: open that collection
    const option = this.category && this.category.value ? this.category.options[this.category.selectedIndex] : null;
    if (!q && option && option.dataset.url) {
      event.preventDefault();
      window.location.href = option.dataset.url;
      return;
    }
    if (!q) {
      event.preventDefault();
      return;
    }
    saveRecent(q);
  }

  onReset(event) {
    // a plain reset would put back the ?q= the page was opened with
    event.preventDefault();
    this.input.value = '';
    this.term = '';
    if (this.request) this.request.abort();
    this.toggleReset();
    this.close(true);
    this.input.focus();
  }

  // -- open / close / status ------------------------------------------------------------------------------
  loading(on) {
    this.root.classList.toggle('is-loading', on);
    if (on) this.announce(this.root.dataset.loadingText || '');
  }

  announce(text) {
    if (!this.status) return;
    this.status.setAttribute('aria-hidden', 'false');
    this.status.textContent = text;
    setTimeout(() => this.status.setAttribute('aria-hidden', 'true'), 1000);
  }

  open() {
    // the panel may be as tall as the screen below the header, and scrolls inside
    const header = document.querySelector('.section-header');
    const top = header ? header.getBoundingClientRect().bottom : this.input.getBoundingClientRect().bottom;
    this.panel.style.maxHeight = `${Math.max(window.innerHeight - top, 200)}px`;
    this.root.classList.add('is-open');
    this.input.setAttribute('aria-expanded', 'true');
  }

  close(clear = false) {
    if (clear) {
      this.input.value = '';
      this.root.classList.remove('has-results');
    }
    const picked = this.panel.querySelector('[aria-selected="true"]');
    if (picked) picked.setAttribute('aria-selected', 'false');
    this.input.setAttribute('aria-activedescendant', '');
    this.input.setAttribute('aria-expanded', 'false');
    this.root.classList.remove('is-open', 'is-loading', 'is-discovery');
    this.panel.style.maxHeight = '';
  }
}

function init() {
  document.querySelectorAll('[data-search-box]:not([data-search-bound])').forEach((root) => {
    if (!root.querySelector('input[type="search"]') || !root.querySelector('[data-search-panel]')) return;
    root.setAttribute('data-search-bound', '');
    // eslint-disable-next-line no-new
    new SearchBox(root);
  });
}

export default { init };
