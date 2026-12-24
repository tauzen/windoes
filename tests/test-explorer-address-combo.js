/**
 * Playwright test for Explorer's address combo.
 *
 * My Computer's address field is the Windows 98 combo of Internet Explorer: a
 * 16x16 drop button lists the folders this window has shown, newest first,
 * and choosing one opens it. F4 opens the list from the field and Escape
 * closes it, as in Internet Explorer.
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

    console.log('\nTest 4: F4 opens the list from the field and Escape closes it');
    await page.focus('#explorerAddress');
    await page.keyboard.press('F4');
    await page.waitForSelector(LIST);
    assert(
      (await page.evaluate(() => document.activeElement?.textContent)) === 'C:',
      'F4 focuses the newest folder'
    );
    await page.keyboard.press('Escape');
    await page.waitForTimeout(50);
    assert(!(await listOpen()), 'Escape closes the list');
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
