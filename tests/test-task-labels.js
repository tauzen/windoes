/**
 * Playwright test for task-button labels and icons.
 *
 * Every task button shows its window's whole title and lets the stylesheet
 * cut it with an ellipsis; pointing anywhere on the button shows the whole
 * title as a tooltip. The Recycle Bin window's caption and task button show
 * the full bin while the bin holds items, and the empty bin after Empty
 * Recycle Bin. An Explorer window's caption, caption icon and task button
 * name and show the folder it is open on.
 */

const path = require('path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { createAssertTracker, waitForBoot } = require('./helpers/test-harness');

const WINDOES_DIR = path.resolve(__dirname, '..', 'windoes');

const tracker = createAssertTracker();
const { assert } = tracker;

const LONG_APP_LABEL = 'ASCII Runner Deluxe Edition for Windoes';
const LONG_PAINT_TITLE = 'a picture with a very long file name.png - Paint';
const DOCS = '/C:/My Documents';

/** The label and whether it is cut. */
function taskButton(page, id) {
  return page.locator(`#${id}`).evaluate((button) => {
    const label = button.querySelector(':scope > :not(.task-icon)');
    return {
      text: label.textContent,
      clipped: label.scrollWidth > label.clientWidth,
      overflow: getComputedStyle(label).textOverflow,
    };
  });
}

/** The text of the shell tooltip that pointing at the middle of `selector` shows. */
async function tooltipAt(page, selector) {
  await page.mouse.move(400, 200);
  await page.waitForFunction(() => !document.querySelector('[role="tooltip"]'));
  const box = await page.locator(selector).boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  const tip = await page.waitForSelector('[role="tooltip"]');
  return tip.textContent();
}

async function assertWholeTitle(page, id, title, name) {
  const button = await taskButton(page, id);
  assert(button.text === title, `${name}: the label is the whole title (got "${button.text}")`);
  assert(
    (await tooltipAt(page, `#${id}`)) === title,
    `${name}: the button tooltip is the whole title`
  );
  assert(
    button.clipped && button.overflow === 'ellipsis',
    `${name}: the long label ends in the CSS ellipsis`
  );
}

/** Notepad's button label and tooltip both match its window caption. */
async function assertNotepadTitle(page, title, when) {
  const caption = await page.locator('#notepadTitle').textContent();
  assert(caption === title, `Notepad ${when}: the caption is "${title}" (got "${caption}")`);
  const { text } = await taskButton(page, 'notepadTaskBtn');
  assert(text === title, `Notepad ${when}: the label is the whole title (got "${text}")`);
  const tip = await tooltipAt(page, '#notepadTaskBtn');
  assert(tip === title, `Notepad ${when}: the tooltip is the whole title (got "${tip}")`);
}

/** The file name of the image an element draws. */
function iconFile(page, selector) {
  return page
    .locator(selector)
    .evaluate((el) => getComputedStyle(el).backgroundImage.match(/([^/"]*)"?\)$/)?.[1] ?? '');
}

async function waitForBinIcons(page, file) {
  await page.waitForFunction(
    (name) =>
      ['#recycleBinWindow .app-title-logo', '#recycleBinTaskBtn .task-icon'].every((selector) =>
        getComputedStyle(document.querySelector(selector)).backgroundImage.includes(name)
      ),
    file,
    { timeout: 3000 }
  );
}

async function binCall(page, method, ...args) {
  return page.evaluate(
    async ([name, callArgs]) => {
      const { recycleBin } = await import('./recycle-bin.js');
      return recycleBin[name](...callArgs);
    },
    [method, args]
  );
}

/**
 * The Explorer window's caption, caption icon, task button label and task
 * button icon all name and show `name` and `icon` once the folder is listed.
 */
async function assertExplorerShows(page, name, icon, when) {
  await page.waitForFunction(
    (title) => document.querySelector('#explorerTitleSpan').textContent === title,
    name
  );
  const { text } = await taskButton(page, 'myComputerTaskBtn');
  assert(text === name, `Explorer ${when}: the task button says "${name}" (got "${text}")`);
  const captionIcon = await iconFile(page, '#myComputerWindow .app-title-logo');
  assert(captionIcon === icon, `Explorer ${when}: the caption shows ${icon} (got ${captionIcon})`);
  const buttonIcon = await iconFile(page, '#myComputerTaskBtn .task-icon');
  assert(
    buttonIcon === icon,
    `Explorer ${when}: the task button shows ${icon} (got ${buttonIcon})`
  );
}

async function runTests() {
  const { server, baseUrl } = await startStaticServer(WINDOES_DIR);
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });

  // Give an embedded app a title longer than the old 22-character cut.
  await page.route(/\/apps\.js(\?.*)?$/, async (route) => {
    const response = await route.fetch();
    const source = await response.text();
    const marker = /label: (['"])ASCII Runner\1/;
    assert(marker.test(source), 'served apps.js names ASCII Runner');
    await route.fulfill({
      response,
      body: source.replace(marker, `label: ${JSON.stringify(LONG_APP_LABEL)}`),
    });
  });

  try {
    await waitForBoot(page, baseUrl);

    console.log('\nTest 1: long titles are whole on the button and in its tooltip');
    await page.evaluate(() => WindoesApp.open.app('asciiRunner'));
    await page.evaluate(() => WindoesApp.open.paint());
    await page.evaluate(() => WindoesApp.open.internetExplorer());
    await page.waitForSelector('#taskButton', { state: 'visible' });

    const paintFrame = await (await page.waitForSelector('#paintFrame')).contentFrame();
    await paintFrame.waitForLoadState('load');
    await paintFrame.evaluate(
      (title) => window.parent.postMessage({ type: 'paint-title', title }, '*'),
      LONG_PAINT_TITLE
    );
    await page.waitForFunction(
      (title) => WindoesApp.state.get().paint.title === title,
      LONG_PAINT_TITLE
    );

    await assertWholeTitle(page, 'appTaskButton', LONG_APP_LABEL, 'App window');
    await assertWholeTitle(page, 'paintTaskBtn', LONG_PAINT_TITLE, 'Paint');
    const ieTitle = await page.evaluate(() => WindoesApp.state.get().browser.title);
    await assertWholeTitle(page, 'taskButton', ieTitle, 'Internet Explorer');

    console.log('\nTest 1b: Notepad shows its title and follows Save As');
    await page.evaluate(() => WindoesApp.open.notepad());
    await page.waitForSelector('#notepadTaskBtn', { state: 'visible' });
    await assertNotepadTitle(page, 'Untitled - Notepad', 'a new file');

    await page.fill('#notepadText', 'Dear reader');
    await page.click('#notepadWindowFileMenu');
    await page.click('#notepadWindowFileMenuDropdown >> role=menuitem[name="Save As..."]');
    await page.fill('#fileChooserNameInput', `${DOCS}/Letter.txt`);
    await page.click('#fileChooserConfirmBtn');
    await page.waitForFunction(
      () => document.querySelector('#notepadTitle').textContent === 'Letter.txt - Notepad'
    );
    await assertNotepadTitle(page, 'Letter.txt - Notepad', 'after Save As');

    console.log('\nTest 2: the tooltip covers the whole button, icon included');
    assert(
      (await tooltipAt(page, '#paintTaskBtn .task-icon')) === LONG_PAINT_TITLE,
      'pointing at the icon shows the whole title'
    );

    console.log('\nTest 3: the Recycle Bin window shows the full bin while it holds items');
    // Opening My Computer creates the standard folders on first boot.
    await page.evaluate(() => WindoesApp.open.myComputer());
    await page.waitForSelector('#myComputerWindow .folder-item');
    await page.evaluate(() => WindoesApp.open.recycleBin());
    await page.waitForSelector('#recycleBinWindow .recycle-bin-empty-text');
    assert(
      (await iconFile(page, '#recycleBinTaskBtn .task-icon')) === 'recycle-bin-16.png',
      'the empty bin shows the empty art'
    );

    await page.evaluate(async (file) => {
      const { VirtualFS } = await import('./virtual-fs.js');
      const fs = new VirtualFS();
      await fs.init();
      await fs.writeFile(file, 'Dear Sir');
    }, `${DOCS}/Letter.txt`);
    await binCall(page, 'send', `${DOCS}/Letter.txt`);
    await page.waitForSelector('#recycleBinWindow .folder-item');
    await waitForBinIcons(page, 'recycle-bin-full-16.png');
    assert(
      (await iconFile(page, '#recycleBinTaskBtn .task-icon')) === 'recycle-bin-full-16.png' &&
        (await iconFile(page, '#recycleBinWindow .app-title-logo')) === 'recycle-bin-full-16.png',
      'after a delete the caption and task button show the full bin'
    );

    await page.click('#recycleBinWindowFileMenu');
    const menu = page.locator('#recycleBinWindowFileMenuDropdown');
    await menu.getByRole('menuitem', { name: 'Empty Recycle Bin' }).click();
    await page.click('#recycleBinEmptyYesBtn');
    await page.waitForSelector('#recycleBinWindow .recycle-bin-empty-text');
    await waitForBinIcons(page, 'recycle-bin-16.png');
    assert(
      (await iconFile(page, '#recycleBinTaskBtn .task-icon')) === 'recycle-bin-16.png' &&
        (await iconFile(page, '#recycleBinWindow .app-title-logo')) === 'recycle-bin-16.png',
      'after Empty Recycle Bin the caption and task button show the empty bin'
    );

    console.log('\nTest 4: the Explorer window names and shows the folder it is open on');
    await page.evaluate(() => WindoesApp.open.myComputer());
    await assertExplorerShows(page, 'My Computer', 'my-computer-16.png', 'at My Computer');
    await page.dblclick('#myComputerWindow .folder-item:has-text("Local Disk (C:)")');
    await assertExplorerShows(page, 'C:', 'hard-drive-16.png', 'at C:');
    await page.dblclick('#myComputerWindow .folder-item:has-text("My Documents")');
    await assertExplorerShows(page, 'My Documents', 'my-documents-16.png', 'at My Documents');
    await page.click('#explorerBackBtn');
    await page.click('#explorerBackBtn');
    await assertExplorerShows(page, 'My Computer', 'my-computer-16.png', 'back at My Computer');

    // Two Backs in one go: the read of C: that the first starts finishes after
    // My Computer shows, and must not bring C: back.
    await page.dblclick('#myComputerWindow .folder-item:has-text("Local Disk (C:)")');
    await page.dblclick('#myComputerWindow .folder-item:has-text("My Documents")');
    await assertExplorerShows(page, 'My Documents', 'my-documents-16.png', 'at My Documents again');
    await page.evaluate(() => {
      document.querySelector('#explorerBackBtn').click();
      document.querySelector('#explorerBackBtn').click();
    });
    // A folder read takes a few milliseconds; this is far longer than one.
    await page.waitForTimeout(500);
    await assertExplorerShows(page, 'My Computer', 'my-computer-16.png', 'after two quick Backs');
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
