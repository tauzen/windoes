/**
 * Playwright test for Explorer's address combo.
 *
 * My Computer's address field is the Windows 98 combo of Internet Explorer: a
 * 16x16 drop button lists the folders this window has shown, newest first,
 * each with its small icon, and opens with the current folder highlighted.
 * Choosing one opens it. F4 opens the list from the field, Up and Down move
 * the highlight, Enter chooses and Escape closes, as in Internet Explorer.
 */

const path = require('path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { createAssertTracker, waitForBoot } = require('./helpers/test-harness');

const WINDOES_DIR = path.resolve(__dirname, '..', 'windoes');

const tracker = createAssertTracker();
const { assert } = tracker;

const WINDOW = '#myComputerWindow';
const LIST = '#explorerAddressHistoryList';

async function runTests() {
  const { server, baseUrl } = await startStaticServer(WINDOES_DIR);
  const browser = await launchBrowser();
  const ctx = await browser.newContext({ deviceScaleFactor: 1 });
  const page = await ctx.newPage();

  try {
    await waitForBoot(page, baseUrl);

    const listItems = () =>
      page.$$eval(`${LIST} .address-item`, (els) => els.map((el) => el.textContent));
    const listOpen = () => page.evaluate((id) => !!document.querySelector(id), LIST);
    const address = () => page.inputValue('#explorerAddress');
    // Each line's text, whether it draws in the highlight colour, whether it
    // is the current place for assistive technology, and its icon's image.
    const listLines = () =>
      page.$$eval(`${LIST} .address-item`, (els) => {
        const probe = document.createElement('div');
        probe.style.background = 'var(--highlight)';
        document.body.append(probe);
        const highlight = getComputedStyle(probe).backgroundColor;
        probe.remove();
        return els.map((el) => ({
          label: el.textContent,
          selected: getComputedStyle(el).backgroundColor === highlight,
          current: el.getAttribute('aria-current') === 'location',
          icon: el.querySelector('.address-icon')
            ? getComputedStyle(el.querySelector('.address-icon')).backgroundImage
            : 'no icon',
        }));
      });
    const selectedLabels = async () =>
      (await listLines()).filter((line) => line.selected).map((line) => line.label);
    const ICONS = {
      'My Computer': 'my-computer-16.png',
      'C:': 'hard-drive-16.png',
      'C:\\My Documents': 'my-documents-16.png',
    };

    console.log('\nTest 1: the address field has a 16x16 drop button');
    await page.evaluate(() => WindoesApp.open.myComputer());
    await page.waitForSelector(`${WINDOW} .folder-item:has-text("Local Disk (C:)")`);
    const drop = await page.$(`${WINDOW} .combo #explorerAddressDropBtn`);
    assert(!!drop, 'the address combo holds a drop button');
    const dropBox = drop && (await drop.boundingBox());
    assert(
      !!dropBox && dropBox.width === 16 && dropBox.height === 16,
      `the drop button is 16x16 (${dropBox && `${dropBox.width}x${dropBox.height}`})`
    );

    console.log('\nTest 2: the list holds the visited folders, newest first');
    await page.dblclick(`${WINDOW} .folder-item:has-text("Local Disk (C:)")`);
    await page.waitForSelector(`${WINDOW} .folder-item:has-text("My Documents")`);
    await page.dblclick(`${WINDOW} .folder-item:has-text("My Documents")`);
    await page.waitForFunction(
      () => document.getElementById('explorerAddress').value === 'C:\\My Documents'
    );
    await page.click('#explorerAddressDropBtn');
    await page.waitForSelector(LIST);
    const items = await listItems();
    assert(
      items[0] === 'C:\\My Documents' && items[1] === 'C:',
      `both folders are listed, newest first (got: ${JSON.stringify(items)})`
    );

    console.log('\nTest 3: choosing a folder opens it');
    await page.click(`${LIST} .address-item:text-is("C:")`);
    await page.waitForSelector(`${WINDOW} .folder-item:has-text("My Documents")`);
    assert((await address()) === 'C:', `the address shows C: (got: ${await address()})`);
    assert(!(await listOpen()), 'choosing a folder closes the list');

    console.log('\nTest 4: at C:, the list opens on C: and every line shows its icon');
    await page.click('#explorerAddressDropBtn');
    await page.waitForSelector(LIST);
    const selected = await selectedLabels();
    assert(
      selected.length === 1 && selected[0] === 'C:',
      `only the C: line is highlighted (got: ${JSON.stringify(selected)})`
    );
    const lines = await listLines();
    assert(lines.length === 3, `three folders are listed (got: ${lines.length})`);
    assert(
      JSON.stringify(lines.filter((line) => line.current).map((line) => line.label)) === '["C:"]',
      `only the C: line is the current location (aria-current) (got: ${JSON.stringify(lines)})`
    );
    for (const line of lines) {
      const want = ICONS[line.label];
      assert(
        !!want && line.icon.includes(want),
        `the ${line.label} line shows ${want} (got: ${line.icon})`
      );
    }
    await page.click('#explorerAddressDropBtn');
    await page.waitForTimeout(50);
    assert(!(await listOpen()), 'the drop button closes the list');

    console.log('\nTest 4b: a pointer at rest over a line draws no second highlight');
    await page.click('#explorerAddressDropBtn');
    await page.waitForSelector(LIST);
    const cLine = await page.locator(`${LIST} .address-item:text-is("C:")`).boundingBox();
    await page.mouse.move(cLine.x + 20, cLine.y + cLine.height / 2);
    await page.keyboard.press('ArrowDown');
    const afterKey = await selectedLabels();
    assert(
      afterKey.length === 1 &&
        afterKey[0] === (await page.evaluate(() => document.activeElement?.textContent)),
      `with the pointer over C:, Down leaves one highlight, on the focused line (got: ${JSON.stringify(afterKey)})`
    );
    await page.keyboard.press('Escape');
    await page.waitForTimeout(50);
    assert(!(await listOpen()), 'Escape closes the list');

    console.log('\nTest 5: F4 opens the list on C:, Down and Enter choose the next line');
    await page.focus('#explorerAddress');
    await page.keyboard.press('F4');
    await page.waitForSelector(LIST);
    assert(
      (await page.evaluate(() => document.activeElement?.textContent)) === 'C:',
      'F4 focuses the current folder'
    );
    await page.keyboard.press('ArrowDown');
    const moved = await selectedLabels();
    assert(
      moved.length === 1 &&
        moved[0] === 'C:\\My Documents' &&
        (await page.evaluate(() => document.activeElement?.textContent)) === moved[0],
      `Down moves the one highlight to the next line (got: ${JSON.stringify(moved)})`
    );
    await page.keyboard.press('ArrowUp');
    assert(
      JSON.stringify(await selectedLabels()) === '["C:"]',
      'Up moves the highlight back to C:'
    );
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await page.waitForFunction(
      () => document.getElementById('explorerAddress').value === 'C:\\My Documents'
    );
    assert(!(await listOpen()), 'Enter chooses the highlighted folder and closes the list');

    console.log('\nTest 6: Escape closes the list and returns focus to the field');
    await page.focus('#explorerAddress');
    await page.keyboard.press('F4');
    await page.waitForSelector(LIST);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(50);
    assert(!(await listOpen()), 'Escape closes the list');
    assert(
      (await page.evaluate(() => document.activeElement?.id)) === 'explorerAddress',
      'Escape returns focus to the address field'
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
