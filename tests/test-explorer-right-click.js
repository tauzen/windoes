/**
 * Playwright test for the one Explorer selection: a right-click selects the
 * item first, so it shows the navy selected look while its menu is open, and
 * the right-click Delete, toolbar Delete, File > Delete and the Delete key all
 * ask about that item. A protected system item greys the menu's Delete, and a
 * right-click on empty space clears the selection.
 */

const path = require('path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { createAssertTracker, waitForBoot } = require('./helpers/test-harness');

const WINDOES_DIR = path.resolve(__dirname, '..', 'windoes');

const tracker = createAssertTracker();
const { assert } = tracker;

const DOCS = '/C:/My Documents';
const item = (filePath) => `#myComputerWindow .folder-item[data-path="${filePath}"]`;
const menu = '#explorerContextMenu';

async function selectedPaths(page) {
  return page.$$eval('#myComputerWindow .folder-item.selected', (els) =>
    els.map((el) => el.dataset.path)
  );
}

// The label background and the icon tint layer of a folder item, as drawn.
async function selectedLook(page, filePath) {
  return page.$eval(item(filePath), (el) => {
    const label = getComputedStyle(el.querySelector('.icon-label')).backgroundColor;
    const tint = getComputedStyle(el.querySelector('.icon-graphic'), '::after').content;
    const navy = getComputedStyle(document.documentElement).getPropertyValue('--highlight').trim();
    const probe = document.createElement('div');
    probe.style.color = navy;
    document.body.appendChild(probe);
    const navyRgb = getComputedStyle(probe).color;
    probe.remove();
    return { labelIsNavy: label === navyRgb, tinted: tint !== 'none' && tint !== 'normal' };
  });
}

async function deleteQuestionText(page) {
  await page.waitForSelector('#explorerDeleteDialog.active');
  const text = await page.textContent('#explorerDeleteText');
  await page.click('#explorerDeleteNoBtn');
  await page.waitForSelector('#explorerDeleteDialog.active', { state: 'detached' });
  return text;
}

async function rightClick(page, selector) {
  await page.click(selector, { button: 'right' });
  await page.waitForSelector(`${menu}.open`);
}

async function closeMenu(page) {
  await page.keyboard.press('Escape');
  await page.waitForSelector(`${menu}.open`, { state: 'detached' });
}

async function runTests() {
  const { server, baseUrl } = await startStaticServer(WINDOES_DIR);
  const browser = await launchBrowser();
  const page = await (await browser.newContext()).newPage();

  try {
    await waitForBoot(page, baseUrl);
    await page.evaluate(() => WindoesApp.open.myComputer());
    await page.waitForSelector('#myComputerWindow .folder-item');
    await page.evaluate(async (docs) => {
      const { VirtualFS } = await import('./virtual-fs.js');
      const fs = new VirtualFS();
      await fs.init();
      await fs.writeFile(`${docs}/Alpha.txt`, 'a');
      await fs.writeFile(`${docs}/Beta.txt`, 'b');
    }, DOCS);
    await page.evaluate((docs) => WindoesApp.open.myComputer(docs), DOCS);
    await page.waitForSelector(item(`${DOCS}/Beta.txt`));

    console.log('\nTest 1: a right-click selects the item and shows the selected look');
    await page.click(item(`${DOCS}/Alpha.txt`));
    await rightClick(page, item(`${DOCS}/Beta.txt`));
    assert(
      JSON.stringify(await selectedPaths(page)) === JSON.stringify([`${DOCS}/Beta.txt`]),
      'the right-clicked file is the one selected item'
    );
    const look = await selectedLook(page, `${DOCS}/Beta.txt`);
    assert(look.labelIsNavy, 'the right-clicked label is navy while the menu is open');
    assert(look.tinted, 'the right-clicked icon is tinted while the menu is open');

    console.log('\nTest 2: every Delete asks about the right-clicked item');
    await page.locator(menu).getByRole('menuitem', { name: 'Delete' }).click();
    assert(
      (await deleteQuestionText(page)).includes("'Beta.txt'"),
      'right-click Delete asks about the right-clicked file'
    );
    await rightClick(page, item(`${DOCS}/Beta.txt`));
    await closeMenu(page);
    await page.click('#explorerDeleteBtn');
    assert(
      (await deleteQuestionText(page)).includes("'Beta.txt'"),
      'toolbar Delete asks about the right-clicked file'
    );
    await page.click('#myComputerWindowFileMenu');
    await page
      .locator('#myComputerWindowFileMenuDropdown')
      .getByRole('menuitem', { name: 'Delete' })
      .click();
    assert(
      (await deleteQuestionText(page)).includes("'Beta.txt'"),
      'File > Delete asks about the right-clicked file'
    );
    await page.keyboard.press('Delete');
    assert(
      (await deleteQuestionText(page)).includes("'Beta.txt'"),
      'the Delete key asks about the right-clicked file'
    );

    console.log('\nTest 3: a protected system item greys Delete in the menu');
    await rightClick(page, item(`${DOCS}/Hello.txt`));
    assert(
      JSON.stringify(await selectedPaths(page)) === JSON.stringify([`${DOCS}/Hello.txt`]),
      'the right-clicked system file is selected'
    );
    assert(
      (await page
        .locator(menu)
        .getByRole('menuitem', { name: 'Delete' })
        .getAttribute('aria-disabled')) === 'true',
      'Delete is greyed for a protected system file'
    );
    assert(await page.isDisabled('#explorerDeleteBtn'), 'toolbar Delete agrees');
    await closeMenu(page);

    console.log('\nTest 4: a right-click on empty space clears the selection');
    const box = await page.locator('#myComputerWindow .explorer-folder-view').boundingBox();
    await page.mouse.click(box.x + box.width - 8, box.y + box.height - 8, { button: 'right' });
    await page.waitForSelector(`${menu}.open`);
    assert((await selectedPaths(page)).length === 0, 'nothing is selected');
    assert(
      (await page
        .locator(menu)
        .getByRole('menuitem', { name: 'Delete' })
        .getAttribute('aria-disabled')) === 'true',
      'Delete is greyed with nothing selected'
    );
    await closeMenu(page);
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
