// Desktop > Properties opens the Windows 98 Display Properties sheet, not a
// message box. It starts on Background; clicking a tab, Ctrl+Tab and
// Ctrl+Shift+Tab switch pages, and the selected tab stands over the page's top
// edge. At 800x600 every page fits the sheet with no sideways scroll. The
// monitor preview shows the current desktop colour. OK, Cancel, Escape and the
// close button each close the sheet. Home and End move the wallpaper list and
// the Display drop-down list to their first and last line. The Wait field
// shows keyboard focus as 98 does, by selecting its text, with no focus ring.
const assert = require('node:assert/strict');
const path = require('node:path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { capturePixelRows, openDisplayProperties, waitForBoot } = require('./helpers/test-harness');

async function selectedTab(page) {
  return page.evaluate(() => {
    const tab = document.querySelector('#displayProperties [role="tab"][aria-selected="true"]');
    return tab?.dataset.tabId;
  });
}

// The selected tab is taller than the others and reaches over the page edge.
async function tabGeometry(page) {
  return page.evaluate(() => {
    const box = (el) => el.getBoundingClientRect();
    const tabs = [...document.querySelectorAll('#displayProperties [role="tab"]')];
    const selected = tabs.find((tab) => tab.getAttribute('aria-selected') === 'true');
    const other = tabs.find((tab) => tab !== selected);
    const page = box(document.querySelector('#displayProperties [role="tabpanel"]'));
    return {
      selectedTop: box(selected).top,
      otherTop: box(other).top,
      selectedBottom: box(selected).bottom,
      otherBottom: box(other).bottom,
      pageTop: page.top,
      pageClass: document.querySelector('#displayProperties .display-page')?.className,
    };
  });
}

async function assertShows(page, tab, how) {
  assert.equal(await selectedTab(page), tab, `${how} selects ${tab}`);
  const geometry = await tabGeometry(page);
  assert.match(geometry.pageClass, new RegExp(`\\b${tab}-page\\b`), `${how} shows the ${tab} page`);
  assert(geometry.selectedTop < geometry.otherTop, `The ${tab} tab stands above the others`);
  assert(
    geometry.selectedBottom > geometry.pageTop && geometry.otherBottom <= geometry.pageTop,
    `The ${tab} tab covers the page's top edge; the others stop on it`
  );
}

// The RGB hex colour at the centre of the monitor preview's screen.
async function previewColour(page) {
  const box = await page.locator('#displayProperties .monitor-screen').boundingBox();
  const [[colour]] = await capturePixelRows(page, {
    x: Math.round(box.x + box.width / 2),
    y: Math.round(box.y + box.height / 2),
    width: 1,
    height: 1,
  });
  return colour;
}

async function assertClosed(page, how) {
  await page.waitForSelector('#displayProperties:not(.active)', { state: 'attached' });
  assert.equal(await page.isVisible('#displayProperties'), false, `${how} closes the sheet`);
}

async function run() {
  const { server, baseUrl } = await startStaticServer(path.resolve(__dirname, '..', 'windoes'));
  const browser = await launchBrowser();
  const page = await browser.newPage({
    viewport: { width: 800, height: 600 },
    deviceScaleFactor: 1,
  });
  try {
    await waitForBoot(page, baseUrl);
    const [[desktop]] = await capturePixelRows(page, { x: 700, y: 100, width: 1, height: 1 });

    await openDisplayProperties(page);
    assert.equal(await page.isVisible('#messageBox'), false, 'Properties opens no message box');
    await assertShows(page, 'background', 'Opening');
    assert.equal(await previewColour(page), desktop, 'The monitor shows the desktop colour');

    // The preview follows the desktop colour, not a fixed picture.
    await page.evaluate(() => document.documentElement.style.setProperty('--desktop', '#800080'));
    assert.equal(await previewColour(page), '800080', 'The monitor follows a new desktop colour');
    await page.evaluate(() => document.documentElement.style.removeProperty('--desktop'));

    // Every tab on the strip, in order.
    const tabs = await page.$$eval('#displayProperties [role="tab"]', (strip) =>
      strip.map((tab) => tab.dataset.tabId)
    );
    // A strip that failed to render must fail here; Ctrl+Tab below needs two tabs.
    assert.ok(tabs.length >= 2, `The sheet has its tabs (${tabs.length})`);
    for (const tab of tabs) {
      await page.click(`#displayProperties-tab-${tab}`);
      await assertShows(page, tab, `Clicking ${tab}`);
      const content = await page.$eval('#displayProperties .dialog-content', (el) => ({
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
      }));
      assert(
        content.scrollWidth <= content.clientWidth,
        `The ${tab} page fits the sheet with no sideways scroll ` +
          `(scrollWidth ${content.scrollWidth}, clientWidth ${content.clientWidth})`
      );
    }

    // Ctrl+Tab steps right and wraps; Ctrl+Shift+Tab steps back. Both work
    // with focus on a button below the page.
    await page.focus('#displayPropertiesCancelBtn');
    await page.keyboard.press('Control+Tab');
    await assertShows(page, tabs[0], 'Ctrl+Tab from the last tab');
    await page.keyboard.press('Control+Tab');
    await assertShows(page, tabs[1], 'Ctrl+Tab');
    assert.equal(
      await page.evaluate(() => document.activeElement?.id),
      'displayPropertiesCancelBtn',
      'Ctrl+Tab leaves focus where it was'
    );
    await page.keyboard.press('Control+Shift+Tab');
    await page.keyboard.press('Control+Shift+Tab');
    await assertShows(page, tabs.at(-1), 'Ctrl+Shift+Tab from the first tab');

    assert.equal(
      await page.isDisabled('#displayPropertiesApplyBtn'),
      true,
      'Apply is greyed while nothing changed'
    );

    await page.click('#displayPropertiesOkBtn');
    await assertClosed(page, 'OK');

    await openDisplayProperties(page);
    await assertShows(page, 'background', 'Opening again');
    await page.click('#displayPropertiesCancelBtn');
    await assertClosed(page, 'Cancel');

    await openDisplayProperties(page);
    await page.keyboard.press('Escape');
    await assertClosed(page, 'Escape');

    await openDisplayProperties(page);
    await page.click('#displayPropertiesCloseBtn');
    await assertClosed(page, 'The close button');

    // Home and End move the list box and a drop-down list to their first and
    // last line, closed or open, by the same keys as Up and Down. End leaves a
    // wallpaper chosen, which turns on the Display list.
    await openDisplayProperties(page);
    const wallpapers = '#displayWallpaperList';
    const lines = await page.$$eval(`${wallpapers} [role="option"]`, (all) =>
      all.map((line) => line.textContent)
    );
    const chosen = () => page.textContent(`${wallpapers} [aria-selected="true"]`);
    await page.focus(wallpapers);
    await page.keyboard.press('Home');
    assert.equal(await chosen(), lines[0], 'Home chooses the first wallpaper');
    await page.keyboard.press('End');
    assert.equal(await chosen(), lines.at(-1), 'End chooses the last wallpaper');

    const mode = '#displayWallpaperMode';
    await page.focus(mode);
    await page.keyboard.press('F4');
    const modes = await page.$$eval(`${mode}-list [role="option"]`, (all) =>
      all.map((line) => line.textContent)
    );
    await page.keyboard.press('Escape');
    assert.ok(modes.length >= 3, `The Display list has its options (${modes.length})`);
    await page.keyboard.press('End');
    assert.equal(await page.textContent(mode), modes.at(-1), 'End chooses the last option');
    await page.keyboard.press('Home');
    assert.equal(await page.textContent(mode), modes[0], 'Home chooses the first option');
    await page.keyboard.press('F4');
    await page.keyboard.press('End');
    assert.equal(
      await page.textContent(`${mode}-list [aria-selected="true"]`),
      modes.at(-1),
      'End in the open list highlights the last option'
    );
    assert.equal(await page.textContent(mode), modes[0], 'The open list keeps the choice');
    await page.keyboard.press('Enter');
    assert.equal(await page.textContent(mode), modes.at(-1), 'Enter chooses the last option');

    // A field shows keyboard focus as in 98: Tab into it selects its text,
    // and no focus ring is drawn. The Wait spin field is turned on by
    // choosing a screensaver.
    await page.click('#displayProperties-tab-screen-saver');
    await page.focus('#displayScreenSaver');
    await page.keyboard.press('End');
    await page.focus('#displayScreenSaverPreviewBtn');
    await page.keyboard.press('Tab');
    const waitFocus = await page.evaluate(() => {
      const field = document.activeElement;
      return {
        id: field?.id,
        selected: field?.value.slice(field.selectionStart, field.selectionEnd),
        value: field?.value,
        outline: getComputedStyle(field).outlineStyle,
      };
    });
    assert.equal(waitFocus.id, 'displayWait', 'Tab from Preview reaches the Wait field');
    assert.equal(waitFocus.selected, waitFocus.value, 'Tab into the Wait field selects its text');
    assert.equal(waitFocus.outline, 'none', 'The focused Wait field draws no focus ring');
    await page.click('#displayPropertiesCancelBtn');
    await assertClosed(page, 'Cancel after Home and End');

    console.log('Display Properties: opening, tabs, page fit, preview colour and closing passed');
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
