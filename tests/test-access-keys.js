/**
 * Playwright tests for access keys, as in Windows 98: menu titles, menu items
 * and dialog labels underline one letter, the item's text stays the same, and
 * in an open menu the letter chooses its item.
 */

const path = require('path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { createAssertTracker, waitForBoot } = require('./helpers/test-harness');

const WINDOES_DIR = path.resolve(__dirname, '..', 'windoes');

const tracker = createAssertTracker();
const { assert } = tracker;

/** Text and underlined letters of each element matching `selector`. */
function underlines(page, selector) {
  return page.$$eval(selector, (elements) =>
    elements.map((element) => {
      const marks = [...element.querySelectorAll('.access-key')];
      return {
        text: element.textContent.trim(),
        letters: marks.map((mark) => mark.textContent).join(''),
        underlined: marks.every(
          (mark) => getComputedStyle(mark).textDecorationLine === 'underline'
        ),
      };
    })
  );
}

function checkUnderlines(found, expected, what) {
  const text = found.map((item) => item.text);
  assert(
    JSON.stringify(text) === JSON.stringify(expected.map(([label]) => label)),
    `${what}: item text is the plain label (got ${JSON.stringify(text)})`
  );
  const letters = found.map((item) => item.letters);
  assert(
    JSON.stringify(letters) === JSON.stringify(expected.map(([, letter]) => letter)),
    `${what}: each item underlines its 98 letter (got ${JSON.stringify(letters)})`
  );
  assert(
    found.every((item) => item.underlined),
    `${what}: the letter draws underlined`
  );
}

const activeId = (page) => page.evaluate(() => document.activeElement?.id || '');

async function runTests() {
  const { server, baseUrl } = await startStaticServer(WINDOES_DIR);
  const browser = await launchBrowser();
  const page = await browser.newPage();

  try {
    await waitForBoot(page, baseUrl);

    console.log('\nTest 1: Notepad menu titles and File items underline their letters');
    await page.evaluate(() => WindoesApp.open.notepad());
    await page.waitForTimeout(200);
    checkUnderlines(
      await underlines(page, '#notepadWindow .menubar-item'),
      [
        ['File', 'F'],
        ['Edit', 'E'],
        ['Search', 'S'],
        ['Help', 'H'],
      ],
      'Notepad menu bar'
    );
    await page.click('#notepadWindowFileMenu');
    await page.waitForTimeout(100);
    checkUnderlines(
      await underlines(page, '#notepadWindowFileMenuDropdown [role="menuitem"]'),
      [
        ['New', 'N'],
        ['Open...', 'O'],
        ['Save', 'S'],
        ['Save As...', 'A'],
        ['Page Setup...', 't'],
        ['Print', 'P'],
        ['Exit', 'x'],
      ],
      'Notepad File menu'
    );

    console.log('\nTest 2: x in the open Notepad File menu closes Notepad');
    await page.keyboard.press('x');
    await page.waitForTimeout(150);
    assert(
      await page.evaluate(() =>
        document.getElementById('notepadWindow').classList.contains('hidden')
      ),
      'x chooses Exit and Notepad closes'
    );

    console.log('\nTest 3: the Start menu underlines its letters; p opens Programs');
    await page.click('#startButton');
    await page.waitForTimeout(100);
    checkUnderlines(
      await underlines(page, '#startMenu [role="menuitem"]'),
      [
        // A shortcut has no letter, as in 98.
        ['Windoes Update', ''],
        ['Programs', 'P'],
        ['Favorites', 'a'],
        ['Documents', 'D'],
        ['Settings', 'S'],
        ['Find', 'F'],
        ['Help', 'H'],
        ['Run...', 'R'],
        ['Log Off...', 'L'],
        ['Shut Down...', 'u'],
      ],
      'Start menu'
    );
    await page.keyboard.press('p');
    await page.waitForTimeout(150);
    const programs = await page.evaluate(() => ({
      expanded: document.getElementById('menuPrograms').getAttribute('aria-expanded'),
      open: document.getElementById('programsSubmenu').classList.contains('open'),
      focusInside: document.getElementById('programsSubmenu').contains(document.activeElement),
    }));
    assert(programs.expanded === 'true' && programs.open, 'p opens the Programs submenu');
    assert(programs.focusInside, 'p moves focus into the Programs submenu');

    console.log('\nTest 4: r in the Start menu opens Run; its Open label takes Alt+O');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);
    await page.click('#startButton');
    await page.waitForTimeout(100);
    await page.keyboard.press('r');
    await page.waitForTimeout(150);
    assert(
      await page.evaluate(() => document.getElementById('runDialog').classList.contains('active')),
      'r chooses Run... and the Run dialog opens'
    );
    checkUnderlines(await underlines(page, '#runDialog label'), [['Open:', 'O']], 'Run dialog');
    await page.focus('#runOkBtn');
    await page.keyboard.press('Alt+o');
    assert((await activeId(page)) === 'runInput', 'Alt+O focuses the Open field');
    await page.keyboard.type('or');
    assert(
      (await page.inputValue('#runInput')) === 'or',
      'letters typed in the Open field stay text'
    );
    await page.click('#runCancelBtn');

    console.log('\nTest 5: Shut Down choices underline their letters; r picks Restart');
    await page.click('#startButton');
    await page.waitForTimeout(100);
    await page.keyboard.press('u');
    await page.waitForTimeout(150);
    checkUnderlines(
      await underlines(page, '#shutdownDialog .shutdown-options label'),
      [
        ['Shut down', 'S'],
        ['Restart', 'R'],
        ['Restart in MS-DOS mode', 'M'],
      ],
      'Shut Down dialog'
    );
    await page.keyboard.press('r');
    const restart = await page.evaluate(() => {
      const radio = document.querySelector('#shutdownDialog input[value="restart"]');
      return { checked: radio.checked, focused: document.activeElement === radio };
    });
    assert(restart.checked && restart.focused, 'r chooses and focuses Restart');
    await page.click('#shutdownCancelBtn');

    console.log('\nTest 6: w in the desktop menu opens New with its first item focused');
    await page.mouse.click(500, 60, { button: 'right' });
    await page.waitForTimeout(100);
    await page.keyboard.press('w');
    await page.waitForTimeout(100);
    assert(
      await page.evaluate(() =>
        document.getElementById('desktopNewSubmenu').contains(document.activeElement)
      ),
      'w opens the New submenu and focuses into it'
    );
    await page.keyboard.press('Escape');

    console.log('\nTest 7: the file chooser labels take Alt+N and Alt+T');
    await page.evaluate(() => WindoesApp.open.notepad());
    await page.waitForTimeout(200);
    await page.click('#notepadWindowFileMenu');
    await page.keyboard.press('o');
    await page.waitForTimeout(200);
    checkUnderlines(
      await underlines(page, '#fileChooserDialog .file-chooser-row label'),
      [
        ['File name:', 'n'],
        ['Files of type:', 't'],
      ],
      'File chooser'
    );
    await page.keyboard.press('Alt+t');
    assert((await activeId(page)) === 'fileChooserFileType', 'Alt+T focuses Files of type');
    await page.keyboard.press('Alt+n');
    assert((await activeId(page)) === 'fileChooserNameInput', 'Alt+N focuses File name');
  } finally {
    await browser.close();
    server.close();
  }

  tracker.exitWithSummary();
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
