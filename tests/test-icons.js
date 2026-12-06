/**
 * Playwright tests for shell icons.
 *
 * The own pixel-art icons (built from windoes/icon-src/) must draw at their
 * natural size everywhere they appear: a scaled pixel icon blurs or drops
 * rows. Every task-button icon box is 16x16. Toolbar buttons show the grey
 * image at rest, the colour image on hover and the embossed image when
 * disabled. Every program shows its own 32 px icon on the desktop and its
 * own 16 px icon in the Start submenus, in its caption and on its task button.
 */

const path = require('path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { createAssertTracker, waitForBoot } = require('./helpers/test-harness');

const WINDOES_DIR = path.resolve(__dirname, '..', 'windoes');

const tracker = createAssertTracker();
const { assert } = tracker;

/**
 * Load the image an element shows (an <img> source, or its CSS
 * background-image) and report its natural size and the size it is drawn at.
 */
async function iconImage(page, selector) {
  return page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return { found: false, reason: 'element not found' };

    const style = window.getComputedStyle(el);
    const box = el.getBoundingClientRect();
    let url = el.currentSrc;
    if (!url) {
      const match = style.backgroundImage.match(/url\("?([^"]*)"?\)/);
      if (!match) return { found: false, reason: `no image: ${style.backgroundImage}` };
      url = match[1];
    }
    if (url.startsWith('data:')) return { found: true, url: 'data:...' };

    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        let scale = 1;
        if (el.tagName === 'IMG') scale = box.width / w;
        else if (style.backgroundSize === 'contain')
          scale = Math.min(box.width / w, box.height / h);
        else if (style.backgroundSize !== 'auto') scale = NaN;
        resolve({
          found: true,
          url: url.replace(/^.*\/icons\//, 'icons/'),
          natural: `${w}x${h}`,
          drawn: `${w * scale}x${h * scale}`,
        });
      };
      img.onerror = () => resolve({ found: false, reason: `failed to load: ${url}` });
      img.src = url;
    });
  }, selector);
}

/** The element shows `file` (in public/icons/) at its natural size. */
async function assertNatural(page, selector, file, size) {
  const r = await iconImage(page, selector);
  assert(
    r.found &&
      r.url === `icons/${file}` &&
      r.natural === `${size}x${size}` &&
      r.drawn === r.natural,
    `${selector} draws ${file} at ${size}x${size} (${r.reason || `${r.url} ${r.natural} drawn ${r.drawn}`})`
  );
}

