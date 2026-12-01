// Back to top (snippets/back-to-top.liquid, user 2026-11-30).
// Shown once the page has scrolled past data-offset px; the ring shows how far down the page is.
// Click → smooth scroll to the top (instant for prefers-reduced-motion), then focus moves to the top
// of the page so keyboard users continue from there.

const BackToTop = {
  init() {
    const btn = document.querySelector('[data-back-to-top]');
    if (!btn || btn.dataset.bound === '1') return;
    btn.dataset.bound = '1';
    const offset = Number(btn.dataset.offset) || 800;
    const bar = btn.querySelector('[data-back-to-top-progress]');

    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const show = y > offset;
      if (show && btn.hidden) {
        btn.hidden = false;
        requestAnimationFrame(() => btn.classList.add('is-visible'));
      } else if (!show && !btn.hidden && btn.classList.contains('is-visible')) {
        btn.classList.remove('is-visible');
        setTimeout(() => { if (!btn.classList.contains('is-visible')) btn.hidden = true; }, 250);
      }
      if (bar) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const pct = max > 0 ? Math.min(100, (y / max) * 100) : 0;
        bar.style.strokeDashoffset = String(100 - pct);
      }
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    requestAnimationFrame(update); // not synchronously at start-up: scrollHeight would force a layout there

    btn.addEventListener('click', () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      // keyboard users: the next Tab starts from the top of the page (focusing the skip link would show it)
      const body = document.body;
      if (!body.hasAttribute('tabindex')) { body.setAttribute('tabindex', '-1'); body.style.outline = 'none'; }
      body.focus({ preventScroll: true });
    });
  },
};

export default BackToTop;
