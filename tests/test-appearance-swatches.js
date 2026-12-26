// The Appearance tab of Display Properties shows the chosen scheme before
// Apply. With each scheme chosen and not applied, the item Color swatch
// shows that scheme's desktop and the font Color swatch shows its window
// text, the colours the sample above them draws. The sample's menu and
// message text draw in the chosen scheme's button text, on its button face.
const assert = require('node:assert/strict');
const path = require('node:path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { openDisplayProperties, waitForBoot } = require('./helpers/test-harness');

// The swatch colours and the sample colours they must match.
function colours(page) {
  return page.evaluate(() => {
    const style = (selector) => getComputedStyle(document.querySelector(selector));
    return {
      itemSwatch: style('#displayItemColor .color-swatch').backgroundColor,
      fontSwatch: style('#displayFontColor .color-swatch').backgroundColor,
      desktop: style('.appearance-preview').backgroundColor,
      windowText: style('.sample-client').color,
      face: style('.sample-active').backgroundColor,
      buttonText: style('.sample-ok').color,
      menuText: style('.sample-menu > span:first-child').color,
      messageText: style('.sample-message-body > span:first-child').color,
    };
  });
}

async function run() {
  const { server, baseUrl } = await startStaticServer(path.resolve(__dirname, '..', 'windoes'));
  const browser = await launchBrowser();
  const page = await browser.newPage({
    viewport: { width: 800, height: 600 },
    deviceScaleFactor: 1,
  });
  try {
    await waitForBoot(page, baseUrl);
    await openDisplayProperties(page, 760, 300);
    await page.click('#displayProperties-tab-appearance');
    await page.click('#displayScheme');
    const schemes = await page.$$eval('#displayScheme-list [role="option"]', (options) =>
      options.map((option) => option.textContent)
    );
    await page.keyboard.press('Escape');
    assert.ok(schemes.length > 1, 'The Scheme list offers schemes');

    const textColours = new Set();
    for (const name of schemes) {
      await page.click('#displayScheme');
      await page.locator('#displayScheme-list [role="option"]', { hasText: name }).click();
      const seen = await colours(page);
      assert.equal(seen.itemSwatch, seen.desktop, `${name}: the item swatch shows the desktop`);
      assert.equal(
        seen.fontSwatch,
        seen.windowText,
        `${name}: the font swatch shows the window text`
      );
      assert.notEqual(seen.buttonText, seen.face, `${name}: button text differs from the face`);
      assert.equal(seen.menuText, seen.buttonText, `${name}: the sample menu text is button text`);
      assert.equal(
        seen.messageText,
        seen.buttonText,
        `${name}: the sample message text is button text`
      );
      textColours.add(seen.fontSwatch);
    }
    // A swatch stuck on the applied scheme would show one colour for all.
    assert.ok(textColours.size > 1, 'The font swatch follows the chosen scheme');
    console.log('Appearance swatches: OK');
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
