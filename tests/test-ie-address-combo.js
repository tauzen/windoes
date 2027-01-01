/**
 * Playwright tests for Internet Explorer's address combo and status bar.
 *
 * The drop button at the end of the address field lists the pages this window
 * has visited, each with the page icon, and opens with the page shown
 * highlighted; choosing one loads it, and Escape or an outside press closes the
 * list. Go carries its arrow and the status bar has IE5's four panels.
 */

const path = require('path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const {
  CHROME_COLOURS,
  captureColours,
  createAssertTracker,
  waitForBoot,
} = require('./helpers/test-harness');

const WINDOES_DIR = path.resolve(__dirname, '..', 'windoes');

const tracker = createAssertTracker();
const { assert } = tracker;

const PAGES = [
  { vfs: '/C:/My Documents/combo-first.html', address: 'C:\\My Documents\\combo-first.html' },
  { vfs: '/C:/My Documents/combo-second.html', address: 'C:\\My Documents\\combo-second.html' },
];

async function runTests() {
  const { server, baseUrl } = await startStaticServer(WINDOES_DIR);
  const browser = await launchBrowser();
  const ctx = await browser.newContext({ deviceScaleFactor: 1 });
  const page = await ctx.newPage();

  try {
    await waitForBoot(page, baseUrl);

    await page.evaluate(async (pages) => {
      const { VirtualFS } = await import('./virtual-fs.js');
      const fs = new VirtualFS();
      await fs.init();
      if (!(await fs.exists('/C:'))) await fs.mkdir('/C:');
      if (!(await fs.exists('/C:/My Documents'))) await fs.mkdir('/C:/My Documents');
      for (const [i, p] of pages.entries()) {
        await fs.writeFile(p.vfs, `<h1 id="headline">Page ${i + 1}</h1>`);
      }
    }, PAGES);

    // The address updates before the frame finishes loading, so wait for the
    // page itself; reading the headline at once can still see the last page.
    const pageLoads = (n) =>
      page
        .frameLocator('#browserFrame')
        .locator('#headline', { hasText: `Page ${n}` })
        .waitFor({ timeout: 5000 })
        .then(() => true)
        .catch(() => false);

    const listItems = () =>
      page.$$eval('#addressHistoryList .address-item', (els) => els.map((el) => el.textContent));
    const listOpen = () => page.evaluate(() => !!document.getElementById('addressHistoryList'));

    console.log('\nTest 1: the drop button lists the pages this window visited');
    await page.evaluate(() => WindoesApp.open.internetExplorer());
    for (const [i, p] of PAGES.entries()) {
      await page.evaluate((address) => WindoesApp.browser.navigate(address), p.address);
      assert(await pageLoads(i + 1), `page ${i + 1} loads`);
    }

    await page.click('#addressDropBtn');
    await page.waitForSelector('#addressHistoryList');
    const items = await listItems();
    assert(
      items.length === 2 && items[0] === PAGES[1].address && items[1] === PAGES[0].address,
      `the list holds both pages, newest first (got: ${JSON.stringify(items)})`
    );

    const combo = await page.$eval('#ieWindow .combo', (el) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, bottom: r.bottom, width: r.width };
    });
    const listBox = await page.$eval('#addressHistoryList', (el) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, width: r.width };
    });
    assert(
      listBox.left === combo.left && listBox.top === combo.bottom && listBox.width === combo.width,
      `the list opens under the combo at its width (${JSON.stringify({ combo, listBox })})`
    );
    // The address list is a drop list like every dialog drop-down: its lines
    // are as tall as the UI line, or as the 16 px icon each line starts with
    // when that is taller, as Windows 98's combo box with icons draws them.
    const lines = await page.$eval('#addressHistoryList', (el) => ({
      line: el.firstElementChild.getBoundingClientRect().height,
      ui: parseFloat(getComputedStyle(el).getPropertyValue('--ui-line-height')),
    }));
    assert(
      lines.line === Math.max(lines.ui, 16),
      `each line is one UI line or one icon tall (${JSON.stringify(lines)})`
    );

    console.log('\nTest 2: Escape closes the list');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(50);
    assert(!(await listOpen()), 'Escape closes the list');

    console.log('\nTest 3: an outside press closes the list');
    await page.click('#addressDropBtn');
    await page.waitForSelector('#addressHistoryList');
    await page.click('#ieWindow .status-left');
    await page.waitForTimeout(50);
    assert(!(await listOpen()), 'a press outside the list closes it');

    console.log('\nTest 4: the drop button toggles the list');
    await page.click('#addressDropBtn');
    await page.waitForSelector('#addressHistoryList');
    await page.click('#addressDropBtn');
    await page.waitForTimeout(50);
    assert(!(await listOpen()), 'a second press on the drop button closes the list');

    console.log('\nTest 5: choosing the first page loads it');
    await page.click('#addressDropBtn');
    await page.waitForSelector('#addressHistoryList');
    await page.click(
      `#addressHistoryList .address-item:text-is("${PAGES[0].address.replace(/\\/g, '\\\\')}")`
    );
    assert(await pageLoads(1), 'choosing the first page loads it');
    assert(!(await listOpen()), 'choosing a page closes the list');

    console.log('\nTest 6: Go has its arrow and the status bar has four panels');
    const arrow = await page.$eval('#goBtn .ie-go-arrow', (el) => {
      const r = el.getBoundingClientRect();
      return { width: r.width, height: r.height };
    });
    assert(
      arrow.width === 8 && arrow.height === 7,
      `Go shows an 8x7 arrow (${JSON.stringify(arrow)})`
    );
    const panels = await page.$$eval('#ieWindow .status > :not(.size-grip)', (els) =>
      els.map((el) => Math.round(el.getBoundingClientRect().width))
    );
    assert(
      panels.length === 4 && panels[1] === panels[2] && panels[1] < 40 && panels[3] > panels[1],
      `four status panels: text, two small, zone (widths: ${panels})`
    );

    console.log('\nTest 7: the drop button and Go are drawn in palette colours');
    for (const selector of ['#addressDropBtn', '#goBtn']) {
      const box = await (await page.$(selector)).boundingBox();
      const colours = await captureColours(page, box);
      const other = Object.keys(colours).filter((c) => !CHROME_COLOURS.includes(c));
      assert(other.length === 0, `${selector} uses palette colours only (others: ${other})`);
      assert((colours['000000'] || 0) > 0, `${selector} draws its black glyph`);
    }
    const dropBox = await (await page.$('#addressDropBtn')).boundingBox();
    assert(
      dropBox.width === 16 && dropBox.height === 16,
      `the drop button is 16x16 (${dropBox.width}x${dropBox.height})`
    );

    console.log(
      '\nTest 8: the field shows the page after Enter, AutoComplete, Back, Forward and Refresh'
    );
    const fieldValue = () => page.$eval('#addressInput', (el) => el.value);
    await page.fill('#addressInput', PAGES[1].address);
    await page.press('#addressInput', 'Enter');
    assert(await pageLoads(2), 'Enter loads the typed address');
    assert((await fieldValue()) === PAGES[1].address, 'after Enter the field shows the page');

    await page.fill('#addressInput', '');
    await page.type('#addressInput', 'C:\\My Documents\\combo-f');
    await page.waitForSelector('#addressSuggestList');
    await page.click('#addressSuggestList .address-item');
    assert(await pageLoads(1), 'choosing the AutoComplete entry loads it');
    assert(
      (await fieldValue()) === PAGES[0].address,
      'after an AutoComplete choice the field shows the page'
    );

    await page.click('#backBtn');
    assert(await pageLoads(2), 'Back loads the page before');
    assert((await fieldValue()) === PAGES[1].address, 'after Back the field shows the page');

    // After Back the page shown is the older one: the second line.
    await page.click('#addressDropBtn');
    await page.waitForSelector('#addressHistoryList');
    const pageLines = await page.$$eval('#addressHistoryList .address-item', (els) =>
      els.map((el) => ({
        label: el.textContent,
        selected: el.getAttribute('aria-current') === 'location',
        icon: el.querySelector('.address-icon')
          ? getComputedStyle(el.querySelector('.address-icon')).backgroundImage
          : 'no icon',
      }))
    );
    assert(
      JSON.stringify(pageLines.map((line) => line.label)) ===
        JSON.stringify([PAGES[0].address, PAGES[1].address]) &&
        !pageLines[0].selected &&
        pageLines[1].selected,
      `after Back the list opens on the page shown (got: ${JSON.stringify(pageLines)})`
    );
    assert(
      pageLines.every((line) => line.icon.includes('html-document-16.png')),
      `every line shows the page icon (got: ${pageLines.map((line) => line.icon)})`
    );
    await page.keyboard.press('Escape');
    await page.waitForTimeout(50);
    assert(!(await listOpen()), 'Escape closes the list');

    await page.click('#forwardBtn');
    assert(await pageLoads(1), 'Forward loads the page after');
    assert((await fieldValue()) === PAGES[0].address, 'after Forward the field shows the page');

    await page.fill('#addressInput', 'typed but not opened');
    await page.click('#refreshBtn');
    assert(await pageLoads(1), 'Refresh reloads the page shown');
    assert(
      (await fieldValue()) === PAGES[0].address,
      `Refresh reloads the page shown, not the typed text (field: ${await fieldValue()})`
    );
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
