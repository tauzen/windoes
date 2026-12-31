/**
 * Playwright test for the long press on a touch screen: a still finger held
 * half a second opens the right-click menu under it on the desktop, a taskbar
 * button and a folder view, and the lifted finger neither closes that menu nor
 * opens the item under it. A finger that moves opens no menu, and a touch drag
 * still moves a desktop icon. Touches go through CDP Input.dispatchTouchEvent.
 */

const path = require('path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { createAssertTracker, waitForBoot } = require('./helpers/test-harness');

const WINDOES_DIR = path.resolve(__dirname, '..', 'windoes');
const HOLD_MS = 700;

const tracker = createAssertTracker();
const { assert } = tracker;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function touchInput(cdp) {
  const send = (type, points) =>
    cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: points.map(([x, y]) => ({ x, y, id: 1 })),
    });
  return {
    async longPress(x, y) {
      await send('touchStart', [[x, y]]);
      await sleep(HOLD_MS);
      await send('touchEnd', []);
    },
    async drag(x, y, dx, dy, { holdMs = 0 } = {}) {
      await send('touchStart', [[x, y]]);
      const steps = 8;
      for (let step = 1; step <= steps; step += 1) {
        await sleep(20);
        await send('touchMove', [[x + (dx * step) / steps, y + (dy * step) / steps]]);
      }
      await sleep(holdMs);
      await send('touchEnd', []);
    },
  };
}

async function isOpen(page, selector, timeout = 1500) {
  try {
    await page.waitForSelector(selector, { state: 'visible', timeout });
    return true;
  } catch {
    return false;
  }
}

async function center(locator) {
  const box = await locator.boundingBox();
  return { x: Math.round(box.x + box.width / 2), y: Math.round(box.y + box.height / 2) };
}

// A point on the desktop at least 30 px from every icon and window.
async function emptyDesktopPoint(page) {
  return page.evaluate(() => {
    const area = document.querySelector('#desktopIcons').getBoundingClientRect();
    const rects = [...document.querySelectorAll('#theDesktop .icon, #theDesktop .window')]
      .map((el) => el.getBoundingClientRect())
      .filter((rect) => rect.width && rect.height);
    const clear = (x, y) =>
      rects.every(
        (r) => x < r.left - 30 || x > r.right + 30 || y < r.top - 30 || y > r.bottom + 30
      );
    for (let y = Math.round(area.bottom) - 30; y > area.top; y -= 10) {
      for (let x = Math.round(area.left) + 30; x < area.right - 30; x += 10) {
        if (clear(x, y)) return { x, y };
      }
    }
    return null;
  });
}

async function closeMenus(page) {
  await page.keyboard.press('Escape');
  await sleep(100);
}

async function runTests() {
  const { server, baseUrl } = await startStaticServer(WINDOES_DIR);
  const browser = await launchBrowser();
  const context = await browser.newContext({
    viewport: { width: 320, height: 568 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  const touch = touchInput(await context.newCDPSession(page));

  try {
    await waitForBoot(page, baseUrl);
    const desktopMenu = '#contextMenu.open';

    console.log('\nTest 1: a long press on empty desktop opens the desktop menu at the finger');
    const spot = await emptyDesktopPoint(page);
    assert(spot !== null, 'the desktop has an empty spot');
    await touch.longPress(spot.x, spot.y);
    const desktopOpen = await isOpen(page, desktopMenu);
    assert(desktopOpen, 'the desktop menu opens');
    if (desktopOpen) {
      const pressed = await page.locator(desktopMenu).boundingBox();
      await sleep(300);
      assert(await page.isVisible(desktopMenu), 'the lifted finger does not close the menu');
      await closeMenus(page);
      await page.mouse.click(spot.x, spot.y, { button: 'right' });
      await page.waitForSelector(desktopMenu);
      const clicked = await page.locator(desktopMenu).boundingBox();
      assert(
        JSON.stringify(pressed) === JSON.stringify(clicked),
        'the menu opens where a right-click at the finger opens it'
      );
    }
    await closeMenus(page);

    console.log('\nTest 2: a finger that moves opens no menu');
    await touch.drag(spot.x, spot.y, 0, -40, { holdMs: HOLD_MS });
    assert(!(await isOpen(page, desktopMenu, 300)), 'a moved finger opens no desktop menu');

    console.log('\nTest 3: a long press on a desktop icon does not open the icon');
    const icon = page.locator('#iconMyComputer');
    const iconAt = await center(icon);
    await touch.longPress(iconAt.x, iconAt.y);
    await sleep(300);
    assert(!(await page.isVisible('#myComputerWindow')), 'the lifted finger does not open it');
    assert(
      !(await isOpen(page, desktopMenu, 300)),
      'a long press on an icon opens no desktop menu, as a right-click there does not'
    );
    await closeMenus(page);

    console.log('\nTest 4: a touch drag still moves a desktop icon');
    const before = await icon.boundingBox();
    await touch.drag(iconAt.x, iconAt.y, 120, 60);
    await sleep(200);
    const after = await icon.boundingBox();
    assert(after.x > before.x + 80 && after.y > before.y + 40, 'the drag moves the icon');
    assert(!(await page.isVisible(desktopMenu)), 'the drag opens no menu');
    assert(!(await page.isVisible('#myComputerWindow')), 'the drag does not open the icon');

    console.log('\nTest 5: a long press on a taskbar button opens its window menu');
    await page.evaluate(() => window.WindoesApp.open.notepad());
    const button = page.locator('.task-button').filter({ hasText: 'Notepad' });
    await button.waitFor();
    const buttonAt = await center(button);
    await touch.longPress(buttonAt.x, buttonAt.y);
    const windowMenu = page.getByRole('menu', { name: 'Window menu' });
    const windowMenuOpen = await isOpen(page, '[role="menu"][aria-label="Window menu"]');
    assert(windowMenuOpen, 'the window menu opens');
    if (windowMenuOpen) {
      const names = await windowMenu.getByRole('menuitem').allTextContents();
      assert(
        JSON.stringify(names.map((name) => name.trim())) ===
          JSON.stringify(['Restore', 'Minimize', 'Maximize', 'Close']),
        `the window menu lists Restore, Minimize, Maximize, Close (got ${names.join(', ')})`
      );
      await sleep(300);
      assert(await windowMenu.isVisible(), 'the lifted finger does not close the window menu');
    }
    await closeMenus(page);
    await page.evaluate(() => window.WindoesApp.WindowManager.close('notepad'));

    console.log('\nTest 6: a long press on a folder item opens its menu with it selected');
    const docs = '/C:/My Documents';
    await page.evaluate((folder) => window.WindoesApp.open.myComputer(folder), docs);
    const item = page.locator(`#myComputerWindow .folder-item[data-path="${docs}/Hello.txt"]`);
    await item.waitFor();
    const itemAt = await center(item);
    await touch.longPress(itemAt.x, itemAt.y);
    assert(await isOpen(page, '#explorerContextMenu.open'), 'the folder item menu opens');
    assert(
      await item.evaluate((el) => el.classList.contains('selected')),
      'the long-pressed item is selected'
    );
    await closeMenus(page);
  } finally {
    await browser.close();
    server.close();
  }

  tracker.exitWithSummary();
}

runTests().catch((error) => {
  console.error(error);
  process.exit(1);
});
