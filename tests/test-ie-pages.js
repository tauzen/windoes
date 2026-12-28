/**
 * Playwright tests for the pages Internet Explorer opens (issue #246), and for
 * Back and Forward, which are greyed when the history has no page to go to.
 *
 * Search, Home and every Favorite open a page that the browser draws in the
 * frame, not its own "refused to connect" error. A site that refuses to be
 * framed, from the measured list or by an enforced `frame-ancestors` report,
 * shows our Windows 98 "cannot be displayed" page: text only, in palette
 * colours, with nothing that opens a browser tab or window.
 *
 * The test never leaves this machine: every request to another host gets a
 * small page that allows framing, so Test 1 checks where each button goes,
 * not whether a live site is up. `npm run check:ie-sites` checks the live
 * sites' framing headers; run it before changing Search, Home or Favorites.
 */

const http = require('http');
const path = require('path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const {
  CHROME_COLOURS,
  captureColours,
  createAssertTracker,
  waitForBoot,
} = require('./helpers/test-harness');

const WINDOES_DIR = path.resolve(__dirname, '..', 'windoes');
const PAGE_TIMEOUT_MS = 10000;
const BROWSER_ERROR_URL = 'chrome-error://chromewebdata/';

const tracker = createAssertTracker();
const { assert } = tracker;

// A page on another host than the shell that refuses every frame by CSP only;
// it is in no list, so only the browser's report can catch it.
function startRefusingServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      res.writeHead(200, {
        'content-type': 'text/html',
        'content-security-policy': "frame-ancestors 'none'",
      });
      res.end('<h1 id="refuser">This page refuses frames</h1>');
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

function siteHost(url) {
  return new URL(url).hostname.replace(/^www\./, '');
}

