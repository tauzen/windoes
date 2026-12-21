/**
 * Playwright tests for the My Computer / Explorer toolbar's Delete, Properties
 * and Views buttons.
 *
 * They follow Undo, after a separator. Delete sends the selected file or
 * folder to the Recycle Bin after the 98 question, as the right-click Delete
 * does, and is disabled when the selection is not deletable. Properties and
 * Views are always disabled; Views carries a drop arrow. The toolbar is drawn
 * in palette colours only.
 */

const path = require('path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const {
  capturePixelRows,
  captureColours,
  createAssertTracker,
  waitForBoot,
} = require('./helpers/test-harness');

const WINDOES_DIR = path.resolve(__dirname, '..', 'windoes');

const tracker = createAssertTracker();
const { assert } = tracker;

// The 16 VGA colours of the icons plus the 3D light of the chrome.
const PALETTE = [
  '000000',
  '800000',
  '008000',
  '808000',
  '000080',
  '800080',
  '008080',
  'c0c0c0',
  '808080',
  'ff0000',
  '00ff00',
  'ffff00',
  '0000ff',
  'ff00ff',
  '00ffff',
  'ffffff',
  'dfdfdf',
];

const VICTIM = '/C:/My Documents/toolbar-delete-me.txt';
const SYSTEM_FILE = '/C:/My Documents/Hello.txt';
const toolbar = '#myComputerWindow .explorer-toolbar';

// The Delete icon's box on screen.
const iconBox = (page) => page.locator('#explorerDeleteBtn .tb-icon').boundingBox();

// The icon at `selector` is a 20x20 box that shows its image at natural size.
async function assertIcon20(page, selector) {
  const r = await page.$eval(selector, async (el) => {
    const box = el.getBoundingClientRect();
    const url = getComputedStyle(el).backgroundImage.match(/url\("?(.*?)"?\)/)?.[1];
    if (!url) return { drawn: `${box.width}x${box.height}`, natural: 'no image' };
    const img = new Image();
    img.src = url;
    await img.decode();
    return {
      drawn: `${box.width}x${box.height}`,
      natural: `${img.naturalWidth}x${img.naturalHeight}`,
    };
  });
  assert(
    r.drawn === '20x20' && r.natural === '20x20',
    `${selector} draws its 20x20 image at natural size (${r.natural} drawn ${r.drawn})`
  );
}

