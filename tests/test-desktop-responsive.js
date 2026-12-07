// Moved desktop icons stay exactly at their saved places when the viewport
// crosses the 700 px touch-layout breakpoint. The icon area's padding and flow
// change there, which moves each icon's default place, so each icon's offset
// from its default place must be measured again. This shows when every icon
// was moved to a place that fits both layouts: then no icon changes place, and
// only the offsets change.
const assert = require('node:assert/strict');
const path = require('node:path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { waitForBoot } = require('./helpers/test-harness');

// Two rows of five near the top: the touch-layout icon area is a row only
// 160 px high, and an icon box is at most 75 px.
function savedPlaces(ids) {
  return Object.fromEntries(
    ids.map((id, index) => [id, { x: 10 + (index % 5) * 100, y: index < 5 ? 0 : 80 }])
  );
}

function placesOf(page, ids) {
  return page.evaluate((ids) => {
    const area = document.getElementById('desktopIcons').getBoundingClientRect();
    return Object.fromEntries(
      ids.map((id) => {
        const rect = document.getElementById(id).getBoundingClientRect();
        return [id, { x: rect.left - area.left, y: rect.top - area.top }];
      })
    );
  }, ids);
}

async function expectSavedPlaces(page, saved, label) {
  // Let the resize observer and the layout effect settle.
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  );
  const places = await placesOf(page, Object.keys(saved));
  for (const [id, want] of Object.entries(saved)) {
    const at = places[id];
    assert.ok(
      Math.abs(at.x - want.x) < 0.5 && Math.abs(at.y - want.y) < 0.5,
      `${label}: ${id} is at ${at.x},${at.y}, saved at ${want.x},${want.y}`
    );
  }
}

async function run() {
  const { server, baseUrl } = await startStaticServer(path.resolve(__dirname, '..', 'windoes'));
  let browser;
  try {
    browser = await launchBrowser();
    const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
    await waitForBoot(page, baseUrl);
    const ids = await page.$$eval('#desktopIcons .icon', (icons) => icons.map((icon) => icon.id));
    assert.ok(ids.length > 0 && ids.length <= 10, `two rows of five hold ${ids.length} icons`);
    const saved = savedPlaces(ids);
    await page.evaluate((saved) => {
      localStorage.setItem('windoes.desktopIconPositions', JSON.stringify(saved));
    }, saved);
    await page.reload();
    await page.locator('#theDesktop').waitFor({ state: 'visible' });

    await expectSavedPlaces(page, saved, '800x600');
    await page.setViewportSize({ width: 600, height: 800 });
    await expectSavedPlaces(page, saved, 'resized to 600x800');
    await page.setViewportSize({ width: 800, height: 600 });
    await expectSavedPlaces(page, saved, 'resized back to 800x600');
    console.log('PASS: moved icons keep their saved places across the 700 px breakpoint');
  } finally {
    await browser?.close();
    await server.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