async function runTests() {
  const { server, baseUrl } = await startStaticServer(WINDOES_DIR);
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });

  try {
    await waitForBoot(page, baseUrl);

    console.log('\nTest 1: Desktop and Quick Launch');
    await assertNatural(page, '#iconMyComputer .icon-graphic', 'my-computer-32.png', 32);
    await assertNatural(page, '#iconRecycleBin .icon-graphic', 'recycle-bin-32.png', 32);
    await assertNatural(page, '#internetExplorerIcon .icon-graphic', 'ie-32.png', 32);
    await assertNatural(page, '.ql-ie', 'ie-16.png', 16);
    await assertNatural(page, '.ql-desktop', 'show-desktop-16.png', 16);
    await assertNatural(page, '.start-flag', 'start-flag-16.png', 16);
    await assertNatural(page, '.tray-volume', 'volume-16.png', 16);

    console.log('\nTest 2: Start menu');
    await page.click('#startButton');
    await page.waitForTimeout(300);
    await assertNatural(page, '#menuWindoesUpdate .menu-icon', 'winupdate-32.png', 32);
    await assertNatural(page, '#menuPrograms .menu-icon', 'programs-32.png', 32);
    await assertNatural(page, '#menuHelp .menu-icon', 'help-32.png', 32);
    await assertNatural(page, '#menuRun .menu-icon', 'run-32.png', 32);
    await assertNatural(page, '#menuShutdown .menu-icon', 'shutdown-32.png', 32);
    await page.hover('#menuPrograms');
    await page.waitForSelector('#programsSubmenu.open');
    await assertNatural(page, '#subIE .submenu-icon', 'ie-16.png', 16);
    await assertNatural(page, '#subGames .submenu-icon', 'folder-16.png', 16);
    await assertNatural(page, '#subExplorer .submenu-icon', 'explorer-16.png', 16);
    await page.mouse.click(760, 40);
    await page.waitForTimeout(200);

    console.log('\nTest 3: Captions and task buttons');
    await page.dblclick('#iconRecycleBin');
    await page.dblclick('#internetExplorerIcon');
    await page.dblclick('#iconMyComputer');
    await page.waitForTimeout(300);
    await assertNatural(page, '#myComputerWindow .app-title-logo', 'my-computer-16.png', 16);
    await assertNatural(page, '#recycleBinWindow .app-title-logo', 'recycle-bin-16.png', 16);
    await assertNatural(page, '#ieWindow .app-title-logo', 'ie-16.png', 16);
    await assertNatural(page, '#myComputerTaskBtn .task-icon', 'my-computer-16.png', 16);
    await assertNatural(page, '#recycleBinTaskBtn .task-icon', 'recycle-bin-16.png', 16);
    await assertNatural(page, '#taskButton .task-icon', 'ie-16.png', 16);
    await assertNatural(page, '#ieWindow .status-icon', 'internet-zone-16.png', 16);
    const taskIconBoxes = await page.$$eval('.task-button .task-icon', (els) =>
      els.map((el) => `${el.getBoundingClientRect().width}x${el.getBoundingClientRect().height}`)
    );
    assert(
      taskIconBoxes.length === 3 && taskIconBoxes.every((box) => box === '16x16'),
      `every task-button icon box is 16x16 (${taskIconBoxes.join(', ')})`
    );
    await assertNatural(page, '#ieWindow .address-icon', 'html-document-16.png', 16);

    console.log('\nTest 4: Explorer');
    await assertNatural(
      page,
      '#myComputerWindow .address-icon-mycomputer',
      'my-computer-16.png',
      16
    );
    const myComputer = '#myComputerWindow';
    await assertNatural(page, `${myComputer} .drive-icon-floppy`, 'floppy-drive-32.png', 32);
    await assertNatural(page, `${myComputer} .drive-icon-hdd`, 'hard-drive-32.png', 32);
    await assertNatural(page, `${myComputer} .drive-icon-cdrom`, 'cd-drive-32.png', 32);
    await assertNatural(page, `${myComputer} .folder-icon-cp`, 'control-panel-32.png', 32);
    await page.locator(`${myComputer} .folder-item`).nth(1).dblclick();
    await page.waitForSelector(`${myComputer} .folder-icon-folder`);
    await assertNatural(page, `${myComputer} .folder-icon-folder`, 'folder-32.png', 32);
    await assertNatural(page, `${myComputer} .address-icon-disk`, 'hard-drive-16.png', 16);
    await page.dblclick(`${myComputer} .folder-item:has-text("My Documents")`);
    await page.waitForSelector(`${myComputer} .folder-icon-html`);
    await assertNatural(page, `${myComputer} .address-icon-mydocs`, 'my-documents-16.png', 16);
    await assertNatural(page, `${myComputer} .folder-icon-file`, 'text-document-32.png', 32);
    await assertNatural(page, `${myComputer} .folder-icon-html`, 'html-document-32.png', 32);

    console.log('\nTest 5: Toolbar button states');
    await page.mouse.move(400, 590);
    for (const name of ['back', 'stop', 'refresh', 'home', 'search', 'favorites', 'history']) {
      await assertNatural(page, `#ieWindow .tb-icon-${name}`, `${name}-20-grey.png`, 20);
    }
    await assertNatural(page, `${myComputer} .tb-icon-up`, 'up-20-grey.png', 20);
    await assertNatural(page, `${myComputer} .tb-icon-forward`, 'forward-20-disabled.png', 20);
    await page.hover('#explorerBackBtn');
    await assertNatural(page, `${myComputer} .tb-icon-back`, 'back-20.png', 20);
    await page.hover('#explorerCutBtn');
    await assertNatural(page, `${myComputer} .tb-icon-cut`, 'cut-20-disabled.png', 20);
    for (const name of ['copy', 'paste', 'undo']) {
      await assertNatural(page, `${myComputer} .tb-icon-${name}`, `${name}-20-disabled.png`, 20);
    }

    console.log('\nTest 6: File dialog');
    await page.evaluate(() => {
      WindoesApp.fileChooser.open({ mode: 'open', startPath: '/C:', allowCreateFolder: true });
    });
    await page.waitForSelector('#fileChooserDialog.active .file-chooser-item-icon.is-dir');
    await assertNatural(page, '.file-chooser-item-icon.is-dir', 'folder-16.png', 16);
    await assertNatural(page, '.fc-icon-up', 'up-16-disabled.png', 16);
    await assertNatural(page, '.fc-icon-newfolder', 'new-folder-16.png', 16);
    await page.dblclick('.file-chooser-item[data-name="My Documents"]');
    await page.waitForSelector('.file-chooser-item-icon.is-html');
    await assertNatural(page, '.file-chooser-item-icon.is-file', 'text-document-16.png', 16);
    await assertNatural(page, '.file-chooser-item-icon.is-html', 'html-document-16.png', 16);
    await assertNatural(page, '.fc-icon-up', 'up-16.png', 16);
    await page.click('#fileChooserCloseBtn');

    console.log('\nTest 7: Shut Down dialog');
    await page.click('#startButton');
    await page.click('#menuShutdown');
    await page.waitForSelector('#shutdownDialog.active');
    await assertNatural(page, '#shutdownDialog .shutdown-computer-icon', 'my-computer-32.png', 32);
    await page.click('#shutdownCancelBtn');

    console.log('\nTest 8: Run dialog');
    await page.click('#startButton');
    await page.click('#menuRun');
    await page.waitForSelector('#runDialog.active');
    await assertNatural(page, '#runDialog .run-icon', 'run-32.png', 32);
    await page.click('#runCancelBtn');

    console.log('\nTest 9: Program icons');
    // Each app's icon file is `<file>-32.png` and `<file>-16.png`; VirtualBoks
    // keeps its 32 px SVG, so only its 16 px icon is checked.
    const programs = [
      { file: 'ascii-runner', desktop: 'iconAsciiRunner', menu: 'subGameAsciiRunner' },
      { file: 'winamp', desktop: 'iconWinamp' },
      { file: 'minesweeper', desktop: 'iconMinesweeper', menu: 'subGameMinesweeper' },
      { file: 'solitaire', desktop: 'iconSolitaire', menu: 'subGameSolitaire' },
      { file: 'minecraft', desktop: 'iconMinecraft', menu: 'subGameMinecraft' },
      { file: 'notepad', menu: 'subNotepad' },
      { file: 'paint', desktop: 'iconPaint', menu: 'subPaint' },
      { file: 'virtualboks', menu: 'subVirtualBoks' },
      { file: 'wordpad', menu: 'subWordPad' },
    ];
    for (const { file, desktop } of programs) {
      if (desktop) await assertNatural(page, `#${desktop} .icon-graphic`, `${file}-32.png`, 32);
    }
    await page.click('#startButton');
    await page.hover('#menuPrograms');
    await page.waitForSelector('#programsSubmenu.open');
    await page.hover('#subGames');
    await page.waitForSelector('#gamesSubmenu.open');
    for (const { file, menu } of programs) {
      if (menu) await assertNatural(page, `#${menu} .submenu-icon`, `${file}-16.png`, 16);
    }
    await page.mouse.click(760, 40);
    await page.evaluate(() => {
      for (const name of ['notepad', 'paint', 'minesweeper', 'solitaire', 'minecraft']) {
        WindoesApp.open[name]();
      }
      WindoesApp.open.virtualboks();
      WindoesApp.open.winamp();
      WindoesApp.open.app('asciiRunner');
    });
    await page.waitForSelector('#appWindow:not(.hidden)');
    const windows = [
      ['notepad', 'notepadWindow', 'notepadTaskBtn'],
      ['paint', 'paintWindow', 'paintTaskBtn'],
      ['minesweeper', 'minesweeperWindow', 'minesweeperTaskBtn'],
      ['solitaire', 'solitaireWindow', 'solitaireTaskBtn'],
      ['minecraft', 'minecraftWindow', 'minecraftTaskBtn'],
      ['virtualboks', 'virtualboksWindow', 'virtualboksTaskBtn'],
      ['winamp', null, 'winampTaskBtn'],
      ['ascii-runner', 'appWindow', 'appTaskButton'],
    ];
    for (const [file, win, task] of windows) {
      if (win) await assertNatural(page, `#${win} .app-title-logo`, `${file}-16.png`, 16);
      await assertNatural(page, `#${task} .task-icon`, `${file}-16.png`, 16);
    }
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
