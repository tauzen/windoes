/**
 * Playwright check that Notepad text renders in Windoes Mono: every character
 * has one 7 px advance, and a 1x capture of the text has only the text colour
 * and the background colour (no anti-aliased grey or coloured pixels).
 */

const path = require('path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { createAssertTracker, waitForBoot } = require('./helpers/test-harness');

const WINDOES_DIR = path.resolve(__dirname, '..', 'windoes');
const CELL = 7;
const SAMPLE = [
  'The quick brown fox jumps over the lazy dog.',
  'iiiiiiiiii WWWWWWWWWW mmmmm ..... ||||| 0O0O',
  '{[(<"#$%&*+=?@\\^_`~>)]}; ÀÉÎõüßÆ¿¡©®½ “”‘’–—…•',
].join('\n');

const tracker = createAssertTracker();
const { assert } = tracker;

async function runTests() {
  const { server, baseUrl } = await startStaticServer(WINDOES_DIR);
  const browser = await launchBrowser();
  const page = await browser.newPage({
    viewport: { width: 1024, height: 768 },
    deviceScaleFactor: 1,
  });

  try {
    await waitForBoot(page, baseUrl);
    await page.evaluate((content) => {
      WindoesApp.open.notepad({ filePath: '/C:/My Documents/font.txt', content });
    }, SAMPLE);
    await page.waitForSelector('#notepadText');
    await page.evaluate(async () => {
      await document.fonts.load('11px "Windoes Mono"');
      document.activeElement?.blur();
    });

    console.log('\nTest 1: every Notepad character has the same advance');
    const widths = await page.evaluate((lines) => {
      const textarea = document.getElementById('notepadText');
      const probe = document.createElement('span');
      probe.style.font = getComputedStyle(textarea).font;
      probe.style.whiteSpace = 'pre';
      probe.style.position = 'absolute';
      document.body.append(probe);
      const out = [];
      for (const ch of new Set(lines.join(''))) {
        probe.textContent = ch.repeat(10);
        out.push([ch, probe.getBoundingClientRect().width / 10]);
      }
      probe.remove();
      return out;
    }, SAMPLE.split('\n'));
    const off = widths.filter(([, w]) => w !== CELL);
    assert(off.length === 0, `every character advances ${CELL} px (off: ${JSON.stringify(off)})`);

    console.log('\nTest 2: a 1x capture of the text has no anti-aliased pixels');
    const box = await page.evaluate(() => {
      const t = document.getElementById('notepadText');
      const r = t.getBoundingClientRect();
      return {
        x: r.left + t.clientLeft,
        y: r.top + t.clientTop,
        width: t.clientWidth,
        height: t.clientHeight,
      };
    });
    const png = await page.screenshot({ clip: box });
    const colours = await page.evaluate(async (b64) => {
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
    const ink = colours['000000'] || 0;
    const other = Object.keys(colours).filter((c) => c !== '000000' && c !== 'ffffff');
    assert(ink > 500, `the capture holds the sample text (${ink} black pixels)`);
    assert(
      other.length === 0,
      `only black and white pixels (others: ${other.slice(0, 8).join(', ')}${other.length > 8 ? ', ...' : ''})`
    );
  } finally {
    await browser.close();
    server.close();
  }
  tracker.exitWithSummary();
}

runTests().catch((err) => {
  console.error('Test runner error:', err);
  process.exit(1);
});
