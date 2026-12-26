/**
 * A shell dialog has keyboard focus as soon as it shows, as a Windows 98 modal
 * dialog does: a key pressed at once goes to the dialog, not to the window
 * behind it. Animation frames are frozen, so focus that waited for the next
 * frame would never arrive. Escape closes every dialog, as Cancel does; in an
 * open drop-down list it closes only the list.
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

    const cases = [
      {
        name: 'message box',
        selector: '#messageBox.active',
        action: { type: 'MESSAGE_BOX_SHOW', title: 'Test', text: 'Hello', icon: 'info' },
      },
      {
        name: 'Shut Down',
        selector: '#shutdownDialog.active',
        action: { type: 'SHUTDOWN_DIALOG_OPEN' },
      },
      {
        name: 'Log Off',
        selector: '#logOffDialog.active',
        action: { type: 'LOG_OFF_DIALOG_OPEN' },
      },
    ];
    for (const [index, { name, selector, action }] of cases.entries()) {
      console.log(`\nTest ${index + 2}: Escape closes the ${name} dialog`);
      await page.evaluate((a) => window.WindoesApp.state.dispatch(a), action);
      await page.waitForSelector(selector);
      await page.keyboard.press('Escape');
      assert(
        await page.evaluate((s) => !document.querySelector(s), selector),
        `Escape closes the ${name} dialog`
      );
    }

    console.log('\nTest 5: Escape in an open drop-down list closes only the list');
    await page.evaluate(() =>
      window.WindoesApp.state.dispatch({ type: 'DISPLAY_PROPERTIES_OPEN' })
    );
    await page.waitForSelector('#displayProperties.active');
    await page.click('#displayProperties-tab-appearance');
    await page.focus('#displayScheme');
    await page.keyboard.press('Alt+ArrowDown');
    assert(
      (await page.getAttribute('#displayScheme', 'aria-expanded')) === 'true',
      'Alt+Down opens the drop-down list'
    );
    await page.keyboard.press('Escape');
    assert(
      (await page.getAttribute('#displayScheme', 'aria-expanded')) === 'false',
      'the first Escape closes the list'
    );
    assert(
      await page.evaluate(() => !!document.querySelector('#displayProperties.active')),
      'the first Escape leaves Display Properties open'
    );
    await page.keyboard.press('Escape');
    assert(
      await page.evaluate(() => !document.querySelector('#displayProperties.active')),
      'the second Escape closes Display Properties'
    );
  } finally {
    await browser.close();
    await server.close();
  }

  tracker.exitWithSummary();
}

runTests();
