/**
 * Task buttons share the taskbar at one width, as in Windows 98: 154 px each
 * while they fit, then an equal share of the task area. No button reaches
 * under the tray, and a long label ends in a CSS ellipsis with the full title
 * in its tooltip. Checked at 800x600 and in the touch layout at 600x800.
 */
const assert = require('node:assert/strict');
const path = require('node:path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { waitForBoot } = require('./helpers/test-harness');

const APPS = [
  'internetExplorer',
  'notepad',
  'minesweeper',
  'solitaire',
  'myComputer',
  'recycleBin',
  'paint',
  'winamp',
];
const WIN98_WIDTH = 154;

function measure(page) {
  return page.evaluate(() => {
    const buttons = [...document.querySelectorAll('.task-area .task-button')].filter(
      (button) => button.offsetParent
    );
    return {
      trayLeft: document.querySelector('.tray').getBoundingClientRect().left,
      buttons: buttons.map((button) => {
        const rect = button.getBoundingClientRect();
        return { label: button.textContent, width: rect.width, right: rect.right };
      }),
    };
  });
}

async function checkViewport(browser, baseUrl, viewport) {
  const page = await browser.newPage({ viewport });
  const where = `${viewport.width}x${viewport.height}`;
  try {
    await waitForBoot(page, baseUrl);
    for (const [index, app] of APPS.entries()) {
      await page.evaluate((name) => window.WindoesApp.open[name](), app);
      await page.waitForFunction(
        (count) =>
          [...document.querySelectorAll('.task-area .task-button')].filter((b) => b.offsetParent)
            .length === count,
        index + 1
      );
      const { trayLeft, buttons } = await measure(page);
      const widths = buttons.map((b) => b.width);
      const spread = Math.max(...widths) - Math.min(...widths);
      assert.ok(spread <= 1, `${where}, ${buttons.length} windows: widths ${widths.join(', ')}`);
      for (const button of buttons) {
        assert.ok(
          button.right <= trayLeft,
          `${where}: "${button.label}" ends at ${button.right}, under the tray at ${trayLeft}`
        );
      }
      if (buttons.length === 2) {
        assert.ok(
          Math.abs(widths[0] - WIN98_WIDTH) < 0.5,
          `${where}: two buttons are ${widths.join(', ')} px, not ${WIN98_WIDTH}`
        );
      }
    }

    const label = await page.locator('#taskButton > :not(.task-icon)').evaluate((el) => ({
      clipped: el.scrollWidth > el.clientWidth,
      overflow: getComputedStyle(el).textOverflow,
      text: el.textContent,
      tooltip: el.querySelector('[title]')?.title,
    }));
    const title = await page.evaluate(() => window.WindoesApp.state.get().browser.title);
    assert.ok(label.clipped, `${where}: the Internet Explorer label is not clipped`);
    assert.equal(label.overflow, 'ellipsis');
    assert.equal(label.text, title);
    assert.equal(label.tooltip, title);
    if (process.env.TASK_WIDTH_EVIDENCE) {
      await page.locator('.taskbar').screenshot({
        path: process.env.TASK_WIDTH_EVIDENCE.replace('.png', `-${where}.png`),
      });
    }
  } finally {
    await page.close();
  }
}

async function run() {
  const { server, baseUrl } = await startStaticServer(path.resolve(__dirname, '..', 'windoes'));
  const browser = await launchBrowser();
  try {
    await checkViewport(browser, baseUrl, { width: 800, height: 600 });
    await checkViewport(browser, baseUrl, { width: 600, height: 800 });
    console.log('PASS: task buttons share the taskbar at one width');
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
