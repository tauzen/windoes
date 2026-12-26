/**
 * Playwright test for the location panel of the My Computer / Explorer
 * status bar.
 *
 * As in Windows 98, the right panel shows the 16 px My Computer icon before
 * the text "My Computer", laid out as Internet Explorer's zone panel: the
 * icon draws at its natural 16x16 size, 4 px before the text, and the text
 * fits inside the panel.
 */

const path = require('path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { createAssertTracker, waitForBoot } = require('./helpers/test-harness');

const WINDOES_DIR = path.resolve(__dirname, '..', 'windoes');
const PANEL = '#myComputerWindow .status .status-right';

const tracker = createAssertTracker();
const { assert } = tracker;

async function runTests() {
  const { server, baseUrl } = await startStaticServer(WINDOES_DIR);
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });

  try {
    await waitForBoot(page, baseUrl);
    await page.evaluate(() => WindoesApp.open.myComputer());
    await page.waitForSelector(PANEL);

    console.log('\nTest 1: the location panel draws the My Computer icon before its text');
    const panel = await page.$eval(PANEL, (el) => {
      const icon = el.querySelector('.status-icon');
      const range = document.createRange();
      const panelBox = el.getBoundingClientRect();
      const textNode = [...el.childNodes].find(
        (node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim()
      );
      if (!icon || !textNode) return { icon: !!icon, text: el.textContent };
      range.selectNodeContents(textNode);
      const textBox = range.getBoundingClientRect();
      const iconBox = icon.getBoundingClientRect();
      const style = getComputedStyle(icon);
      const url = (style.backgroundImage.match(/url\("?([^"]*)"?\)/) || [])[1] || '';
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () =>
          resolve({
            icon: true,
            text: textNode.textContent.trim(),
            image: url.replace(/^.*\/icons\//, 'icons/'),
            natural: `${img.naturalWidth}x${img.naturalHeight}`,
            box: `${iconBox.width}x${iconBox.height}`,
            size: style.backgroundSize,
            gap: textBox.left - iconBox.right,
            fits: textBox.right <= panelBox.right && el.scrollWidth <= el.clientWidth,
          });
        img.onerror = () => resolve({ icon: true, image: `failed to load: ${url}` });
        img.src = url;
      });
    });

    assert(panel.icon, `the panel holds a status icon (${JSON.stringify(panel)})`);
    assert(panel.text === 'My Computer', `the panel text is "My Computer" (got ${panel.text})`);
    assert(
      panel.image === 'icons/my-computer-16.png',
      `the icon is the 16 px My Computer icon (${panel.image})`
    );
    assert(
      panel.natural === '16x16' && panel.box === '16x16' && panel.size === 'auto',
      `the icon draws at its natural size (image ${panel.natural}, box ${panel.box}, size ${panel.size})`
    );
    assert(panel.gap === 4, `the text starts 4 px after the icon, as in IE's zone (${panel.gap})`);
    assert(panel.fits, 'the text fits inside the panel');
  } finally {
    await browser.close();
    server.close();
  }

  tracker.exitWithSummary();
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
