// The Display Properties Background tab sets the desktop wallpaper and
// pattern. A pattern draws over the desktop colour while the wallpaper is
// (None); Center, Tile and Stretch place the wallpaper as named; icon labels
// keep a box of the desktop colour over it. The monitor preview follows the
// choice; Apply and OK put it on the desktop, Cancel drops it, and the choice
// survives a reload. A rendered full-screen wallpaper starts stretched and
// scales smoothly. A tab also switches on a plain click event.
const assert = require('node:assert/strict');
const path = require('node:path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const {
  capturePixelRows,
  imagePixelRows,
  openDisplayProperties,
  waitForBoot,
} = require('./helpers/test-harness');

const TEAL = '008080';
const BLACK = '000000';
const WIDTH = 800;
const HEIGHT = 600;

async function pixel(page, x, y) {
  const [[colour]] = await capturePixelRows(page, { x, y, width: 1, height: 1 });
  return colour;
}

async function selectedWallpaper(page) {
  return page.evaluate(
    () => document.querySelector('#displayWallpaperList [aria-selected="true"]')?.textContent
  );
}

async function chooseWallpaper(page, name) {
  await page.locator('#displayWallpaperList [role="option"]', { hasText: name }).click();
}

async function chooseDisplay(page, name) {
  await page.click('#displayWallpaperMode');
  await page.locator('#displayWallpaperMode-list [role="option"]', { hasText: name }).click();
}

async function choosePattern(page, name) {
  await page.click('#displayPatternBtn');
  await page.waitForSelector('#patternDialog.active');
  await page.locator('#patternList [role="option"]', { hasText: name }).click();
  await page.click('#patternDialogOkBtn');
  await page.waitForSelector('#patternDialog:not(.active)', { state: 'attached' });
}

async function closeSheet(page, button) {
  await page.click(button);
  await page.waitForSelector('#displayProperties:not(.active)', { state: 'attached' });
}

async function applyDisabled(page) {
  return page.isDisabled('#displayPropertiesApplyBtn');
}

// Colours in the monitor preview's screen.
async function previewColours(page) {
  const box = await page.locator('#displayProperties .monitor-desktop').boundingBox();
  const colours = new Set();
  const rows = await capturePixelRows(page, {
    x: Math.round(box.x),
    y: Math.round(box.y),
    width: Math.round(box.width),
    height: Math.round(box.height),
  });
  for (const row of rows) for (const colour of row) colours.add(colour);
  return colours;
}

// The Grid pattern draws its top row and left column of every 8x8 cell.
async function assertGridPattern(page, how) {
  for (const [x, y] of [
    [696, 200],
    [700, 200],
    [696, 204],
  ]) {
    assert.equal(await pixel(page, x, y), BLACK, `${how}: the pattern draws at ${x},${y}`);
  }
  assert.equal(await pixel(page, 700, 204), TEAL, `${how}: the desktop colour shows between`);
}

// Every placement checks pixels away from the icons and the taskbar.
const SAMPLES = [
  [400, 300],
  [520, 150],
  [700, 450],
  [345, 260],
  [455, 340],
];

async function assertWallpaper(page, display, picture, how) {
  const h = picture.length;
  const w = picture[0].length;
  for (const [x, y] of SAMPLES) {
    let expected;
    if (display === 'center') {
      const left = (WIDTH - w) / 2;
      const top = (HEIGHT - h) / 2;
      const inside = x >= left && x < left + w && y >= top && y < top + h;
      expected = inside ? picture[y - top][x - left] : null;
    } else if (display === 'tile') {
      expected = picture[y % h][x % w];
    } else {
      // Each screen pixel shows the picture pixel under its centre.
      expected = picture[Math.floor(((y + 0.5) * h) / HEIGHT)][Math.floor(((x + 0.5) * w) / WIDTH)];
    }
    const actual = await pixel(page, x, y);
    if (expected)
      assert.equal(actual, expected, `${how}: ${display} draws the picture at ${x},${y}`);
    else assert([BLACK, TEAL].includes(actual), `${how}: the pattern shows outside the picture`);
  }
}

// A rendered wallpaper scales smoothly, so a screen pixel is the picture
// pixel under its centre, give or take the blend of its neighbours. Blue Hour
// has no hard edges, so a small tolerance holds everywhere.
const SMOOTH_TOLERANCE = 6;
const FILL_SAMPLES = [...SAMPLES, [798, 1], [798, 565], [300, 565]];