async function runTests() {
  const { server, baseUrl } = await startStaticServer(WINDOES_DIR);
  const browser = await launchBrowser();
  const ctx = await browser.newContext({ deviceScaleFactor: 1 });
  const page = await ctx.newPage();

  const isDisabled = (id) => page.$eval(`#${id}`, (el) => el.disabled);

  try {
    await waitForBoot(page, baseUrl);
    await page.evaluate(async (victim) => {
      const { VirtualFS } = await import('./virtual-fs.js');
      const fs = new VirtualFS();
      await fs.init();
      if (!(await fs.exists('/C:'))) await fs.mkdir('/C:');
      if (!(await fs.exists('/C:/My Documents'))) await fs.mkdir('/C:/My Documents');
      await fs.writeFile(victim, 'delete me');
    }, VICTIM);
    await page.evaluate(() => WindoesApp.open.myComputer());
    await page.waitForSelector(`${toolbar} #explorerUndoBtn`);

    console.log('\nTest 1: Delete, Properties and Views follow Undo, after a separator');
    const order = await page.$$eval(`${toolbar} > *`, (els) =>
      els.map((el) => (el.matches('.tb-sep') ? '|' : el.id || el.className))
    );
    const afterUndo = order.slice(order.indexOf('explorerUndoBtn') + 1);
    assert(
      afterUndo.join() === '|,explorerDeleteBtn,explorerPropertiesBtn,explorerViewsBtn',
      `the toolbar ends Undo | Delete Properties Views (got: ${order})`
    );
    const labels = await page.$$eval(
      '#explorerDeleteBtn, #explorerPropertiesBtn, #explorerViewsBtn',
      (els) => els.map((el) => el.textContent.trim())
    );
    assert(labels.join() === 'Delete,Properties,Views', `button labels (got: ${labels})`);
    for (const name of ['delete', 'properties', 'views']) {
      await assertIcon20(page, `${toolbar} .tb-icon-${name}`);
    }
    const disabledDelete = await capturePixelRows(page, await iconBox(page));
    const arrow = await page.$eval('#explorerViewsBtn .tb-drop-arrow', (el) => {
      const box = el.getBoundingClientRect();
      const icon = el.parentElement.querySelector('.tb-icon').getBoundingClientRect();
      return { right: box.left >= icon.right, width: box.width, height: box.height };
    });
    assert(
      arrow.right && arrow.width === 6 && arrow.height === 4,
      `Views has a drop arrow right of its icon (${JSON.stringify(arrow)})`
    );

    console.log('\nTest 2: Properties and Views are disabled');
    assert(await isDisabled('explorerPropertiesBtn'), 'Properties is disabled');
    assert(await isDisabled('explorerViewsBtn'), 'Views is disabled');

    console.log('\nTest 3: Delete needs a deletable selection');
    assert(await isDisabled('explorerDeleteBtn'), 'Delete is disabled with nothing selected');
    await page.click('#myComputerWindow .folder-item:has-text("Local Disk (C:)")');
    assert(await isDisabled('explorerDeleteBtn'), 'Delete is disabled for a My Computer drive');
    await page.dblclick('#myComputerWindow .folder-item:has-text("Local Disk (C:)")');
    await page.waitForSelector('#myComputerWindow .folder-item:has-text("My Documents")');
    await page.dblclick('#myComputerWindow .folder-item:has-text("My Documents")');
    await page.waitForSelector(`.folder-item[data-path="${VICTIM}"]`);
    assert(await isDisabled('explorerDeleteBtn'), 'Delete is disabled in a new folder');
    await page.click(`.folder-item[data-path="${SYSTEM_FILE}"]`);
    assert(await isDisabled('explorerDeleteBtn'), 'Delete is disabled for a protected file');

    console.log('\nTest 4: Delete sends the selected file to the Recycle Bin');
    await page.click(`.folder-item[data-path="${VICTIM}"]`);
    assert(!(await isDisabled('explorerDeleteBtn')), 'Delete is enabled for a selected file');
    await assertIcon20(page, `${toolbar} .tb-icon-delete`);
    const restDelete = await capturePixelRows(page, await iconBox(page));
    assert(
      JSON.stringify(restDelete) !== JSON.stringify(disabledDelete),
      'enabled Delete shows its rest icon, not the disabled one'
    );
    await page.click('#explorerDeleteBtn');
    await page.waitForSelector('#explorerDeleteDialog.active');
    await page.click('#explorerDeleteYesBtn');
    await page.waitForSelector(`.folder-item[data-path="${VICTIM}"]`, { state: 'detached' });
    const exists = await page.evaluate(async (victim) => {
      const { VirtualFS } = await import('./virtual-fs.js');
      const fs = new VirtualFS();
      await fs.init();
      return fs.exists(victim);
    }, VICTIM);
    assert(!exists, 'the file is gone from the VirtualFS');
    assert(await isDisabled('explorerDeleteBtn'), 'Delete is disabled once its item is gone');

    console.log('\nTest 5: the toolbar uses palette colours only');
    await page.mouse.move(0, 0);
    const box = await (await page.$(toolbar)).boundingBox();
    const colours = await captureColours(page, box);
    const other = Object.keys(colours).filter((c) => !PALETTE.includes(c));
    assert(other.length === 0, `toolbar uses palette colours only (others: ${other})`);
  } finally {
    await ctx.close();
    await browser.close();
    server.close();
  }

  tracker.exitWithSummary();
}

runTests().catch((error) => {
  console.error(error);
  process.exit(1);
});
