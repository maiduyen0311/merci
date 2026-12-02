#!/usr/bin/env node
/**
 * Merci demo — logo per style-switcher palette (user 2026-12-02 "đổi màu cả logo theo style").
 *
 *   node scripts/demo/merci-logos.js
 *
 * Source: demos/merci/images/logo.png (the demo store logo, "M≡RCI." — dark letters, rose "E" bars, transparent).
 * Every pixel keeps its alpha; rose pixels take the palette accent, dark pixels the letter colour.
 * Output: demos/merci/images/logo-<palette>.png (light header) and logo-<palette>-light.png (dark footer).
 * The files are uploaded with demo-import (--only files) and set in demos/merci/config/settings_data.json
 * (style_palette_N_logo / _logo_footer).
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const DIR = path.join(__dirname, '..', '..', 'demos', 'merci', 'images');
// letters / "E" bars — the E follows the palette accent (style_palette_N_accent in config/settings_schema.json)
const VARIANTS = {
  'logo-sage': { letters: '#1f2a22', mark: '#6f8f7a' },
  'logo-ocean': { letters: '#1e2d3f', mark: '#4f6d8f' },
  'logo-ocean-light': { letters: '#ffffff', mark: '#9db4cf' },
  'logo-terracotta': { letters: '#2e1d15', mark: '#c0714f' },
  'logo-noir': { letters: '#000000', mark: '#8c8c8c' },
  'logo-noir-light': { letters: '#ffffff', mark: '#a6a6a6' },
};

(async () => {
  const src = fs.readFileSync(path.join(DIR, 'logo.png')).toString('base64');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const [name, colours] of Object.entries(VARIANTS)) {
    const png = await page.evaluate(async ({ src, colours }) => {
      const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
      const img = new Image();
      img.src = 'data:image/png;base64,' + src;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const d = ctx.getImageData(0, 0, c.width, c.height);
      const letters = hex(colours.letters);
      const mark = hex(colours.mark);
      for (let i = 0; i < d.data.length; i += 4) {
        if (!d.data[i + 3]) continue;
        const rose = d.data[i] - d.data[i + 2] > 40; // rose #bf7069 vs near-black letters
        const to = rose ? mark : letters;
        d.data[i] = to[0];
        d.data[i + 1] = to[1];
        d.data[i + 2] = to[2];
      }
      ctx.putImageData(d, 0, 0);
      return c.toDataURL('image/png').split(',')[1];
    }, { src, colours });
    fs.writeFileSync(path.join(DIR, `${name}.png`), Buffer.from(png, 'base64'));
    console.log(`✔ ${name}.png`);
  }
  await browser.close();
})();
