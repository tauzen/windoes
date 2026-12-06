/**
 * Playwright test for the built-in app table (windoes/apps.js).
 *
 * A test app is added as one table entry, by rewriting the served module. It
 * must then appear on the desktop, in the Start menu, in the Run dialog, in
 * its window caption and on its task button. It has no icon of its own, so each
 * place shows the generic program icon at that place's size.
 */

const path = require('path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { createAssertTracker, waitForBoot } = require('./helpers/test-harness');

const WINDOES_DIR = path.resolve(__dirname, '..', 'windoes');

const tracker = createAssertTracker();
const { assert } = tracker;

const TEST_APP = {
  id: 'testApp',
  label: 'Test App',
  page: './applications/ascii-runner/index.html',
  run: ['testapp.exe'],
  desktop: 'iconTestApp',
  startMenu: { group: 'games', id: 'subGameTestApp' },
};

/**
 * The URL of the background image an element draws, once that image has
 * loaded; '' when the element has no image or the image fails to load.
 */
function shownIcon(page, selector) {
  return page.locator(selector).evaluate((el) => {
    const match = getComputedStyle(el).backgroundImage.match(/url\("?([^"]*)"?\)/);
    if (!match) return '';
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img.naturalWidth > 0 ? match[1] : '');
      img.onerror = () => resolve('');
      img.src = match[1];
    });
  });
}

/** The element shows the generic program icon at `size` (32 or 16). */
async function assertShowsTestIcon(page, selector, size, message) {
  const url = await shownIcon(page, selector);
  assert(url.endsWith(`/icons/application-${size}.png`), `${message} (${url || 'no image'})`);
}

async function assertAppWindowShowsTestApp(page, via) {
  await page.waitForSelector('#appWindow:not(.hidden)', { timeout: 3000 });
  assert(
    (await page.textContent('#appWindowTitle')) === TEST_APP.label,
    `${via}: caption reads "${TEST_APP.label}"`
  );
  await assertShowsTestIcon(
    page,
    '#appWindow .app-title-logo',
    16,
    `${via}: caption shows the app icon`
  );
  assert(
    (await page.textContent('#appTaskLabel')) === TEST_APP.label,
    `${via}: task button reads "${TEST_APP.label}"`
  );
  await assertShowsTestIcon(
    page,
    '#appTaskButton .task-icon',
    16,
    `${via}: task button shows the app icon`
  );
  await page.click('#appCloseBtn');
  await page.waitForSelector('#appWindow.hidden', { state: 'attached' });
}

async function runTests() {
  const { server, baseUrl } = await startStaticServer(WINDOES_DIR);
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });

  // Add the test app as one more entry of the served app table.
  await page.route(/\/apps\.js(\?.*)?$/, async (route) => {
    const response = await route.fetch();
    const source = await response.text();
    const marker = 'export const APPS = [';
    assert(source.includes(marker), 'served apps.js declares the APPS table');
    await route.fulfill({
      response,
      body: source.replace(marker, `${marker}\n  ${JSON.stringify(TEST_APP)},`),
    });
  });

  try {
    await waitForBoot(page, baseUrl);

    console.log('\nTest 1: Desktop');
    assert(
      (await page.textContent(`#${TEST_APP.desktop} .icon-label`)) === TEST_APP.label,
      'desktop icon is labelled from the table'
    );
    await assertShowsTestIcon(
      page,
      `#${TEST_APP.desktop} .icon-graphic`,
      32,
      'desktop icon shows the app icon'
    );
    await page.dblclick(`#${TEST_APP.desktop}`);
    await assertAppWindowShowsTestApp(page, 'Desktop');

    console.log('\nTest 2: Start menu');
    await page.click('#startButton');
    await page.hover('#menuPrograms');
    await page.waitForSelector('#programsSubmenu.open');
    await page.hover('#subGames');
    await page.waitForSelector('#gamesSubmenu.open');
    const item = `#${TEST_APP.startMenu.id}`;
    assert((await page.textContent(item)) === TEST_APP.label, 'Games item is labelled');
    await assertShowsTestIcon(page, `${item} .submenu-icon`, 16, 'Games item shows the app icon');
    await page.click(item);
    await assertAppWindowShowsTestApp(page, 'Start menu');

    console.log('\nTest 3: Run dialog');
    await page.click('#startButton');
    await page.click('#menuRun');
    await page.fill('#runInput', 'TestApp.exe');
    await page.press('#runInput', 'Enter');
    await assertAppWindowShowsTestApp(page, 'Run');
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