async function assertFills(page, picture, how) {
  const h = picture.length;
  const w = picture[0].length;
  for (const [x, y] of FILL_SAMPLES) {
    const expected =
      picture[Math.floor(((y + 0.5) * h) / HEIGHT)][Math.floor(((x + 0.5) * w) / WIDTH)];
    const actual = await pixel(page, x, y);
    const off = [0, 2, 4].map((at) =>
      Math.abs(parseInt(actual.slice(at, at + 2), 16) - parseInt(expected.slice(at, at + 2), 16))
    );
    assert(
      Math.max(...off) <= SMOOTH_TOLERANCE,
      `${how}: the stretched picture shows ${expected} at ${x},${y}, not ${actual}`
    );
  }
}

// A label's box is the desktop colour behind white text, over any wallpaper.
async function assertLabelReadable(page, how) {
  const box = await page.locator('#theDesktop .icon .icon-label').first().boundingBox();
  const rows = await capturePixelRows(page, {
    x: Math.ceil(box.x),
    y: Math.ceil(box.y),
    width: Math.floor(box.width) - 1,
    height: Math.floor(box.height) - 1,
  });
  const colours = new Set(rows.flat());
  assert.deepEqual(
    [...colours].filter((colour) => colour !== TEAL && colour !== 'ffffff'),
    [],
    `${how}: an icon label shows only white text on the desktop colour`
  );
}

// Only a desktop icon's label has the desktop-colour box; a folder window's
// item label, inside the desktop element, draws on the window.
async function assertFolderLabelPlain(page, how) {
  await page.evaluate(() => WindoesApp.open.myComputer());
  await page.waitForSelector('#myComputerWindow .folder-item .icon-label');
  const backgrounds = await page.evaluate(() => ({
    desktop: getComputedStyle(document.querySelector('#theDesktop .icon .icon-label'))
      .backgroundColor,
    folder: getComputedStyle(
      document.querySelector('#myComputerWindow .folder-item:not(.selected) .icon-label')
    ).backgroundColor,
  }));
  assert.equal(backgrounds.desktop, 'rgb(0, 128, 128)', `${how}: a desktop label keeps its box`);
  assert.equal(backgrounds.folder, 'rgba(0, 0, 0, 0)', `${how}: a folder label has no box`);
  await page.evaluate(() => WindoesApp.WindowManager.close('myComputer'));
  await page.waitForSelector('#myComputerWindow', { state: 'hidden' });
}

