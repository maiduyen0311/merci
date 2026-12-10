/**
 * Shared screenshot helper for the demo store (themeforest/capture.js, scripts/docs-shots.js).
 *
 * Every section on the demo ships in the download, so nothing is hidden except the Shopify preview bar and the
 * animations. Popups are dismissed unless a shot asks for them
 * (`popups: true`), the style panel stays hidden unless the shot adds the `keep` class to it.
 */
const path = require('path');

const BASE = 'https://merci-demo.myshopify.com';
const HIDE_DEMO = `#preview-bar-iframe, #PBarNextFrameWrapper { display: none !important; }
  *, *::before, *::after { animation-duration: 0s !important; animation-delay: 0s !important; transition-duration: 0s !important; }`;
const HIDE_POPUPS = `.tm-style-switcher:not(.keep), .cookie-banner, [data-sales-popup], .sales-popup,
  .shopify-section-group-overlay-group, .back-to-top { display: none !important; }`;

async function prepare(ctx, { palette, popups } = {}) {
  await ctx.addInitScript(({ pal, pop }) => {
    try {
      if (!pop) {
        localStorage.setItem('tm_newsletter_popup', JSON.stringify({ never: true }));
        localStorage.setItem('tm_cookie_consent', JSON.stringify({ v: 1, analytics: true, marketing: true, preferences: true, ts: Date.now() }));
        sessionStorage.setItem('tm_sales_popup_dismissed', '1');
      }
      if (pal) localStorage.setItem('tm_palette', pal); else localStorage.removeItem('tm_palette');
    } catch (e) { /* sandboxed frame */ }
  }, { pal: palette || '', pop: !!popups });
}

/**
 * shot(browser, file, url, options)
 *   vp, scale       viewport and device scale
 *   palette         style panel palette (localStorage tm_palette)
 *   popups          keep popups / cookie banner (do not pre-dismiss them)
 *   full            full-page screenshot
 *   scrollTo        selector or y offset to scroll to before the shot
 *   act(page)       interaction before the shot
 *   el              selector: screenshot only this element (with `pad` px around it, clipped to the viewport)
 *   clip            explicit clip rectangle
 *   type, quality   'png' (default) or 'jpeg'
 */
async function shot(browser, file, url, { vp = { width: 1440, height: 900 }, scale = 1, palette, popups = false, full = false, scrollTo, act, el, pad = 16, clip, type = 'png', quality = 82 } = {}) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: scale, isMobile: vp.width < 600, hasTouch: vp.width < 600 });
  await prepare(ctx, { palette, popups });
  const page = await ctx.newPage();
  try {
    await page.goto(BASE + url, { waitUntil: 'load' });
    await page.addStyleTag({ content: HIDE_DEMO + (popups ? '' : HIDE_POPUPS) });
    // lazy images: scroll through the page once so every image is loaded
    await page.evaluate(async () => {
      document.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
      for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); }
      window.scrollTo(0, 0);
      await Promise.all([...document.images].map((img) => (img.complete ? 0 : new Promise((r) => { img.onload = img.onerror = r; }))));
    });
    if (scrollTo !== undefined) await page.evaluate((sel) => { const e = typeof sel === 'number' ? null : document.querySelector(sel); window.scrollTo(0, e ? e.getBoundingClientRect().top + window.scrollY - 90 : sel); }, scrollTo);
    await page.waitForTimeout(600);
    if (act) await act(page);
    await page.waitForTimeout(500);
    // headless Chrome paints <video> blank in full-page shots → show each video's poster as an image instead
    if (full) {
      await page.evaluate(() => Promise.all([...document.querySelectorAll('video[poster]')].map((v) => new Promise((r) => {
        const i = new Image(); i.className = v.className; i.alt = ''; i.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block';
        i.onload = i.onerror = r; i.src = v.poster; v.replaceWith(i);
      }))));
      await page.waitForTimeout(500);
    }
    const opts = { path: file, fullPage: full, type, quality: type === 'jpeg' ? quality : undefined };
    if (el) {
      const box = await page.locator(el).first().boundingBox();
      if (!box) throw new Error(`element not found: ${el}`);
      const x = Math.max(0, box.x - pad); const y = Math.max(0, box.y - pad);
      opts.clip = { x, y, width: Math.min(vp.width - x, box.width + pad * 2), height: Math.min(vp.height - y, box.height + pad * 2) };
    } else if (clip) opts.clip = clip;
    await page.screenshot(opts);
    console.log('✔', path.basename(file));
  } catch (e) {
    console.log('✖', path.basename(file), '—', e.message.split('\n')[0]);
  } finally {
    await ctx.close();
  }
}

/** Re-apply the hide rules after navigating inside an `act` (page.goto drops the injected style). */
const rehide = (page) => page.addStyleTag({ content: HIDE_DEMO + HIDE_POPUPS });

module.exports = { BASE, shot, rehide };
