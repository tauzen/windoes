// In the touch layout (below 700 px) shell text stays on the 11 px grid of the
// Windoes Sans pixel font, so every pixel the text paints is a solid colour.
// Off-grid sizes smear glyph edges into dozens of grey shades.
const assert = require('node:assert/strict');
const path = require('node:path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { waitForBoot } = require('./helpers/test-harness');

const MAX_TEXT_COLOURS = 3;

// Colours of the pixels that the text in `selector` paints: a screenshot with
// text compared to one with all text transparent.
async function textColours(page, selector) {
  const rects = await page.evaluate((sel) => {
    const out = [];
    for (const root of document.querySelectorAll(sel)) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.textContent.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        const clip = node.parentElement.getBoundingClientRect();
        for (const r of range.getClientRects()) {
          const x = Math.max(r.left, clip.left);
          const y = Math.max(r.top, clip.top);
          const w = Math.min(r.right, clip.right) - x;
          const h = Math.min(r.bottom, clip.bottom) - y;
          if (w > 0 && h > 0) out.push([x, y, w, h]);
        }
      }
      for (const input of root.querySelectorAll('input')) {
        const r = input.getBoundingClientRect();
        out.push([r.left, r.top, r.width, r.height]);
      }
    }
    return out;
  }, selector);
  const shown = await page.screenshot();
  const hideText = await page.addStyleTag({ content: '* { color: transparent !important; }' });
  const hidden = await page.screenshot();
  await hideText.evaluate((style) => style.remove());
  return page.evaluate(
    async ([shownPng, hiddenPng, boxes]) => {
      const pixels = async (png) => {
        const img = new Image();
        img.src = 'data:image/png;base64,' + png;
        await img.decode();
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        return ctx;
      };
      const [a, b] = [await pixels(shownPng), await pixels(hiddenPng)];
      const colours = new Set();
      for (const [x, y, w, h] of boxes) {
        const area = [Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h)];
        const p = a.getImageData(...area).data;
        const q = b.getImageData(...area).data;
        for (let i = 0; i < p.length; i += 4) {
          if (p[i] === q[i] && p[i + 1] === q[i + 1] && p[i + 2] === q[i + 2]) continue;
          colours.add((p[i] << 16) | (p[i + 1] << 8) | p[i + 2]);
        }
      }
      return [...colours].map((c) => c.toString(16).padStart(6, '0'));
    },
    [shown.toString('base64'), hidden.toString('base64'), rects]
  );
}

async function expectCrisp(page, name, selector) {
  const colours = await textColours(page, selector);
  assert.ok(colours.length > 0, `${name}: no text pixels found`);
  assert.ok(
    colours.length <= MAX_TEXT_COLOURS,
    `${name}: text paints ${colours.length} colours (${colours.slice(0, 8).join(' ')} ...)`
  );
}

async function run() {
  const { server, baseUrl } = await startStaticServer(path.resolve(__dirname, '..', 'windoes'));
  const browser = await launchBrowser();
  const page = await browser.newPage({
    viewport: { width: 600, height: 800 },
    deviceScaleFactor: 1,
  });
  try {
    await waitForBoot(page, baseUrl);
    await page.dblclick('#internetExplorerIcon');
    await page.waitForSelector('.address-row input');
    await expectCrisp(page, 'IE address bar', '.address-row');
    await expectCrisp(page, 'Taskbar', '.taskbar');
    await page.click('#startButton');
    await expectCrisp(page, 'Start menu', '.start-menu');
    await page.click('#menuShutdown');
    await page.waitForSelector('#shutdownDialog.active');
    await expectCrisp(page, 'Shut Down dialog', '#shutdownDialog');
    await page.click('#shutdownCancelBtn');
    await page.locator('.task-button').first().click({ button: 'right' });
    await page.getByRole('menu', { name: 'Window menu' }).waitFor();
    await expectCrisp(page, 'Window menu', '[role="menu"]');
    console.log('Touch layout text: all checked surfaces paint solid-colour text');
  } finally {
    await browser.close();
    server.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
