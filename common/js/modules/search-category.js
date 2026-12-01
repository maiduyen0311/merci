// Search page category (sections/main-search.liquid, user 2026-12-01 "search theo categories chưa hoạt động").
// Shopify search cannot filter by collection, so the page is rendered for the whole search and this keeps the
// products of ?category=<collection handle>:
//   - every result li has data-collections=",handle,handle," (articles / pages have none → hidden too)
//   - the other result pages are fetched and their matching products appended (pagination hidden), so a
//     category never misses products that Shopify ranked on page 2+ (at most MAX_PAGES pages)
//   - the title count ("7 results for “tote”"), the toolbar count and "in Bags" follow
//   - the filter / sort forms (facets.js) keep the category: a hidden input is added to them, and the grid is
//     filtered again after facets.js swaps it
// The header search sends the same parameter (assets/header-middle-search.js).

const MAX_PAGES = 8;
let busy = 0;

const param = () => new URLSearchParams(window.location.search).get('category') || '';

function addHiddenInputs(root, handle) {
  root.querySelectorAll('facet-filters-form form, #FacetFiltersForm, #FacetFiltersFormMobile, #FacetSortForm').forEach((form) => {
    let input = form.querySelector('input[name="category"][data-search-category-hidden]');
    if (!handle) { if (input) input.remove(); return; }
    if (!input) {
      input = document.createElement('input');
      input.type = 'hidden';
      input.name = 'category';
      input.dataset.searchCategoryHidden = '';
      form.prepend(input);
    }
    input.value = handle;
  });
}

function setCount(root, count) {
  const title = root.querySelector('[data-search-title]');
  if (title) {
    const tpl = count === 1 ? title.dataset.one : title.dataset.other;
    if (tpl) title.textContent = tpl.replace('[count]', count);
  }
  root.querySelectorAll('#ProductCountDesktop, #ProductCount').forEach((el) => {
    el.textContent = el.textContent.replace(/\d+/, String(count));
  });
}

async function pullOtherPages(root, grid, token) {
  const pager = root.querySelector('.pagination-wrapper, .pagination');
  if (!pager) return;
  const pages = [...pager.querySelectorAll('a[href*="page="]')]
    .map((a) => Number(new URL(a.href, window.location.origin).searchParams.get('page')))
    .filter((n) => n > 0);
  const last = Math.min(Math.max(0, ...pages), MAX_PAGES);
  const current = Number(new URLSearchParams(window.location.search).get('page')) || 1;
  pager.hidden = true;
  for (let n = 1; n <= last; n++) {
    if (n === current) continue;
    const url = new URL(window.location.href);
    url.searchParams.set('page', n);
    const html = await fetch(url.pathname + url.search).then((r) => (r.ok ? r.text() : '')).catch(() => '');
    if (token !== busy) return; // the page changed meanwhile
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('#product-grid > li[data-collections]').forEach((li) => grid.append(document.importNode(li, true)));
  }
}

async function apply(root) {
  const token = ++busy;
  delete root.dataset.categoryReady;
  const handle = param();
  const select = root.querySelector('[data-search-category]');
  if (select && [...select.options].some((o) => o.value === handle)) select.value = handle;
  addHiddenInputs(root, handle);

  const label = root.querySelector('[data-search-in]');
  const name = handle && select && select.selectedIndex > 0 ? select.options[select.selectedIndex].text.trim() : '';
  if (label) {
    label.textContent = name ? (label.dataset.template || '[category]').replace('[category]', name) : '';
    label.hidden = !name;
  }
  const empty = root.querySelector('[data-search-category-empty]');
  const grid = root.querySelector('#product-grid');
  if (!handle || !grid) {
    if (empty) empty.hidden = true;
    return;
  }

  if (!grid.dataset.categoryPulled) {
    grid.dataset.categoryPulled = '1';
    await pullOtherPages(root, grid, token);
    if (token !== busy) return;
  }
  let shown = 0;
  grid.querySelectorAll(':scope > li').forEach((li) => {
    const ok = (li.dataset.collections || '').includes(`,${handle},`);
    li.hidden = !ok;
    if (ok) shown++;
  });
  setCount(root, shown);

  root.classList.toggle('is-category-empty', shown === 0);
  root.dataset.categoryReady = handle; // tests wait for this
  if (empty) empty.hidden = shown > 0;
}

const SearchCategory = {
  init() {
    const root = document.querySelector('[data-search-category-root]');
    if (!root || root.dataset.searchCategoryBound) return;
    root.dataset.searchCategoryBound = '1';

    // no empty ?category= in the URL
    const form = root.querySelector('[data-search-page-form]');
    const select = root.querySelector('[data-search-category]');
    if (form && select) {
      form.addEventListener('submit', (event) => {
        // no keyword but a category picked: open that collection
        const q = form.querySelector('input[name="q"]');
        const opt = select.value ? select.options[select.selectedIndex] : null;
        if (q && !q.value.trim() && opt && opt.dataset.url) {
          event.preventDefault();
          window.location.href = opt.dataset.url;
          return;
        }
        select.disabled = !select.value;
        setTimeout(() => { select.disabled = false; }, 0);
      });
    }

    apply(root);
    // facets.js replaces the grid / the forms after a filter or sort change
    const container = root.querySelector('#ProductGridContainer');
    if (container) {
      new MutationObserver(() => {
        const grid = container.querySelector('#product-grid');
        if (grid && !grid.dataset.categorySeen) {
          grid.dataset.categorySeen = '1';
          apply(root);
        }
      }).observe(container, { childList: true, subtree: true });
      const grid = container.querySelector('#product-grid');
      if (grid) grid.dataset.categorySeen = '1';
    }
    window.addEventListener('popstate', () => apply(root));
  },
};

export default SearchCategory;
