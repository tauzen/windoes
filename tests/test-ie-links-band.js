/**
 * Playwright test of Internet Explorer's Links band (issue #246 rules).
 *
 * Each link button opens its page in the Internet Explorer frame, never in a
 * browser tab. In a narrow window the links that do not fit whole are hidden,
 * the chevron's menu lists exactly those, and choosing one opens it in the
 * frame. On a small screen the band keeps only the chevron, and its menu
 * lists every link.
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
    await page.waitForSelector('#ieWindow .links-band', { state: 'visible' });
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
      await page.waitForFunction(
        () => document.querySelectorAll('#ieWindow .links-btn-hidden').length > 0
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

    console.log('\nTest 3: on a 320x568 screen the band keeps only its chevron');
    {
      const { ctx, page } = await openPage(browser, { width: 320, height: 568 });
      const links = await openIe(page);
      const { shown, menu } = await bandState(page);
      assert(shown.length === 0, `no link button is drawn (got ${shown.join(', ')})`);
      assert(
        JSON.stringify(menu) === JSON.stringify(links.map(({ name }) => name)),
        `the chevron menu lists every link (got ${menu.join(', ')})`
      );
      const band = await page.locator('#ieWindow .links-band').boundingBox();
      const chevron = await page.locator('#linksChevron').boundingBox();
      assert(
        band.width - chevron.width <= 4,
        `the band is the chevron and its padding: ${band.width} px for a ${chevron.width} px chevron`
      );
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
