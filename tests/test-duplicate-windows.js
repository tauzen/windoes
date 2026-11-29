/**
 * Playwright test to verify that desktop icons and the Start menu
 * do NOT open duplicate windows.
 *
 * Bug: clicking the icon was opening both the generic appWindow
 * AND the dedicated winampWindow/minesweeperWindow simultaneously.
 */

const path = require('path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { createAssertTracker, waitForBoot } = require('./helpers/test-harness');

const WINDOES_DIR = path.resolve(__dirname, '..', 'windoes');

const tracker = createAssertTracker();
const { assert } = tracker;

async function getVisibleWindows(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll('.window')]
      .filter((w) => !w.classList.contains('hidden'))
      .map((w) => w.id || w.getAttribute('aria-label') || w.className)
  );
}

async function runTests() {
  const { server, baseUrl } = await startStaticServer(WINDOES_DIR);
  const browser = await launchBrowser();
  const ctx = await browser.newContext();
  const page = await ctx.newPage();

  try {
    // ── Test 1: Winamp icon opens exactly one window ──────────────────────────
    console.log('\nTest 1: Winamp icon opens exactly one window');
    await waitForBoot(page, baseUrl);
    const beforeWinamp = await getVisibleWindows(page);
    assert(beforeWinamp.length === 0, 'No windows visible before clicking icon');

    await page.dblclick('#iconWinamp');
    await page.waitForTimeout(300);
    const afterWinamp = await getVisibleWindows(page);
    assert(
      afterWinamp.length === 1,
      `Exactly 1 window opens (got ${afterWinamp.length}: ${afterWinamp})`
    );
    assert(afterWinamp.includes('winampWindow'), 'The opened window is winampWindow');
    assert(!afterWinamp.includes('appWindow'), 'Generic appWindow is NOT opened');

    // ── Test 2: Closing Winamp leaves no other window ─────────────────────────
    console.log('\nTest 2: Closing Winamp leaves no residual window');
    await page.evaluate(() => WindoesApp.WindowManager.close('winamp'));
    await page.waitForTimeout(200);
    const afterCloseWinamp = await getVisibleWindows(page);
    assert(
      afterCloseWinamp.length === 0,
      `No windows remain after closing Winamp (got ${afterCloseWinamp.length}: ${afterCloseWinamp})`
    );

    // ── Test 3: Minesweeper icon opens exactly one window ────────────────────
    console.log('\nTest 3: Minesweeper icon opens exactly one window');
    await waitForBoot(page, baseUrl);
    const beforeMine = await getVisibleWindows(page);
    assert(beforeMine.length === 0, 'No windows visible before clicking icon');

    await page.dblclick('#iconMinesweeper');
    await page.waitForTimeout(300);
    const afterMine = await getVisibleWindows(page);
    assert(
      afterMine.length === 1,
      `Exactly 1 window opens (got ${afterMine.length}: ${afterMine})`
    );
    assert(afterMine.includes('minesweeperWindow'), 'The opened window is minesweeperWindow');
    assert(!afterMine.includes('appWindow'), 'Generic appWindow is NOT opened');

    // ── Test 4: Closing Minesweeper leaves no other window ───────────────────
    console.log('\nTest 4: Closing Minesweeper leaves no residual window');
    await page.click('#minesweeperCloseBtn');
    await page.waitForTimeout(200);
    const afterCloseMine = await getVisibleWindows(page);
    assert(
      afterCloseMine.length === 0,
      `No windows remain after closing Minesweeper (got ${afterCloseMine.length}: ${afterCloseMine})`
    );

    // ── Test 5: Both Winamp and Minesweeper can be open simultaneously ────────
    console.log('\nTest 5: Both apps can be open independently at the same time');
    await waitForBoot(page, baseUrl);
    await page.dblclick('#iconWinamp');
    await page.waitForTimeout(200);
    await page.dblclick('#iconMinesweeper');
    await page.waitForTimeout(200);
    const bothOpen = await getVisibleWindows(page);
    assert(
      bothOpen.length === 2,
      `Exactly 2 windows when both are open (got ${bothOpen.length}: ${bothOpen})`
    );
    assert(bothOpen.includes('winampWindow'), 'winampWindow is open');
    assert(bothOpen.includes('minesweeperWindow'), 'minesweeperWindow is open');

    // ── Test 6: ASCII Runner opens one window from the desktop and the Start menu ─
    console.log('\nTest 6: ASCII Runner opens one window from the desktop and from Games');
    await waitForBoot(page, baseUrl);
    await page.dblclick('#iconAsciiRunner');
    await page.waitForTimeout(300);
    const runnerFromDesktop = await getVisibleWindows(page);
    assert(
      runnerFromDesktop.length === 1 && runnerFromDesktop[0] === 'appWindow',
      `Desktop icon opens only appWindow (got ${runnerFromDesktop.length}: ${runnerFromDesktop})`
    );
    await page.evaluate(() => WindoesApp.WindowManager.close('app'));
    await page.waitForTimeout(200);

    await page.click('#startButton');
    await page.hover('#menuPrograms');
    await page.waitForSelector('#programsSubmenu.open');
    await page.hover('#subGames');
    await page.waitForSelector('#gamesSubmenu.open');
    await page.click('#subGameAsciiRunner');
    await page.waitForTimeout(300);
    const runnerFromMenu = await getVisibleWindows(page);
    assert(
      runnerFromMenu.length === 1 && runnerFromMenu[0] === 'appWindow',
      `Programs > Games opens only appWindow (got ${runnerFromMenu.length}: ${runnerFromMenu})`
    );
    const runnerSrc = await page.$eval('#appFrame', (frame) => frame.getAttribute('src'));
    assert(
      runnerSrc === './applications/ascii-runner/index.html',
      `appWindow loads ASCII Runner (got ${runnerSrc})`
    );
  } finally {
    await browser.close();
    server.close();
  }

  // ── Summary ───────────────────────────────────────────────────────────────
  tracker.exitWithSummary();
}

runTests().catch((err) => {
  console.error('Test runner error:', err);
  process.exit(1);
});
