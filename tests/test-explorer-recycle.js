/**
 * Playwright tests for Explorer delete through the Recycle Bin: every delete
 * (right-click, File menu, Delete key) asks the 98 question; Yes moves the item
 * to the Recycle Bin, where Restore brings it back, and No leaves it. The bin's
 * storage folder never shows in C:\ or the file dialog, and the desktop
 * Recycle Bin icon shows full while the bin holds items.
 */

const path = require('path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { createAssertTracker, waitForBoot } = require('./helpers/test-harness');

const WINDOES_DIR = path.resolve(__dirname, '..', 'windoes');

const tracker = createAssertTracker();
const { assert } = tracker;

const DOCS = '/C:/My Documents';
const item = (filePath) => `#myComputerWindow .folder-item[data-path="${filePath}"]`;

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

async function binNames(page) {
  return page.evaluate(async () => {
    const { recycleBin } = await import('./recycle-bin.js');
    return (await recycleBin.list()).map((entry) => entry.name);
  });
}

// The image the desktop Recycle Bin icon draws.
async function desktopBinIcon(page) {
  return page.$eval('#iconRecycleBin .icon-graphic', (el) =>
    el.style.getPropertyValue('--app-icon').replace(/^.*\/icons\/|"\)$/g, '')
  );
}

// Whether the desktop Recycle Bin icon draws `name` within five seconds.
async function desktopBinIconBecomes(page, name) {
  try {
    await page.waitForFunction(
      (expected) =>
        document
          .querySelector('#iconRecycleBin .icon-graphic')
          ?.style.getPropertyValue('--app-icon')
          .includes(`/icons/${expected}"`),
      name,
      { timeout: 5000 }
    );
    return true;
  } catch {
    return false;
  }
}

async function question(page) {
  await page.waitForSelector('#explorerDeleteDialog.active');
  return {
    title: await page.textContent('#explorerDeleteDialog .dialog-titlebar'),
    text: await page.textContent('#explorerDeleteText'),
  };
}

async function chooseMenu(page, windowId, menu, label) {
  await page.click(`#${windowId}${menu}Menu`);
  const dropdown = page.locator(`#${windowId}${menu}MenuDropdown`);
  await dropdown.getByRole('menuitem', { name: label }).click();
  await dropdown.waitFor({ state: 'detached' });
}

async function runTests() {
  const { server, baseUrl } = await startStaticServer(WINDOES_DIR);
  const browser = await launchBrowser();
  const page = await (await browser.newContext()).newPage();

  try {
    await waitForBoot(page, baseUrl);
    await page.evaluate(() => WindoesApp.open.myComputer());
    await page.waitForSelector('#myComputerWindow .folder-item');
    for (const name of ['Doomed.txt', 'Menu.txt', 'Key.txt']) {
      await fsCall(page, 'writeFile', `${DOCS}/${name}`, `${name} content`);
    }
    await fsCall(page, 'mkdir', `${DOCS}/Box`);
    await page.evaluate((docs) => WindoesApp.open.myComputer(docs), DOCS);
    await page.waitForSelector(item(`${DOCS}/Doomed.txt`));

    console.log('\nTest 1: the desktop Recycle Bin starts empty');
    assert(
      await desktopBinIconBecomes(page, 'recycle-bin-32.png'),
      'the desktop Recycle Bin icon shows the empty bin'
    );

    console.log('\nTest 2: right-click Delete asks; No leaves the file');
    await page.click(item(`${DOCS}/Doomed.txt`), { button: 'right' });
    await page.locator('#explorerContextMenu').getByRole('menuitem', { name: 'Delete' }).click();
    const fileQuestion = await question(page);
    assert(
      fileQuestion.text === "Are you sure you want to send 'Doomed.txt' to the Recycle Bin?",
      `the 98 question names the file (got ${fileQuestion.text})`
    );
    assert(fileQuestion.title.includes('Confirm File Delete'), 'a file asks "Confirm File Delete"');
    await page.click('#explorerDeleteNoBtn');
    await page.waitForSelector('#explorerDeleteDialog.active', { state: 'detached' });
    assert(await fsCall(page, 'exists', `${DOCS}/Doomed.txt`), 'No keeps the file');
    assert((await page.locator(item(`${DOCS}/Doomed.txt`)).count()) === 1, 'No keeps it listed');
    assert((await binNames(page)).length === 0, 'No sends nothing to the Recycle Bin');

    console.log('\nTest 3: right-click Delete, Yes moves the file to the Recycle Bin');
    await page.click(item(`${DOCS}/Doomed.txt`), { button: 'right' });
    await page.locator('#explorerContextMenu').getByRole('menuitem', { name: 'Delete' }).click();
    await question(page);
    await page.click('#explorerDeleteYesBtn');
    await page.waitForSelector(item(`${DOCS}/Doomed.txt`), { state: 'detached' });
    assert(!(await fsCall(page, 'exists', `${DOCS}/Doomed.txt`)), 'the file left My Documents');
    assert(
      JSON.stringify(await binNames(page)) === JSON.stringify(['Doomed.txt']),
      'the file is in the Recycle Bin'
    );
    assert(
      await desktopBinIconBecomes(page, 'recycle-bin-full-32.png'),
      'the desktop Recycle Bin icon shows the full bin after a delete'
    );

    console.log('\nTest 4: File > Delete asks and sends the selected file');
    await page.click(item(`${DOCS}/Menu.txt`));
    await chooseMenu(page, 'myComputerWindow', 'File', 'Delete');
    assert(
      (await question(page)).text.includes("'Menu.txt'"),
      'File > Delete asks about the selected file'
    );
    await page.click('#explorerDeleteYesBtn');
    await page.waitForSelector(item(`${DOCS}/Menu.txt`), { state: 'detached' });
    assert(!(await fsCall(page, 'exists', `${DOCS}/Menu.txt`)), 'File > Delete moved the file');

    console.log('\nTest 5: the Delete key asks; Escape keeps, Yes sends');
    await page.click(item(`${DOCS}/Key.txt`));
    await page.keyboard.press('Delete');
    assert((await question(page)).text.includes("'Key.txt'"), 'Delete asks about the selection');
    await page.keyboard.press('Escape');
    await page.waitForSelector('#explorerDeleteDialog.active', { state: 'detached' });
    assert(await fsCall(page, 'exists', `${DOCS}/Key.txt`), 'Escape keeps the file');
    await page.click(item(`${DOCS}/Key.txt`));
    await page.keyboard.press('Delete');
    await question(page);
    await page.click('#explorerDeleteYesBtn');
    await page.waitForSelector(item(`${DOCS}/Key.txt`), { state: 'detached' });
    assert(!(await fsCall(page, 'exists', `${DOCS}/Key.txt`)), 'the Delete key moved the file');

    await page.click(item(`${DOCS}/Box`));
    await page.keyboard.press('Delete');
    const folderQuestion = await question(page);
    assert(
      folderQuestion.title.includes('Confirm Folder Delete'),
      'a folder asks "Confirm Folder Delete"'
    );
    await page.click('#explorerDeleteYesBtn');
    await page.waitForSelector(item(`${DOCS}/Box`), { state: 'detached' });
    assert(!(await fsCall(page, 'exists', `${DOCS}/Box`)), 'the folder moved');

    await page.click(item(`${DOCS}/Hello.txt`));
    await page.keyboard.press('Delete');
    await page.waitForTimeout(200);
    assert(
      !(await page.locator('#explorerDeleteDialog.active').count()),
      'the Delete key does not ask about a protected file'
    );

    console.log('\nTest 6: Restore brings the file back into the open folder view');
    await page.evaluate(() => WindoesApp.open.recycleBin());
    await page.click('#recycleBinWindow .folder-item:has(.icon-label:text-is("Doomed.txt"))');
    await chooseMenu(page, 'recycleBinWindow', 'File', 'Restore');
    await page.waitForSelector(item(`${DOCS}/Doomed.txt`));
    assert(
      (await fsCall(page, 'readFile', `${DOCS}/Doomed.txt`)) === 'Doomed.txt content',
      'the restored file keeps its content'
    );
    await page.evaluate(() => WindoesApp.WindowManager.close('recycleBin'));

    console.log('\nTest 7: the storage folder is not listed in C:\\');
    assert(await fsCall(page, 'exists', '/C:/RECYCLED'), 'the storage folder exists');
    await page.click('#explorerUpBtn');
    await page.waitForSelector(item(DOCS));
    assert((await page.locator(item('/C:/RECYCLED')).count()) === 0, 'C:\\ does not list RECYCLED');
    assert(
      (await page.textContent('#myComputerWindow .status-left')).trim() ===
        `${await page.locator('#myComputerWindow .folder-item').count()} object(s)`,
      'the status bar counts only the listed items'
    );

    console.log('\nTest 8: the storage folder is not listed in the file open dialog');
    await page.evaluate(() => {
      WindoesApp.open.notepad();
      WindoesApp.events.notepadInteraction.emit({ type: 'open' });
    });
    await page.waitForSelector('#fileChooserDialog.active .file-chooser-item');
    await page.click('#fileChooserUpBtn');
    await page.waitForSelector('#fileChooserList .file-chooser-item[data-name="My Documents"]');
    assert(
      (await page.locator('#fileChooserList .file-chooser-item[data-name="RECYCLED"]').count()) ===
        0,
      'the open dialog does not list RECYCLED in C:\\'
    );
    await page.click('#fileChooserCancelBtn');

    console.log('\nTest 9: Empty Recycle Bin shows the empty bin on the desktop');
    assert((await desktopBinIcon(page)) === 'recycle-bin-full-32.png', 'the bin is still full');
    await page.evaluate(() => WindoesApp.open.recycleBin());
    await chooseMenu(page, 'recycleBinWindow', 'File', 'Empty Recycle Bin');
    await page.click('#recycleBinEmptyYesBtn');
    assert(
      await desktopBinIconBecomes(page, 'recycle-bin-32.png'),
      'the desktop Recycle Bin icon shows the empty bin after Empty Recycle Bin'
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
