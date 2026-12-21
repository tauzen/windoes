// Window menu bars open Windows 98 dropdowns. In My Computer: File opens a
// menu whose Close closes the window; hovering another bar item while a menu
// is open switches menus; Escape and an outside click close the menu; disabled
// items are embossed and inert; the arrow keys move along the bar. Every other
// window with a menu bar opens a dropdown for each of its bar items.

const assert = require('node:assert/strict');
const path = require('node:path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { waitForBoot } = require('./helpers/test-harness');

const GREY = 'rgb(128, 128, 128)';

async function openMenuIds(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll('body > [role="menu"]')].map((menu) => menu.id)
  );
}

async function run() {
  const { server, baseUrl } = await startStaticServer(path.resolve(__dirname, '..', 'windoes'));
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  try {
    await waitForBoot(page, baseUrl);
    await page.evaluate(() => window.WindoesApp.open.myComputer());
    const win = page.locator('#myComputerWindow');
    await win.waitFor({ state: 'visible' });
    const file = page.locator('#myComputerWindowFileMenu');
    const edit = page.locator('#myComputerWindowEditMenu');
    const fileMenu = page.locator('#myComputerWindowFileMenuDropdown');
    const editMenu = page.locator('#myComputerWindowEditMenuDropdown');

    // Click opens; the dropdown sits under its bar item.
    await file.click();
    await fileMenu.waitFor({ state: 'visible' });
    assert.equal(await file.getAttribute('aria-expanded'), 'true', 'File is expanded');
    const fileBox = await file.boundingBox();
    const fileMenuBox = await fileMenu.boundingBox();
    assert.ok(
      Math.abs(fileMenuBox.x - fileBox.x) < 1 &&
        Math.abs(fileMenuBox.y - (fileBox.y + fileBox.height)) < 1,
      `File menu opens under File (${JSON.stringify({ fileBox, fileMenuBox })})`
    );

    // Hover moves the open menu to another bar item.
    await edit.hover();
    await editMenu.waitFor({ state: 'visible' });
    assert.deepEqual(await openMenuIds(page), ['myComputerWindowEditMenuDropdown']);
    assert.equal(await file.getAttribute('aria-expanded'), 'false', 'File collapses on hover');

    // Disabled items are embossed and do nothing.
    const cut = editMenu.getByRole('menuitem', { name: 'Cut', exact: true });
    assert.ok(await cut.isDisabled(), 'Cut is disabled');
    const look = await cut.evaluate((el) => {
      const style = getComputedStyle(el);
      return { color: style.color, shadow: style.textShadow };
    });
    assert.equal(look.color, GREY, 'disabled item text is grey');
    assert.match(look.shadow, /rgb\(255, 255, 255\) 1px 1px/, 'disabled item has a white emboss');
    await cut.click({ force: true });
    assert.deepEqual(
      await openMenuIds(page),
      ['myComputerWindowEditMenuDropdown'],
      'clicking a disabled item keeps the menu open'
    );

    // Escape closes and gives focus back to the bar item.
    await page.keyboard.press('Escape');
    await editMenu.waitFor({ state: 'detached' });
    assert.equal(await page.evaluate(() => document.activeElement.id), 'myComputerWindowEditMenu');

    // Keyboard: with no menu open, Left and Right move along the bar; Down opens
    // the focused menu with its first enabled item highlighted; with a menu
    // open, Left and Right open the neighbouring menu.
    const focusedText = () => page.evaluate(() => document.activeElement.textContent);
    await page.locator('#myComputerWindowGoMenu').focus();
    await page.keyboard.press('ArrowDown');
    await page.locator('#myComputerWindowGoMenuDropdown').waitFor({ state: 'visible' });
    assert.equal(await focusedText(), 'Up One Level', 'Down highlights the first enabled item');
    await page.keyboard.press('ArrowDown');
    // As in 98, Down skips the separator but stops on the greyed Home Page.
    assert.equal(await focusedText(), 'Home Page', 'Down skips the separator, not greyed rows');
    await page.keyboard.press('Escape');
    await file.focus();
    await page.keyboard.press('ArrowLeft');
    assert.equal(await focusedText(), 'Help', 'Left wraps along the closed bar');
    assert.deepEqual(await openMenuIds(page), [], 'moving along the closed bar opens nothing');
    await page.keyboard.press('ArrowDown');
    await page.locator('#myComputerWindowHelpMenuDropdown').waitFor({ state: 'visible' });
    assert.equal(await focusedText(), 'About Windoes');
    await page.keyboard.press('ArrowRight');
    await fileMenu.waitFor({ state: 'visible' });
    assert.equal(await focusedText(), 'Close', 'Right wraps to File and highlights Close');

    // A click outside closes.
    await page.mouse.click(1000, 40);
    assert.deepEqual(await openMenuIds(page), [], 'outside click closes the menu');

    // Go > Back follows the folder history.
    await page.dblclick('.folder-item:has-text("Local Disk (C:)")');
    await page.locator('#myComputerWindowGoMenu').click();
    const goMenu = page.locator('#myComputerWindowGoMenuDropdown');
    await goMenu.getByRole('menuitem', { name: 'Back' }).click();
    await goMenu.waitFor({ state: 'detached' });
    assert.equal(await page.inputValue('#explorerAddress'), 'My Computer', 'Go > Back navigates');

    // File > Close closes the window.
    await file.click();
    await fileMenu.getByRole('menuitem', { name: 'Close' }).click();
    await win.waitFor({ state: 'hidden' });
    assert.deepEqual(await openMenuIds(page), [], 'no menu is left after Close');
    console.log(
      'My Computer: open, hover, disabled, Escape, keys, outside click, Go and Close passed'
    );

    // Every menu bar item of every chrome window opens its dropdown.
    const windows = [
      ['myComputer', 'myComputerWindow'],
      ['notepad', 'notepadWindow'],
      ['recycleBin', 'recycleBinWindow'],
      ['internetExplorer', 'ieWindow'],
      ['app', 'appWindow', 'asciiRunner'],
    ];
    for (const [open, windowId, appId] of windows) {
      await page.evaluate(([name, id]) => window.WindoesApp.open[name](id), [open, appId]);
      const items = page.locator(`#${windowId} .menubar`).getByRole('menuitem');
      const count = await items.count();
      assert.ok(count > 0, `${open} has a menu bar`);
      for (let i = 0; i < count; i += 1) {
        const item = items.nth(i);
        await item.click();
        const id = await item.getAttribute('aria-controls');
        const menu = page.locator(`[id="${id}"]`);
        await menu.waitFor({ state: 'visible' });
        assert.ok((await menu.getByRole('menuitem').count()) > 0, `${id} has items`);
        await item.click();
        await menu.waitFor({ state: 'detached' });
      }
      console.log(`${open}: ${count} menus open and close`);
    }
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
