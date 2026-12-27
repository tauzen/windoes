/**
 * Playwright test of Internet Explorer's Links band (issue #246 rules).
 *
 * Each link button opens its page in the Internet Explorer frame, never in a
 * browser tab. In a narrow window the links that do not fit whole are hidden,
 * the chevron's menu lists exactly those, and choosing one opens it in the
 * frame. On a touch screen the band is hidden and the address field takes the
 * whole row; the Favorites menu has the same links.
 *
 * The test never leaves this machine: every request to another host gets a
 * small page that allows framing.
 */

const path = require('path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { createAssertTracker, waitForBoot } = require('./helpers/test-harness');

const WINDOES_DIR = path.resolve(__dirname, '..', 'windoes');
const PAGE_TIMEOUT_MS = 10000;

const tracker = createAssertTracker();
const { assert } = tracker;

function siteHost(url) {
  return new URL(url).hostname.replace(/^www\./, '');
}

async function openPage(browser, viewport) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.route(
    (url) => !['localhost', '127.0.0.1'].includes(url.hostname),
    (route) =>
      route.fulfill({ status: 200, contentType: 'text/html', body: '<h1>Outside site</h1>' })
  );
  const page = await ctx.newPage();
  const opened = { tabs: 0 };
  ctx.on('page', () => (opened.tabs += 1));
  return { ctx, page, opened };
}

