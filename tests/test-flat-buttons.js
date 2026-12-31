/**
 * Playwright check of a flat Quick Launch button, as in Windows 98: flat at
 * rest, the thin raised edge under the pointer, the thin sunken edge while the
 * mouse button is held down on it.
 */
const assert = require('node:assert/strict');
const path = require('node:path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { capturePixelRows, waitForBoot } = require('./helpers/test-harness');

const HILIGHT = 'ffffff';
const FACE = 'c0c0c0';
const SHADOW = '808080';

// The button's four 1 px edges, read from a screenshot of its box.
async function edges(page, box) {
  const rows = await capturePixelRows(page, box);
  const last = rows.length - 1;
  const col = (x) => rows.slice(1, last).map((row) => row[x]);
  const one = (pixels) => {
    const set = [...new Set(pixels)];
    return set.length === 1 ? set[0] : set.join('/');
  };
  return {
    top: one(rows[0].slice(0, -1)),
    left: one(col(0)),
    bottom: one(rows[last].slice(1)),
    right: one(col(rows[0].length - 1)),
  };
}

async function run() {
  const { server, baseUrl } = await startStaticServer(path.resolve(__dirname, '..', 'windoes'));
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  try {
    await waitForBoot(page, baseUrl);
    const button = page.locator('.ql-btn.ql-ie');
    const b = await button.boundingBox();
    const box = { x: b.x, y: b.y, width: b.width, height: b.height };
    // Away from the icon, which is centred and smaller than the button.
    const cx = b.x + b.width / 2;
    const cy = b.y + b.height / 2;

    await page.mouse.move(799, 300);
    assert.deepEqual(
      await edges(page, box),
      { top: FACE, left: FACE, bottom: FACE, right: FACE },
      'Quick Launch button is flat at rest'
    );

    await page.mouse.move(cx, cy);
    assert.deepEqual(
      await edges(page, box),
      { top: HILIGHT, left: HILIGHT, bottom: SHADOW, right: SHADOW },
      'Quick Launch button draws the thin raised edge under the pointer'
    );

    await page.mouse.down();
    assert.deepEqual(
      await edges(page, box),
      { top: SHADOW, left: SHADOW, bottom: HILIGHT, right: HILIGHT },
      'Quick Launch button draws the thin sunken edge while pressed'
    );
    console.log('Quick Launch button: flat, raised on hover, sunken when pressed');

    // Release off the button, so the press does not open a window.
    await page.mouse.move(799, 300);
    await page.mouse.up();
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
