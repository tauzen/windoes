// In the production build every file the shell loads exists. The build moves
// the stylesheets into `assets/` and copies `public/` as is, so a URL that
// works against the unbundled source can point at a missing file once built.
// The other browser tests run the unbundled source, where that does not show.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { launchBrowser } = require('./launch-browser');
const { waitForBoot } = require('./helpers/test-harness');

const ROOT = path.resolve(__dirname, '..');

// Resource types that must never come back as a page. The preview server
// answers a missing file with `index.html` and status 200.
const ASSET_TYPES = new Set(['image', 'font', 'stylesheet', 'script']);

// Handles that open nothing by themselves or open the file chooser.
const SKIPPED_HANDLES = new Set(['app', 'htmlFile']);

function failureReason(response) {
  if (response.status() >= 400) return `status ${response.status()}`;
  const type = response.headers()['content-type'] || '';
  if (ASSET_TYPES.has(response.request().resourceType()) && type.includes('text/html')) {
    return `${response.request().resourceType()} served as ${type}`;
  }
  return null;
}

async function run() {
  const { build, preview } = await import('vite');
  const { APPS } = await import('../windoes/apps.js');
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
    const failures = new Map();
    let checked = 0;
    page.on('response', (response) => {
      if (!response.url().startsWith(baseUrl)) return;
      checked += 1;
      const reason = failureReason(response);
      if (reason) failures.set(response.url(), reason);
    });

    await waitForBoot(page, baseUrl);
    await page.click('#startButton');
    await page.hover('#menuPrograms');
    await page.waitForSelector('#programsSubmenu.open');
    await page.keyboard.press('Escape');

    const handles = await page.evaluate(() => Object.keys(window.WindoesApp.open));
    for (const handle of handles.filter((name) => !SKIPPED_HANDLES.has(name))) {
      await page.evaluate((name) => window.WindoesApp.open[name](), handle);
    }
    for (const app of APPS.filter((entry) => entry.page)) {
      await page.evaluate((id) => window.WindoesApp.open.app(id), app.id);
    }
    // A local path that does not exist shows the IE error page.
    await page.evaluate(() => window.WindoesApp.browser.navigate('C:\\missing-page.html'));
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);

    const report = [...failures].map(([url, reason]) => `${url} (${reason})`);
    assert.deepEqual(report, [], 'every file loads in the production build');
    assert.ok(checked >= 50, `checked ${checked} responses`);
    console.log(`PASS: ${checked} responses load in the production build`);

    // A text file shows in Windoes Mono, loaded inside the opaque-origin frame.
    await page.evaluate(() => window.WindoesApp.browser.navigate('C:\\My Documents\\Hello.txt'));
    const textFrame = await (await page.$('#browserFrame')).contentFrame();
    await textFrame.waitForSelector('pre');
    const monoStatus = await textFrame.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].find((face) => face.family.includes('Windoes Mono'))?.status;
    });
    assert.equal(monoStatus, 'loaded', 'Windoes Mono loads in the IE text page');
    console.log('PASS: Windoes Mono loads in the IE text page');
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
