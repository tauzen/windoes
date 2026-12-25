/**
 * Playwright tests for the shell's text fields and IE's AutoComplete list.
 *
 * Every shell text field turns off the host browser's autofill, form history
 * and spelling marks, so no host list covers the 98 look or shows the
 * visitor's own history. Typing in Internet Explorer's address field drops the
 * Windows 98 AutoComplete list of this window's visited pages instead.
 */

const path = require('path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { captureColours, createAssertTracker, waitForBoot } = require('./helpers/test-harness');

const WINDOES_DIR = path.resolve(__dirname, '..', 'windoes');

const tracker = createAssertTracker();
const { assert } = tracker;

const SITES = ['https://example.com/', 'https://example.org/'];

async function runTests() {
  const { server, baseUrl } = await startStaticServer(WINDOES_DIR);
  const browser = await launchBrowser();
  const ctx = await browser.newContext({ deviceScaleFactor: 1 });
  // Outside sites are faked: each page names its own address.
  await ctx.route(
    (url) => !['localhost', '127.0.0.1'].includes(url.hostname),
    (route) =>
      route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: `<h1 id="headline">${route.request().url()}</h1>`,
      })
  );
  const page = await ctx.newPage();

  try {
    await waitForBoot(page, baseUrl);

    console.log('\nTest 1: every shell text field turns off the host browser help');
    const hostHelp = (selector) =>
      page.$eval(selector, (el) => ({
        autocomplete: el.getAttribute('autocomplete'),
        autocorrect: el.getAttribute('autocorrect'),
        autocapitalize: el.getAttribute('autocapitalize'),
        spellcheck: el.getAttribute('spellcheck'),
      }));
    const checkField = async (selector) => {
      const help = await hostHelp(selector);
      assert(
        help.autocomplete === 'off' &&
          help.autocorrect === 'off' &&
          help.autocapitalize === 'off' &&
          help.spellcheck === 'false',
        `${selector} turns off autofill, correction, capitals and spelling (${JSON.stringify(help)})`
      );
    };

    await page.evaluate(() => WindoesApp.open.internetExplorer());
    await page.waitForSelector('#ieWindow', { state: 'visible' });
    await checkField('#addressInput');

    await page.evaluate(() => WindoesApp.open.myComputer());
    await page.waitForSelector('#explorerAddress');
    await checkField('#explorerAddress');

    await page.evaluate(() => WindoesApp.state.dispatch({ type: 'RUN_DIALOG_OPEN' }));
    await page.waitForSelector('#runInput', { state: 'visible' });
    await checkField('#runInput');
    await page.press('#runInput', 'Escape');

    await page.evaluate(() => {
      WindoesApp.fileChooser.open({ mode: 'save', startPath: '/C:/My Documents/note.txt' });
    });
    await page.waitForSelector('#fileChooserNameInput', { state: 'visible' });
    await checkField('#fileChooserNameInput');
    await page.press('#fileChooserNameInput', 'Escape');
    await page.waitForSelector('#fileChooserNameInput', { state: 'hidden' });

    console.log('\nTest 2: typing a visited prefix drops the AutoComplete list');
    await page.evaluate(() => WindoesApp.open.internetExplorer());
    const pageLoads = (url) =>
      page
        .frameLocator('#browserFrame')
        .locator('#headline', { hasText: url })
        .waitFor({ timeout: 5000 })
        .then(() => true)
        .catch(() => false);
    for (const url of SITES) {
      await page.evaluate((address) => WindoesApp.browser.navigate(address), url);
      assert(await pageLoads(url), `${url} loads`);
    }

    const suggestions = () =>
      page.$$eval('#addressSuggestList .address-item', (els) => els.map((el) => el.textContent));
    const listOpen = () => page.evaluate(() => !!document.getElementById('addressSuggestList'));
    const typeAddress = async (text) => {
      await page.click('#addressInput');
      await page.keyboard.press('ControlOrMeta+A');
      await page.keyboard.press('Delete');
      await page.keyboard.type(text);
    };

    await typeAddress('exam');
    await page.waitForSelector('#addressSuggestList');
    let items = await suggestions();
    assert(
      items.length === 2 && items[0] === SITES[1] && items[1] === SITES[0],
      `"exam" lists both visited sites, newest first (got: ${JSON.stringify(items)})`
    );
    const combo = await page.$eval('#ieWindow .combo', (el) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, bottom: r.bottom, width: r.width };
    });
    const listBox = await page.$eval('#addressSuggestList', (el) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, width: r.width };
    });
    assert(
      listBox.left === combo.left && listBox.top === combo.bottom && listBox.width === combo.width,
      `the list drops under the combo at its width (${JSON.stringify({ combo, listBox })})`
    );
    assert(
      (await page.evaluate(() => document.activeElement?.id)) === 'addressInput',
      'focus stays in the address field'
    );

    await typeAddress('example.c');
    await page.waitForTimeout(50);
    items = await suggestions();
    assert(
      items.length === 1 && items[0] === SITES[0],
      `the typed text without its scheme matches (got: ${JSON.stringify(items)})`
    );
    await typeAddress('https://example.o');
    await page.waitForTimeout(50);
    items = await suggestions();
    assert(
      items.length === 1 && items[0] === SITES[1],
      `the typed text with its scheme matches (got: ${JSON.stringify(items)})`
    );

    console.log('\nTest 3: the list closes when nothing matches, on Escape and outside');
    await page.keyboard.type('x');
    await page.waitForTimeout(50);
    assert(!(await listOpen()), 'a prefix that matches nothing closes the list');

    await typeAddress('exam');
    await page.waitForSelector('#addressSuggestList');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(50);
    assert(!(await listOpen()), 'Escape closes the list');

    await typeAddress('exam');
    await page.waitForSelector('#addressSuggestList');
    await page.click('#ieWindow .status-left');
    await page.waitForTimeout(50);
    assert(!(await listOpen()), 'a press outside the list closes it');

    console.log('\nTest 4: the list is drawn in palette colours');
    await typeAddress('exam');
    await page.waitForSelector('#addressSuggestList');
    await page.keyboard.press('ArrowDown');
    const palette = await page.evaluate(() => {
      const probe = document.createElement('div');
      document.body.append(probe);
      const hex = (name) => {
        probe.style.color = `var(${name})`;
        const [r, g, b] = getComputedStyle(probe).color.match(/\d+/g).map(Number);
        return [r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('');
      };
      const colours = ['--window', '--window-text', '--window-frame', '--highlight'];
      const result = colours.concat('--highlight-text').map(hex);
      probe.remove();
      return result;
    });
    const listClip = await (await page.$('#addressSuggestList')).boundingBox();
    const colours = await captureColours(page, listClip);
    const other = Object.keys(colours).filter((c) => !palette.includes(c));
    assert(other.length === 0, `the list uses palette colours only (others: ${other})`);
    const highlight = palette[3];
    assert((colours[highlight] || 0) > 0, `the highlighted row is drawn in ${highlight}`);

    console.log('\nTest 5: Down and Up move the highlight into the field; Enter opens it');
    assert(
      (await page.inputValue('#addressInput')) === SITES[1],
      `Down puts the first match in the field (got: ${await page.inputValue('#addressInput')})`
    );
    await page.keyboard.press('ArrowDown');
    assert(
      (await page.inputValue('#addressInput')) === SITES[0],
      'a second Down puts the next match in the field'
    );
    await page.keyboard.press('ArrowDown');
    assert(
      (await page.inputValue('#addressInput')) === 'exam',
      'Down past the last match gives back the typed text'
    );
    await page.keyboard.press('ArrowUp');
    assert(
      (await page.inputValue('#addressInput')) === SITES[0],
      'Up from the typed text goes to the last match'
    );
    await page.keyboard.press('Enter');
    assert(await pageLoads(SITES[0]), 'Enter opens the highlighted address');
    assert(!(await listOpen()), 'Enter closes the list');

    console.log('\nTest 6: a click on a match opens it');
    await typeAddress('example.o');
    await page.waitForSelector('#addressSuggestList');
    await page.click('#addressSuggestList .address-item');
    assert(await pageLoads(SITES[1]), 'clicking a match opens it');
    assert(!(await listOpen()), 'choosing a match closes the list');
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
