// Reveal on scroll — Theme settings → Animations → "Reveal sections on scroll".
//
// Markup: [data-reveal="rise"]. An element that is below the fold when the page opens is parked (.is-pending: 2rem
// lower) and slides into place once ~50 px of it is on screen.
// Elements already on screen play it straight away (CSS, no wait for this script).
// [data-reveal-step]: elements entering the screen together start one after another (--reveal-index, 75 ms apart).
// Theme editor: nothing is parked, so merchants always see the whole section they edit.
// Styles: common/scss/component/_reveal.scss (only with prefers-reduced-motion: no-preference).

let observer = null;

function onEntries(entries) {
  let step = 0;
  entries.forEach((entry) => {
    const el = entry.target;
    if (entry.isIntersecting) {
      if (el.classList.contains('is-pending')) {
        if (el.hasAttribute('data-reveal-step')) el.style.setProperty('--reveal-index', step++);
        el.classList.remove('is-pending');
      }
      observer.unobserve(el);
    } else {
      el.classList.add('is-pending');
    }
  });
}

function init(root = document) {
  const items = root.querySelectorAll('[data-reveal]:not([data-reveal-bound])');
  if (!items.length) return;
  const editor = window.Shopify && window.Shopify.designMode;
  if (!editor && !observer) observer = new IntersectionObserver(onEntries, { rootMargin: '0px 0px -50px 0px' });
  items.forEach((el) => {
    el.setAttribute('data-reveal-bound', '');
    if (editor) el.classList.add('is-static');
    else observer.observe(el);
  });
}

export default { init };
