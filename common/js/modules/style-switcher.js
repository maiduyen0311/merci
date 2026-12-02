// Style switcher (snippets/style-switcher.liquid, Theme settings → Style switcher, user 2026-12-02).
// Shoppers pick a colour palette: html[data-tm-palette="<n>"] switches the brand CSS variables (declared in
// snippets/style-switcher-head.liquid, which also re-applies the saved choice before the first paint).
// Palette 1 = the theme colours (attribute removed). The panel is a disclosure: Escape / outside click close it.

const KEY = 'tm_palette';

const read = () => {
  try { return localStorage.getItem(KEY) || '1'; } catch (e) { return '1'; }
};
const save = (value) => {
  try {
    if (value === '1') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, value);
  } catch (e) { /* private mode */ }
};

const apply = (root, value) => {
  const html = document.documentElement;
  if (value === '1') html.removeAttribute('data-tm-palette');
  else html.setAttribute('data-tm-palette', value);
  root.querySelectorAll('[data-palette]').forEach((btn) => {
    btn.setAttribute('aria-pressed', btn.dataset.palette === value ? 'true' : 'false');
  });
};

const StyleSwitcher = {
  init() {
    const root = document.querySelector('[data-style-switcher]');
    if (!root || root.dataset.bound === '1') return;
    root.dataset.bound = '1';
    const toggle = root.querySelector('[data-style-switcher-toggle]');
    const panel = root.querySelector('[data-style-switcher-panel]');
    if (!toggle || !panel) return;

    // a palette that no longer exists (renamed / emptied in the settings) falls back to the theme colours
    let current = read();
    if (!root.querySelector(`[data-palette="${current}"]`)) { current = '1'; save('1'); }
    apply(root, current);

    const setOpen = (open) => {
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      root.classList.toggle('is-open', open);
      if (open) {
        const pressed = panel.querySelector('[aria-pressed="true"]') || panel.querySelector('button');
        if (pressed) pressed.focus();
      }
    };

    toggle.addEventListener('click', () => setOpen(panel.hidden));
    root.querySelector('[data-style-switcher-close]')?.addEventListener('click', () => { setOpen(false); toggle.focus(); });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !panel.hidden) { setOpen(false); toggle.focus(); }
    });
    document.addEventListener('click', (e) => {
      if (!panel.hidden && !root.contains(e.target)) setOpen(false);
    });

    root.querySelectorAll('[data-palette]').forEach((btn) => {
      btn.addEventListener('click', () => {
        current = btn.dataset.palette;
        save(current);
        apply(root, current);
      });
    });
    root.querySelector('[data-style-switcher-reset]')?.addEventListener('click', () => {
      current = '1';
      save('1');
      apply(root, '1');
    });
  },
};

export default StyleSwitcher;
