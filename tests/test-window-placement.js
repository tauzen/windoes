// Every window opens wholly on screen above the taskbar. At each screen size,
// each shell window and embedded app opens with no part of its frame past the
// right or bottom edge of the work area, so its close button is whole and can
// be clicked. Embedded apps that report their size are checked after the
// frame fits them.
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

// Window id and the `WindoesApp.open` call that opens it.
const WINDOWS = [
  { id: 'myComputer', open: () => window.WindoesApp.open.myComputer() },
  { id: 'ie', open: () => window.WindoesApp.open.internetExplorer() },
  { id: 'recycleBin', open: () => window.WindoesApp.open.recycleBin() },
  { id: 'notepad', open: () => window.WindoesApp.open.notepad() },
  { id: 'app', open: () => window.WindoesApp.open.app('asciiRunner') },
  { id: 'winamp', open: () => window.WindoesApp.open.winamp() },
  { id: 'minesweeper', open: () => window.WindoesApp.open.minesweeper() },
  { id: 'solitaire', open: () => window.WindoesApp.open.solitaire() },
  { id: 'minecraft', open: () => window.WindoesApp.open.minecraft() },
  { id: 'paint', open: () => window.WindoesApp.open.paint() },
  { id: 'virtualboks', open: () => window.WindoesApp.open.virtualboks() },
];

/** The window's box once it stops changing, and the work area's box. */
async function settledBox(page, id) {
  await page.waitForFunction((id) => {
    const el = window.WindoesApp.WindowManager.get(id).el;
    return el.checkVisibility() && el.getBoundingClientRect().width > 0;
  }, id);
  let last = '';
  for (let tries = 0; tries < 40; tries++) {
    const box = await page.evaluate((id) => {
      const rect = window.WindoesApp.WindowManager.get(id).el.getBoundingClientRect();
      const taskbar = document.querySelector('.taskbar').getBoundingClientRect();
      return {
        left: rect.left,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
        workRight: document.documentElement.clientWidth,
        workBottom: taskbar.top,
      };
    }, id);
    const key = JSON.stringify(box);
    if (key === last) return box;
    last = key;
    await page.waitForTimeout(250);
  }
  throw new Error(`The ${id} window box did not settle`);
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
        const where = `${win.id} at ${screen.width}x${screen.height}`;
        const past = [];
        if (box.left < 0) past.push(`${-box.left} px past the left edge`);
        if (box.top < 0) past.push(`${-box.top} px past the top edge`);
        if (box.right > box.workRight)
          past.push(`${box.right - box.workRight} px past the right edge`);
        if (box.bottom > box.workBottom)
          past.push(`${box.bottom - box.workBottom} px under the taskbar`);
        if (past.length) failures.push(`${where}: ${past.join(', ')}`);
        await page.evaluate((id) => window.WindoesApp.WindowManager.close(id), win.id);
      }
      await page.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
  assert.deepEqual(failures, [], `Windows open off screen:\n${failures.join('\n')}`);
  console.log('Every window opens wholly on screen above the taskbar at every screen size');
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
