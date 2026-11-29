// The blue screen is a Win9x text-mode page: a centred 80-column block with a
// centred title, a left-aligned body, and the "Press any key to continue"
// prompt as a centred white footer. Any key or a click dismisses it.
const assert = require('node:assert/strict');
const path = require('node:path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { waitForBoot } = require('./helpers/test-harness');

async function run() {
  const { server, baseUrl } = await startStaticServer(path.resolve(__dirname, '..', 'windoes'));
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  const showBsod = () =>
    page.evaluate(() => {
      const random = Math.random;
      Math.random = () => 0; // The first message of the configured list.
      try {
        window.WindoesApp.bsod.triggerBSOD();
      } finally {
        Math.random = random;
      }
    });
  try {
    await waitForBoot(page, baseUrl);
    assert.equal(await page.isVisible('#bsod'), false, 'The blue screen is hidden after boot');

    await showBsod();
    await page.waitForSelector('#bsod', { state: 'visible' });
    const layout = await page.evaluate(() => {
      const message = window.WindoesApp.config.bsodMessages[0];
      const box = (sel) => document.querySelector(sel).getBoundingClientRect();
      const style = (sel) => getComputedStyle(document.querySelector(sel));
      const page = box('.bsod-page');
      const title = box('.bsod-header');
      const footer = document.querySelector('#bsodFooter');
      const footerRange = document.createRange();
      footerRange.selectNodeContents(footer);
      const footerText = footerRange.getBoundingClientRect();
      return {
        message,
        body: document.querySelector('#bsodText').textContent,
        footer: footer.textContent,
        bodyAlign: style('#bsodText').textAlign,
        footerColor: style('#bsodFooter').color,
        bodyColor: style('#bsodText').color,
        pageCentre: page.left + page.width / 2,
        titleCentre: title.left + title.width / 2,
        footerCentre: footerText.left + footerText.width / 2,
        viewportCentre: window.innerWidth / 2,
      };
    });
    assert.equal(
      layout.footer,
      'Press any key to continue _',
      'The prompt line is the footer, not the body'
    );
    assert.ok(
      !layout.body.includes('Press any key to continue _'),
      'The body leaves out the prompt'
    );
    assert.ok(layout.message.startsWith(layout.body), 'The body is the message before the prompt');
    assert.ok(layout.body.length > 0, 'The body holds the message text');
    assert.equal(layout.bodyAlign, 'start', 'The body is left-aligned');
    assert.equal(layout.bodyColor, 'rgb(170, 170, 170)', 'The body is VGA light grey');
    assert.equal(layout.footerColor, 'rgb(255, 255, 255)', 'The footer is white');
    for (const [what, centre] of [
      ['page', layout.pageCentre],
      ['title', layout.titleCentre],
      ['footer', layout.footerCentre],
    ]) {
      assert.ok(
        Math.abs(centre - layout.viewportCentre) <= 2,
        `The ${what} is centred on the screen (${centre} vs ${layout.viewportCentre})`
      );
    }

    // A second trigger while it is up does not replace the message.
    await page.evaluate(() => {
      const random = Math.random;
      Math.random = () => 0.99;
      try {
        window.WindoesApp.bsod.triggerBSOD();
      } finally {
        Math.random = random;
      }
    });
    assert.equal(
      await page.textContent('#bsodText'),
      layout.body,
      'A second trigger keeps the shown message'
    );

    await page.keyboard.press('Space');
    await page.waitForSelector('#bsod', { state: 'hidden' });
    assert.equal(
      await page.evaluate(() => window.WindoesApp.state.get().bsod.active),
      false,
      'Any key dismisses the blue screen'
    );

    await showBsod();
    await page.waitForSelector('#bsod', { state: 'visible' });
    await page.mouse.click(10, 10);
    await page.waitForSelector('#bsod', { state: 'hidden' });

    console.log('Blue screen: show, layout and dismiss passed');
  } finally {
    await browser.close();
    server.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exit(1);
});
