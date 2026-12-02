#!/usr/bin/env node
/**
 * Opens Chrome (own profile dist/.admin-profile-chrome, git-ignored) on the Merci demo theme editor and waits until
 * someone has logged in to the Shopify admin in that window. The login stays in the profile, so
 * themeforest/capture-admin.js can take the admin screenshots for the documentation without asking again.
 *
 *   node themeforest/admin-login.js
 *
 * Nothing is clicked or saved here: the script only waits for the editor to load.
 */
const fs = require('fs');
const path = require('path');
const { PROFILE, openChrome, closeChrome } = require('./admin-chrome');

const EDITOR = 'https://admin.shopify.com/store/merci-demo/themes/161508261959/editor';

(async () => {
  const { browser, ctx } = await openChrome(EDITOR);
  console.log('▶ Log in to the Shopify admin in the Chrome window that just opened (waiting up to 30 minutes)…');
  const until = Date.now() + 30 * 60 * 1000;
  while (Date.now() < until && browser.isConnected()) {
    for (const pg of ctx.pages()) {
      if (/admin\.shopify\.com\/store\/merci-demo\/themes\/\d+\/editor/.test(pg.url()) && await pg.locator('iframe').count().catch(() => 0)) {
        await new Promise((r) => setTimeout(r, 4000));
        fs.writeFileSync(path.join(PROFILE, 'LOGGED_IN'), new Date().toISOString());
        console.log('✔ Logged in — the theme editor is open. Closing the window.');
        await closeChrome(browser);
        return;
      }
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
  console.log(browser.isConnected() ? '✖ Timed out waiting for the login' : '✖ The window was closed before the editor opened');
  process.exit(1);
})();
