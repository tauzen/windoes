// The Pipes screensaver. On the Screen Saver tab of Display Properties the
// list offers (None) and Pipes; Preview and Wait are greyed under (None) and
// Settings... always. With Pipes chosen the monitor shows it running. Apply
// or OK saves the choice and the wait, and both survive a reload. After the
// wait with no input the screensaver covers the screen, drawing bright pipes
// on black; a key or a mouse move ends it, the key goes no further, and the
// windows and focus are as they were. Preview starts it at once; (None)
// never starts. The page clock is faked, so a minute passes in no time.
const assert = require('node:assert/strict');
const path = require('node:path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { captureColours, openDisplayProperties, waitForBoot } = require('./helpers/test-harness');

const MINUTE = 60_000;

// Stop the page clock where it is; from here only `runFor` moves it.
async function pauseClock(page) {
  const now = await page.evaluate(() => Date.now());
  await page.clock.pauseAt(now + 100);
}

function screenSaverShows(page) {
  return page.isVisible('#screenSaver');
}

async function openScreenSaverTab(page) {
  await openDisplayProperties(page);
  await page.click('#displayProperties-tab-screen-saver');
}

async function chooseSaver(page, name) {
  await page.click('#displayScreenSaver');
  await page.getByRole('option', { name, exact: true }).click();
}

function tabState(page) {
  return page.evaluate(() => ({
    saver: document.querySelector('#displayScreenSaver')?.textContent,
    wait: /** @type {HTMLInputElement} */ (document.querySelector('#displayWait')).value,
    waitDisabled: /** @type {HTMLInputElement} */ (document.querySelector('#displayWait')).disabled,
    previewDisabled: /** @type {HTMLButtonElement} */ (
      document.querySelector('#displayScreenSaverPreviewBtn')
    ).disabled,
  }));
}

// How a label's text is drawn: its colour and whether it is embossed.
function labelInk(page, selector) {
  return page.$eval(selector, (label) => {
    const style = getComputedStyle(label);
    return { color: style.color, embossed: style.textShadow !== 'none' };
  });
}

const BLACK = { color: 'rgb(0, 0, 0)', embossed: false };
const GREYED = { color: 'rgb(128, 128, 128)', embossed: true };

// The colours of the whole screen that cover at least `min` pixels.
async function mainColours(page, clip, min) {
  const counts = await captureColours(page, clip);
  return Object.keys(counts).filter((colour) => counts[colour] >= min);
}

// What the user would see change: which windows are open, minimized and
// on top, and where focus is.
function shellSnapshot(page) {
  return page.evaluate(() => {
    const { windows } = WindoesApp.state.get();
    return JSON.stringify({
      stack: windows.stack,
      focusedId: windows.focusedId,
      byId: windows.byId,
      active: document.activeElement?.id,
      text: /** @type {HTMLTextAreaElement} */ (document.getElementById('notepadText'))?.value,
    });
  });
}

async function run(jobDir) {
  const { SCREEN_SAVERS } = await import('../windoes/screen-savers.mjs');
  const { server, baseUrl } = await startStaticServer(path.resolve(__dirname, '..', 'windoes'));
  const browser = await launchBrowser();
  const page = await browser.newPage({
    viewport: { width: 800, height: 600 },
    deviceScaleFactor: 1,
  });
  try {
    // No random message box or blue screen takes focus within this test's
    // minutes of page time.
    await page.addInitScript(() => {
      const quiet = { quietMs: 24 * 60 * 60 * 1000, spreadMs: 0 };
      window.WIN_ME_SIMULATOR_CONFIG = { bsodTiming: quiet, errorTiming: quiet };
    });
    await page.clock.install();
    await waitForBoot(page, baseUrl);

    // The tab offers every screensaver; under (None) Preview and Wait are greyed.
    await openScreenSaverTab(page);
    await page.click('#displayScreenSaver');
    assert.deepEqual(
      await page.$$eval('#displayScreenSaver-list [role="option"]', (options) =>
        options.map((option) => option.textContent)
      ),
      SCREEN_SAVERS.map((saver) => saver.name),
      'The list offers every screensaver'
    );
    await page.keyboard.press('Escape');
    let tab = await tabState(page);
    assert.equal(tab.saver, '(None)', 'No screensaver is chosen at first');
    assert(tab.previewDisabled && tab.waitDisabled, 'Preview and Wait are greyed under (None)');
    assert.deepEqual(
      await page.$$eval('.screen-saver-page button', (buttons) =>
        buttons.filter((b) => b.textContent === 'Settings...').map((b) => b.disabled)
      ),
      [true, true],
      'Both Settings... buttons are greyed'
    );
    assert.deepEqual(await labelInk(page, 'label[for=displayWait]'), GREYED, 'Wait: is greyed');
    assert.deepEqual(
      await labelInk(page, 'label[for=displayPassword]'),
      GREYED,
      'Password protected is greyed'
    );
    assert.equal(await page.locator('.monitor-saver').count(), 0, 'The monitor shows no saver');

    // Pipes: the monitor shows it running; Wait takes typed minutes.
    await chooseSaver(page, 'Pipes');
    tab = await tabState(page);
    assert(!tab.previewDisabled && !tab.waitDisabled, 'Pipes makes Preview and Wait work');
    assert.deepEqual(await labelInk(page, 'label[for=displayWait]'), BLACK, 'Wait: is black');
    assert.deepEqual(
      await labelInk(page, 'label[for=displayPassword]'),
      GREYED,
      'Password protected stays greyed'
    );
    await page.fill('#displayWait', '1');
    await page.keyboard.press('ArrowUp');
    assert.equal((await tabState(page)).wait, '2', 'Up adds a minute');
    await page.keyboard.press('ArrowDown');
    assert.equal((await tabState(page)).wait, '1', 'Down takes a minute away');
    assert.equal(await page.isEnabled('#displayPropertiesApplyBtn'), true, 'Apply is offered');
    // The monitor draws for a moment of page time; then the clock runs on its
    // own again, so the reload boots as usual.
    await pauseClock(page);
    await page.clock.runFor(1500);
    const monitor = await page.locator('#displayProperties .monitor-screen').boundingBox();
    if (jobDir) {
      await page.screenshot({
        path: path.join(jobDir, 'monitor-preview.png'),
        clip: await page.locator('#displayProperties .monitor-preview').boundingBox(),
      });
    }
    const monitorColours = await mainColours(page, monitor, 5);
    assert(monitorColours.includes('000000'), 'The monitor shows the black screen');
    assert(monitorColours.length >= 4, `The monitor shows pipes (${monitorColours.join(' ')})`);
    await page.clock.resume();

    // OK saves Pipes and one minute; both survive a reload.
    await page.click('#displayPropertiesOkBtn');
    await page.reload();
    await waitForBoot(page, baseUrl);
    await openScreenSaverTab(page);
    tab = await tabState(page);
    assert.deepEqual([tab.saver, tab.wait], ['Pipes', '1'], 'Pipes and 1 minute survive a reload');

    // Preview starts it at once. A move the browser reports under a still
    // mouse does not end it; a key ends it, and the sheet keeps focus.
    await pauseClock(page);
    await page.click('#displayScreenSaverPreviewBtn');
    assert.equal(await screenSaverShows(page), true, 'Preview starts the screensaver at once');
    await page.mouse.move(...(await previewButtonCentre(page)));
    await page.clock.runFor(500);
    assert.equal(await screenSaverShows(page), true, 'A still mouse leaves it running');
    await page.keyboard.press('Shift');
    assert.equal(await screenSaverShows(page), false, 'A key ends the preview');
    assert.equal(
      await page.evaluate(() => document.activeElement?.id),
      'displayScreenSaverPreviewBtn',
      'Focus stays on Preview'
    );
    await page.click('#displayPropertiesCancelBtn');

    // Idle for the wait: it starts after one minute, not before.
    await page.evaluate(() => WindoesApp.open.notepad());
    await page.click('#notepadText');
    await page.keyboard.type('hello');
    const before = await shellSnapshot(page);
    await page.clock.runFor(MINUTE - 1000);
    assert.equal(await screenSaverShows(page), false, 'Nothing starts before the wait');
    await page.clock.runFor(2000);
    assert.equal(await screenSaverShows(page), true, 'Pipes starts after one idle minute');
    await page.clock.runFor(4000);
    const screen = { x: 0, y: 0, width: 800, height: 600 };
    if (jobDir) await page.screenshot({ path: path.join(jobDir, 'screensaver-800x600.png') });
    const colours = await mainColours(page, screen, 40);
    assert(colours.includes('000000'), 'The screensaver draws on black');
    assert(colours.length >= 8, `It draws shaded pipes (${colours.length} colours)`);
    assert.equal(
      await page.evaluate(() => getComputedStyle(document.getElementById('screenSaver')).cursor),
      'none',
      'The mouse pointer is hidden'
    );

    // A key ends it and goes no further: the windows, focus and text are kept.
    await page.keyboard.press('x');
    assert.equal(await screenSaverShows(page), false, 'A key ends the screensaver');
    assert.equal(await shellSnapshot(page), before, 'Windows, focus and text are as they were');

    // A held key ends it once: its auto-repeat and release reach nothing, and
    // the next press goes to Notepad again.
    await page.clock.runFor(MINUTE + 1000);
    assert.equal(await screenSaverShows(page), true, 'It starts again after the wait');
    await page.keyboard.down('x');
    for (let repeat = 0; repeat < 3; repeat++) await page.keyboard.down('x');
    await page.keyboard.up('x');
    assert.equal(await screenSaverShows(page), false, 'A held key ends the screensaver');
    assert.equal(await shellSnapshot(page), before, 'Its repeats do not reach Notepad');
    const typed = await page.evaluate(
      () => /** @type {HTMLTextAreaElement} */ (document.getElementById('notepadText')).value
    );
    await page.keyboard.press('y');
    assert.equal(
      await page.evaluate(
        () => /** @type {HTMLTextAreaElement} */ (document.getElementById('notepadText')).value
      ),
      `${typed}y`,
      'The next key goes to Notepad'
    );
    await page.keyboard.press('Backspace');

    // A mouse move ends it too.
    await page.clock.runFor(MINUTE + 1000);
    assert.equal(await screenSaverShows(page), true, 'It starts again after the wait');
    await page.mouse.move(400, 300, { steps: 2 });
    assert.equal(await screenSaverShows(page), false, 'A mouse move ends the screensaver');
    assert.equal(await shellSnapshot(page), before, 'Windows and focus are kept after a move');

    // Resized while it runs, it draws at the new size, one canvas pixel per
    // CSS pixel.
    await page.evaluate(() =>
      WindoesApp.state.dispatch({ type: 'SCREEN_SAVER_START', saver: 'pipes' })
    );
    await page.setViewportSize({ width: 1000, height: 500 });
    await page.clock.runFor(200);
    // The canvas follows its size when the browser reports the resize.
    await page.waitForFunction(() => {
      const canvas = /** @type {HTMLCanvasElement} */ (
        document.querySelector('#screenSaver canvas')
      );
      return canvas.width === 1000 && canvas.height === 500;
    });
    assert.deepEqual(
      await page.$eval('#screenSaver canvas', (canvas) => [
        canvas.width,
        canvas.height,
        canvas.clientWidth,
        canvas.clientHeight,
      ]),
      [1000, 500, 1000, 500],
      'After a resize the canvas bitmap matches its size'
    );
    await page.keyboard.press('Escape');
    await page.setViewportSize({ width: 800, height: 600 });

    // A right-click that wakes it is used up whole: no context menu opens on
    // the desktop under it.
    await page.evaluate(() => WindoesApp.WindowManager.close('notepad'));
    await page.mouse.move(700, 450);
    await page.evaluate(() =>
      WindoesApp.state.dispatch({ type: 'SCREEN_SAVER_START', saver: 'pipes' })
    );
    await page.mouse.down({ button: 'right' });
    await page.mouse.up({ button: 'right' });
    // The cover leaves once the browser has sent the release's own events.
    await page.clock.runFor(10);
    assert.equal(await screenSaverShows(page), false, 'A right-click ends the screensaver');
    assert.equal(
      await page.evaluate(() => document.getElementById('contextMenu')?.classList.contains('open')),
      false,
      'The right-click that woke it opens no desktop menu'
    );
    await page.mouse.click(700, 450, { button: 'right' });
    assert.equal(
      await page.evaluate(() => document.getElementById('contextMenu')?.classList.contains('open')),
      true,
      'The next right-click opens the desktop menu'
    );
    await page.keyboard.press('Escape');

    // A waking touch that the browser cancels ends it too: no clear cover is
    // left in the way, and the next click reaches the desktop.
    await page.evaluate(() =>
      WindoesApp.state.dispatch({ type: 'SCREEN_SAVER_START', saver: 'pipes' })
    );
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: 700, y: 450 }],
    });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
    await page.clock.runFor(10);
    assert.equal(await screenSaverShows(page), false, 'A cancelled touch ends the screensaver');
    await page.mouse.click(700, 450, { button: 'right' });
    assert.equal(
      await page.evaluate(() => document.getElementById('contextMenu')?.classList.contains('open')),
      true,
      'After a cancelled touch the desktop takes the next click'
    );
    await page.keyboard.press('Escape');

    // A touch that starts and is cancelled while the waking button is still
    // held leaves the cover in place; the button's release reaches nothing.
    await page.evaluate(() => {
      window.desktopReleases = 0;
      document
        .getElementById('desktopIcons')
        .addEventListener('mouseup', () => window.desktopReleases++);
      WindoesApp.state.dispatch({ type: 'SCREEN_SAVER_START', saver: 'pipes' });
    });
    await page.mouse.down();
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: 600, y: 400 }],
    });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
    await page.clock.runFor(10);
    assert.equal(
      await page.locator('#screenSaver').count(),
      1,
      'A cancelled touch leaves the cover while the waking button is held'
    );
    await page.mouse.up();
    await page.clock.runFor(10);
    assert.equal(await screenSaverShows(page), false, 'Releasing the button ends the screensaver');
    assert.equal(
      await page.evaluate(() => window.desktopReleases),
      0,
      'The release of the waking button reaches no desktop mouseup'
    );

    // A mouse button pressed while a waking touch is held keeps the cover in
    // place after the touch ends; its release reaches nothing either.
    await page.evaluate(() => {
      window.desktopPointerReleases = 0;
      document
        .getElementById('desktopIcons')
        .addEventListener('pointerup', () => window.desktopPointerReleases++);
      WindoesApp.state.dispatch({ type: 'SCREEN_SAVER_START', saver: 'pipes' });
    });
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: 610, y: 410 }],
    });
    await page.mouse.down();
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.clock.runFor(10);
    assert.equal(
      await page.locator('#screenSaver').count(),
      1,
      'A button pressed during a waking touch keeps the cover after the touch ends'
    );
    await page.mouse.up();
    await page.clock.runFor(10);
    assert.equal(await screenSaverShows(page), false, 'Releasing that button ends the screensaver');
    assert.equal(
      await page.evaluate(() => window.desktopPointerReleases),
      0,
      'The release of that button reaches no desktop pointerup'
    );
    await cdp.detach();

    // Input inside a sandboxed app counts as activity, and a key pressed with
    // the app focused ends the screensaver in the shell, focus going back to
    // the app.
    await page.dblclick('#iconMinesweeper');
    const appFrame = page.locator('#minesweeperFrame');
    await appFrame.waitFor();
    const frameBox = await appFrame.boundingBox();
    await page.mouse.click(frameBox.x + frameBox.width / 2, frameBox.y + 8);
    const frameFocused = () =>
      page.evaluate(() => document.activeElement?.id === 'minesweeperFrame');
    assert.equal(await frameFocused(), true, 'Minesweeper has focus');
    // Check after every step: a move over a running screensaver would end it
    // and hide that it had started.
    let startedAt = null;
    await page.evaluate(() => {
      window.activityMessages = 0;
      window.addEventListener('message', (event) => {
        if (event.data?.type === 'windoes-activity') window.activityMessages++;
      });
    });
    const MOVE_STEPS = 2;
    for (let step = 0; step < 5 && startedAt === null; step++) {
      const sent = await page.evaluate(() => window.activityMessages);
      await page.mouse.move(frameBox.x + 20 + step * 7, frameBox.y + 30, { steps: MOVE_STEPS });
      // The app's message for each step reaches the shell before the clock
      // moves on.
      await page.waitForFunction((count) => window.activityMessages >= count, sent + MOVE_STEPS);
      await page.clock.runFor(20_000);
      if (await screenSaverShows(page)) startedAt = (step + 1) * 20;
    }
    assert.equal(
      startedAt,
      null,
      `Moving the mouse in Minesweeper for 100 s keeps the 1-minute screensaver away (started after ${startedAt} s)`
    );
    await page.clock.runFor(MINUTE + 1000);
    assert.equal(await screenSaverShows(page), true, 'It starts once Minesweeper is idle');
    await page.keyboard.press('Escape');
    assert.equal(await screenSaverShows(page), false, 'A key ends it with Minesweeper focused');
    assert.equal(await frameFocused(), true, 'Focus goes back to Minesweeper');
    await page.evaluate(() => WindoesApp.WindowManager.close('minesweeper'));

    // (None) never starts, though the wait stays one minute.
    await openScreenSaverTab(page);
    await chooseSaver(page, '(None)');
    await page.click('#displayPropertiesOkBtn');
    await page.clock.runFor(2 * MINUTE);
    assert.equal(await screenSaverShows(page), false, '(None) never starts');
  } finally {
    await browser.close();
    server.close();
  }
}

function previewButtonCentre(page) {
  return page.$eval('#displayScreenSaverPreviewBtn', (button) => {
    const box = button.getBoundingClientRect();
    return [box.x + box.width / 2, box.y + box.height / 2];
  });
}

// `node tests/test-screensaver.js <dir>` also saves the captures in <dir>.
run(process.argv[2]).then(
  () => console.log('Screensaver test passed'),
  (error) => {
    console.error(error);
    process.exit(1);
  }
);
