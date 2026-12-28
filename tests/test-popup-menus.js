// The desktop, Explorer, taskbar and Notepad File menus share one pop-up
// behaviour: opened near the bottom-right corner they stay on screen, the
// arrow keys, Home and End move a navy highlight, Escape closes them, and a
// press outside them, or into an embedded app, closes them. The Start menu
// closes on the same outside press and app click. When the screen changes
// size, the desktop menu and the Start menu both close. Desktop New and Arrange
// Icons open submenus on hover, click or Right. Desktop Properties and an
// About box show the same product text.

const assert = require('node:assert/strict');
const path = require('node:path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { waitForBoot } = require('./helpers/test-harness');

const VIEWPORT = { width: 1024, height: 768 };
const NAVY = 'rgb(0, 0, 128)';
const HTML_PATH = '/C:/My Documents/popup-menu.html';

async function placeWindow(page, id, box) {
  await page.evaluate(
    ({ id, box }) => {
      const el = window.WindoesApp.WindowManager.get(id).el;
      for (const [key, value] of Object.entries(box)) el.style[key] = `${value}px`;
    },
    { id, box }
  );
}

async function focused(page) {
  return page.evaluate(() => {
    const el = document.activeElement;
    return {
      menu: el.closest('[role="menu"]')?.id || el.closest('[role="menu"]')?.ariaLabel || null,
      text: el.textContent.trim(),
      background: getComputedStyle(el).backgroundColor,
    };
  });
}

async function checkMenu(page, { name, menu, open, items, outside }) {
  await open();
  await menu.waitFor({ state: 'visible' });
  const menuId = await menu.evaluate((el) => el.id || el.ariaLabel);
  const box = await menu.boundingBox();
  assert.ok(
    box.x >= 0 &&
      box.y >= 0 &&
      box.x + box.width <= VIEWPORT.width &&
      box.y + box.height <= VIEWPORT.height,
    `${name}: stays on screen (${JSON.stringify(box)})`
  );

  const first = items[0];
  const last = items[items.length - 1];
  for (const [key, expected] of [
    ['ArrowDown', first],
    ['ArrowDown', items[1]],
    ['End', last],
    ['Home', first],
    ['ArrowUp', last],
  ]) {
    await page.keyboard.press(key);
    assert.deepEqual(
      await focused(page),
      { menu: menuId, text: expected, background: NAVY },
      `${name}: ${key} highlights ${expected}`
    );
  }
  await page.keyboard.press('Escape');
  await menu.waitFor({ state: 'hidden' });

  await open();
  await menu.waitFor({ state: 'visible' });
  await page.mouse.click(outside.x, outside.y);
  await menu.waitFor({ state: 'hidden' });

  await open();
  await menu.waitFor({ state: 'visible' });
  const frame = await page.locator('#winampFrame').boundingBox();
  await page.mouse.click(frame.x + frame.width / 2, frame.y + frame.height / 2);
  await menu.waitFor({ state: 'hidden' });
  console.log(`${name}: clamp, keys, Escape, outside click and app click passed`);
}

async function checkStartMenuCloses(page, outside) {
  const startMenu = page.locator('#startMenu');
  await page.click('#startButton');
  await startMenu.waitFor({ state: 'visible' });
  await page.mouse.click(outside.x, outside.y);
  await startMenu.waitFor({ state: 'hidden' });

  await page.click('#startButton');
  await startMenu.waitFor({ state: 'visible' });
  const frame = await page.locator('#winampFrame').boundingBox();
  await page.mouse.click(frame.x + frame.width / 2, frame.y + frame.height / 2);
  await startMenu.waitFor({ state: 'hidden', timeout: 2000 });
  console.log('Start menu: outside click and app click passed');
}

// Windows 98 closes every menu when the screen changes size. The desktop menu
// opens from a contextmenu event, not a click, so the Start menu stays open.
async function checkMenusCloseOnResize(page) {
  const startMenu = page.locator('#startMenu');
  const contextMenu = page.locator('#contextMenu');
  await page.click('#startButton');
  await startMenu.waitFor({ state: 'visible' });
  await page.dispatchEvent('#theDesktop', 'contextmenu', { clientX: 500, clientY: 60 });
  await contextMenu.waitFor({ state: 'visible' });
  assert.ok(await startMenu.isVisible(), 'Start menu stays open beside the desktop menu');

  await page.setViewportSize({ width: VIEWPORT.width - 100, height: VIEWPORT.height - 100 });
  await startMenu.waitFor({ state: 'hidden', timeout: 2000 });
  await contextMenu.waitFor({ state: 'hidden', timeout: 2000 });
  // The page gets the resize event after `setViewportSize` returns; a late one
  // would close the menu the next right-click opens.
  await page.evaluate(() => {
    window.restored = new Promise((resolve) =>
      window.addEventListener('resize', resolve, { once: true })
    );
  });
  await page.setViewportSize(VIEWPORT);
  await page.evaluate(() => window.restored);

  await page.mouse.click(1015, 730, { button: 'right' });
  await contextMenu.waitFor({ state: 'visible' });
  await page.keyboard.press('Escape');
  await contextMenu.waitFor({ state: 'hidden' });
  console.log('Resize: desktop menu and Start menu close, desktop menu reopens');
}

async function dialogText(page, open) {
  const dialog = page.locator('#messageBox');
  await open();
  await dialog.waitFor({ state: 'visible' });
  const text = await page.locator('#messageBoxText').textContent();
  await page.click('#messageBoxOkBtn');
  await dialog.waitFor({ state: 'hidden' });
  return text;
}

// Every About box names the product from `product` in `simulator.config.js`.
async function checkProductText(page) {
  const product = 'Windoes, a Windows 98 SE style desktop in the browser. Version 4.10.2222 A';
  await placeWindow(page, 'notepad', { left: 300, top: 200 });
  const about = await dialogText(page, async () => {
    await page.locator('#notepadWindowHelpMenu').click();
    await page.getByRole('menuitem', { name: 'About Notepad' }).click();
  });
  assert.equal(about, product, 'About Notepad shows the product text');
  console.log('About Notepad: product text passed');
}

// Desktop Arrange Icons is a submenu, as in 98: by Name and by Type work, by
// Size, by Date and Auto Arrange are greyed. test-desktop-arrange.js checks
// what by Name and by Type do to the icons.
async function checkDesktopArrange(page, outside) {
  const menu = page.locator('#contextMenu');
  const submenu = page.locator('#desktopArrangeSubmenu');
  const arrangeItem = menu.locator('[data-action="arrange"]');

  await page.mouse.click(outside.x, outside.y, { button: 'right' });
  await menu.waitFor({ state: 'visible' });
  assert.equal(
    await arrangeItem.getAttribute('aria-haspopup'),
    'menu',
    'Arrange Icons is a submenu'
  );
  await arrangeItem.focus();
  await page.keyboard.press('ArrowRight');
  await submenu.waitFor({ state: 'visible' });
  assert.equal(
    await page.evaluate(() => document.activeElement?.textContent.trim()),
    'by Name',
    'Right focuses by Name'
  );
  assert.deepEqual(
    await submenu
      .locator(':scope > [role]')
      .evaluateAll((rows) =>
        rows.map((el) =>
          el.getAttribute('role') === 'separator'
            ? '-'
            : `${el.textContent.trim()}${el.getAttribute('aria-disabled') === 'true' ? ' (greyed)' : ''}`
        )
      ),
    ['by Name', 'by Type', 'by Size (greyed)', 'by Date (greyed)', '-', 'Auto Arrange (greyed)'],
    'Arrange Icons lists by Name, by Type, greyed by Size and by Date, then greyed Auto Arrange'
  );
  await submenu.getByRole('menuitem', { name: 'by Size' }).click({ force: true });
  await page.waitForTimeout(50);
  assert.equal(await submenu.isVisible(), true, 'a click on greyed by Size keeps the menu open');
  await submenu.getByRole('menuitem', { name: 'by Type' }).click();
  await menu.waitFor({ state: 'hidden' });
  console.log('Desktop Arrange Icons: submenu rows, greyed rows, Right and by Type passed');
}

// Desktop New is a submenu: it opens after the 400 ms hover delay or at once on
// Right, Left closes it, Folder is greyed and Text Document opens Notepad.
// Down and Up stop on the greyed Folder, as on the Start menu's greyed (Empty)
// row (test-start-menu.js), but Enter on it does nothing.
async function checkDesktopNew(page, outside) {
  const menu = page.locator('#contextMenu');
  const submenu = page.locator('#desktopNewSubmenu');
  const newItem = menu.locator('[data-action="new"]');
  const isOpen = () => submenu.evaluate((el) => el.matches('.open'));
  const focusedAction = () =>
    page.evaluate(() => document.activeElement?.getAttribute('data-action'));

  await page.mouse.click(outside.x, outside.y, { button: 'right' });
  await menu.waitFor({ state: 'visible' });
  assert.equal(await newItem.getAttribute('aria-haspopup'), 'menu', 'New is a submenu item');
  await newItem.hover();
  await page.waitForTimeout(200);
  assert.equal(await isOpen(), false, 'New submenu is closed at 200 ms of hover');
  await page.waitForTimeout(300);
  assert.equal(await isOpen(), true, 'New submenu is open at 500 ms of hover');
  assert.deepEqual(
    await submenu.getByRole('menuitem').evaluateAll((items) =>
      items.map((el) => ({
        text: el.textContent.trim(),
        disabled: el.getAttribute('aria-disabled') === 'true',
      }))
    ),
    [
      { text: 'Folder', disabled: true },
      { text: 'Text Document', disabled: false },
    ],
    'New submenu lists Folder (disabled) and Text Document'
  );
  assert.equal(
    await page.evaluate(() => !!window.WindoesApp.state.get().windows?.byId?.notepad?.open),
    false,
    'Hovering New does not open Notepad'
  );
  await page.keyboard.press('Escape');
  await menu.waitFor({ state: 'hidden' });

  await page.mouse.click(outside.x, outside.y, { button: 'right' });
  await menu.waitFor({ state: 'visible' });
  await newItem.focus();
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(50);
  assert.equal(await isOpen(), true, 'Right opens New at once');
  assert.equal(await focusedAction(), 'new-text-document', 'Right focuses Text Document');
  await page.keyboard.press('ArrowDown');
  assert.equal(await focusedAction(), 'new-folder', 'Down wraps to the greyed Folder');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(50);
  assert.equal(await isOpen(), true, 'Enter on the greyed Folder keeps New open');
  await page.keyboard.press('ArrowUp');
  assert.equal(await focusedAction(), 'new-text-document', 'Up leaves Folder');
  await page.keyboard.press('ArrowUp');
  assert.equal(await focusedAction(), 'new-folder', 'Up stops on the greyed Folder');
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(50);
  assert.equal(await isOpen(), false, 'Left closes New');
  assert.equal(await focusedAction(), 'new', 'Left focuses New');

  await newItem.click();
  await submenu.waitFor({ state: 'visible' });
  await submenu.locator('[data-action="new-text-document"]').click();
  await page.waitForFunction(() => !!window.WindoesApp.state.get().windows?.byId?.notepad?.open);
  await menu.waitFor({ state: 'hidden' });
  await page.evaluate(() => window.WindoesApp.WindowManager.close('notepad'));

  // Near the bottom-right corner, just above the taskbar, New opens to the left
  // and moves up, on screen.
  const taskbar = await page.locator('#theTaskbar').boundingBox();
  const viewport = page.viewportSize();
  await page.mouse.click(viewport.width - 4, taskbar.y - 4, { button: 'right' });
  await menu.waitFor({ state: 'visible' });
  await newItem.click();
  await submenu.waitFor({ state: 'visible' });
  const placed = await page.evaluate(() => {
    const box = (sel) => document.querySelector(sel).getBoundingClientRect();
    const sub = box('#desktopNewSubmenu');
    const parent = box('#contextMenu');
    return {
      sub: { left: sub.left, right: sub.right, top: sub.top, bottom: sub.bottom },
      parentLeft: parent.left,
      width: window.innerWidth,
      height: window.innerHeight,
    };
  });
  assert.ok(
    placed.sub.left >= 0 &&
      placed.sub.right <= placed.width &&
      placed.sub.top >= 0 &&
      placed.sub.bottom <= placed.height,
    `New submenu stays on screen at the corner (${JSON.stringify(placed.sub)})`
  );
  assert.ok(placed.sub.left < placed.parentLeft, 'New submenu opens to the left at the right edge');
  await page.keyboard.press('Escape');
  await menu.waitFor({ state: 'hidden' });
  console.log(
    'Desktop New: hover delay, Right/Left, Down/Up stop on greyed Folder, Text Document passed'
  );
}

async function run() {
  const { server, baseUrl } = await startStaticServer(path.resolve(__dirname, '..', 'windoes'));
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: VIEWPORT });
  try {
    await waitForBoot(page, baseUrl);
    await page.evaluate(async (htmlPath) => {
      const { VirtualFS } = await import('./virtual-fs.js');
      const fs = new VirtualFS();
      await fs.init();
      if (!(await fs.exists('/C:'))) await fs.mkdir('/C:');
      if (!(await fs.exists('/C:/My Documents'))) await fs.mkdir('/C:/My Documents');
      await fs.writeFile(htmlPath, '<p>menu</p>');
    }, HTML_PATH);
    await page.evaluate(() => window.WindoesApp.open.winamp());
    await page.locator('#winampFrame').waitFor();
    await placeWindow(page, 'winamp', { left: 20, top: 20 });
    // Empty desktop, clear of every window and icon.
    const outside = { x: 500, y: 60 };
    await checkStartMenuCloses(page, outside);
    await checkMenusCloseOnResize(page);

    await checkMenu(page, {
      name: 'Desktop menu',
      menu: page.locator('#contextMenu'),
      open: () => page.mouse.click(1015, 730, { button: 'right' }),
      items: ['Arrange Icons', 'Line Up Icons', 'Refresh', 'New', 'Properties'],
      outside,
    });
    await checkDesktopNew(page, outside);
    await checkDesktopArrange(page, outside);

    const winampButton = page.locator('#winampTaskBtn');
    await checkMenu(page, {
      name: 'Taskbar menu',
      menu: page.getByRole('menu', { name: 'Window menu' }),
      open: () => winampButton.click({ button: 'right', position: { x: 10, y: 10 } }),
      // Restore is greyed for a normal window; Down still stops on it.
      items: ['Restore', 'Minimize', 'Close'],
      outside,
    });

    await page.evaluate(() => window.WindoesApp.open.notepad());
    await placeWindow(page, 'notepad', { left: 930, top: 600 });
    await checkMenu(page, {
      name: 'Notepad File menu',
      menu: page.locator('#notepadWindowFileMenuDropdown'),
      open: () => page.locator('#notepadWindowFileMenu').click(),
      items: ['New', 'Open...', 'Save', 'Save As...', 'Exit'],
      outside,
    });
    await checkProductText(page);
    await page.evaluate(() => window.WindoesApp.WindowManager.close('notepad'));

    await page.evaluate(() => window.WindoesApp.open.myComputer());
    await page.dblclick('.folder-item:has-text("Local Disk (C:)")');
    await page.dblclick('.folder-item:has-text("My Documents")');
    await placeWindow(page, 'myComputer', { left: 760, top: 560, width: 260, height: 180 });
    const file = page.locator(`.folder-item[data-path="${HTML_PATH}"]`);
    await checkMenu(page, {
      name: 'Explorer menu',
      menu: page.locator('#explorerContextMenu'),
      open: () => file.click({ button: 'right' }),
      items: ['Open', 'Open With', 'New Folder', 'Rename', 'Delete'],
      outside,
    });
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
