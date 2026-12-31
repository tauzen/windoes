// Every dialog fits a screen shorter or narrower than it, whatever the layout.
// On short landscape screens on both sides of the touch layout's 700 px limit
// and on a narrow portrait phone screen, the Display Properties sheet, the
// Run dialog and the file dialog keep the close button and OK whole on
// screen, and the part between the title bar and the buttons scrolls to
// every control while the close button stays in view.
// On the desktop layout Run opens in the bottom-left corner above the Start
// button, as in 98, and the other dialogs stay centred; on the touch layout
// Run is centred too.
const assert = require('node:assert/strict');
const path = require('node:path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { waitForBoot } = require('./helpers/test-harness');

const SCREENS = [
  { width: 568, height: 320 },
  { width: 320, height: 568 },
  { width: 844, height: 390 },
  { width: 800, height: 400 },
];

const DIALOGS = [
  {
    name: 'Display Properties',
    id: 'displayProperties',
    closeId: 'displayPropertiesCloseBtn',
    okId: 'displayPropertiesOkBtn',
    open: (page) =>
      page.evaluate(() => window.WindoesApp.state.dispatch({ type: 'DISPLAY_PROPERTIES_OPEN' })),
  },
  {
    name: 'Run',
    id: 'runDialog',
    closeId: 'runCloseBtn',
    okId: 'runOkBtn',
    open: (page) =>
      page.evaluate(() => window.WindoesApp.state.dispatch({ type: 'RUN_DIALOG_OPEN' })),
  },
  {
    name: 'File',
    id: 'fileChooserDialog',
    closeId: 'fileChooserCloseBtn',
    okId: 'fileChooserConfirmBtn',
    // `open` resolves when the dialog closes, so do not wait for it.
    open: (page) =>
      page.evaluate(() => {
        window.WindoesApp.fileChooser.open({
          mode: 'open',
          startPath: '/C:',
          allowCreateFolder: true,
        });
      }),
  },
];

/** Whether the element with `id` is whole on screen and nothing covers its centre. */
async function onScreen(page, id) {
  return page.evaluate((id) => {
    const element = document.getElementById(id);
    const rect = element.getBoundingClientRect();
    const whole =
      rect.width > 0 &&
      rect.left >= 0 &&
      rect.top >= 0 &&
      rect.right <= window.innerWidth &&
      rect.bottom <= window.innerHeight;
    const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    return whole && element.contains(hit);
  }, id);
}

/** Give every visible control in the dialog an id, and return the ids. */
async function controlIds(page, dialogId) {
  return page.evaluate((dialogId) => {
    const controls = document
      .getElementById(dialogId)
      .querySelectorAll('.dialog-box button, .dialog-box input, .dialog-box [tabindex="0"]');
    return [...controls]
      .filter((control) => control.checkVisibility())
      .map((control, index) => {
        control.id ||= `fit-test-control-${index}`;
        return control.id;
      });
  }, dialogId);
}

async function assertFits(page, dialog, screen) {
  const where = `${dialog.name} at ${screen.width}x${screen.height}`;
  assert(await onScreen(page, dialog.closeId), `${where}: the close button is on screen`);
  assert(await onScreen(page, dialog.okId), `${where}: OK is on screen`);

  for (const id of await controlIds(page, dialog.id)) {
    await page.evaluate((id) => {
      document.getElementById(id).scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }, id);
    assert(await onScreen(page, id), `${where}: scrolling brings #${id} on screen`);
    assert(
      await onScreen(page, dialog.closeId),
      `${where}: the close button stays on screen with #${id} in view`
    );
  }
}

/** The dialog box's edges, the screen size and the taskbar's top edge. */
async function placement(page, id) {
  return page.evaluate((id) => {
    const box = document.querySelector(`#${id} .dialog-box`).getBoundingClientRect();
    return {
      left: box.left,
      right: box.right,
      top: box.top,
      bottom: box.bottom,
      width: window.innerWidth,
      height: window.innerHeight,
      taskbarTop: document.querySelector('.taskbar').getBoundingClientRect().top,
    };
  }, id);
}

function assertCentred(box, where) {
  assert(box.left >= 0 && box.top >= 0, `${where}: the box is whole on screen`);
  assert(
    box.right <= box.width && box.bottom <= box.height,
    `${where}: the box is whole on screen`
  );
  assert(Math.abs(box.left - (box.width - box.right)) <= 1, `${where}: centred across`);
  assert(Math.abs(box.top - (box.height - box.bottom)) <= 1, `${where}: centred down`);
}

const PLACED = [
  {
    name: 'Run',
    id: 'runDialog',
    closeId: 'runCloseBtn',
    open: { type: 'RUN_DIALOG_OPEN' },
    corner: true,
  },
  {
    name: 'Shut Down',
    id: 'shutdownDialog',
    closeId: 'shutdownCloseBtn',
    open: { type: 'SHUTDOWN_DIALOG_OPEN' },
  },
  {
    name: 'Message box',
    id: 'messageBox',
    closeId: 'messageBoxCloseBtn',
    open: { type: 'MESSAGE_BOX_SHOW', title: 'Test', text: 'A message.', icon: 'info' },
  },
];

async function assertPlacement(browser, baseUrl) {
  const screens = [
    { width: 800, height: 600, touch: false },
    { width: 320, height: 568, touch: true },
    { width: 568, height: 320, touch: true },
  ];
  for (const screen of screens) {
    const page = await browser.newPage({ viewport: screen, deviceScaleFactor: 1 });
    await waitForBoot(page, baseUrl);
    for (const dialog of PLACED) {
      if (screen.touch && !dialog.corner) continue;
      const where = `${dialog.name} at ${screen.width}x${screen.height}`;
      await page.evaluate((action) => window.WindoesApp.state.dispatch(action), dialog.open);
      await page.waitForSelector(`#${dialog.id}.active`);
      const box = await placement(page, dialog.id);
      if (dialog.corner && !screen.touch) {
        assert.equal(box.left, 0, `${where}: the left edge is at the screen's left edge`);
        assert.equal(box.bottom, box.taskbarTop, `${where}: the bottom edge touches the taskbar`);
      } else {
        assertCentred(box, where);
      }
      await page.click(`#${dialog.closeId}`);
      await page.waitForSelector(`#${dialog.id}.active`, { state: 'detached' });
    }
    await page.close();
  }
}

async function run() {
  const { server, baseUrl } = await startStaticServer(path.resolve(__dirname, '..', 'windoes'));
  const browser = await launchBrowser();
  try {
    for (const screen of SCREENS) {
      const page = await browser.newPage({ viewport: screen, deviceScaleFactor: 1 });
      await waitForBoot(page, baseUrl);
      for (const dialog of DIALOGS) {
        await dialog.open(page);
        await page.waitForSelector(`#${dialog.id}.active`);
        if (dialog.id === 'displayProperties') {
          // Every page of the sheet, reached by its tab.
          const tabs = await page.$$eval('#displayProperties [role="tab"]', (all) =>
            all.map((tab) => tab.id)
          );
          for (const tab of tabs) {
            await page.evaluate((tab) => {
              document.getElementById(tab).scrollIntoView({ block: 'nearest', inline: 'nearest' });
            }, tab);
            await page.click(`#${tab}`);
            await assertFits(page, dialog, screen);
          }
        } else {
          await assertFits(page, dialog, screen);
        }
        await page.click(`#${dialog.closeId}`);
        await page.waitForSelector(`#${dialog.id}.active`, { state: 'detached' });
      }
      await page.close();
    }
    await assertPlacement(browser, baseUrl);
    console.log('Dialogs fit short and narrow screens: close, OK and every control reachable');
    console.log('Run opens bottom left above Start on the desktop, centred on touch');
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
