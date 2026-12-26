// The Background tab's wallpaper list draws the 16 px image document icon
// before each wallpaper name, at its natural size; (None) has no icon. Every
// line has room for the icon, and the chosen line's highlight runs under the
// icon, the gap and the text.
const assert = require('node:assert/strict');
const path = require('node:path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { capturePixelRows, openDisplayProperties, waitForBoot } = require('./helpers/test-harness');

// Each line's text, icon state and boxes, in page pixels.
async function lines(page) {
  return page.$$eval('#displayWallpaperList > li', (items) =>
    items.map((li) => {
      const img = li.querySelector('img');
      const text = [...li.childNodes].find((node) => node.nodeType === Node.TEXT_NODE);
      const range = document.createRange();
      if (text) range.selectNodeContents(text);
      const box = (rect) => ({
        left: rect.left,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
      });
      return {
        id: li.id,
        text: li.textContent,
        line: box(li.getBoundingClientRect()),
        textBox: text ? box(range.getBoundingClientRect()) : null,
        icon: img && {
          src: new URL(img.src).pathname,
          loaded: img.complete && img.naturalWidth > 0,
          natural: [img.naturalWidth, img.naturalHeight],
          box: box(img.getBoundingClientRect()),
        },
      };
    })
  );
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
    await openDisplayProperties(page);
    await page.waitForFunction(() =>
      [...document.querySelectorAll('#displayWallpaperList img')].every((img) => img.complete)
    );

    const all = await lines(page);
    const [none, ...wallpapers] = all;
    assert.equal(none.text, '(None)', 'The list starts with (None)');
    assert.equal(none.icon, null, '(None) draws no icon');
    assert.ok(wallpapers.length > 0, 'The list has wallpapers');

    const height = none.line.bottom - none.line.top;
    for (const line of wallpapers) {
      const { icon } = line;
      assert.ok(icon, `${line.text} draws an icon`);
      assert.match(
        icon.src,
        /\/icons\/image-document-16\.png$/,
        `${line.text} draws the image icon`
      );
      assert.ok(icon.loaded, `${line.text}'s icon loads`);
      assert.deepEqual(icon.natural, [16, 16], `${line.text}'s icon is a 16x16 image`);
      assert.deepEqual(
        [icon.box.right - icon.box.left, icon.box.bottom - icon.box.top],
        [16, 16],
        `${line.text}'s icon draws at its natural size`
      );
      assert.ok(icon.box.right <= line.textBox.left, `${line.text}'s icon comes before the name`);
      assert.ok(
        icon.box.top >= line.line.top && icon.box.bottom <= line.line.bottom,
        `${line.text}'s icon fits inside its line`
      );
      assert.equal(
        line.line.bottom - line.line.top,
        height,
        `${line.text}'s line is as tall as (None)'s`
      );
    }

    // Choose a wallpaper with the mouse, move the mouse away, and check the
    // highlight on the icon's first column, in the gap, and past the text.
    const chosen = wallpapers[1];
    await page.click(`#${chosen.id}`);
    await page.mouse.move(0, 0);
    const highlight = await page.evaluate(() => {
      const [r, g, b] = getComputedStyle(
        document.querySelector('#displayWallpaperList > li.selected')
      )
        .backgroundColor.match(/\d+/g)
        .map(Number);
      return [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
    });
    const row = Math.round(chosen.line.top + 1);
    const [pixels] = await capturePixelRows(page, {
      x: Math.round(chosen.line.left),
      y: row,
      width: Math.round(chosen.line.right - chosen.line.left),
      height: 1,
    });
    const at = (x) => pixels[Math.round(x - chosen.line.left)];
    assert.equal(at(chosen.line.left + 1), highlight, 'The highlight starts at the line edge');
    assert.equal(at(chosen.icon.box.left), highlight, 'The highlight shows through the icon');
    assert.equal(at(chosen.icon.box.right + 1), highlight, 'The highlight fills the gap');
    assert.equal(at(chosen.line.right - 2), highlight, 'The highlight runs past the name');

    console.log('Wallpaper list icons: icons, (None), line height and highlight passed');
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
