/**
 * Playwright test for the Windows 98 tooltip on shell buttons.
 *
 * Quick Launch, task, caption and file-dialog Up and New Folder buttons show
 * the shell tooltip, the same box as the clock: info-window colours and a
 * black border, after the show delay, with no native `title` on the button.
 * One tooltip shows at a time, and a press or a key hides it.
 */

const path = require('path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { createAssertTracker, waitForBoot } = require('./helpers/test-harness');

const WINDOES_DIR = path.resolve(__dirname, '..', 'windoes');

const tracker = createAssertTracker();
const { assert } = tracker;

const LONG_PAINT_TITLE = 'a picture with a very long file name that runs on and on.png - Paint';

/** Every shell tooltip on the page, with its text, colours and whether it fits. */
function tooltips(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll('[role="tooltip"]')].map((tip) => {
      const style = getComputedStyle(tip);
      const box = tip.getBoundingClientRect();
      return {
        text: tip.textContent,
        background: style.backgroundColor,
        border: `${style.borderTopWidth} ${style.borderTopStyle} ${style.borderTopColor}`,
        whole:
          tip.scrollWidth <= tip.clientWidth &&
          box.left >= 0 &&
          box.right <= window.innerWidth &&
          box.top >= 0 &&
          box.bottom <= window.innerHeight,
      };
    })
  );
}

/** The pointer leaves every button, so no tooltip is pending. */
async function rest(page) {
  await page.mouse.move(400, 200);
  await page.waitForFunction(() => !document.querySelector('[role="tooltip"]'));
}

async function hover(page, selector) {
  const box = await page.locator(selector).boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
}

/** Points at `selector` and checks the tooltip it shows. */
async function assertTooltip(page, selector, text, name) {
  await rest(page);
  const nativeTitle = await page.locator(selector).getAttribute('title');
  assert(nativeTitle === null, `${name}: the button has no native title`);

  await hover(page, selector);
  await page.waitForTimeout(150);
  assert((await tooltips(page)).length === 0, `${name}: no tooltip before the show delay`);

  await page.waitForSelector('[role="tooltip"]', { timeout: 2000 }).catch(() => {});
  const shown = await tooltips(page);
  assert(shown.length === 1, `${name}: one tooltip shows after the delay (got ${shown.length})`);
  const tip = shown[0];
  if (!tip) return;
  assert(tip.text === text, `${name}: the tooltip reads "${text}" (got "${tip.text}")`);
  assert(tip.background === 'rgb(255, 255, 225)', `${name}: info-window background`);
  assert(tip.border === '1px solid rgb(0, 0, 0)', `${name}: black 1px border`);
  assert(tip.whole, `${name}: the whole tooltip is on screen`);
}

async function runTests() {
  const { server, baseUrl } = await startStaticServer(WINDOES_DIR);
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });

  try {
    await waitForBoot(page, baseUrl);

    console.log('\nTest 1: Quick Launch buttons');
    await assertTooltip(page, '#qlIE', 'Launch Internet Explorer', 'Quick Launch IE');
    await assertTooltip(page, '.ql-desktop', 'Show Desktop', 'Show Desktop');

    console.log('\nTest 2: a long task button title shows whole');
    await page.evaluate(() => WindoesApp.open.paint());
    const paintFrame = await (await page.waitForSelector('#paintFrame')).contentFrame();
    await paintFrame.waitForLoadState('load');
    await paintFrame.evaluate(
      (title) => window.parent.postMessage({ type: 'paint-title', title }, '*'),
      LONG_PAINT_TITLE
    );
    await page.waitForFunction(
      (title) => WindoesApp.state.get().paint.title === title,
      LONG_PAINT_TITLE
    );
    await assertTooltip(page, '#paintTaskBtn', LONG_PAINT_TITLE, 'Paint task button');

    console.log('\nTest 3: caption buttons');
    await page.evaluate(() => WindoesApp.open.notepad());
    await page.waitForSelector('#notepadWindow:not(.hidden)');
    const [minimize, maximize, close] = [0, 1, 2].map(
      (n) => `#notepadWindow .window-controls .ctrl-btn >> nth=${n}`
    );
    await assertTooltip(page, minimize, 'Minimize', 'Minimize');
    await assertTooltip(page, maximize, 'Maximize', 'Maximize');
    await assertTooltip(page, close, 'Close', 'Close');
    await page.click(maximize);
    await assertTooltip(page, maximize, 'Restore', 'Restore');
    await page.click(maximize);

    console.log('\nTest 4: one tooltip at a time');
    await rest(page);
    await hover(page, '#qlIE');
    await page.waitForSelector('[role="tooltip"]');
    await hover(page, '.ql-desktop');
    await page.waitForTimeout(800);
    const one = await tooltips(page);
    assert(
      one.length === 1 && one[0].text === 'Show Desktop',
      `only the Show Desktop tooltip shows after moving on (got ${JSON.stringify(one)})`
    );

    console.log('\nTest 5: a press or a key hides the tooltip');
    await rest(page);
    await hover(page, '#paintTaskBtn');
    await page.waitForSelector('[role="tooltip"]');
    await page.mouse.down();
    assert((await tooltips(page)).length === 0, 'pressing the button hides the tooltip');
    await page.mouse.up();
    await page.waitForTimeout(800);
    assert((await tooltips(page)).length === 0, 'the tooltip stays hidden after the click');

    await rest(page);
    await hover(page, '#qlIE');
    await page.waitForSelector('[role="tooltip"]');
    await page.keyboard.press('Shift');
    assert((await tooltips(page)).length === 0, 'a key hides the tooltip');

    console.log('\nTest 6: file dialog Up One Level and Create New Folder');
    await page.evaluate(async () => {
      const { VirtualFS } = await import('./virtual-fs.js');
      const fs = new VirtualFS();
      await fs.init();
      for (const dir of ['/C:', '/C:/My Documents']) {
        if (!(await fs.exists(dir))) await fs.mkdir(dir);
      }
      WindoesApp.fileChooser.open({ mode: 'save', startPath: '/C:/My Documents/tip.txt' });
    });
    await page.waitForSelector('#fileChooserUpBtn:not([disabled])');
    await assertTooltip(page, '#fileChooserUpBtn', 'Up One Level', 'Up One Level');
    await assertTooltip(page, '#fileChooserNewFolderBtn', 'Create New Folder', 'New Folder');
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