async function run() {
  const { server, baseUrl } = await startStaticServer(path.resolve(__dirname, '..', 'windoes'));
  const browser = await launchBrowser();
  const page = await browser.newPage({
    viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 1,
  });
  try {
    await waitForBoot(page, baseUrl);
    assert.equal(await pixel(page, 696, 200), TEAL, 'The desktop starts plain');
    const nightSky = await imagePixelRows(page, 'wallpapers/night-sky.png');

    // A click event alone switches the tab (no mouse down).
    await openDisplayProperties(page);
    await page.evaluate(() => document.querySelector('#displayProperties-tab-settings').click());
    assert.equal(
      await page.evaluate(
        () => document.querySelector('#displayProperties [aria-selected="true"]').dataset.tabId
      ),
      'settings',
      'A click event selects the Settings tab'
    );
    await page.evaluate(() => document.querySelector('#displayProperties-tab-background').click());

    assert.equal(await selectedWallpaper(page), '(None)', 'The sheet starts on (None)');
    assert.equal(await applyDisabled(page), true, 'Apply is greyed before a change');
    assert.equal(
      await page.getAttribute('#displayWallpaperMode', 'aria-disabled'),
      'true',
      'Display is greyed while the wallpaper is (None)'
    );

    // A pattern over the desktop colour, with the wallpaper (None).
    await choosePattern(page, 'Grid');
    assert.equal(await applyDisabled(page), false, 'A new pattern enables Apply');
    assert((await previewColours(page)).has(BLACK), 'The preview shows the pattern');
    assert.equal(await pixel(page, 696, 200), TEAL, 'The desktop waits for Apply');
    await page.click('#displayPropertiesApplyBtn');
    assert.equal(await applyDisabled(page), true, 'Apply greys again once applied');
    await assertGridPattern(page, 'Apply');

    // The preview follows the list before anything is applied.
    await chooseWallpaper(page, 'Night Sky');
    assert.equal(await selectedWallpaper(page), 'Night Sky');
    assert((await previewColours(page)).has(nightSky[0][0]), 'The preview shows the wallpaper');
    assert.equal(
      await page.getAttribute('#displayWallpaperMode', 'aria-disabled'),
      null,
      'Display works once a wallpaper is chosen'
    );
    await page.click('#displayPropertiesOkBtn');
    await page.waitForSelector('#displayProperties:not(.active)', { state: 'attached' });
    await assertWallpaper(page, 'center', nightSky, 'OK');
    await assertGridPattern(page, 'Center leaves the pattern round the picture');
    await assertLabelReadable(page, 'Center');

    await openDisplayProperties(page);
    assert.equal(
      await selectedWallpaper(page),
      'Night Sky',
      'The sheet opens on the desktop choice'
    );
    await chooseDisplay(page, 'Tile');
    assert.equal(
      await page.isDisabled('#displayPatternBtn'),
      true,
      'Pattern... is greyed while a tiled wallpaper covers the screen'
    );
    await page.click('#displayPropertiesApplyBtn');
    // Cancel after Apply keeps what Apply put on the desktop, as in 98.
    await closeSheet(page, '#displayPropertiesCancelBtn');
    await assertWallpaper(page, 'tile', nightSky, 'Tile');
    await assertLabelReadable(page, 'Tile');

    // Keys: Down in the Display list picks the option after Tile.
    await openDisplayProperties(page);
    await page.focus('#displayWallpaperMode');
    await page.keyboard.press('ArrowDown');
    assert.equal(await page.textContent('#displayWallpaperMode'), 'Stretch', 'Down picks Stretch');
    await closeSheet(page, '#displayPropertiesOkBtn');
    await assertWallpaper(page, 'stretch', nightSky, 'Stretch');
    await assertFolderLabelPlain(page, 'Stretch');

    // Cancel drops a change: the desktop keeps the stretched Night Sky.
    await openDisplayProperties(page);
    await chooseWallpaper(page, '(None)');
    assert.equal(await applyDisabled(page), false, 'A change enables Apply');
    assert(!(await previewColours(page)).has(nightSky[0][0]), 'The preview drops the wallpaper');
    await closeSheet(page, '#displayPropertiesCancelBtn');
    await assertWallpaper(page, 'stretch', nightSky, 'Cancel');

    // The applied choice survives a reload.
    await waitForBoot(page, baseUrl);
    await assertWallpaper(page, 'stretch', nightSky, 'After a reload');
    await openDisplayProperties(page);
    assert.equal(await selectedWallpaper(page), 'Night Sky', 'The sheet keeps the choice');
    assert.equal(await page.textContent('#displayWallpaperMode'), 'Stretch');
    await chooseWallpaper(page, '(None)');
    await closeSheet(page, '#displayPropertiesOkBtn');
    await waitForBoot(page, baseUrl);
    await assertGridPattern(page, 'The pattern after a reload');

    // A rendered wallpaper: choosing it from Center switches Display to
    // Stretch, and it fills the screen at its own resolution.
    const blueHour = await imagePixelRows(page, 'wallpapers/blue-hour.png');
    assert.deepEqual([blueHour[0].length, blueHour.length], [1024, 768], 'Blue Hour is 1024x768');
    await openDisplayProperties(page);
    await chooseWallpaper(page, 'Night Sky');
    await chooseDisplay(page, 'Center');
    await chooseWallpaper(page, 'Blue Hour');
    assert.equal(await page.textContent('#displayWallpaperMode'), 'Stretch', 'Blue Hour stretches');
    assert((await previewColours(page)).size > 20, 'The preview shows the picture');
    await closeSheet(page, '#displayPropertiesOkBtn');
    await assertFills(page, blueHour, 'Blue Hour');
    await assertLabelReadable(page, 'Blue Hour');
    await waitForBoot(page, baseUrl);
    await assertFills(page, blueHour, 'Blue Hour after a reload');

    console.log(
      'Desktop background: pattern, Center, Tile, Stretch, Cancel, reload and a rendered wallpaper passed'
    );
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
