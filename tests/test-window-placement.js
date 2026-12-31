// Every window opens wholly on screen above the taskbar. At each screen size,
// each shell window and embedded app opens with no part of its frame past the
// right or bottom edge of the work area, so its close button is whole and can
// be clicked.
//
// A window fits by shrinking before it moves: on the desktop layout, a window
// whose preferred box starts right of the first column of desktop icons stays
// right of it when it can shrink to fit there. An app that reports a fixed
// size (Winamp, Minesweeper, Solitaire) moves rather than shrinks: it is
// checked after a fresh size report, and its frame shows the reported size
// wherever the work area is large enough. Apps that fill their frame (ASCII
// Runner, Minecraft, Paint, VirtualBoks) shrink like shell windows, and a
// narrow launch does not shrink a later launch on a wider screen. On the
// touch layout every window moves before it shrinks, so it takes the whole
// screen width when its preferred box does not fit.
const assert = require('node:assert/strict');
const path = require('node:path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { waitForBoot } = require('./helpers/test-harness');

const SCREENS = [
  { width: 320, height: 568 },
  { width: 568, height: 320 },
  { width: 700, height: 500 },
  { width: 760, height: 500 },
  { width: 800, height: 600 },
  { width: 844, height: 390 },
  { width: 919, height: 600 },
];

// The touch layout starts at this width and below; it wraps the desktop
// icons into rows, so it has no icon column.
const TOUCH_MAX_WIDTH = 700;

// Window id, the `WindoesApp.open` call that opens it, and, for an app that
// reports a fixed size, the app name in its `<name>-resize` message.
const WINDOWS = [
  { id: 'myComputer', open: () => window.WindoesApp.open.myComputer() },
  { id: 'ie', open: () => window.WindoesApp.open.internetExplorer() },
  { id: 'recycleBin', open: () => window.WindoesApp.open.recycleBin() },
  { id: 'notepad', open: () => window.WindoesApp.open.notepad() },
  { id: 'app', open: () => window.WindoesApp.open.app('asciiRunner') },
  { id: 'winamp', open: () => window.WindoesApp.open.winamp(), reports: 'winamp' },
  { id: 'minesweeper', open: () => window.WindoesApp.open.minesweeper(), reports: 'minesweeper' },
  { id: 'solitaire', open: () => window.WindoesApp.open.solitaire(), reports: 'solitaire' },
  { id: 'minecraft', open: () => window.WindoesApp.open.minecraft() },
  { id: 'paint', open: () => window.WindoesApp.open.paint() },
  { id: 'virtualboks', open: () => window.WindoesApp.open.virtualboks() },
];

/** Count and last size of each app's `<name>-resize` reports, kept on the page. */
function recordSizeReports() {
  window.__sizeReports = {};
  window.addEventListener('message', (e) => {
    const match = /^(\w+)-resize$/.exec(e.data?.type || '');
    if (!match) return;
    const last = window.__sizeReports[match[1]];
    window.__sizeReports[match[1]] = {
      count: (last?.count || 0) + 1,
      width: e.data.width,
      height: e.data.height,
    };
  });
}

/** Opens the window; for a reporting app, waits for a size report sent after it opened. */
async function openWindow(page, win) {
  const before = await page.evaluate((name) => window.__sizeReports[name]?.count || 0, win.reports);
  await page.evaluate(win.open);
  if (!win.reports) return null;
  await page.waitForFunction(
    ({ name, before }) => (window.__sizeReports[name]?.count || 0) > before,
    { name: win.reports, before }
  );
  return page.evaluate((name) => window.__sizeReports[name], win.reports);
}

/**
 * The window's box once it stops changing, its preferred box and minimum
 * width in px, the work area, and the right edge of the first icon column.
 */
async function settledBox(page, id) {
  await page.waitForFunction((id) => {
    const el = window.WindoesApp.WindowManager.get(id).el;
    return el.checkVisibility() && el.getBoundingClientRect().width > 0;
  }, id);
  let last = '';
  for (let tries = 0; tries < 40; tries++) {
    const box = await page.evaluate((id) => {
      const el = window.WindoesApp.WindowManager.get(id).el;
      const style = getComputedStyle(el);
      // A preferred-box variable may hold vw units; resolve it on a probe.
      const px = (name) => {
        const probe = document.createElement('div');
        probe.style.position = 'absolute';
        probe.style.width = `calc(${style.getPropertyValue(name)})`;
        document.body.append(probe);
        const value = probe.getBoundingClientRect().width;
        probe.remove();
        return value;
      };
      const rect = el.getBoundingClientRect();
      const frame = document.getElementById(`${id}Frame`)?.getBoundingClientRect();
      const taskbar = document.querySelector('.taskbar').getBoundingClientRect();
      const icons = [...document.querySelectorAll('#theDesktop .icon')].map((icon) =>
        icon.getBoundingClientRect()
      );
      const columnLeft = Math.min(...icons.map((icon) => icon.left));
      return {
        left: rect.left,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
        width: rect.width,
        height: rect.height,
        frame: frame && { width: frame.width, height: frame.height },
        preferred: {
          left: px('--window-left'),
          width: px('--window-width'),
          height: px('--window-height'),
        },
        minWidth: parseFloat(style.minWidth) || 0,
        workRight: document.documentElement.clientWidth,
        workBottom: taskbar.top,
        columnRight: Math.max(
          ...icons.filter((icon) => icon.left === columnLeft).map((icon) => icon.right)
        ),
      };
    }, id);
    const key = JSON.stringify(box);
    if (key === last) return box;
    last = key;
    await page.waitForTimeout(250);
  }
  throw new Error(`The ${id} window box did not settle`);
}

/** Every way the window's box breaks the placement rule, as text. */
function placementFaults(box, screen, report) {
  const faults = [];
  if (box.left < 0) faults.push(`${-box.left} px past the left edge`);
  if (box.top < 0) faults.push(`${-box.top} px past the top edge`);
  if (box.right > box.workRight) faults.push(`${box.right - box.workRight} px past the right edge`);
  if (box.bottom > box.workBottom) {
    faults.push(`${box.bottom - box.workBottom} px under the taskbar`);
  }

  // A reporting app keeps its reported frame on each axis where the window
  // is not capped to the work area.
  if (report) {
    const cappedX = box.width >= box.workRight - 0.5;
    const cappedY = box.height >= box.workBottom - 0.5;
    if (
      (!cappedX && Math.abs(box.frame.width - report.width) > 0.5) ||
      (!cappedY && Math.abs(box.frame.height - report.height) > 0.5)
    ) {
      faults.push(
        `frame ${box.frame.width}x${box.frame.height}, reported ${report.width}x${report.height}`
      );
    }
  }

  if (screen.width > TOUCH_MAX_WIDTH) {
    const narrowest = report ? box.preferred.width : box.minWidth;
    const fitsBeside = narrowest <= box.workRight - box.columnRight;
    const prefersBeside = box.preferred.left >= box.columnRight;
    if (prefersBeside && fitsBeside && box.left < box.columnRight) {
      faults.push(
        `covers the icon column (left ${box.left}, column ends at ${box.columnRight}, preferred left ${box.preferred.left})`
      );
    }
  } else {
    // On the touch layout a window moves before it shrinks: it is as wide as
    // its preferred box or the whole work area, whichever is narrower.
    const wanted = Math.min(box.preferred.width, box.workRight);
    if (box.width < wanted - 0.5) {
      faults.push(`${box.width} px wide, ${wanted} px fit (preferred ${box.preferred.width})`);
    }
  }
  return faults;
}

/**
 * Paint opened and closed on a narrow screen, then reopened after the screen
 * widens: its frame width on the wide screen.
 */
async function paintWidthAfterNarrowLaunch(browser, baseUrl, narrow, wide) {
  const page = await browser.newPage({ viewport: narrow, deviceScaleFactor: 1 });
  try {
    await page.addInitScript(recordSizeReports);
    await waitForBoot(page, baseUrl);
    await page.evaluate(() => window.WindoesApp.open.paint());
    await settledBox(page, 'paint');
    await page.evaluate(() => window.WindoesApp.WindowManager.close('paint'));
    await page.setViewportSize(wide);
    await page.evaluate(() => window.WindoesApp.open.paint());
    return (await settledBox(page, 'paint')).width;
  } finally {
    await page.close();
  }
}

async function run() {
  const { server, baseUrl } = await startStaticServer(path.resolve(__dirname, '..', 'windoes'));
  const browser = await launchBrowser();
  const failures = [];
  const wide = { width: 800, height: 600 };
  let freshPaintWidth;
  try {
    for (const screen of SCREENS) {
      const page = await browser.newPage({ viewport: screen, deviceScaleFactor: 1 });
      await page.addInitScript(recordSizeReports);
      await waitForBoot(page, baseUrl);
      for (const win of WINDOWS) {
        const report = await openWindow(page, win);
        const box = await settledBox(page, win.id);
        const faults = placementFaults(box, screen, report);
        if (faults.length) {
          failures.push(`${win.id} at ${screen.width}x${screen.height}: ${faults.join(', ')}`);
        }
        if (win.id === 'paint' && screen.width === wide.width && screen.height === wide.height) {
          freshPaintWidth = box.width;
        }
        await page.evaluate((id) => window.WindoesApp.WindowManager.close(id), win.id);
      }
      await page.close();
    }
    const reopenedWidth = await paintWidthAfterNarrowLaunch(browser, baseUrl, SCREENS[0], wide);
    if (reopenedWidth !== freshPaintWidth) {
      failures.push(
        `paint reopened at ${wide.width}x${wide.height} after a ${SCREENS[0].width}x${SCREENS[0].height} launch: ${reopenedWidth} px wide, a fresh launch is ${freshPaintWidth} px`
      );
    }
  } finally {
    await browser.close();
    server.close();
  }
  assert.deepEqual(failures, [], `Windows open out of place:\n${failures.join('\n')}`);
  console.log(
    'Every window opens wholly on screen above the taskbar, beside the icons when it fits'
  );
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