async function runTests() {
  const { server, baseUrl } = await startStaticServer(WINDOES_DIR);
  const browser = await launchBrowser();

  // The host of the page the frame shows once it leaves the blank page.
  async function frameHost(page) {
    const deadline = Date.now() + PAGE_TIMEOUT_MS;
    while (Date.now() < deadline) {
      const url = (await (await page.$('#browserFrame')).contentFrame()).url();
      if (url.startsWith('https://')) return siteHost(url);
      await page.waitForTimeout(100);
    }
    return 'timeout';
  }

  async function blank(page) {
    await page.evaluate(() => WindoesApp.browser.navigate('about:blank'));
    await page.waitForFunction(() => !document.getElementById('browserFrame').src);
  }

  async function openIe(page) {
    await waitForBoot(page, baseUrl);
    await page.evaluate(() => WindoesApp.open.internetExplorer());
    await page.waitForSelector('#ieWindow .address-row', { state: 'visible' });
    return page.evaluate(async () => (await import('./favorites.js')).LINKS);
  }

  // The links the band draws and the links its chevron menu lists, by name.
  async function bandState(page) {
    const shown = await page
      .locator('#ieWindow .links-btn:not(.links-btn-hidden):visible')
      .allTextContents();
    const chevron = page.locator('#linksChevron');
    if (!(await chevron.isVisible())) return { shown, menu: [] };
    await chevron.click();
    const menu = await page.locator('#linksChevronMenu [role="menuitem"]').allTextContents();
    await page.keyboard.press('Escape');
    return { shown, menu };
  }

  try {
    console.log('\nTest 1: at 800x600 each link button opens its page in the frame');
    {
      const { ctx, page, opened } = await openPage(browser, { width: 800, height: 600 });
      const links = await openIe(page);
      assert(links.length > 0, `the Links list has links (got ${links.length})`);
      const { shown, menu } = await bandState(page);
      assert(shown.length > 0, `the band draws at least one link (got ${shown.join(', ')})`);
      assert(
        JSON.stringify([...shown, ...menu]) === JSON.stringify(links.map(({ name }) => name)),
        `the band and its chevron menu hold every link once, in order (got ${[
          ...shown,
          ...menu,
        ].join(', ')})`
      );
      for (const name of shown) {
        const { url } = links.find((link) => link.name === name);
        await blank(page);
        await page.locator('#ieWindow .links-btn', { hasText: name }).click();
        assert(
          (await frameHost(page)) === siteHost(url),
          `link "${name}" opens ${url} in the frame`
        );
      }
      assert(opened.tabs === 0, `no link opens a browser tab (opened ${opened.tabs})`);
      await ctx.close();
    }

    console.log('\nTest 2: in a narrow window the chevron lists the hidden links');
    {
      const { ctx, page, opened } = await openPage(browser, { width: 800, height: 600 });
      const links = await openIe(page);
      await page.evaluate(() => {
        document.getElementById('ieWindow').style.width = '420px';
      });
      // The band can measure more than once as it narrows: hiding links shows
      // the chevron, which takes room from the list. Read it once the number
      // of hidden links has held for five frames.
      await page.waitForFunction(
        () => {
          const hidden = document.querySelectorAll('#ieWindow .links-btn-hidden').length;
          const seen = (window.__linksSeen ||= []);
          seen.push(hidden);
          if (seen.length > 5) seen.shift();
          return hidden > 0 && seen.length === 5 && seen.every((count) => count === hidden);
        },
        undefined,
        { polling: 'raf' }
      );
      const { shown, menu } = await bandState(page);
      const names = links.map(({ name }) => name);
      assert(menu.length > 0, `the chevron menu lists links (got ${menu.join(', ')})`);
      assert(
        JSON.stringify(menu) === JSON.stringify(names.slice(shown.length)),
        `the chevron menu lists exactly the hidden links (shown: ${shown.join(', ')}; menu: ${menu.join(', ')})`
      );
      const last = links[links.length - 1];
      await blank(page);
      await page.click('#linksChevron');
      await page.locator('#linksChevronMenu').getByRole('menuitem', { name: last.name }).click();
      assert(
        (await frameHost(page)) === siteHost(last.url),
        `choosing "${last.name}" in the chevron menu opens ${last.url} in the frame`
      );
      assert(
        (await page.locator('#linksChevronMenu').count()) === 0,
        'the chevron menu closes once a link is chosen'
      );
      assert(opened.tabs === 0, `no link opens a browser tab (opened ${opened.tabs})`);
      await ctx.close();
    }

    console.log('\nTest 3: on a 320x568 screen the address field takes the whole row');
    {
      const { ctx, page } = await openPage(browser, { width: 320, height: 568 });
      await openIe(page);
      assert(
        !(await page.locator('#ieWindow .links-band').isVisible()),
        'the Links band is hidden on a touch screen'
      );
      const row = await page.locator('#ieWindow .address-row').boundingBox();
      const go = await page.locator('#ieWindow #goBtn').boundingBox();
      assert(
        row.x + row.width - (go.x + go.width) <= 4,
        `Go ends the address row: ${row.x + row.width - (go.x + go.width)} px after it`
      );
      await ctx.close();
    }

    // The names the band draws once the number of hidden links holds for five
    // frames (the band can measure twice as it resizes).
    async function settledShown(page) {
      await page.evaluate(() => (window.__linksSeen = []));
      await page.waitForFunction(
        () => {
          const hidden = document.querySelectorAll('#ieWindow .links-btn-hidden').length;
          const seen = window.__linksSeen;
          seen.push(hidden);
          if (seen.length > 5) seen.shift();
          return seen.length === 5 && seen.every((count) => count === hidden);
        },
        undefined,
        { polling: 'raf' }
      );
      return page.locator('#ieWindow .links-btn:not(.links-btn-hidden):visible').allTextContents();
    }

    console.log('\nTest 4: an open chevron menu closes when the band leaves the screen');
    {
      const { ctx, page } = await openPage(browser, { width: 800, height: 600 });
      await openIe(page);
      await page.evaluate(() => {
        document.getElementById('ieWindow').style.width = '420px';
      });
      await settledShown(page);
      await page.click('#linksChevron');
      await page.waitForSelector('#linksChevronMenu');
      await page.setViewportSize({ width: 320, height: 568 });
      await page.waitForFunction(() => !document.getElementById('linksChevronMenu'));
      assert(true, 'the chevron menu closes when the touch layout hides the band');
      await ctx.close();
    }

    console.log('\nTest 5: one screen width draws the same links, whichever way it was reached');
    {
      // A maximised window follows the screen, as the review reproduced it.
      const { ctx, page } = await openPage(browser, { width: 800, height: 600 });
      await openIe(page);
      await page.dblclick('#ieWindow .titlebar', { position: { x: 60, y: 8 } });
      const resize = (width) => page.setViewportSize({ width, height: 600 });
      let differ = null;
      // Widths across the edge where the last link fits, in 4 px steps.
      for (let width = 760; width <= 900 && !differ; width += 4) {
        await resize(width - 60);
        await settledShown(page);
        await resize(width);
        const fromNarrow = await settledShown(page);
        await resize(width + 240);
        await settledShown(page);
        await resize(width);
        const fromWide = await settledShown(page);
        if (JSON.stringify(fromWide) !== JSON.stringify(fromNarrow)) {
          differ = `${width} px: ${fromNarrow.join(', ')} from narrower, ${fromWide.join(', ')} from wider`;
        }
      }
      assert(differ === null, `each screen width draws the same links (${differ ?? 'all match'})`);
      await ctx.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
  tracker.exitWithSummary();
}

runTests().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
