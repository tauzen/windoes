// Every window opens wholly on screen above the taskbar. At each screen size,
// each shell window and embedded app opens with no part of its frame past the
// right or bottom edge of the work area, so its close button is whole and can
// be clicked. Embedded apps that report their size are checked after the
// frame fits them.
//
// A window fits by shrinking before it moves: on the desktop layout, a window
// whose preferred box starts right of the first column of desktop icons stays
// right of it when it can shrink to fit there. An embedded app shows its
// content at its preferred size wherever the work area is large enough: it
// moves rather than shrinks.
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

// Window id, the `WindoesApp.open` call that opens it, and whether it embeds
// an app whose content has a fixed size.
const WINDOWS = [
  { id: 'myComputer', open: () => window.WindoesApp.open.myComputer() },
  { id: 'ie', open: () => window.WindoesApp.open.internetExplorer() },
  { id: 'recycleBin', open: () => window.WindoesApp.open.recycleBin() },
  { id: 'notepad', open: () => window.WindoesApp.open.notepad() },
  { id: 'app', open: () => window.WindoesApp.open.app('asciiRunner'), embedded: true },
  { id: 'winamp', open: () => window.WindoesApp.open.winamp(), embedded: true },
  { id: 'minesweeper', open: () => window.WindoesApp.open.minesweeper(), embedded: true },
  { id: 'solitaire', open: () => window.WindoesApp.open.solitaire(), embedded: true },
  { id: 'minecraft', open: () => window.WindoesApp.open.minecraft(), embedded: true },
  { id: 'paint', open: () => window.WindoesApp.open.paint(), embedded: true },
  { id: 'virtualboks', open: () => window.WindoesApp.open.virtualboks(), embedded: true },
];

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
function placementFaults(win, box, screen) {
  const faults = [];
  if (box.left < 0) faults.push(`${-box.left} px past the left edge`);
  if (box.top < 0) faults.push(`${-box.top} px past the top edge`);
  if (box.right > box.workRight) faults.push(`${box.right - box.workRight} px past the right edge`);
  if (box.bottom > box.workBottom) {
    faults.push(`${box.bottom - box.workBottom} px under the taskbar`);
  }

  if (win.embedded) {
    const width = Math.min(box.preferred.width, box.workRight);
    const height = Math.min(box.preferred.height, box.workBottom);
    if (Math.abs(box.width - width) > 0.5 || Math.abs(box.height - height) > 0.5) {
      faults.push(`clipped to ${box.width}x${box.height}, wants ${width}x${height}`);
    }
  }

  if (screen.width > TOUCH_MAX_WIDTH) {
    const narrowest = win.embedded ? box.preferred.width : box.minWidth;
    const fitsBeside = narrowest <= box.workRight - box.columnRight;
    const prefersBeside = box.preferred.left >= box.columnRight;
    if (prefersBeside && fitsBeside && box.left < box.columnRight) {
      faults.push(
        `covers the icon column (left ${box.left}, column ends at ${box.columnRight}, preferred left ${box.preferred.left})`
      );
    }
  }
  return faults;
}

async function run() {
  const { server, baseUrl } = await startStaticServer(path.resolve(__dirname, '..', 'windoes'));
  const browser = await launchBrowser();
  const failures = [];
  try {
    for (const screen of SCREENS) {
      const page = await browser.newPage({ viewport: screen, deviceScaleFactor: 1 });
      await waitForBoot(page, baseUrl);
      for (const win of WINDOWS) {
        await page.evaluate(win.open);
        const box = await settledBox(page, win.id);
        const faults = placementFaults(win, box, screen);
        if (faults.length) {
          failures.push(`${win.id} at ${screen.width}x${screen.height}: ${faults.join(', ')}`);
        }
        await page.evaluate((id) => window.WindoesApp.WindowManager.close(id), win.id);
      }
      await page.close();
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
