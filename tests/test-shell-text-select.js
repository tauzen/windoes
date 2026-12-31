/**
 * Playwright test for shell text selection. Windows 98 shell text cannot be
 * selected: the desktop menu, icon labels, taskbar buttons, window captions and
 * message box text have computed user-select none, so a long press on a phone
 * opens the menu and selects no word under the finger. Text fields stay
 * selectable: text typed in Run's Open field, IE's address field and the
 * Notepad text area can be selected with Shift+Home.
 */

const path = require('path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { createAssertTracker, waitForBoot } = require('./helpers/test-harness');

const WINDOES_DIR = path.resolve(__dirname, '..', 'windoes');
const HOLD_MS = 700;

const tracker = createAssertTracker();
const { assert } = tracker;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const userSelect = (page, selector) =>
  page.$eval(selector, (el) => {
    const style = getComputedStyle(el);
    return style.userSelect || style.webkitUserSelect;
  });

async function checkChrome(page, selector, name) {
  const value = await userSelect(page, selector);
  assert(value === 'none', `${name} is not selectable (user-select: ${value})`);
}

// Types into the field, then selects back to the line start with Shift+Home.
async function checkField(page, selector, name) {
  const value = await userSelect(page, selector);
  assert(value !== 'none', `${name} is selectable (user-select: ${value})`);
  await page.click(selector);
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.press('Delete');
  await page.keyboard.type('select me');
  await page.keyboard.press('Shift+Home');
  const selected = await page.$eval(selector, (el) =>
    el.value.slice(el.selectionStart, el.selectionEnd)
  );
  assert(selected === 'select me', `Shift+Home selects the typed text in ${name} ("${selected}")`);
}

async function chromeAndFields(browser, baseUrl) {
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  try {
    await waitForBoot(page, baseUrl);

    console.log('\nTest 1: shell chrome text is not selectable');
    await page.click('#theDesktop', { button: 'right', position: { x: 700, y: 400 } });
    await page.waitForSelector('#contextMenu.open [role="menuitem"]');
    await checkChrome(page, '#contextMenu.open [role="menuitem"]', 'a desktop menu item');
    await page.keyboard.press('Escape');
    await checkChrome(page, '#iconMyComputer .icon-label', 'a desktop icon label');

    await page.evaluate(() => window.WindoesApp.open.notepad());
    await page.locator('.task-button').filter({ hasText: 'Notepad' }).waitFor();
    await checkChrome(page, '.task-button', 'a taskbar button');
    await checkChrome(page, '#notepadWindow .title-left > span', 'a window caption');

    await page.evaluate(() => {
      const err = window.WindoesApp.config.randomErrors[0];
      window.WindoesApp.state.dispatch({ type: 'MESSAGE_BOX_SHOW', ...err });
    });
    await page.waitForSelector('#messageBox.active');
    await checkChrome(page, '#messageBoxText', 'message box text');
    await page.click('#messageBoxOkBtn');
    await page.waitForFunction(() => !window.WindoesApp.state.get().messageBox.open);

    console.log('\nTest 2: text fields stay selectable');
    await checkField(page, '#notepadText', 'the Notepad text area');

    await page.evaluate(() => window.WindoesApp.state.dispatch({ type: 'RUN_DIALOG_OPEN' }));
    await page.waitForSelector('#runInput', { state: 'visible' });
    await checkField(page, '#runInput', "Run's Open field");
    await page.press('#runInput', 'Escape');

    await page.evaluate(() => window.WindoesApp.open.internetExplorer());
    await page.waitForSelector('#ieWindow', { state: 'visible' });
    await checkField(page, '#addressInput', "IE's address field");
    await page.keyboard.press('Escape');
  } finally {
    await page.close();
  }
}

async function longPress(browser, baseUrl) {
  const context = await browser.newContext({
    viewport: { width: 320, height: 568 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  try {
    await waitForBoot(page, baseUrl);

    console.log('\nTest 3: a long press on the desktop opens the menu and selects no text');
    // A point on the desktop clear of every icon, under the opened menu's text.
    const spot = await page.evaluate(() => {
      const area = document.querySelector('#desktopIcons').getBoundingClientRect();
      const rects = [...document.querySelectorAll('#theDesktop .icon')].map((el) =>
        el.getBoundingClientRect()
      );
      for (let y = Math.round(area.bottom) - 30; y > area.top; y -= 10) {
        for (let x = Math.round(area.left) + 30; x < area.right - 30; x += 10) {
          const clear = rects.every(
            (r) => x < r.left - 30 || x > r.right + 30 || y < r.top - 30 || y > r.bottom + 30
          );
          if (clear) return { x, y };
        }
      }
      return null;
    });
    assert(spot !== null, 'the desktop has an empty spot');
    await page.evaluate(() => window.getSelection().removeAllRanges());
    const point = [{ x: spot.x, y: spot.y, id: 1 }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: point });
    await sleep(HOLD_MS);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    const open = await page
      .waitForSelector('#contextMenu.open', { state: 'visible', timeout: 1500 })
      .then(() => true)
      .catch(() => false);
    assert(open, 'the long press opens the desktop menu');
    const selected = await page.evaluate(() => window.getSelection().toString());
    assert(selected === '', `the long press selects no text ("${selected}")`);
  } finally {
    await context.close();
  }
}

async function runTests() {
  const { server, baseUrl } = await startStaticServer(WINDOES_DIR);
  const browser = await launchBrowser();
  try {
    await chromeAndFields(browser, baseUrl);
    await longPress(browser, baseUrl);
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
