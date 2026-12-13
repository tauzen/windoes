const assert = require('node:assert/strict');
const path = require('node:path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { waitForBoot } = require('./helpers/test-harness');

const SLACK_MS = 400;

function cursorOn(page, selector) {
  return page.evaluate((sel) => getComputedStyle(document.querySelector(sel)).cursor, selector);
}

// Milliseconds from `window.__busyStart` until the desktop cursor stops being `wait`.
function busyDuration(page) {
  return page.evaluate(
    () =>
      new Promise((resolve) => {
        const desktop = document.querySelector('#theDesktop');
        const poll = () => {
          if (getComputedStyle(desktop).cursor !== 'wait') {
            resolve(performance.now() - window.__busyStart);
          } else {
            requestAnimationFrame(poll);
          }
        };
        poll();
      })
  );
}

function assertBusyFor(duration, busyMs, what) {
  assert(
    duration >= busyMs - 50 && duration <= busyMs + SLACK_MS,
    `${what}: busy cursor lasted ${Math.round(duration)} ms, wanted about ${busyMs} ms`
  );
  console.log(`  PASS: ${what}: busy cursor lasted ${Math.round(duration)} ms`);
}

async function run() {
  const { BUSY_CURSOR_MS } = await import('../windoes/constants.js');
  const { server, baseUrl } = await startStaticServer(path.resolve(__dirname, '..', 'windoes'));
  let browser;
  try {
    browser = await launchBrowser();
    const page = await browser.newPage({ viewport: { width: 1000, height: 700 } });
    await waitForBoot(page, baseUrl);

    assert.notEqual(await cursorOn(page, '#theDesktop'), 'wait', 'normal cursor after boot');

    // Desktop Refresh: the cursor stays busy until the timeout clears it.
    await page.mouse.click(900, 100, { button: 'right' });
    await page.evaluate(() => {
      window.__busyStart = performance.now();
    });
    await page.getByRole('menuitem', { name: 'Refresh' }).click();
    assert.equal(await cursorOn(page, '#theDesktop'), 'wait', 'Refresh shows the busy cursor');
    assert.equal(await cursorOn(page, '#theTaskbar'), 'wait', 'busy cursor covers the taskbar');
    assertBusyFor(await busyDuration(page), BUSY_CURSOR_MS, 'Refresh');
    assert.equal(await page.evaluate(() => WindoesApp.state.get().cursor.busy), false);

    // Opening an app whose page is slow: the timeout clears the cursor.
    await page.route('**/applications/ascii-runner/**', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, BUSY_CURSOR_MS + 2000));
      await route.continue();
    });
    await page.evaluate(() => {
      window.__busyStart = performance.now();
      window.WindoesApp.open.app('asciiRunner');
    });
    assert.equal(
      await cursorOn(page, '#theDesktop'),
      'wait',
      'opening an app shows the busy cursor'
    );
    assertBusyFor(await busyDuration(page), BUSY_CURSOR_MS, 'App open');

    console.log('ALL TESTS PASSED');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
