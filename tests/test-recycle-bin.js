/**
 * Playwright tests for the Recycle Bin: the window has the Standard Buttons and
 * Address bands of a folder window, items sent through the recycle module
 * survive a reload, the window lists them with their original location, and
 * File > Restore and File > Empty Recycle Bin work.
 */

const path = require('path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { createAssertTracker, waitForBoot } = require('./helpers/test-harness');

const WINDOES_DIR = path.resolve(__dirname, '..', 'windoes');

const tracker = createAssertTracker();
const { assert } = tracker;

const DOCS = '/C:/My Documents';

async function fsCall(page, method, ...args) {
  return page.evaluate(
    async ([name, callArgs]) => {
      const { VirtualFS } = await import('./virtual-fs.js');
      const fs = new VirtualFS();
      await fs.init();
      return fs[name](...callArgs);
    },
    [method, args]
  );
}

async function binCall(page, method, ...args) {
  return page.evaluate(
    async ([name, callArgs]) => {
      const { recycleBin } = await import('./recycle-bin.js');
      try {
        return { value: await recycleBin[name](...callArgs) };
      } catch (error) {
        return { error: error.name };
      }
    },
    [method, args]
  );
}

async function listedItems(page) {
  return page.$$eval('#recycleBinWindow .folder-item', (items) =>
    items.map((item) => ({
      name: item.querySelector('.icon-label').textContent,
      origin: item.querySelector('.recycle-bin-origin').textContent,
      id: item.dataset.id,
    }))
  );
}

async function chooseFileMenu(page, label) {
  await page.click('#recycleBinWindowFileMenu');
  const menu = page.locator('#recycleBinWindowFileMenuDropdown');
  await menu.getByRole('menuitem', { name: label }).click();
  await menu.waitFor({ state: 'detached' });
}

async function selectItem(page, name) {
  await page.click(`#recycleBinWindow .folder-item:has(.icon-label:text-is("${name}"))`);
}

async function runTests() {
  const { server, baseUrl } = await startStaticServer(WINDOES_DIR);
  const browser = await launchBrowser();
  const page = await (await browser.newContext()).newPage();

  try {
    await waitForBoot(page, baseUrl);
    // Opening My Computer creates the standard folders on first boot.
    await page.evaluate(() => WindoesApp.open.myComputer());
    await page.waitForSelector('#myComputerWindow .folder-item');

    console.log('\nTest 0: opening the empty Recycle Bin creates no folder in C:\\');
    await page.evaluate(() => WindoesApp.open.recycleBin());
    await page.waitForSelector('#recycleBinWindow .recycle-bin-empty-text');
    assert(
      !(await fsCall(page, 'exists', '/C:/RECYCLED')),
      'opening the empty Recycle Bin leaves no storage folder'
    );

    console.log(
      '\nTest 0b: the Recycle Bin has the Standard Buttons and Address bands of a folder window'
    );
    const bands = await page.$eval('#recycleBinWindow', (win) => {
      const menubar = win.querySelector('.menubar');
      const toolbar = win.querySelector('.toolbar-band .explorer-toolbar');
      const address = win.querySelector('.address-row');
      const follows = (a, b) =>
        !!a && !!b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
      return {
        toolbar: !!toolbar && toolbar.getBoundingClientRect().height > 0,
        address: !!address && address.getBoundingClientRect().height > 0,
        order: follows(menubar, toolbar) && follows(toolbar, address),
        buttons: [...win.querySelectorAll('.explorer-toolbar .tb-btn')].map((b) => [
          b.textContent.trim(),
          b.disabled,
        ]),
        field: win.querySelector('#recycleBinAddress')?.value,
        icon: address && getComputedStyle(address.querySelector('.address-icon')).backgroundImage,
      };
    });
    assert(bands.toolbar, 'the Standard Buttons band is shown');
    assert(bands.address, 'the Address band is shown');
    assert(
      bands.order,
      'the menu bar, the Standard Buttons band and the Address band come in that order'
    );
    assert(
      bands.field === 'Recycle Bin',
      `the Address field reads "Recycle Bin" (got ${bands.field})`
    );
    assert(
      bands.buttons.length === 10 && bands.buttons.every(([, disabled]) => disabled),
      `every toolbar button is greyed in the bin (got ${JSON.stringify(bands.buttons)})`
    );
    assert(
      /recycle-bin-16\.png/.test(bands.icon),
      `the address shows the empty bin icon (got ${bands.icon})`
    );
    await page.evaluate(() => WindoesApp.WindowManager.close('recycleBin'));

    console.log('\nTest 1: a file and a folder sent through the module survive a reload');
    await fsCall(page, 'writeFile', `${DOCS}/Letter.txt`, 'Dear Sir');
    await fsCall(page, 'mkdir', `${DOCS}/Trip`);
    await fsCall(page, 'writeFile', `${DOCS}/Trip/Plan.txt`, 'Day one');
    await fsCall(page, 'mkdir', '/C:/Old');
    await fsCall(page, 'writeFile', '/C:/Old/Note.txt', 'old note');

    const sentFile = await binCall(page, 'send', `${DOCS}/Letter.txt`);
    const sentFolder = await binCall(page, 'send', `${DOCS}/Trip`);
    await binCall(page, 'send', '/C:/Old/Note.txt');
    assert(sentFile.value?.originalPath === `${DOCS}/Letter.txt`, 'send records the original path');
    assert(!Number.isNaN(Date.parse(sentFile.value?.deletedAt)), 'send records the deletion date');
    assert(sentFolder.value?.type === 'directory', 'a folder can be sent');
    assert(!(await fsCall(page, 'exists', `${DOCS}/Letter.txt`)), 'the sent file left its folder');
    assert(!(await fsCall(page, 'exists', `${DOCS}/Trip`)), 'the sent folder left its folder');

    const system = await binCall(page, 'send', `${DOCS}/Hello.txt`);
    assert(system.error === 'PermissionDeniedError', 'a system item cannot be sent');
    assert(await fsCall(page, 'exists', `${DOCS}/Hello.txt`), 'the system item stays');

    await waitForBoot(page, baseUrl);
    await page.evaluate(() => WindoesApp.open.recycleBin());
    await page.waitForSelector('#recycleBinWindow .folder-item');
    const listed = await listedItems(page);
    assert(
      JSON.stringify(listed.map(({ name, origin }) => [name, origin])) ===
        JSON.stringify([
          ['Letter.txt', 'C:\\My Documents'],
          ['Trip', 'C:\\My Documents'],
          ['Note.txt', 'C:\\Old'],
        ]),
      `after a reload the window lists the items with their original location (got ${JSON.stringify(listed)})`
    );
    assert(
      (await page.textContent('#recycleBinWindow .status-left')) === '3 object(s)',
      'the status bar counts the items'
    );
    assert(
      (await page.locator('#recycleBinWindow .recycle-bin-empty-text').count()) === 0,
      'the empty text is hidden while the bin has items'
    );
    assert(
      /recycle-bin-full-16\.png/.test(
        await page.$eval(
          '#recycleBinWindow .address-icon',
          (el) => getComputedStyle(el).backgroundImage
        )
      ),
      'the address shows the full bin icon while the bin has items'
    );

    console.log('\nTest 2: restoring onto a taken path refuses and changes nothing');
    await fsCall(page, 'writeFile', `${DOCS}/Letter.txt`, 'a new letter');
    await selectItem(page, 'Letter.txt');
    await chooseFileMenu(page, 'Restore');
    await page.waitForSelector('#messageBox.active');
    const boxText = await page.textContent('#messageBoxText');
    assert(
      boxText.includes("Cannot restore 'Letter.txt'"),
      `a message box refuses (got ${boxText})`
    );
    await page.click('#messageBoxOkBtn');
    assert(
      (await fsCall(page, 'readFile', `${DOCS}/Letter.txt`)) === 'a new letter',
      'the file at the taken path is unchanged'
    );
    assert((await listedItems(page)).length === 3, 'the refused item stays in the bin');

    console.log('\nTest 3: Restore puts each item back at its original path');
    await fsCall(page, 'rm', `${DOCS}/Letter.txt`);
    await selectItem(page, 'Letter.txt');
    await chooseFileMenu(page, 'Restore');
    await page.waitForFunction(
      () => document.querySelectorAll('#recycleBinWindow .folder-item').length === 2
    );
    assert(
      (await fsCall(page, 'readFile', `${DOCS}/Letter.txt`)) === 'Dear Sir',
      'the file is back with its content'
    );

    await selectItem(page, 'Trip');
    await chooseFileMenu(page, 'Restore');
    await page.waitForFunction(
      () => document.querySelectorAll('#recycleBinWindow .folder-item').length === 1
    );
    assert(
      (await fsCall(page, 'readFile', `${DOCS}/Trip/Plan.txt`)) === 'Day one',
      'the folder is back with its contents'
    );

    await fsCall(page, 'rm', '/C:/Old', { recursive: true });
    await selectItem(page, 'Note.txt');
    await chooseFileMenu(page, 'Restore');
    await page.waitForSelector('#recycleBinWindow .recycle-bin-empty-text');
    assert(
      (await fsCall(page, 'readFile', '/C:/Old/Note.txt')) === 'old note',
      'restore recreates a missing parent folder'
    );

    console.log('\nTest 4: Empty Recycle Bin asks; No keeps every item, Yes removes them');
    await binCall(page, 'send', `${DOCS}/Letter.txt`);
    await binCall(page, 'send', `${DOCS}/Trip`);
    await page.waitForFunction(
      () => document.querySelectorAll('#recycleBinWindow .folder-item').length === 2
    );
    await chooseFileMenu(page, 'Empty Recycle Bin');
    await page.waitForSelector('#recycleBinEmptyDialog.active');
    assert(
      (await page.textContent('#recycleBinEmptyText')) ===
        'Are you sure you want to delete these 2 items?',
      'the 98 question names the item count'
    );
    await page.click('#recycleBinEmptyNoBtn');
    assert(
      !(await page.locator('#recycleBinEmptyDialog.active').count()),
      'No closes the question'
    );
    assert((await listedItems(page)).length === 2, 'No keeps every item');
    assert((await binCall(page, 'list')).value.length === 2, 'No keeps every stored item');

    await chooseFileMenu(page, 'Empty Recycle Bin');
    await page.waitForSelector('#recycleBinEmptyDialog.active');
    await page.keyboard.press('Escape');
    await page.waitForSelector('#recycleBinEmptyDialog.active', { state: 'detached' });
    assert((await binCall(page, 'list')).value.length === 2, 'Escape keeps every stored item');

    await chooseFileMenu(page, 'Empty Recycle Bin');
    await page.click('#recycleBinEmptyYesBtn');
    await page.waitForSelector('#recycleBinWindow .recycle-bin-empty-text');
    assert(
      (await page.textContent('#recycleBinWindow .status-left')) === '0 object(s)',
      'the status bar shows no items'
    );
    assert(
      JSON.stringify(await fsCall(page, 'readdir', '/C:/RECYCLED')) ===
        JSON.stringify([{ name: 'INFO2', type: 'file', system: true }]),
      'Yes deletes every stored item'
    );
    assert(!(await fsCall(page, 'exists', `${DOCS}/Letter.txt`)), 'emptied items are gone');

    console.log('\nTest 5: a recycled item keeps the icon Explorer gives its file type');
    await fsCall(page, 'writeFile', `${DOCS}/Photo.png`, 'not really a picture');
    await fsCall(page, 'writeFile', `${DOCS}/Page.htm`, '<p>hi</p>');
    await fsCall(page, 'writeFile', `${DOCS}/Letter.txt`, 'Dear Sir');
    await binCall(page, 'send', `${DOCS}/Photo.png`);
    await binCall(page, 'send', `${DOCS}/Page.htm`);
    await binCall(page, 'send', `${DOCS}/Letter.txt`);
    await page.waitForFunction(
      () => document.querySelectorAll('#recycleBinWindow .folder-item').length === 3
    );
    const icons = await page.$$eval('#recycleBinWindow .folder-item', (items) =>
      items.map((item) => [
        item.querySelector('.icon-label').textContent,
        item.querySelector('.folder-item-icon').className,
      ])
    );
    const iconOf = (name) => icons.find(([label]) => label === name)?.[1] || '';
    assert(
      iconOf('Photo.png').includes('folder-icon-image'),
      `a recycled .png shows the image icon (got ${iconOf('Photo.png')})`
    );
    assert(iconOf('Page.htm').includes('folder-icon-html'), 'a recycled .htm shows the HTML icon');
    assert(
      iconOf('Letter.txt').includes('folder-icon-file'),
      'a recycled .txt shows the text icon'
    );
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
