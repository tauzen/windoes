/**
 * Playwright test for window captions that do not fit their title bar.
 *
 * On a phone screen the Internet Explorer caption is longer than its title
 * bar. It must end in the CSS ellipsis and stay left of the caption buttons.
 * On an 800x600 screen the same caption fits and is drawn whole.
 */

const path = require('path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { createAssertTracker, waitForBoot } = require('./helpers/test-harness');

const WINDOES_DIR = path.resolve(__dirname, '..', 'windoes');

const tracker = createAssertTracker();
const { assert } = tracker;

/** The IE caption span and where it sits in its title bar. */
function ieCaption(page) {
  return page.locator('#windowTitle').evaluate((span) => {
    const bar = span.closest('.titlebar').getBoundingClientRect();
    const buttons = span
      .closest('.titlebar')
      .querySelector('.window-controls')
      .getBoundingClientRect();
    const box = span.getBoundingClientRect();
    return {
      text: span.textContent,
      overflows: span.scrollWidth > span.clientWidth,
      textOverflow: getComputedStyle(span).textOverflow,
      left: box.left,
      right: box.right,
      barLeft: bar.left,
      buttonsLeft: buttons.left,
    };
  });
}

async function openIe(page, baseUrl, viewport) {
  await page.setViewportSize(viewport);
  await waitForBoot(page, baseUrl);
  await page.evaluate(() => WindoesApp.open.internetExplorer());
  await page.waitForSelector('#windowTitle', { state: 'visible' });
  return ieCaption(page);
}

async function runTests() {
  const { server, baseUrl } = await startStaticServer(WINDOES_DIR);
  const browser = await launchBrowser();
  const page = await browser.newPage();

  try {
    console.log('\nTest 1: at 320x568 the IE caption ends in an ellipsis');
    const narrow = await openIe(page, baseUrl, { width: 320, height: 568 });
    assert(narrow.overflows, `the caption "${narrow.text}" is longer than its title bar`);
    assert(
      narrow.textOverflow === 'ellipsis',
      `the caption ends in the CSS ellipsis (got "${narrow.textOverflow}")`
    );
    assert(narrow.left >= narrow.barLeft, 'the caption starts inside the title bar');
    assert(
      narrow.right <= narrow.buttonsLeft,
      `the caption ends left of the caption buttons (${narrow.right} <= ${narrow.buttonsLeft})`
    );

    console.log('\nTest 2: at 800x600 the IE caption fits and is whole');
    const wide = await openIe(page, baseUrl, { width: 800, height: 600 });
    assert(!wide.overflows, `the caption "${wide.text}" fits its title bar`);
    assert(wide.right <= wide.buttonsLeft, 'the caption ends left of the caption buttons');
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
