const DEFAULT_BOOT_TIMEOUT_MS = 10000;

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
    printSummary,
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

// Pixel count per RGB hex colour ('rrggbb') in a screenshot of `clip`.
async function captureColours(page, clip) {
  const png = await page.screenshot({ clip });
  return page.evaluate(async (b64) => {
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }), {
      colorSpaceConversion: 'none',
      premultiplyAlpha: 'none',
    });
    const ctx = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d');
    ctx.drawImage(bitmap, 0, 0);
    const data = ctx.getImageData(0, 0, bitmap.width, bitmap.height).data;
    const counts = {};
    for (let i = 0; i < data.length; i += 4) {
      const hex = [data[i], data[i + 1], data[i + 2]]
        .map((v) => v.toString(16).padStart(2, '0'))
        .join('');
      counts[hex] = (counts[hex] || 0) + 1;
    }
    return counts;
  }, png.toString('base64'));
}

module.exports = {
  captureColours,
  createAssertTracker,
  waitForBoot,
  DEFAULT_BOOT_TIMEOUT_MS,
};
