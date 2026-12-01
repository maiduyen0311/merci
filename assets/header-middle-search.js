// Header search with a category (snippets/header-middle-search.liquid).
// User 2026-12-01: the category used to send the form to /collections/<handle>?q=… — collection pages
// ignore q, so the shopper got the whole collection. The form now always goes to /search with
// ?category=<handle>; the search page keeps only products of that collection
// (common/js/modules/search-category.js) and the predictive dropdown filters the same way
// (assets/predictive-search.js applyCategory). An empty category is left out of the URL.
// No keyword + a category → the collection page itself.
(() => {
  document.querySelectorAll('.header-middle__search-form[data-search-url]').forEach((form) => {
    const select = form.querySelector('[data-category-select]');
    if (!select) return;
    // keep the category picked on the search page
    const current = new URLSearchParams(window.location.search).get('category');
    if (current && [...select.options].some((o) => o.value === current)) select.value = current;
    form.addEventListener('submit', (event) => {
      // no keyword but a category picked: open that collection (also when predictive search is off)
      const q = form.querySelector('input[name="q"]');
      const opt = select.value ? select.options[select.selectedIndex] : null;
      if (q && !q.value.trim() && opt && opt.dataset.url) {
        event.preventDefault();
        window.location.href = opt.dataset.url;
        return;
      }
      form.action = form.dataset.searchUrl;
      select.disabled = !select.value; // no empty ?category=
      setTimeout(() => { select.disabled = false; }, 0);
    });
  });
})();
