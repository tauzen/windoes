/**
 * Playwright check of the Windows 98 size grip: a resizable window draws a
 * 12x12 grip in palette colours in its bottom-right corner, dragging the grip
 * resizes the window, the browser's own resizer is off on every window, and
 * windows that cannot resize, or are maximised, show no grip.
 */

const path = require('path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { captureColours, createAssertTracker, waitForBoot } = require('./helpers/test-harness');

const WINDOES_DIR = path.resolve(__dirname, '..', 'windoes');
const PALETTE = ['c0c0c0', 'ffffff', 'dfdfdf', '808080', '000000'];

// The 98 grip: on diagonal x + y = d, one highlight line then two shadow
// lines, three times, toward the bottom-right corner; the rest is face.
function expectedGrip() {
  const rows = [];
  for (let y = 0; y < 12; y++) {
    let row = '';
    for (let x = 0; x < 12; x++) {
      const d = x + y;
      if ([11, 15, 19].includes(d)) row += 'H';
      else if ([12, 13, 16, 17, 20, 21].includes(d)) row += 'S';
      else row += '.';
    }
    rows.push(row);
  }
  return rows;
}

async function capturePixels(page, clip) {
  const png = await page.screenshot({ clip });
  return page.evaluate(async (b64) => {
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }), {
      colorSpaceConversion: 'none',
      premultiplyAlpha: 'none',
    });
    const ctx = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d');
    ctx.drawImage(bitmap, 0, 0);
    const data = ctx.getImageData(0, 0, bitmap.width, bitmap.height).data;
    const symbol = { ffffff: 'H', 808080: 'S', c0c0c0: '.' };
    const rows = [];
    for (let y = 0; y < bitmap.height; y++) {
      let row = '';
      for (let x = 0; x < bitmap.width; x++) {
        const i = (y * bitmap.width + x) * 4;
        const hex = [data[i], data[i + 1], data[i + 2]]
          .map((v) => v.toString(16).padStart(2, '0'))
          .join('');
        row += symbol[hex] || '?';
      }
      rows.push(row);
    }
    return rows;
  }, png.toString('base64'));
}

const tracker = createAssertTracker();
const { assert } = tracker;

async function runTests() {
  const { server, baseUrl } = await startStaticServer(WINDOES_DIR);
  const browser = await launchBrowser();
  const page = await browser.newPage({
    viewport: { width: 1024, height: 768 },
    deviceScaleFactor: 1,
  });

  try {
    await waitForBoot(page, baseUrl);
    await page.evaluate(() => {
      WindoesApp.open.notepad({ filePath: '/C:/My Documents/grip.txt', content: '' });
      WindoesApp.open.minesweeper();
    });
    await page.waitForSelector('#notepadText');
    await page.evaluate(() => document.activeElement?.blur());
    const notepad = page.locator('section.window', { has: page.locator('#notepadText') });

    console.log('\nTest 1: the browser resizer is off on every window');
    const resizers = await page.evaluate(() =>
      [...document.querySelectorAll('.window')]
        .map((w) => [w.id, getComputedStyle(w).resize])
        .filter(([, r]) => r !== 'none')
    );
    assert(resizers.length === 0, `resize is none on every window (${JSON.stringify(resizers)})`);

    console.log('\nTest 2: Notepad draws the 98 grip in palette colours');
    await notepad.evaluate((el) => WindoesApp.WindowManager.bringToFront(el.dataset.windowId));
    const grip = notepad.locator(':scope > .size-grip');
    assert((await grip.count()) === 1, 'Notepad has one size grip');
    const gripBox = await grip.boundingBox();
    const winBox = await notepad.boundingBox();
    assert(
      gripBox.x + gripBox.width === winBox.x + winBox.width - 4 &&
        gripBox.y + gripBox.height === winBox.y + winBox.height - 4,
      'the grip sits inside the frame in the bottom-right corner'
    );
    const pixels = await capturePixels(page, gripBox);
    const expected = expectedGrip();
    assert(
      JSON.stringify(pixels) === JSON.stringify(expected),
      `grip pixels match the 98 pattern\n${pixels.join('\n')}`
    );
    const corner = {
      x: winBox.x + winBox.width - 40,
      y: winBox.y + winBox.height - 40,
      width: 40,
      height: 40,
    };
    const colours = Object.keys(await captureColours(page, corner));
    const offPalette = colours.filter((c) => !PALETTE.includes(c));
    assert(offPalette.length === 0, `the corner has only palette colours (${offPalette})`);

    console.log('\nTest 3: dragging the grip by 50x40 grows the window by 50x40');
    const before = await notepad.boundingBox();
    const startX = gripBox.x + 6;
    const startY = gripBox.y + 6;
    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(startX + 25, startY + 20, { steps: 3 });
    await page.mouse.move(startX + 50, startY + 40, { steps: 3 });
    await page.mouse.up();
    const after = await notepad.boundingBox();
    assert(
      after.width - before.width === 50 && after.height - before.height === 40,
      `window grew by ${after.width - before.width}x${after.height - before.height}`
    );
    assert(after.x === before.x && after.y === before.y, 'the window did not move');

    console.log('\nTest 4: a window that cannot resize shows no grip');
    const minesweeperGrips = await page.locator('#minesweeperWindow .size-grip').count();
    assert(minesweeperGrips === 0, 'Minesweeper has no grip');

    console.log('\nTest 5: a maximised window shows no grip');
    await notepad.locator('.ctrl-max').click();
    await page.waitForFunction(
      (el) => el.classList.contains('maximized'),
      await notepad.elementHandle()
    );
    assert(!(await grip.isVisible()), 'the grip is hidden while maximised');
  } finally {
    await browser.close();
    server.close();
  }
  tracker.exitWithSummary();
}

runTests().catch((err) => {
  console.error('Test runner error:', err);
  process.exit(1);
});
