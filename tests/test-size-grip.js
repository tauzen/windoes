/**
 * Playwright check of the Windows 98 size grip: a resizable window with a
 * status bar draws a 12x12 grip in palette colours in the bar's bottom-right
 * corner; a resizable window without one draws no grip but resizes from its
 * frame corner. Dragging either resizes the window, the browser's own resizer
 * is off on every window, and windows that cannot resize, or are maximised,
 * have no handle.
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

// Drags from (x, y) by 50x40 and returns how much the window grew and moved.
async function dragBy50x40(page, win, x, y) {
  const before = await win.boundingBox();
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 25, y + 20, { steps: 3 });
  await page.mouse.move(x + 50, y + 40, { steps: 3 });
  await page.mouse.up();
  const after = await win.boundingBox();
  return {
    grew: [after.width - before.width, after.height - before.height],
    moved: after.x !== before.x || after.y !== before.y,
  };
}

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
      WindoesApp.open.internetExplorer();
      WindoesApp.open.minesweeper();
    });
    await page.waitForSelector('#notepadText');
    await page.waitForSelector('#ieWindow .status');
    await page.evaluate(() => document.activeElement?.blur());
    const notepad = page.locator('section.window', { has: page.locator('#notepadText') });
    const ie = page.locator('#ieWindow');

    console.log('\nTest 1: the browser resizer is off on every window');
    const resizers = await page.evaluate(() =>
      [...document.querySelectorAll('.window')]
        .map((w) => [w.id, getComputedStyle(w).resize])
        .filter(([, r]) => r !== 'none')
    );
    assert(resizers.length === 0, `resize is none on every window (${JSON.stringify(resizers)})`);

    console.log('\nTest 2: Notepad has no status bar, so it draws no grip');
    await notepad.evaluate((el) => WindoesApp.WindowManager.bringToFront(el.dataset.windowId));
    assert((await notepad.locator('.size-grip').count()) === 0, 'Notepad has no size grip');
    const winBox = await notepad.boundingBox();
    // Inside the 4 px frame the corner is the text area's field edge and
    // white text area only: no face or shadow pixels from a grip.
    const inner = await captureColours(page, {
      x: winBox.x + winBox.width - 16,
      y: winBox.y + winBox.height - 16,
      width: 12,
      height: 12,
    });
    const notField = Object.keys(inner).filter((c) => !['ffffff', 'dfdfdf'].includes(c));
    assert(notField.length === 0, `the corner holds only the text area (${notField})`);

    console.log("\nTest 3: dragging Notepad's frame corner by 50x40 grows it by 50x40");
    const cornerX = winBox.x + winBox.width - 2;
    const cornerY = winBox.y + winBox.height - 2;
    const cornerCursor = await page.evaluate(
      ({ x, y }) => getComputedStyle(document.elementFromPoint(x, y)).cursor,
      { x: cornerX, y: cornerY }
    );
    assert(cornerCursor === 'nwse-resize', `the frame corner shows ${cornerCursor}`);
    const notepadDrag = await dragBy50x40(page, notepad, cornerX, cornerY);
    assert(
      notepadDrag.grew[0] === 50 && notepadDrag.grew[1] === 40,
      `Notepad grew by ${notepadDrag.grew.join('x')}`
    );
    assert(!notepadDrag.moved, 'Notepad did not move');

    console.log('\nTest 4: Internet Explorer draws the 98 grip in its status bar corner');
    await ie.evaluate((el) => WindoesApp.WindowManager.bringToFront(el.dataset.windowId));
    const grip = ie.locator(':scope > .status > .size-grip');
    assert((await ie.locator('.size-grip').count()) === 1, 'IE has one size grip');
    assert((await grip.count()) === 1, 'the grip is in the status bar');
    const gripBox = await grip.boundingBox();
    const statusBox = await ie.locator(':scope > .status').boundingBox();
    assert(
      gripBox.x + gripBox.width === statusBox.x + statusBox.width &&
        gripBox.y + gripBox.height === statusBox.y + statusBox.height,
      'the grip sits in the bottom-right corner of the status bar'
    );
    const lastPanel = await ie.locator('.ie-status-zone').boundingBox();
    assert(
      lastPanel.x + lastPanel.width <= gripBox.x,
      'the last status panel leaves room for the grip'
    );
    const pixels = await capturePixels(page, gripBox);
    const expected = expectedGrip();
    assert(
      JSON.stringify(pixels) === JSON.stringify(expected),
      `grip pixels match the 98 pattern\n${pixels.join('\n')}`
    );
    const ieBox = await ie.boundingBox();
    const corner = {
      x: ieBox.x + ieBox.width - 40,
      y: ieBox.y + ieBox.height - 40,
      width: 40,
      height: 40,
    };
    const colours = Object.keys(await captureColours(page, corner));
    const offPalette = colours.filter((c) => !PALETTE.includes(c));
    assert(offPalette.length === 0, `the corner has only palette colours (${offPalette})`);
    assert(
      (await ie.locator('.frame-resize-corner').count()) === 0,
      'IE has no frame corner handle besides the grip'
    );

    console.log("\nTest 5: dragging IE's grip by 50x40 grows it by 50x40");
    const ieDrag = await dragBy50x40(page, ie, gripBox.x + 6, gripBox.y + 6);
    assert(ieDrag.grew[0] === 50 && ieDrag.grew[1] === 40, `IE grew by ${ieDrag.grew.join('x')}`);
    assert(!ieDrag.moved, 'IE did not move');

    console.log('\nTest 6: a window that cannot resize has no handle');
    const minesweeperHandles = await page
      .locator('#minesweeperWindow .size-grip, #minesweeperWindow .frame-resize-corner')
      .count();
    assert(minesweeperHandles === 0, 'Minesweeper has no grip and no frame corner');

    console.log('\nTest 7: a maximised window has no handle');
    for (const win of [ie, notepad]) {
      await win.evaluate((el) => WindoesApp.WindowManager.bringToFront(el.dataset.windowId));
      await win.locator('.ctrl-max').click();
      await page.waitForFunction(
        (el) => el.classList.contains('maximized'),
        await win.elementHandle()
      );
    }
    assert(!(await grip.isVisible()), 'the IE grip is hidden while maximised');
    assert(
      !(await notepad.locator('.frame-resize-corner').isVisible()),
      'the Notepad frame corner is off while maximised'
    );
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
