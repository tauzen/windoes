/**
 * Playwright tests for file icons.
 *
 * An image file (.png, which Paint opens) shows the image document icon,
 * and a text file the text document icon: at 32 px in Explorer folders and
 * at 16 px in the file dialogs, each at its natural size. The image icon
 * draws in its own art colours only. Double-clicking the image still opens
 * it in Paint.
 *
 * FILE_ICONS_EVIDENCE=<path.png> also saves a 1x capture of the folder view.
 */

const path = require('path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { captureColours, createAssertTracker, waitForBoot } = require('./helpers/test-harness');

const WINDOES_DIR = path.resolve(__dirname, '..', 'windoes');

const tracker = createAssertTracker();
const { assert } = tracker;

const PNG_PATH = '/C:/My Documents/f094-picture.png';
const TXT_PATH = '/C:/My Documents/Hello.txt';

// The colours of windoes/icon-src/image-document.txt, and the white folder
// view behind its transparent pixels.
const IMAGE_ICON_COLOURS = [
  '000000',
  'c0c0c0',
  '808080',
  'ffffff',
  '00ffff',
  'ffff00',
  '00ff00',
  '008000',
];

/**
 * The icon file an element shows as its CSS background image, its natural
 * size, and the size it is drawn at.
 */
async function iconImage(page, selector) {
  return page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return { reason: 'element not found' };
    const style = window.getComputedStyle(el);
    const box = el.getBoundingClientRect();
    const match = style.backgroundImage.match(/url\("?([^"]*)"?\)/);
    if (!match) return { reason: `no image: ${style.backgroundImage}` };
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        const scale =
          style.backgroundSize === 'contain'
            ? Math.min(box.width / w, box.height / h)
            : style.backgroundSize === 'auto'
              ? 1
              : NaN;
        resolve({
          url: match[1].replace(/^.*\/icons\//, 'icons/'),
          natural: `${w}x${h}`,
          drawn: `${w * scale}x${h * scale}`,
        });
      };
      img.onerror = () => resolve({ reason: `failed to load: ${match[1]}` });
      img.src = match[1];
    });
  }, selector);
}

/** The element shows `icons/<file>` at its natural `size`. */
async function assertIcon(page, selector, file, size) {
  const r = await iconImage(page, selector);
  assert(
    r.url === `icons/${file}` && r.natural === `${size}x${size}` && r.drawn === r.natural,
    `${selector} shows ${file} at ${size}x${size} (${r.reason || `${r.url} ${r.natural} drawn ${r.drawn}`})`
  );
}

async function runTests() {
  const { server, baseUrl } = await startStaticServer(WINDOES_DIR);
  const browser = await launchBrowser();
  const ctx = await browser.newContext({
    viewport: { width: 800, height: 600 },
    deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();

  try {
    await waitForBoot(page, baseUrl);

    console.log('\nTest 1: My Computer shows the image icon for a .png at 32 px');
    const myComputer = '#myComputerWindow';
    await page.evaluate(() => WindoesApp.open.myComputer());
    await page.dblclick(`${myComputer} .folder-item:has-text("Local Disk (C:)")`);
    await page.waitForSelector(`${myComputer} .folder-item:has-text("My Documents")`);

    // A real 8x8 PNG, so Paint can load it. The shell has made My Documents.
    await page.evaluate(async (pngPath) => {
      const { VirtualFS } = await import('./virtual-fs.ts');
      const fs = new VirtualFS();
      await fs.init();
      const canvas = document.createElement('canvas');
      canvas.width = 8;
      canvas.height = 8;
      canvas.getContext('2d').fillRect(0, 0, 8, 8);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      await fs.writeFile(pngPath, blob);
    }, PNG_PATH);

    await page.dblclick(`${myComputer} .folder-item:has-text("My Documents")`);
    const pngIcon = `${myComputer} .folder-item[data-path="${PNG_PATH}"] .folder-item-icon`;
    const txtIcon = `${myComputer} .folder-item[data-path="${TXT_PATH}"] .folder-item-icon`;
    await page.waitForSelector(pngIcon);
    await assertIcon(page, pngIcon, 'image-document-32.png', 32);
    await assertIcon(page, txtIcon, 'text-document-32.png', 32);

    console.log('\nTest 2: The image icon draws in its art colours only');
    const box = await page.locator(pngIcon).boundingBox();
    const other = Object.keys(await captureColours(page, box)).filter(
      (c) => !IMAGE_ICON_COLOURS.includes(c)
    );
    assert(other.length === 0, `the .png icon uses its art colours only (others: ${other})`);
    if (process.env.FILE_ICONS_EVIDENCE) {
      const view = await page.locator(`${myComputer} .folder-view`).boundingBox();
      await page.screenshot({ path: process.env.FILE_ICONS_EVIDENCE, clip: view });
    }

    console.log('\nTest 3: The file open dialog shows the image icon at 16 px');
    await page.evaluate(() => {
      WindoesApp.fileChooser.open({ mode: 'open', startPath: '/C:/My Documents' });
    });
    const chooserPng = `#fileChooserDialog.active .file-chooser-item[data-name="${path.basename(PNG_PATH)}"] .file-chooser-item-icon`;
    const chooserTxt = `#fileChooserDialog.active .file-chooser-item[data-name="${path.basename(TXT_PATH)}"] .file-chooser-item-icon`;
    await page.waitForSelector(chooserPng);
    await assertIcon(page, chooserPng, 'image-document-16.png', 16);
    await assertIcon(page, chooserTxt, 'text-document-16.png', 16);
    await page.click('#fileChooserCloseBtn');

    console.log('\nTest 4: Double-clicking the .png opens it in Paint');
    await page.dblclick(`${myComputer} .folder-item[data-path="${PNG_PATH}"]`);
    await page.waitForFunction(
      (name) => window.WindoesApp.state.get().paint.title === `${name} - Paint`,
      path.basename(PNG_PATH),
      { timeout: 5000 }
    );
    assert(true, 'Paint opens the .png and shows its name in the title');
  } catch (error) {
    assert(false, `unexpected error: ${error.stack || error}`);
  } finally {
    await browser.close();
    await server.close();
  }

  tracker.exitWithSummary();
}

runTests();
