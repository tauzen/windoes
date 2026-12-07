// In the production build every app icon loads. The build moves the
// stylesheets into `assets/`, so an icon URL that resolves against the
// stylesheet instead of the page points at a missing file. The other browser
// tests run the unbundled source, where that mistake does not show.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { launchBrowser } = require('./launch-browser');
const { waitForBoot } = require('./helpers/test-harness');

const ROOT = path.resolve(__dirname, '..');

// Every element that draws an app icon from the app table.
const ICON_SELECTOR = [
  '#desktopIcons .icon-graphic',
  '.ql-ie',
  '.task-button .task-icon',
  '.app-title-logo',
  '.menu-icon',
  '.submenu-icon',
].join(', ');

async function run() {
  const { build, preview } = await import('vite');
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'windoes-dist-'));
  let server;
  let browser;
  try {
    const configFile = path.join(ROOT, 'vite.config.js');
    await build({ configFile, logLevel: 'error', build: { outDir, emptyOutDir: true } });
    server = await preview({
      configFile,
      logLevel: 'error',
      build: { outDir },
      preview: { host: '127.0.0.1', port: 0, strictPort: false },
    });
    const baseUrl = server.resolvedUrls.local[0].replace(/\/$/, '');

    browser = await launchBrowser();
    const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
    await waitForBoot(page, baseUrl);
    // Show a window caption, a task button and the Start menu icons.
    await page.dblclick('#iconMyComputer');
    await page.waitForSelector('#myComputerWindow .app-title-logo');
    await page.click('#startButton');
    await page.hover('#menuPrograms');
    await page.waitForSelector('#programsSubmenu.open');

    const urls = await page.$$eval(ICON_SELECTOR, (elements) =>
      elements
        .map((element) => /url\("(.+)"\)/.exec(getComputedStyle(element).backgroundImage)?.[1])
        .filter(Boolean)
    );
    assert.ok(urls.length >= 10, `found ${urls.length} app icons`);
    // Decode each icon as an image. A status check is not enough: the preview
    // server answers a missing file with the page itself and status 200.
    const failed = await page.evaluate(
      (urls) =>
        Promise.all(
          urls.map(
            (url) =>
              new Promise((resolve) => {
                const image = new Image();
                image.onload = () => resolve(image.naturalWidth > 0 ? null : url);
                image.onerror = () => resolve(url);
                image.src = url;
              })
          )
        ).then((results) => results.filter(Boolean)),
      [...new Set(urls)]
    );
    assert.deepEqual(failed, [], 'every app icon loads in the production build');
    console.log(`PASS: ${new Set(urls).size} app icons load in the production build`);
  } finally {
    await browser?.close();
    await server?.close();
    fs.rmSync(outDir, { recursive: true, force: true });
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
