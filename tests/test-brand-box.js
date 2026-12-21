/**
 * Playwright tests for the brand box at the right end of the Internet
 * Explorer and My Computer toolbar bands.
 *
 * The box is a 38x38 sunken square that shows the Windoes flag
 * (icon-src/windoes-brand.txt) in palette and art colours only. Internet
 * Explorer waves the flag while a page loads and shows the still flag once the
 * page has loaded or Stop is pressed; Explorer's flag never waves. In the touch
 * layout both toolbars keep every button reachable beside the box.
 */

const path = require('path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const {
  CHROME_COLOURS,
  capturePixelRows,
  createAssertTracker,
  waitForBoot,
} = require('./helpers/test-harness');

const WINDOES_DIR = path.resolve(__dirname, '..', 'windoes');

const tracker = createAssertTracker();
const { assert } = tracker;

const STILL = 0;
const WAVE_FRAMES = 8;
const SLOW_URL = 'https://brand-box.test/slow';

const IE = { name: 'Internet Explorer', band: '#ieWindow .toolbar-band', last: '#historyBtn' };
const EXPLORER = {
  name: 'My Computer',
  band: '#myComputerWindow .toolbar-band',
  last: '#explorerViewsBtn',
};

// Every frame of the brand strip drawn over the button face, as rows of
// 'rrggbb'; index 0 is the still flag, 1..WAVE_FRAMES the wave.
function loadFrames(page) {
  return page.evaluate(async (count) => {
    const img = new Image();
    img.src = new URL('icons/windoes-brand-36.png', document.baseURI).href;
    await img.decode();
    if (img.naturalWidth !== 36 * (count + 1) || img.naturalHeight !== 36) {
      throw new Error(`the brand strip is ${img.naturalWidth}x${img.naturalHeight}`);
    }
    return Array.from({ length: count + 1 }, (_, n) => {
      const ctx = new OffscreenCanvas(36, 36).getContext('2d');
      ctx.fillStyle = '#c0c0c0';
      ctx.fillRect(0, 0, 36, 36);
      ctx.drawImage(img, -36 * n, 0);
      const data = ctx.getImageData(0, 0, 36, 36).data;
      const rows = [];
      for (let y = 0; y < 36; y++) {
        const row = [];
        for (let x = 0; x < 36; x++) {
          const i = (y * 36 + x) * 4;
          row.push(
            [data[i], data[i + 1], data[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join('')
          );
        }
        rows.push(row);
      }
      return rows;
    });
  }, WAVE_FRAMES);
}

const boxBox = (page, band) => page.locator(`${band} .brand-box`).boundingBox();

// The frame the box shows now: its index in `frames`, or -1 for none.
async function shownFrame(page, band, frames) {
  const box = await boxBox(page, band);
  const inner = await capturePixelRows(page, { x: box.x + 1, y: box.y + 1, width: 36, height: 36 });
  const key = JSON.stringify(inner);
  return frames.findIndex((f) => JSON.stringify(f) === key);
}

// The frames the box shows over `ms`, sampled every 40 ms.
async function framesOver(page, band, frames, ms) {
  const seen = [];
  const end = Date.now() + ms;
  while (Date.now() < end) {
    seen.push(await shownFrame(page, band, frames));
    await page.waitForTimeout(40);
  }
  return seen;
}

// The box sits at the right end of the band, after the last button, as a
// 38x38 square with a 1 px sunken edge, and the band shows only the chrome
// colours and the flag's colours.
async function assertBox(page, win, frames) {
  const geo = await page.$eval(
    win.band,
    (band, last) => {
      const rect = (el) => el.getBoundingClientRect().toJSON();
      const box = band.querySelector('.brand-box');
      return {
        band: rect(band),
        box: box && rect(box),
        last: rect(band.querySelector(last)),
        isLastChild: band.lastElementChild === box,
      };
    },
    win.last
  );
  assert(geo.box !== null, `${win.name}: the toolbar band has a brand box`);
  if (!geo.box) return;
  assert(
    geo.box.width === 38 && geo.box.height === 38,
    `${win.name}: the box is 38x38 (got ${geo.box.width}x${geo.box.height})`
  );
  assert(
    geo.isLastChild && geo.box.left >= geo.last.right && geo.band.right - geo.box.right === 2,
    `${win.name}: the box ends the band, right of the last button (${JSON.stringify(geo)})`
  );
  assert(
    geo.box.top === geo.band.top + 1 && geo.box.bottom === geo.band.bottom - 1,
    `${win.name}: the box fills the band between its edges (${JSON.stringify(geo)})`
  );

  const rows = await capturePixelRows(page, {
    x: geo.box.left,
    y: geo.box.top,
    width: 38,
    height: 38,
  });
  const edge = [rows[0][5], rows[5][0], rows[37][5], rows[5][37]].join();
  assert(edge === '808080,808080,ffffff,ffffff', `${win.name}: the box is sunken (got ${edge})`);

  const art = new Set(frames.flat(2));
  const band = await capturePixelRows(page, geo.band);
  const other = [...new Set(band.flat())].filter((c) => !CHROME_COLOURS.includes(c) && !art.has(c));
  assert(other.length === 0, `${win.name}: palette and art colours only (others: ${other})`);
}

async function assertTouchToolbar(page, win) {
  const r = await page.$eval(
    win.band,
    (band, last) => {
      const toolbar = band.querySelector('.toolbar');
      const window = band.closest('.window').getBoundingClientRect();
      toolbar.scrollLeft = toolbar.scrollWidth;
      const lastBtn = band.querySelector(last).getBoundingClientRect();
      const box = band.querySelector('.brand-box').getBoundingClientRect();
      const bar = toolbar.getBoundingClientRect();
      return {
        lastVisible: lastBtn.left >= bar.left && lastBtn.right <= bar.right,
        boxClear: box.left >= bar.right,
        inWindow: box.right <= window.right && bar.width > 0,
      };
    },
    win.last
  );
  assert(
    r.lastVisible && r.boxClear && r.inWindow,
    `${win.name}: below 700 px the toolbar scrolls to its last button beside the box (${JSON.stringify(r)})`
  );
}

async function runTests() {
  const { server, baseUrl } = await startStaticServer(WINDOES_DIR);
  const browser = await launchBrowser();
  const ctx = await browser.newContext({ deviceScaleFactor: 1 });
  const page = await ctx.newPage();

  // The slow page loads only when the test lets it; the same page with a query
  // never loads.
  let release = () => {};
  await ctx.route(/^https:\/\/brand-box\.test\/slow/, async (route) => {
    if (route.request().url() !== SLOW_URL) return;
    await new Promise((resolve) => (release = resolve));
    await route
      .fulfill({ contentType: 'text/html', body: '<h1 id="slow">Slow page</h1>' })
      .catch(() => {});
  });

  try {
    await waitForBoot(page, baseUrl);
    const frames = await loadFrames(page);
    const loading = () => page.evaluate(() => WindoesApp.state.get().browser.loading);

    console.log('\nTest 1: Internet Explorer ends its toolbar band with the still flag');
    await page.evaluate(() => WindoesApp.open.internetExplorer());
    await page.waitForSelector(`${IE.band} ${IE.last}`);
    await page.mouse.move(0, 0);
    await assertBox(page, IE, frames);
    const idle = await framesOver(page, IE.band, frames, 400);
    assert(
      idle.every((f) => f === STILL),
      `the idle box shows the still flag (got ${idle})`
    );

    console.log('\nTest 2: the flag waves while a page loads, and stills once it has loaded');
    await page.evaluate((url) => WindoesApp.browser.navigate(url), SLOW_URL);
    assert(await loading(), 'the browser slice is loading');
    const waving = await framesOver(page, IE.band, frames, 1200);
    const waveFrames = new Set(waving);
    assert(
      waving.every((f) => f >= 1) && waveFrames.size >= 4,
      `the box steps through the wave frames while loading (got ${waving})`
    );
    release();
    await page.frameLocator('#browserFrame').locator('#slow').waitFor({ timeout: 5000 });
    assert(!(await loading()), 'the browser slice stops loading once the page has loaded');
    const loaded = await framesOver(page, IE.band, frames, 400);
    assert(
      loaded.every((f) => f === STILL),
      `the box shows the still flag after the load (got ${loaded})`
    );

    console.log('\nTest 3: Stop stills the flag while the page is still loading');
    await page.evaluate((url) => WindoesApp.browser.navigate(`${url}?again`), SLOW_URL);
    const before = await framesOver(page, IE.band, frames, 300);
    assert(
      before.every((f) => f >= 1),
      `the box waves before Stop (got ${before})`
    );
    await page.click('#stopBtn');
    assert(!(await loading()), 'Stop ends loading in the browser slice');
    const stopped = await framesOver(page, IE.band, frames, 400);
    assert(
      stopped.every((f) => f === STILL),
      `the box shows the still flag after Stop (got ${stopped})`
    );

    console.log('\nTest 4: My Computer ends its toolbar band with a flag that never waves');
    await page.evaluate(() => WindoesApp.open.myComputer());
    await page.waitForSelector(`${EXPLORER.band} ${EXPLORER.last}`);
    await page.mouse.move(0, 0);
    await assertBox(page, EXPLORER, frames);
    await page.evaluate((url) => WindoesApp.browser.navigate(`${url}?explorer`), SLOW_URL);
    const explorer = await framesOver(page, EXPLORER.band, frames, 400);
    assert(
      explorer.every((f) => f === STILL),
      `Explorer's box keeps the still flag while Internet Explorer loads (got ${explorer})`
    );

    console.log('\nTest 5: below 700 px both toolbars stay usable beside the box');
    await page.setViewportSize({ width: 600, height: 800 });
    await page.waitForTimeout(200);
    await assertTouchToolbar(page, IE);
    await assertTouchToolbar(page, EXPLORER);
  } finally {
    release();
    await ctx.close();
    await browser.close();
    server.close();
  }

  tracker.exitWithSummary();
}

runTests().catch((error) => {
  console.error(error);
  process.exit(1);
});
