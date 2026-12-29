const DEFAULT_BOOT_TIMEOUT_MS = 10000;
const DEFAULT_PAGE_TIMEOUT_MS = 10000;

function createAssertTracker() {
  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  PASS: ${message}`);
      passed += 1;
    } else {
      console.error(`  FAIL: ${message}`);
      failed += 1;
    }
  }

  function getCounts() {
    return { passed, failed };
  }

  function printSummary() {
    const counts = getCounts();
    console.log(`\n${'='.repeat(50)}`);
    console.log(`Results: ${counts.passed} passed, ${counts.failed} failed`);

    if (counts.failed > 0) {
      console.error('TESTS FAILED');
      return false;
    }

    console.log('ALL TESTS PASSED');
    return true;
  }

  function exitWithSummary() {
    process.exit(printSummary() ? 0 : 1);
  }

  return {
    assert,
    getCounts,
    exitWithSummary,
  };
}

async function waitForBoot(page, baseUrl, timeout = DEFAULT_BOOT_TIMEOUT_MS) {
  await page.goto(baseUrl + '/index.html');
  await page.waitForFunction(
    () => {
      const desktop = document.getElementById('theDesktop');
      return desktop && desktop.style.display !== 'none';
    },
    { timeout }
  );
  await page.waitForTimeout(200);
}

// Button face, highlight, light, shadow and dark shadow: the Windows 98 chrome.
const CHROME_COLOURS = ['c0c0c0', 'ffffff', 'dfdfdf', '808080', '000000'];

// The pixels of a PNG image, as rows of RGB hex colours ('rrggbb'). `source`
// is `{ url }` for an image the page serves or `{ base64 }` for PNG bytes.
function pixelRows(page, source) {
  return page.evaluate(async ({ url, base64 }) => {
    const blob = url
      ? await (await fetch(url)).blob()
      : new Blob([Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))], { type: 'image/png' });
    const bitmap = await createImageBitmap(blob, {
      colorSpaceConversion: 'none',
      premultiplyAlpha: 'none',
    });
    const ctx = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d');
    ctx.drawImage(bitmap, 0, 0);
    const data = ctx.getImageData(0, 0, bitmap.width, bitmap.height).data;
    const rows = [];
    for (let y = 0; y < bitmap.height; y++) {
      const row = [];
      for (let x = 0; x < bitmap.width; x++) {
        const i = (y * bitmap.width + x) * 4;
        row.push(
          [data[i], data[i + 1], data[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join('')
        );
      }
      rows.push(row);
    }
    return rows;
  }, source);
}

// The pixels of a screenshot of `clip`, as rows of RGB hex colours ('rrggbb').
async function capturePixelRows(page, clip) {
  const png = await page.screenshot({ clip });
  return pixelRows(page, { base64: png.toString('base64') });
}

// The pixels of the image at `url`, relative to the page, as rows of RGB hex
// colours ('rrggbb').
function imagePixelRows(page, url) {
  return pixelRows(page, { url });
}

// Desktop > Properties: right-click the desktop at (`x`, `y`) and wait for the
// Display Properties sheet.
async function openDisplayProperties(page, x = 700, y = 100) {
  await page.mouse.click(x, y, { button: 'right' });
  await page.getByRole('menuitem', { name: 'Properties', exact: true }).click();
  await page.waitForSelector('#displayProperties.active');
}

// Pixel count per RGB hex colour ('rrggbb') in a screenshot of `clip`.
async function captureColours(page, clip) {
  const counts = {};
  for (const row of await capturePixelRows(page, clip)) {
    for (const hex of row) counts[hex] = (counts[hex] || 0) + 1;
  }
  return counts;
}

// The first row of each run of rows that hold ink ('rrggbb') in a screenshot of
// `clip`. When every text line starts with a capital, these are line starts.
async function inkRowStarts(page, clip, ink) {
  const starts = [];
  let above = false;
  for (const [y, row] of (await capturePixelRows(page, clip)).entries()) {
    const hit = row.includes(ink);
    if (hit && !above) starts.push(y);
    above = hit;
  }
  return starts;
}

// Fakes every site outside this machine on the context `ctx`: each request to
// another host gets a page that allows framing and names its own address in
// `#headline`. The IE tests never depend on a live site.
function fakeOutsideSites(ctx) {
  return ctx.route(
    (url) => !['localhost', '127.0.0.1'].includes(url.hostname),
    (route) =>
      route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: `<h1 id="headline">${route.request().url()}</h1>`,
      })
  );
}

// The site a URL names: its host without a leading "www.".
function siteHost(url) {
  return new URL(url).hostname.replace(/^www\./, '');
}

// Opens the blank page in Internet Explorer and waits until the frame has no
// address.
async function blankIe(page) {
  await page.evaluate(() => WindoesApp.browser.navigate('about:blank'));
  await page.waitForFunction(() => !document.getElementById('browserFrame').src);
}

// The URL Internet Explorer's frame commits once it leaves the blank page:
// the site's own address, or the browser's error page when the site refuses.
// 'timeout' when nothing commits within `timeout` ms. The shell page cannot
// read a cross-origin frame's URL, so the wait follows Playwright's frame
// navigations instead of polling in the page.
async function ieFrameUrl(page, timeout = DEFAULT_PAGE_TIMEOUT_MS) {
  const left = (url) => !!url && url !== 'about:blank';
  const isIeFrame = async (frame) => {
    const element = await frame.frameElement().catch(() => null);
    return !!element && (await element.getAttribute('id')) === 'browserFrame';
  };
  const navigated = page.waitForEvent('framenavigated', {
    predicate: async (frame) => left(frame.url()) && (await isIeFrame(frame)),
    timeout,
  });
  const current = (await (await page.$('#browserFrame')).contentFrame()).url();
  if (left(current)) {
    navigated.catch(() => {});
    return current;
  }
  return navigated.then(
    (frame) => frame.url(),
    () => 'timeout'
  );
}

module.exports = {
  CHROME_COLOURS,
  blankIe,
  capturePixelRows,
  captureColours,
  fakeOutsideSites,
  ieFrameUrl,
  imagePixelRows,
  inkRowStarts,
  openDisplayProperties,
  createAssertTracker,
  siteHost,
  waitForBoot,
};
