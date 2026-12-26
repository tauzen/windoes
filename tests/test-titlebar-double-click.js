/**
 * Double-clicking a window's title bar maximises it, and a second double-click
 * restores it, as in Windows 98. A real mouse double-click is used: the drag
 * that a title-bar press starts must not take the clicks away from the title
 * bar. Dragging still moves the window.
 */

const path = require('path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { createAssertTracker, waitForBoot } = require('./helpers/test-harness');

const WINDOES_DIR = path.resolve(__dirname, '..', 'windoes');
const tracker = createAssertTracker();
const { assert } = tracker;

const WINDOWS = [
  { open: 'notepad', id: 'notepad', selector: '#notepadWindow' },
  { open: 'internetExplorer', id: 'ie', selector: '#ieWindow' },
  { open: 'myComputer', id: 'myComputer', selector: '#myComputerWindow' },
];

async function runTests() {
  const { server, baseUrl } = await startStaticServer(WINDOES_DIR);
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  const maximized = (id) =>
    page.evaluate((id) => Boolean(window.WindoesApp.state.get().windows.byId[id]?.maximized), id);

  try {
    await waitForBoot(page, baseUrl);

    console.log('\nTest 1: a title-bar double-click maximises, a second restores');
    for (const { open, id, selector } of WINDOWS) {
      await page.evaluate((open) => window.WindoesApp.open[open](), open);
      await page.locator(selector).waitFor();
      const titlebar = page.locator(`${selector} .titlebar`).first();
      const before = await titlebar.boundingBox();
      // Middle of the caption text area, clear of the caption buttons.
      await page.mouse.dblclick(before.x + 60, before.y + before.height / 2);
      assert(await maximized(id), `${id}: a double-click on the title bar maximises it`);
      const after = await titlebar.boundingBox();
      await page.mouse.dblclick(after.x + 60, after.y + after.height / 2);
      assert(!(await maximized(id)), `${id}: a second double-click restores it`);
    }

    console.log('\nTest 2: dragging the title bar still moves the window');
    // My Computer opened last, so it is in front.
    const titlebar = page.locator('#myComputerWindow .titlebar').first();
    const start = await page.locator('#myComputerWindow').boundingBox();
    const grip = await titlebar.boundingBox();
    await page.mouse.move(grip.x + 60, grip.y + grip.height / 2);
    await page.mouse.down();
    await page.mouse.move(grip.x + 100, grip.y + grip.height / 2 + 30, { steps: 4 });
    assert(
      await page.evaluate(() => document.querySelector('#dragOverlay.active') !== null),
      'the drag overlay covers the screen while the window moves'
    );
    await page.mouse.up();
    const end = await page.locator('#myComputerWindow').boundingBox();
    assert(
      end.x - start.x === 40 && end.y - start.y === 30,
      `the window moved with the pointer (${end.x - start.x}, ${end.y - start.y})`
    );
    assert(
      await page.evaluate(() => document.querySelector('#dragOverlay.active') === null),
      'the drag overlay goes when the button is released'
    );
    assert(!(await maximized('myComputer')), 'a drag does not maximise');
  } finally {
    await browser.close();
    await server.close();
  }

  tracker.exitWithSummary();
}

runTests();
