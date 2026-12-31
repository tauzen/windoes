// File > Page Setup and File > Print in Notepad and Internet Explorer are
// enabled, as in Windows 98. Windoes has no printers, so each one, and
// Ctrl+P in Notepad and Internet Explorer, shows a warning message box titled
// with the app's name that says no printer is installed. OK and Escape close
// it.

const assert = require('node:assert/strict');
const path = require('node:path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { waitForBoot } = require('./helpers/test-harness');

async function messageBox(page) {
  await page.waitForSelector('#messageBox.active');
  return page.evaluate(() => ({
    title: document.getElementById('messageBoxTitle').textContent,
    text: document.getElementById('messageBoxText').textContent,
    icon: window.WindoesApp.state.get().messageBox.icon,
  }));
}

async function closedBy(page, how) {
  if (how === 'OK') await page.click('#messageBoxOkBtn');
  else await page.keyboard.press('Escape');
  await page.waitForFunction(() => !window.WindoesApp.state.get().messageBox.open);
}

async function checkFileItem(page, windowId, label, title, close) {
  await page.click(`#${windowId}FileMenu`);
  const item = page
    .locator(`#${windowId}FileMenuDropdown .context-menu-item`)
    .filter({ hasText: label });
  assert.equal(await item.getAttribute('aria-disabled'), null, `${title} ${label} is enabled`);
  await item.click();
  const box = await messageBox(page);
  assert.equal(box.title, title, `${title} ${label} message title`);
  assert.equal(box.icon, 'warning', `${title} ${label} message icon`);
  assert.equal(
    box.text,
    'No printer is installed, so Windoes cannot print.',
    `${title} ${label} message text`
  );
  await closedBy(page, close);
}

async function run() {
  const { server, baseUrl } = await startStaticServer(path.resolve(__dirname, '..', 'windoes'));
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  try {
    await waitForBoot(page, baseUrl);

    await page.evaluate(() => window.WindoesApp.open.notepad());
    await page.locator('#notepadWindow').waitFor({ state: 'visible' });
    await checkFileItem(page, 'notepadWindow', 'Page Setup...', 'Notepad', 'OK');
    await checkFileItem(page, 'notepadWindow', 'Print', 'Notepad', 'Escape');

    // A bubble-phase window listener runs after the shell's handlers, so it
    // sees whether the browser's own print dialog was stopped.
    await page.evaluate(() => {
      window.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
          window.ctrlPKeydown = { trusted: e.isTrusted, prevented: e.defaultPrevented };
        }
      });
    });
    await page.focus('#notepadText');
    await page.keyboard.press('Control+p');
    assert.equal((await messageBox(page)).title, 'Notepad', 'Ctrl+P in Notepad');
    assert.deepEqual(
      await page.evaluate(() => window.ctrlPKeydown),
      { trusted: true, prevented: true },
      'Ctrl+P in Notepad is a trusted key whose default is prevented'
    );
    await closedBy(page, 'OK');

    await page.evaluate(() => window.WindoesApp.open.internetExplorer());
    await page.locator('#ieWindow').waitFor({ state: 'visible' });
    await checkFileItem(page, 'ieWindow', 'Page Setup...', 'Internet Explorer', 'Escape');
    await checkFileItem(page, 'ieWindow', 'Print...', 'Internet Explorer', 'OK');

    await page.evaluate(() => {
      window.ctrlPKeydown = null;
    });
    await page.focus('#addressInput');
    await page.keyboard.press('Control+p');
    assert.equal((await messageBox(page)).title, 'Internet Explorer', 'Ctrl+P in IE');
    assert.deepEqual(
      await page.evaluate(() => window.ctrlPKeydown),
      { trusted: true, prevented: true },
      'Ctrl+P in IE is a trusted key whose default is prevented'
    );
    await closedBy(page, 'OK');

    console.log('PASS: Page Setup and Print show the no-printer message');
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
