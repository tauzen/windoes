// A message box keeps the line breaks in its text, as Windows 98 does: each
// paragraph of a two-paragraph message starts on its own line, with a blank
// line between them. A single line wider than the box still wraps inside it.
// Lines start 13 px apart in a 1x capture, as in Windows 98.
const assert = require('node:assert/strict');
const path = require('node:path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { inkRowStarts, waitForBoot } = require('./helpers/test-harness');

// Shows a configured random error and measures its text. `top` of each
// paragraph and `lines` are in units of the text line height.
async function showError(page, title, firstWords) {
  return page.evaluate(
    ({ title, firstWords }) => {
      const err = window.WindoesApp.config.randomErrors.find(
        (e) => e.title === title && e.text.startsWith(firstWords)
      );
      window.WindoesApp.state.dispatch({ type: 'MESSAGE_BOX_SHOW', ...err });
      return err.text;
    },
    { title, firstWords }
  );
}

async function measure(page, text) {
  await page.waitForSelector('#messageBox.active');
  return page.evaluate((text) => {
    const el = document.getElementById('messageBoxText');
    const box = el.closest('.message-box').getBoundingClientRect();
    const lineHeight = parseFloat(getComputedStyle(el).lineHeight);
    const node = el.firstChild;
    const textRect = el.getBoundingClientRect();
    const paragraphTops = [];
    let offset = 0;
    for (const paragraph of text.split('\n\n')) {
      const start = text.indexOf(paragraph, offset);
      const range = document.createRange();
      range.setStart(node, start);
      range.setEnd(node, start + 1);
      paragraphTops.push((range.getBoundingClientRect().top - textRect.top) / lineHeight);
      offset = start + paragraph.length;
    }
    const lines = Math.round(textRect.height / lineHeight);
    return { paragraphTops, lines, textRight: textRect.right, boxRight: box.right };
  }, text);
}

async function closeError(page) {
  await page.click('#messageBoxOkBtn');
  await page.waitForFunction(() => !window.WindoesApp.state.get().messageBox.open);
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

    // Two paragraphs: the second starts after the first and one blank line.
    const ieText = await showError(page, 'Internet Explorer', 'This program');
    const ie = await measure(page, ieText);
    const [first, second] = ie.paragraphTops;
    const gap = second - first;
    assert.ok(
      Math.abs(gap - 2) < 0.1,
      `The second paragraph starts two lines below the first (${gap.toFixed(2)} lines)`
    );
    assert.ok(ie.textRight <= ie.boxRight, 'The two-paragraph text stays inside the box');
    await closeError(page);

    // One line wider than the box wraps inside the box.
    const longText = await showError(page, 'Windoes Update', 'Cannot display');
    assert.ok(!longText.includes('\n'), 'The long message has no line break of its own');
    const long = await measure(page, longText);
    assert.ok(long.lines >= 2, `A long single line wraps (${long.lines} lines)`);
    assert.ok(long.textRight <= long.boxRight, 'The wrapped text stays inside the box');
    await closeError(page);

    // A short message stays on one line.
    const shortText = await showError(page, 'Copying', 'Cannot copy');
    const short = await measure(page, shortText);
    assert.equal(short.lines, 1, 'A short message is one line');
    await closeError(page);

    // Two lines start exactly 13 px apart in a 1x capture.
    await page.evaluate(() =>
      window.WindoesApp.state.dispatch({
        type: 'MESSAGE_BOX_SHOW',
        title: 'Pitch',
        text: 'Abcdef ghijk\nBcdefg hijkl',
      })
    );
    await page.waitForSelector('#messageBox.active');
    const clip = await page.evaluate(() => {
      const r = document.getElementById('messageBoxText').getBoundingClientRect();
      return { x: r.left, y: r.top, width: r.width, height: r.height };
    });
    const [top1, top2] = await inkRowStarts(page, clip, '000000');
    assert.equal(top2 - top1, 13, 'The second line starts 13 px below the first');
    await closeError(page);

    console.log('Message box text: all checks passed');
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
