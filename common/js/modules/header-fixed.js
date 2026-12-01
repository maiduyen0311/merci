// Keep `--header-section-height` in sync with the rendered height of the
// `.shopify-section-group-header-group.section-header` element so that the
// stacked sticky navigation right beneath it can sit at the correct offset.
//
// The two header sections (header + navigation) are rendered as siblings —
// both have `position: sticky`. Without this offset, both would pin at
// `top: 0` and the navigation would overlap the header on scroll.
//
// Recomputes on:
//   - DOMContentLoaded (initial)
//   - window load (in case fonts/images shifted the height)
//   - window resize
//   - shopify:section:load (Theme Editor re-renders a section)
//   - ResizeObserver on the header element

function getHeaderSection() {
  return document.querySelector(
    '.shopify-section-group-header-group.section-header'
  );
}

// Performance (2026-12-01): the height comes from a ResizeObserver entry (measured by the browser after its
// own layout) instead of `offsetHeight` at DOMContentLoaded, which forced a full synchronous layout of the
// page; and the variable is written only when it changes, on the navigation section (its only reader:
// `.section-navigation { top: var(--header-section-height) }`) instead of :root, so the style recalc is
// limited to that section.
let lastHeight = -1;

function writeHeight(h) {
  const value = Math.round(h);
  if (value === lastHeight) return;
  lastHeight = value;
  const target = document.querySelector('.shopify-section-group-header-group.section-navigation') || document.documentElement;
  target.style.setProperty('--header-section-height', value + 'px');
}

function applyHeaderHeight() {
  const header = getHeaderSection();
  // On mobile (≤991.98px) the desktop bars inside the header section are
  // display:none, leaving only `.header-mobile`. The element's measured
  // height still reflects whatever is visible — so the same code works at
  // every breakpoint.
  writeHeight(header ? header.offsetHeight : 0);
}

const HeaderFixed = {
  apply: applyHeaderHeight,

  init() {
    if (typeof document === 'undefined') return;
    if (document.body && document.body.dataset.headerFixedBound === '1') return;
    if (document.body) document.body.dataset.headerFixedBound = '1';

    const header = getHeaderSection();
    const hasRO = typeof ResizeObserver !== 'undefined';
    if (!hasRO) {
      applyHeaderHeight();
      window.addEventListener('load', applyHeaderHeight);
      let resizeTimer = null;
      window.addEventListener('resize', function () {
        if (resizeTimer) clearTimeout(resizeTimer);
        resizeTimer = setTimeout(applyHeaderHeight, 80);
      });
    }

    document.addEventListener('shopify:section:load', function (e) {
      const t = e && e.target;
      if (!t || t.closest('.shopify-section-group-header-group')) {
        // the editor replaced a header section: write again (the new navigation section has no inline value)
        setTimeout(function () { lastHeight = -1; applyHeaderHeight(); }, 50);
      }
    });

    // fires once right after the first layout, then on every size change (fonts, images, breakpoints)
    if (hasRO && header) {
      new ResizeObserver(function (entries) {
        const entry = entries[entries.length - 1];
        const box = entry.borderBoxSize && entry.borderBoxSize[0];
        writeHeight(box ? box.blockSize : entry.target.offsetHeight);
      }).observe(header);
    }

    // Merci centered header over the homepage hero: transparent at the top,
    // solid once the page scrolls (CSS: html.mc-scrolled .mc-header--overlay).
    const root = document.documentElement;
    let ticking = false;
    const onScroll = () => {
      ticking = false;
      root.classList.toggle('mc-scrolled', window.scrollY > 10);
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
    requestAnimationFrame(onScroll); // first read in a frame, not during DOMContentLoaded (no forced layout)
  },
};

export default HeaderFixed;
