/**
 * Playwright check of the Windows 98 band grip: the taskbar bands and every
 * IE and Explorer band, the menu bar included, start with the same 3 px raised
 * grip, as tall as the band's content. Notepad's menu bar is not a band and has
 * no grip.
 */
const assert = require('node:assert/strict');
const path = require('node:path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { capturePixelRows, waitForBoot } = require('./helpers/test-harness');

const HILIGHT = 'ffffff';
const FACE = 'c0c0c0';
const SHADOW = '808080';

// The raised grip, row by row: a hilight top row, then hilight, face, shadow
// columns, then a shadow bottom row.
function gripRows(height) {
  return Array.from({ length: height }, (_, y) => {
    if (y === height - 1) return [SHADOW, SHADOW, SHADOW];
    if (y === 0) return [HILIGHT, HILIGHT, SHADOW];
    return [HILIGHT, FACE, SHADOW];
  });
}

// The 3 px wide strip at the left of a band's content box, full content height.
function bandStart(page, selector) {
  return page.evaluate((sel) => {
    const el = document.querySelector(sel);
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const top = parseFloat(style.paddingTop);
    const height = el.clientHeight - top - parseFloat(style.paddingBottom);
    return { x: rect.left + parseFloat(style.paddingLeft), y: rect.top + top, width: 3, height };
  }, selector);
}

async function expectGrip(page, label, clip) {
  const rows = await capturePixelRows(page, clip);
  assert.deepEqual(rows, gripRows(clip.height), `${label} starts with the 98 band grip`);
  console.log(`${label}: ${clip.height} px grip`);
}

async function run() {
  const { server, baseUrl } = await startStaticServer(path.resolve(__dirname, '..', 'windoes'));
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  try {
    await waitForBoot(page, baseUrl);
    await page.mouse.move(799, 300);

    await expectGrip(page, 'Quick Launch', await bandStart(page, '.quick-launch'));
    const divider = await page.locator('.task-divider').boundingBox();
    await expectGrip(page, 'Task buttons', divider);

    for (const [name, open, id] of [
      ['Internet Explorer', 'internetExplorer', '#ieWindow'],
      ['Explorer', 'myComputer', '#myComputerWindow'],
    ]) {
      await page.evaluate((o) => window.WindoesApp.open[o](), open);
      await page.waitForSelector(`${id} .address-row`);
      await page.mouse.move(799, 300);
      await expectGrip(page, `${name} menu bar`, await bandStart(page, `${id} .menubar`));
      await expectGrip(page, `${name} toolbar`, await bandStart(page, `${id} .toolbar`));
      await expectGrip(page, `${name} address bar`, await bandStart(page, `${id} .address-row`));
      if (id === '#ieWindow') {
        await expectGrip(
          page,
          'Internet Explorer Links',
          await bandStart(page, `${id} .links-band`)
        );
        const label = await page.locator(`${id} .links-band .links-label`).textContent();
        assert.equal(label, 'Links', 'the Links band is labelled "Links"');
      }
    }

    await page.evaluate(() => window.WindoesApp.open.notepad());
    await page.waitForSelector('#notepadWindow .menubar');
    await page.mouse.move(799, 300);
    const notepad = await bandStart(page, '#notepadWindow .menubar');
    const rows = await capturePixelRows(page, notepad);
    assert.ok(
      rows.every((row) => row.every((hex) => hex === FACE)),
      `Notepad's menu bar starts with plain face, no grip\n${rows.join('\n')}`
    );
    console.log('Notepad menu bar: no grip');
  } finally {
    await browser.close();
    server.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
