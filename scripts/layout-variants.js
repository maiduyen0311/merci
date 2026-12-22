#!/usr/bin/env node
/**
 * Layout example templates (user 2026-12-02: shoppers / buyers can preview other layouts from the style panel).
 *
 *   node scripts/layout-variants.js
 *
 * Writes, next to each source template, in templates/ (shipped) and demos/merci/templates/ (demo content):
 *   index.header-inline.json          the home page with the inline header (sections/header.liquid reads the suffix)
 *   collection.sidebar-left.json      sidebar on the left
 *   collection.filter-drawer.json     no sidebar, filters in a drawer
 *   collection.card-classic.json      Classic cards, square images
 *   collection.card-minimal.json      Minimal cards
 *   product.classic.json              classic product gallery
 * Re-run after editing index.json / collection.json / product.json so the examples keep the same content.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DIRS = ['templates', 'demos/merci/templates'];
const HEADER = '/*\n * Layout example: a copy of <src> with other settings. Assign it to a page in the theme editor (template picker) or delete it.\n */\n';

const read = (file) => {
  const raw = fs.readFileSync(file, 'utf8').replace(/^﻿/, '');
  return JSON.parse(raw.replace(/^\s*\/\*[\s\S]*?\*\/\s*/, ''));
};
const mainOf = (tpl, type) => Object.values(tpl.sections).find((s) => s.type === type);

const VARIANTS = {
  'index.json': { 'index.header-inline.json': () => {} },
  'collection.json': {
    'collection.sidebar-left.json': (m) => { m.settings.sidebar_position = 'left'; },
    'collection.filter-drawer.json': (m) => { m.settings.filter_type = 'drawer'; m.settings.columns_desktop = 4; },
    'collection.card-classic.json': (m) => { m.settings.card_layout = 'classic'; m.settings.image_ratio = 'square'; },
    'collection.card-minimal.json': (m) => { m.settings.card_layout = 'minimal'; },
  },
  'product.json': { 'product.classic.json': (m) => { m.settings.layout_style = 'classic'; } },
};
const MAIN = { 'collection.json': 'main-collection-product-grid', 'product.json': 'main-product' };

for (const dir of DIRS) {
  for (const [src, outs] of Object.entries(VARIANTS)) {
    const file = path.join(ROOT, dir, src);
    if (!fs.existsSync(file)) continue;
    for (const [out, change] of Object.entries(outs)) {
      const tpl = read(file);
      if (MAIN[src]) {
        const main = mainOf(tpl, MAIN[src]);
        if (!main) throw new Error(`${dir}/${src}: no ${MAIN[src]} section`);
        main.settings = main.settings || {};
        change(main);
      }
      fs.writeFileSync(path.join(ROOT, dir, out), HEADER.replace(/<src>/g, src) + JSON.stringify(tpl, null, 2) + '\n');
      console.log('✔', `${dir}/${out}`);
    }
  }
}