async function runTests() {
  const { server, baseUrl } = await startStaticServer(WINDOES_DIR);
  const refuser = await startRefusingServer();
  const browser = await launchBrowser();
  const ctx = await browser.newContext({ deviceScaleFactor: 1 });
  // Outside sites are faked: a page that allows framing, on the real address.
  await ctx.route(
    (url) => !['localhost', '127.0.0.1'].includes(url.hostname),
    (route) =>
      route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: '<h1 id="stub">Outside site</h1>',
      })
  );
  const page = await ctx.newPage();
  let openedTabs = 0;
  ctx.on('page', () => (openedTabs += 1));

  try {
    await waitForBoot(page, baseUrl);
    await page.evaluate(() => WindoesApp.open.internetExplorer());
    await page.waitForSelector('#ieWindow', { state: 'visible' });

    console.log('\nTest 0: Back and Forward are greyed when there is no page to go to');
    const navState = () =>
      page.evaluate(() => ({
        back: document.getElementById('backBtn').disabled,
        forward: document.getElementById('forwardBtn').disabled,
      }));
    let nav = await navState();
    assert(nav.back && nav.forward, `a fresh window greys both (got: ${JSON.stringify(nav)})`);
    await page.locator('#ieWindow .links-btn:not(.links-btn-hidden)').first().click();
    await page.waitForFunction(() => !document.getElementById('backBtn').disabled);
    nav = await navState();
    assert(
      !nav.back && nav.forward,
      `after one link only Back is live (got: ${JSON.stringify(nav)})`
    );
    await page.click('#backBtn');
    await page.waitForFunction(() => !document.getElementById('forwardBtn').disabled);
    nav = await navState();
    assert(
      nav.back && !nav.forward,
      `after Back only Forward is live (got: ${JSON.stringify(nav)})`
    );

    const ieFrame = async () => (await page.$('#browserFrame')).contentFrame();
    const blank = async () => {
      await page.evaluate(() => WindoesApp.browser.navigate('about:blank'));
      await page.waitForFunction(() => !document.getElementById('browserFrame').src);
    };
    // The URL the frame commits once it leaves the blank page: the site's own
    // address, or the browser's error page when the site refuses.
    const committedUrl = async () => {
      const deadline = Date.now() + PAGE_TIMEOUT_MS;
      while (Date.now() < deadline) {
        const url = (await ieFrame()).url();
        if (url && url !== 'about:blank') return url;
        await page.waitForTimeout(100);
      }
      return 'timeout';
    };
    const assertLoads = async (label, target) => {
      const url = await committedUrl();
      assert(
        url !== BROWSER_ERROR_URL &&
          url.startsWith('https://') &&
          siteHost(url) === siteHost(target),
        `${label} commits ${target} in the frame (got: ${url})`
      );
    };

    console.log('\nTest 1: Search, Home and each Favorite go to their own site');
    const {
      FAVORITES: favorites,
      HOME_PAGE,
      SEARCH_PAGE,
    } = await page.evaluate(async () => {
      const { FAVORITES, HOME_PAGE, SEARCH_PAGE } = await import('./favorites.js');
      return { FAVORITES, HOME_PAGE, SEARCH_PAGE };
    });

    await blank();
    await page.click('#searchBtn');
    await assertLoads('Search', SEARCH_PAGE);

    await blank();
    await page.click('#homeBtn');
    await assertLoads('Home', HOME_PAGE);

    for (const { name, url } of favorites) {
      await blank();
      await page.locator('#ieWindow .menubar').getByRole('menuitem', { name: 'Favorites' }).click();
      await page.getByRole('menuitem', { name, exact: true }).click();
      await assertLoads(`Favorite ${name}`, url);
    }

    console.log('\nTest 2: a site that refuses shows our page, not the browser error');
    const errorHeading = async () => {
      const heading = (await ieFrame()).locator('h2', { hasText: 'The page cannot be displayed' });
      return heading
        .waitFor({ timeout: 10000 })
        .then(() => true)
        .catch(() => false);
    };
    const typeAddress = async (address) => {
      await page.fill('#addressInput', address);
      await page.press('#addressInput', 'Enter');
    };

    for (const address of ['google.com', 'github.com']) {
      await blank();
      await typeAddress(address);
      assert(await errorHeading(), `${address} shows our "cannot be displayed" page`);
      const frameUrl = (await ieFrame()).url();
      assert(
        frameUrl === 'about:srcdoc',
        `${address}: the frame holds our page (got: ${frameUrl})`
      );
      assert(
        (await page.inputValue('#addressInput')) === `https://${address}/`,
        `${address}: the address bar keeps the address`
      );
    }

    console.log('\nTest 3: the error page offers nothing that opens a tab or window');
    const controls = await (
      await ieFrame()
    ).$$eval(
      'body :is(a, area, button, input, select, textarea, form, [onclick], [tabindex], [href])',
      (els) => els.map((el) => el.outerHTML)
    );
    assert(controls.length === 0, `no link or control on the page (got: ${controls.join(' ')})`);
    const sandbox = await page.getAttribute('#browserFrame', 'sandbox');
    assert(
      !/allow-popups|allow-top-navigation/.test(sandbox),
      `the page cannot open popups (sandbox: ${sandbox})`
    );
    const tips = await (await ieFrame()).$$eval('li', (els) => els.map((el) => el.textContent));
    assert(
      tips.length === 3 &&
        /Address bar/.test(tips[0]) &&
        /Refresh/.test(tips[1]) &&
        /Back/.test(tips[2]),
      `the page says what to try: the address, Refresh, Back (got: ${JSON.stringify(tips)})`
    );

    console.log('\nTest 4: a 1x capture of the error page holds palette colours only');
    const box = await page.locator('#browserFrame').boundingBox();
    const colours = Object.keys(await captureColours(page, box));
    const stray = colours.filter((hex) => !CHROME_COLOURS.includes(hex));
    assert(stray.length === 0, `palette colours only (stray: ${stray.join(', ') || 'none'})`);
    assert(
      ['ffffff', '000000', '808080', 'c0c0c0'].every((hex) => colours.includes(hex)),
      `the capture holds the page, its text, the grey detail and the rule (got: ${colours.join(', ')})`
    );

    console.log('\nTest 5: an unlisted site that refuses by frame-ancestors shows our page');
    const refuserUrl = `http://localhost:${refuser.address().port}/refuses`;
    await blank();
    await typeAddress(refuserUrl);
    assert(await errorHeading(), `${refuserUrl} shows our "cannot be displayed" page`);
    assert(
      (await page.inputValue('#addressInput')) === refuserUrl,
      'the address bar keeps the refused address'
    );

    assert(openedTabs === 0, `nothing opened a browser tab or window (opened: ${openedTabs})`);
  } finally {
    await browser.close();
    refuser.close();
    server.close();
  }

  tracker.exitWithSummary();
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
