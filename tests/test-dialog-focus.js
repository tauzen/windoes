/**
 * A shell dialog has keyboard focus as soon as it shows, as a Windows 98 modal
 * dialog does: a key pressed at once goes to the dialog, not to the window
 * behind it. Animation frames are frozen, so focus that waited for the next
 * frame would never arrive.
 */

const path = require('path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { createAssertTracker, waitForBoot } = require('./helpers/test-harness');

const WINDOES_DIR = path.resolve(__dirname, '..', 'windoes');
const tracker = createAssertTracker();
const { assert } = tracker;

async function runTests() {
  const { server, baseUrl } = await startStaticServer(WINDOES_DIR);
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });

  try {
    await waitForBoot(page, baseUrl);
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
    });

    console.log('\nTest 1: the Run dialog has focus as it shows, and Escape closes it');
    await page.evaluate(() => window.WindoesApp.state.dispatch({ type: 'RUN_DIALOG_OPEN' }));
    await page.waitForSelector('#runDialog.active');
    assert(
      await page.evaluate(() =>
        document.getElementById('runDialog').contains(document.activeElement)
      ),
      'focus is inside the Run dialog without waiting for a frame'
    );
    await page.keyboard.press('Escape');
    assert(
      await page.evaluate(() => !document.querySelector('#runDialog.active')),
      'Escape pressed at once closes the Run dialog'
    );
  } finally {
    await browser.close();
    await server.close();
  }

  tracker.exitWithSummary();
}

runTests();
