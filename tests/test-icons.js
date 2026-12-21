/**
 * Playwright tests for shell icons.
 *
 * The own pixel-art icons (built from windoes/icon-src/) must draw at their
 * natural size everywhere they appear: a scaled pixel icon blurs or drops
 * rows. Every task-button icon box is 16x16. Toolbar icons stay at natural
 * size at rest, on hover and when disabled. Program icons draw at 32 px on
 * the desktop and 16 px in Start submenus, captions and task buttons.
 * The app table test checks file identity for large and small app icons.
 */

const path = require('path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { captureColours, createAssertTracker, waitForBoot } = require('./helpers/test-harness');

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

/** The element loads an icon and draws it at its expected natural size. */
async function assertNatural(page, selector, size) {
  const r = await iconImage(page, selector);
  assert(
    r.found && r.natural === `${size}x${size}` && r.drawn === r.natural,
    `${selector} draws at ${size}x${size} (${r.reason || `${r.url} ${r.natural} drawn ${r.drawn}`})`
  );
}

async function runTests() {
  const { server, baseUrl } = await startStaticServer(WINDOES_DIR);
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });

  try {
    await waitForBoot(page, baseUrl);

    console.log('\nTest 1: Desktop and Quick Launch');
    await assertNatural(page, '#iconMyComputer .icon-graphic', 32);
    await assertNatural(page, '#iconRecycleBin .icon-graphic', 32);
    await assertNatural(page, '#internetExplorerIcon .icon-graphic', 32);
    await assertNatural(page, '.ql-ie', 16);
    await assertNatural(page, '.ql-desktop', 16);
    await assertNatural(page, '.start-flag', 16);
    await assertNatural(page, '.tray-volume', 16);

    console.log('\nTest 2: Start menu');
    await page.click('#startButton');
    await page.waitForTimeout(300);
    for (const id of [
      'menuWindoesUpdate',
      'menuPrograms',
      'menuFavorites',
      'menuDocuments',
      'menuSettings',
      'menuFind',
      'menuHelp',
      'menuRun',
      'menuLogOff',
      'menuShutdown',
    ]) {
      await assertNatural(page, `#${id} .menu-icon`, 32);
    }
    await page.hover('#menuPrograms');
    await page.waitForSelector('#programsSubmenu.open');
    await assertNatural(page, '#subIE .submenu-icon', 16);
    await assertNatural(page, '#subGames .submenu-icon', 16);
    await assertNatural(page, '#subExplorer .submenu-icon', 16);
    // Favorites, Documents, Settings and Find: crisp 16 px icons, and a 1x
    // capture of each panel, and of the Favorites and Log Off rows, holds only
    // the 16 icon colours and the button light.
    const MENU_COLOURS = [
      ...['000000', '800000', '008000', '808000', '000080', '800080', '008080', 'c0c0c0'],
      ...['808080', 'ff0000', '00ff00', 'ffff00', '0000ff', 'ff00ff', '00ffff', 'ffffff'],
      'dfdfdf',
    ];
    for (const id of ['menuFavorites', 'menuLogOff']) {
      const box = await (await page.$(`#${id}`)).boundingBox();
      const other = Object.keys(await captureColours(page, box)).filter(
        (c) => !MENU_COLOURS.includes(c)
      );
      assert(other.length === 0, `#${id} uses palette colours only (others: ${other})`);
    }
    for (const [rootId, panelId, itemIds] of [
      [
        'menuFavorites',
        'favoritesSubmenu',
        ['subFavoriteExampleDomain', 'subFavoriteInternetArchive', 'subFavoriteWikipedia'],
      ],
      ['menuDocuments', 'documentsSubmenu', ['subMyDocuments']],
      [
        'menuSettings',
        'settingsSubmenu',
        ['subControlPanel', 'subPrinters', 'subTaskbar', 'subFolderOptions'],
      ],
      ['menuFind', 'findSubmenu', ['subFindFiles', 'subFindInternet']],
    ]) {
      await page.click(`#${rootId}`);
      await page.waitForSelector(`#${panelId}.open`);
      for (const itemId of itemIds) await assertNatural(page, `#${itemId} .submenu-icon`, 16);
      const box = await (await page.$(`#${panelId}`)).boundingBox();
      const other = Object.keys(await captureColours(page, box)).filter(
        (c) => !MENU_COLOURS.includes(c)
      );
      assert(other.length === 0, `#${panelId} uses palette colours only (others: ${other})`);
    }
    await page.mouse.click(760, 40);
    await page.waitForTimeout(200);

    console.log('\nTest 3: Captions and task buttons');
    await page.dblclick('#iconRecycleBin');
    await page.dblclick('#internetExplorerIcon');
    await page.dblclick('#iconMyComputer');
    await page.waitForTimeout(300);
    await assertNatural(page, '#myComputerWindow .app-title-logo', 16);
    await assertNatural(page, '#recycleBinWindow .app-title-logo', 16);
    await assertNatural(page, '#ieWindow .app-title-logo', 16);
    await assertNatural(page, '#myComputerTaskBtn .task-icon', 16);
    await assertNatural(page, '#recycleBinTaskBtn .task-icon', 16);
    await assertNatural(page, '#taskButton .task-icon', 16);
    await assertNatural(page, '#ieWindow .status-icon', 16);
    const taskIconBoxes = await page.$$eval('.task-button .task-icon', (els) =>
      els.map((el) => `${el.getBoundingClientRect().width}x${el.getBoundingClientRect().height}`)
    );
    assert(
      taskIconBoxes.length === 3 && taskIconBoxes.every((box) => box === '16x16'),
      `every task-button icon box is 16x16 (${taskIconBoxes.join(', ')})`
    );
    await assertNatural(page, '#ieWindow .address-icon', 16);

    console.log('\nTest 4: Explorer');
    await assertNatural(page, '#myComputerWindow .address-icon-mycomputer', 16);
    const myComputer = '#myComputerWindow';
    await assertNatural(page, `${myComputer} .drive-icon-floppy`, 32);
    await assertNatural(page, `${myComputer} .drive-icon-hdd`, 32);
    await assertNatural(page, `${myComputer} .drive-icon-cdrom`, 32);
    await assertNatural(page, `${myComputer} .folder-icon-cp`, 32);

    console.log('\nTest 4a: Explorer selection');
    const itemLook = () =>
      page.$$eval(`${myComputer} .folder-item`, (items) =>
        items.map((item) => {
          const label = getComputedStyle(item.querySelector('.icon-label'));
          const tint = getComputedStyle(item.querySelector('.icon-graphic'), '::after');
          return {
            selected: item.classList.contains('selected'),
            look: [
              getComputedStyle(item).backgroundColor,
              label.backgroundColor,
              label.color,
              tint.content,
            ].join(' '),
          };
        })
      );
    const unselected = await itemLook();
    await page.locator(`${myComputer} .folder-item`).nth(1).click();
    const afterClick = await itemLook();
    assert(
      afterClick.map((item) => item.selected).join() === 'false,true,false,false',
      'a click selects only that item'
    );
    assert(
      afterClick[1].look === `rgba(0, 0, 0, 0) rgb(0, 0, 128) rgb(255, 255, 255) ""`,
      `the selected item has a navy label and a tinted icon (${afterClick[1].look})`
    );
    await page.locator(`${myComputer} .folder-item`).nth(0).hover();
    const hovered = await itemLook();
    assert(
      hovered[0].look === unselected[0].look,
      `hover leaves an item unchanged (${hovered[0].look})`
    );
    const view = await page.locator(`${myComputer} .folder-view`).boundingBox();
    await page.mouse.click(view.x + view.width - 10, view.y + view.height - 10);
    assert(
      JSON.stringify(await itemLook()) === JSON.stringify(unselected),
      'a click on empty space clears the selection'
    );
    await page.locator(`${myComputer} .folder-item`).nth(1).dblclick();
    await page.waitForSelector(`${myComputer} .folder-icon-folder`);
    await assertNatural(page, `${myComputer} .folder-icon-folder`, 32);
    await assertNatural(page, `${myComputer} .address-icon-disk`, 16);
    await page.dblclick(`${myComputer} .folder-item:has-text("My Documents")`);
    await page.waitForSelector(`${myComputer} .folder-icon-html`);
    await assertNatural(page, `${myComputer} .address-icon-mydocs`, 16);
    await assertNatural(page, `${myComputer} .folder-icon-file`, 32);
    await assertNatural(page, `${myComputer} .folder-icon-html`, 32);

    console.log('\nTest 5: Toolbar button states');
    await page.mouse.move(400, 590);
    for (const name of ['back', 'stop', 'refresh', 'home', 'search', 'favorites', 'history']) {
      await assertNatural(page, `#ieWindow .tb-icon-${name}`, 20);
    }
    await assertNatural(page, `${myComputer} .tb-icon-up`, 20);
    await assertNatural(page, `${myComputer} .tb-icon-forward`, 20);
    await page.hover('#explorerBackBtn');
    await assertNatural(page, `${myComputer} .tb-icon-back`, 20);
    await page.hover('#explorerCutBtn');
    await assertNatural(page, `${myComputer} .tb-icon-cut`, 20);
    for (const name of ['copy', 'paste', 'undo']) {
      await assertNatural(page, `${myComputer} .tb-icon-${name}`, 20);
    }

    console.log('\nTest 6: File dialog');
    await page.evaluate(() => {
      WindoesApp.fileChooser.open({ mode: 'open', startPath: '/C:', allowCreateFolder: true });
    });
    await page.waitForSelector('#fileChooserDialog.active .file-chooser-item-icon.is-dir');
    await assertNatural(page, '.file-chooser-item-icon.is-dir', 16);
    await assertNatural(page, '.fc-icon-up', 16);
    await assertNatural(page, '.fc-icon-newfolder', 16);
    await page.dblclick('.file-chooser-item[data-name="My Documents"]');
    await page.waitForSelector('.file-chooser-item-icon.is-html');
    await assertNatural(page, '.file-chooser-item-icon.is-file', 16);
    await assertNatural(page, '.file-chooser-item-icon.is-html', 16);
    await assertNatural(page, '.fc-icon-up', 16);
    await page.click('#fileChooserCloseBtn');

    console.log('\nTest 7: Shut Down dialog');
    await page.click('#startButton');
    await page.click('#menuShutdown');
    await page.waitForSelector('#shutdownDialog.active');
    await assertNatural(page, '#shutdownDialog .shutdown-computer-icon', 32);
    await page.click('#shutdownCancelBtn');

    console.log('\nTest 7a: Log Off dialog');
    await page.click('#startButton');
    await page.click('#menuLogOff');
    await page.waitForSelector('#logOffDialog.active');
    await assertNatural(page, '#logOffDialog .dialog-icon', 32);
    // Below the caption, whose gradient is not a palette colour, the dialog
    // holds only the 16 icon colours and the button light.
    const logOffBox = await (await page.$('#logOffDialog .dialog-box')).boundingBox();
    const logOffCaption = await (await page.$('#logOffDialog .dialog-titlebar')).boundingBox();
    const captionBottom = logOffCaption.y + logOffCaption.height;
    const logOffOther = Object.keys(
      await captureColours(page, {
        ...logOffBox,
        y: captionBottom,
        height: logOffBox.y + logOffBox.height - captionBottom,
      })
    ).filter((c) => !MENU_COLOURS.includes(c));
    assert(
      logOffOther.length === 0,
      `#logOffDialog uses palette colours only (others: ${logOffOther})`
    );
    await page.click('#logOffNoBtn');

    console.log('\nTest 8: Run dialog');
    await page.click('#startButton');
    await page.click('#menuRun');
    await page.waitForSelector('#runDialog.active');
    await assertNatural(page, '#runDialog .run-icon', 32);
    await page.click('#runCancelBtn');

    console.log('\nTest 9: Program icons');
    // VirtualBoks keeps its 32 px SVG, so only its 16 px icon is checked.
    // File identity belongs to test-app-table.js, not these size checks.
    const programs = [
      { desktop: 'iconAsciiRunner', menu: 'subGameAsciiRunner' },
      { desktop: 'iconWinamp' },
      { desktop: 'iconMinesweeper', menu: 'subGameMinesweeper' },
      { desktop: 'iconSolitaire', menu: 'subGameSolitaire' },
      { desktop: 'iconMinecraft', menu: 'subGameMinecraft' },
      { menu: 'subNotepad' },
      { desktop: 'iconPaint', menu: 'subPaint' },
      { menu: 'subVirtualBoks' },
      { menu: 'subWordPad' },
    ];
    for (const { desktop } of programs) {
      if (desktop) await assertNatural(page, `#${desktop} .icon-graphic`, 32);
    }
    await page.click('#startButton');
    await page.hover('#menuPrograms');
    await page.waitForSelector('#programsSubmenu.open');
    await page.hover('#subGames');
    await page.waitForSelector('#gamesSubmenu.open');
    for (const { menu } of programs) {
      if (menu) await assertNatural(page, `#${menu} .submenu-icon`, 16);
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
      ['notepadWindow', 'notepadTaskBtn'],
      ['paintWindow', 'paintTaskBtn'],
      ['minesweeperWindow', 'minesweeperTaskBtn'],
      ['solitaireWindow', 'solitaireTaskBtn'],
      ['minecraftWindow', 'minecraftTaskBtn'],
      ['virtualboksWindow', 'virtualboksTaskBtn'],
      [null, 'winampTaskBtn'],
      ['appWindow', 'appTaskButton'],
    ];
    for (const [win, task] of windows) {
      if (win) await assertNatural(page, `#${win} .app-title-logo`, 16);
      await assertNatural(page, `#${task} .task-icon`, 16);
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
