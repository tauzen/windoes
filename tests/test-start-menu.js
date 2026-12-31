// The Start menu opens submenus like Windows 98: only after the pointer rests
// 400 ms on an item, without closing the open submenu when the pointer merely
// crosses another item. Click and keyboard still open submenus at once.
// Each Favorites, Documents, Settings and Find entry opens its Windoes target
// or a "not available" message box. Log Off asks first: No keeps the session,
// Yes restarts through the boot screen.
const assert = require('node:assert/strict');
const path = require('node:path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { waitForBoot } = require('./helpers/test-harness');

async function run() {
  const { server, baseUrl } = await startStaticServer(path.resolve(__dirname, '..', 'windoes'));
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  const isOpenOn = (tab, id) =>
    tab.evaluate((el) => document.getElementById(el).classList.contains('open'), id);
  const isOpen = (id) => isOpenOn(page, id);
  const focusedId = () => page.evaluate(() => document.activeElement?.id);
  const desktop = () => page.mouse.move(800, 200);
  try {
    await waitForBoot(page, baseUrl);
    await page.click('#startButton');

    await page.hover('#menuPrograms');
    await page.waitForTimeout(200);
    assert.equal(await isOpen('programsSubmenu'), false, 'Programs is closed at 200 ms of hover');
    await page.waitForTimeout(300);
    assert.equal(await isOpen('programsSubmenu'), true, 'Programs is open at 500 ms of hover');

    await page.hover('#menuHelp');
    await page.waitForTimeout(150);
    await page.hover('#subNotepad');
    await page.waitForTimeout(500);
    assert.equal(await isOpen('programsSubmenu'), true, 'Crossing Help keeps Programs open');

    await page.hover('#menuHelp');
    await page.waitForTimeout(500);
    assert.equal(await isOpen('programsSubmenu'), false, 'Resting on Help closes Programs');

    await page.hover('#menuPrograms');
    await page.waitForTimeout(150);
    await desktop();
    await page.waitForTimeout(500);
    assert.equal(await isOpen('programsSubmenu'), false, 'Leaving the menu cancels the open');
    assert.equal(await isOpen('startMenu'), true, 'Leaving the menu keeps the Start menu open');

    await page.click('#menuPrograms');
    await page.waitForTimeout(50);
    assert.equal(await isOpen('programsSubmenu'), true, 'Clicking Programs opens it at once');

    await desktop();
    await page.keyboard.press('Escape');
    assert.equal(await isOpen('startMenu'), false, 'Escape closes the Start menu');

    await page.click('#startButton');
    await desktop();
    await page.keyboard.press('ArrowDown');
    assert.equal(await focusedId(), 'menuWindoesUpdate', 'ArrowDown enters the menu');
    await page.keyboard.press('ArrowDown');
    assert.equal(await focusedId(), 'menuPrograms', 'ArrowDown moves to Programs');
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(50);
    assert.equal(await isOpen('programsSubmenu'), true, 'ArrowRight opens Programs at once');
    assert.equal(await focusedId(), 'subGames', 'ArrowRight focuses the first Programs item');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(50);
    assert.equal(await isOpen('gamesSubmenu'), true, 'Enter opens Games at once');
    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(50);
    assert.equal(await isOpen('gamesSubmenu'), false, 'ArrowLeft closes Games');
    assert.equal(await focusedId(), 'subGames', 'ArrowLeft returns focus to Games');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(50);
    assert.equal(await isOpen('startMenu'), false, 'Escape in a submenu closes the Start menu');
    assert.equal(await focusedId(), 'startButton', 'Escape returns focus to the Start button');

    // Down and Up stop on the greyed (Empty) row, as on the greyed Folder in
    // the desktop New submenu (test-popup-menus.js); Enter on it does nothing.
    await page.click('#startButton');
    await desktop();
    await page.focus('#menuDocuments');
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(50);
    assert.equal(await focusedId(), 'subMyDocuments', 'ArrowRight focuses My Documents');
    await page.keyboard.press('ArrowDown');
    assert.equal(await focusedId(), 'subDocumentsEmpty', 'ArrowDown stops on the greyed (Empty)');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(50);
    assert.equal(await isOpen('documentsSubmenu'), true, 'Enter on (Empty) keeps Documents open');
    await page.keyboard.press('ArrowDown');
    assert.equal(await focusedId(), 'subMyDocuments', 'ArrowDown wraps to My Documents');
    await page.keyboard.press('ArrowUp');
    assert.equal(await focusedId(), 'subDocumentsEmpty', 'ArrowUp stops on the greyed (Empty)');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(50);

    console.log('Start menu: hover delay, crossing, click, and keyboard passed');

    // At 800x600, My Documents, On the Internet and a favorite open their
    // windows; every other new entry shows a message box whose OK leaves the
    // shell as it was. test-access-keys.js checks the root entries and order.
    const small = await browser.newPage({ viewport: { width: 800, height: 600 } });
    await waitForBoot(small, baseUrl);

    const choose = async (rootId, itemId) => {
      await small.click('#startButton');
      await small.click(`#${rootId}`);
      await small.click(`#${itemId}`);
    };
    const shell = () =>
      small.evaluate(() => {
        const { windows, menus, messageBox } = window.WindoesApp.state.get();
        return { stack: windows.stack, menus, messageBox: messageBox.open };
      });
    const before = await shell();
    for (const [rootId, itemId] of [
      ['menuSettings', 'subControlPanel'],
      ['menuSettings', 'subPrinters'],
      ['menuSettings', 'subTaskbar'],
      ['menuSettings', 'subFolderOptions'],
      ['menuFind', 'subFindFiles'],
    ]) {
      await choose(rootId, itemId);
      await small.waitForSelector('#messageBox.active');
      const text = await small.textContent('#messageBoxText');
      assert.match(text, /is not available in this version of Windoes\.$/, `${itemId}: ${text}`);
      await small.click('#messageBoxOkBtn');
      await small.waitForFunction(() => !window.WindoesApp.state.get().messageBox.open);
      assert.deepEqual(await shell(), before, `${itemId}: OK leaves the shell as it was`);
    }

    await small.click('#startButton');
    await small.click('#menuDocuments');
    // Playwright waits for an aria-disabled row to become enabled; click anyway.
    await small.click('#subDocumentsEmpty', { force: true });
    assert.equal(await isOpenOn(small, 'documentsSubmenu'), true, '(Empty) does nothing');
    await small.click('#subMyDocuments');
    await small.waitForFunction(
      () => document.querySelector('#myComputerWindow .combo input')?.value === 'C:\\My Documents'
    );
    assert.equal(await isOpenOn(small, 'startMenu'), false, 'My Documents closes the menu');

    await choose('menuFind', 'subFindInternet');
    await small.waitForSelector('#ieWindow', { state: 'visible' });

    await small.click('#startButton');
    await small.click('#menuFavorites');
    assert.deepEqual(
      await small.$$eval('#favoritesSubmenu [role="menuitem"]', (items) =>
        items.map((item) => item.textContent.trim())
      ),
      ['Example Domain', 'FrogFind', 'Internet Archive', 'Wiby', 'Wikipedia'],
      'Favorites lists the Internet Explorer favorites by site name'
    );
    await small.click('#subFavoriteWikipedia');
    await small.waitForFunction(() =>
      /^https:\/\/wikipedia\.org\/?$/.test(
        window.WindoesApp.state.get().browser.historyStack.at(-1)
      )
    );
    assert.equal(await isOpenOn(small, 'startMenu'), false, 'A favorite closes the menu');
    assert.equal(
      await small.evaluate(() => window.WindoesApp.state.get().windows.focusedId),
      'ie',
      'A favorite opens in Internet Explorer'
    );
    console.log('Start menu: Favorites, Documents, Settings and Find targets passed');

    // Log Off asks first. No closes the question and leaves every window as
    // it was; Yes reloads through the boot screen to a fresh desktop.
    const session = await shell();
    assert.ok(session.stack.length > 0, 'Windows are open before Log Off');
    await small.click('#startButton');
    await small.click('#menuLogOff');
    await small.waitForSelector('#logOffDialog.active');
    assert.equal(await isOpenOn(small, 'startMenu'), false, 'Log Off closes the menu');
    await small.click('#logOffNoBtn');
    await small.waitForSelector('#logOffDialog:not(.active)', { state: 'attached' });
    assert.deepEqual(await shell(), session, 'Log Off > No leaves the shell as it was');

    await small.click('#startButton');
    await small.click('#menuLogOff');
    await small.waitForSelector('#logOffDialog.active');
    await Promise.all([small.waitForEvent('load'), small.click('#logOffYesBtn')]);
    await small.waitForSelector('#bootScreen:not(.hidden)', { state: 'visible' });
    await small.waitForSelector('#theDesktop', { state: 'visible', timeout: 30000 });
    await small.waitForFunction(() => window.WindoesApp.state.get().boot.done);
    assert.deepEqual(
      (await shell()).stack,
      [],
      'Log Off > Yes boots to a fresh desktop with no windows'
    );
    await small.close();
    console.log('Start menu: Log Off No keeps the session, Yes restarts through the boot screen');

    // The Start menu sits on the taskbar, and Programs and Games stay above it,
    // in the desktop and the touch (<700px) layout. At 800x600 Games has room,
    // so its first item is level with the Games item that opens it.
    for (const viewport of [
      { width: 800, height: 600 },
      { width: 800, height: 110 },
      { width: 600, height: 800 },
      { width: 600, height: 120 },
    ]) {
      const sized = await browser.newPage({ viewport });
      await waitForBoot(sized, baseUrl);
      await sized.click('#startButton');
      await sized.mouse.move(viewport.width - 5, 5);
      for (const key of ['ArrowDown', 'ArrowDown', 'ArrowRight', 'Enter']) {
        await sized.keyboard.press(key);
        await sized.waitForTimeout(50);
      }
      const edges = await sized.evaluate(() => {
        const rect = (selector) => document.querySelector(selector).getBoundingClientRect();
        return {
          taskbarTop: rect('.taskbar').top,
          menuBottom: rect('#startMenu').bottom,
          programsBottom: rect('#programsSubmenu').bottom,
          gamesBottom: rect('#gamesSubmenu').bottom,
          gamesItemTop: rect('#subGames').top,
          gamesFirstTop: rect('#gamesSubmenu [role="menuitem"]').top,
        };
      });
      const size = `${viewport.width}x${viewport.height}`;
      assert.equal(edges.menuBottom, edges.taskbarTop, `${size}: Start menu meets the taskbar`);
      assert.ok(
        edges.programsBottom <= edges.taskbarTop,
        `${size}: Programs stays above the taskbar`
      );
      assert.ok(edges.gamesBottom <= edges.taskbarTop, `${size}: Games stays above the taskbar`);
      if (size === '800x600') {
        assert.ok(
          Math.abs(edges.gamesFirstTop - edges.gamesItemTop) <= 1,
          `${size}: Games opens level with its item (${edges.gamesFirstTop} vs ${edges.gamesItemTop})`
        );
      }
      await sized.close();
    }
    console.log('Start menu: sits on the taskbar in desktop and touch layouts');

    // On a short screen the whole Start menu is on screen above the taskbar
    // and its list scrolls, so Programs can be scrolled to and clicked. At
    // 800x600 the list fits and has no scroll bar.
    for (const viewport of [
      { width: 568, height: 320 },
      { width: 844, height: 390 },
      { width: 800, height: 600 },
    ]) {
      const sized = await browser.newPage({ viewport });
      await waitForBoot(sized, baseUrl);
      await sized.click('#startButton');
      const fit = await sized.evaluate(() => {
        const menu = document.getElementById('startMenu').getBoundingClientRect();
        const list = document.querySelector('#startMenu .menu-list');
        return {
          taskbarTop: document.querySelector('.taskbar').getBoundingClientRect().top,
          menuTop: menu.top,
          menuBottom: menu.bottom,
          railHeight: document.querySelector('#startMenu .start-rail').offsetHeight,
          listHeight: list.offsetHeight,
          scrolls: list.scrollHeight > list.clientHeight,
        };
      });
      const size = `${viewport.width}x${viewport.height}`;
      assert.ok(fit.menuTop >= 0, `${size}: Start menu top is on screen (${fit.menuTop})`);
      assert.equal(fit.menuBottom, fit.taskbarTop, `${size}: Start menu meets the taskbar`);
      assert.equal(fit.railHeight, fit.listHeight, `${size}: the rail runs the full menu height`);
      assert.equal(fit.scrolls, size !== '800x600', `${size}: the list scrolls only when it must`);
      if (size === '568x320') {
        await sized.evaluate(() => document.getElementById('menuPrograms').scrollIntoView());
        await sized.click('#menuPrograms');
        await sized.waitForTimeout(50);
        assert.equal(await isOpenOn(sized, 'programsSubmenu'), true, `${size}: Programs opens`);
      }
      await sized.close();
    }
    console.log('Start menu: fits a short screen and its list scrolls');

    // With the Start menu near the right edge, Programs and Games have no room
    // on the right: each opens to the left of its parent, above the taskbar.
    const edge = await browser.newPage({ viewport: { width: 720, height: 300 } });
    await waitForBoot(edge, baseUrl);
    await edge.addStyleTag({ content: '#startMenu { left: auto; right: 2px; }' });
    await edge.click('#startButton');
    await edge.mouse.move(5, 5);
    for (const key of ['ArrowDown', 'ArrowDown', 'ArrowRight', 'Enter']) {
      await edge.keyboard.press(key);
      await edge.waitForTimeout(50);
    }
    const flipped = await edge.evaluate(() => {
      const rect = (selector) => document.querySelector(selector).getBoundingClientRect();
      return {
        taskbarTop: rect('.taskbar').top,
        menu: rect('#startMenu'),
        programs: rect('#programsSubmenu'),
        games: rect('#gamesSubmenu'),
      };
    });
    assert.equal(
      flipped.programs.right,
      flipped.menu.left,
      'Programs opens left of the Start menu'
    );
    assert.equal(flipped.games.right, flipped.programs.left, 'Games opens left of Programs');
    assert.ok(flipped.games.left >= 0, 'Games stays on screen');
    assert.ok(flipped.programs.bottom <= flipped.taskbarTop, 'Programs stays above the taskbar');
    assert.ok(flipped.games.bottom <= flipped.taskbarTop, 'Games stays above the taskbar');
    await edge.close();
    console.log('Start menu: submenus open to the left at the right edge');
  } finally {
    await browser.close();
    server.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exit(1);
});
