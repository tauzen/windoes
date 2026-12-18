// The Start menu opens submenus like Windows 98: only after the pointer rests
// 400 ms on an item, without closing the open submenu when the pointer merely
// crosses another item. Click and keyboard still open submenus at once.
const assert = require('node:assert/strict');
const path = require('node:path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { captureColours, waitForBoot } = require('./helpers/test-harness');

async function run() {
  const { server, baseUrl } = await startStaticServer(path.resolve(__dirname, '..', 'windoes'));
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  const isOpen = (id) =>
    page.evaluate((el) => document.getElementById(el).classList.contains('open'), id);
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

    console.log('Start menu: hover delay, crossing, click, and keyboard passed');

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

    // Quick Launch and the task buttons each start with the 3 px raised
    // Windows 98 grip: hilight, face, shadow columns in palette colours.
    const grips = await page.evaluate(() =>
      ['.quick-launch', '.task-divider'].map((selector) => {
        const rect = document.querySelector(selector).getBoundingClientRect();
        return { selector, x: rect.left, y: Math.round(rect.top + rect.height / 2) };
      })
    );
    for (const { selector, x, y } of grips) {
      const columns = [];
      for (let dx = 0; dx < 3; dx++) {
        const colours = await captureColours(page, { x: x + dx, y, width: 1, height: 1 });
        columns.push(Object.keys(colours)[0]);
      }
      assert.deepEqual(columns, ['ffffff', 'c0c0c0', '808080'], `${selector} starts with a grip`);
    }
    console.log('Taskbar: Quick Launch and task buttons start with raised grips');
  } finally {
    await browser.close();
    server.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exit(1);
});
