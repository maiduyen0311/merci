/**
 * Starts a normal Chrome window (not a Playwright-launched one: Shopify's login shows a captcha loop to automated
 * browsers) with its own profile (dist/.admin-profile-chrome, git-ignored) and a local debugging port, then lets
 * Playwright attach to it. Used by admin-login.js and capture-admin.js.
 */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');

const PROFILE = path.join(__dirname, '..', 'dist', '.admin-profile-chrome');
const PORT = 9333;
const CHROME = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((p) => p && fs.existsSync(p));

async function openChrome(url) {
  fs.mkdirSync(PROFILE, { recursive: true });
  let browser = await chromium.connectOverCDP(`http://127.0.0.1:${PORT}`).catch(() => null);
  if (!browser) {
    spawn(CHROME, [`--user-data-dir=${PROFILE}`, `--remote-debugging-port=${PORT}`, '--no-first-run', '--no-default-browser-check', '--window-size=1440,980', url],
      { detached: true, stdio: 'ignore' }).unref();
    for (let i = 0; i < 90 && !browser; i++) {
      await new Promise((r) => setTimeout(r, 500));
      browser = await chromium.connectOverCDP(`http://127.0.0.1:${PORT}`).catch(() => null);
    }
  }
  if (!browser) throw new Error('could not start Chrome');
  const ctx = browser.contexts()[0];
  return { browser, ctx };
}

/** Close the Chrome window started by openChrome. */
async function closeChrome(browser) {
  const cdp = await browser.newBrowserCDPSession().catch(() => null);
  if (cdp) await cdp.send('Browser.close').catch(() => {});
  await browser.close().catch(() => {});
}

module.exports = { PROFILE, openChrome, closeChrome };
