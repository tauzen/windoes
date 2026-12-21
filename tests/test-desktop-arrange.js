const assert = require('node:assert/strict');
const path = require('node:path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { waitForBoot } = require('./helpers/test-harness');

// Icon boxes relative to the grid origin (the icon area's padding corner).
function readLayout(page) {
  return page.evaluate(() => {
    const area = document.querySelector('#desktopIcons');
    const bounds = area.getBoundingClientRect();
    const style = getComputedStyle(area);
    const originX = bounds.left + parseFloat(style.paddingLeft);
    const originY = bounds.top + parseFloat(style.paddingTop);
    return [...area.querySelectorAll('.icon')].map((icon) => {
      const rect = icon.getBoundingClientRect();
      return {
        id: icon.id,
        label: icon.querySelector('.icon-label').textContent,
        x: rect.left - originX,
        y: rect.top - originY,
        width: rect.width,
        height: rect.height,
      };
    });
  });
}

async function drag(page, id, dx, dy) {
  const box = await page.locator(`#${id}`).boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + dx, box.y + box.height / 2 + dy, { steps: 8 });
  await page.mouse.up();
}

// `labels` are the menu items to click, outer first: a submenu item comes after
// the item that opens its submenu.
async function menuAction(page, ...labels) {
  await page.mouse.click(900, 100, { button: 'right' });
  for (const label of labels) {
    await page.getByRole('menuitem', { name: label, exact: true }).click();
  }
}

async function reload(page) {
  await page.reload();
  await page.locator('#theDesktop').waitFor({ state: 'visible' });
}

const onGrid = (icon) =>
  Math.abs(icon.x / icon.width - Math.round(icon.x / icon.width)) < 0.01 &&
  Math.abs(icon.y / icon.height - Math.round(icon.y / icon.height)) < 0.01;

function assertSameLayout(actual, expected, message) {
  for (const [index, icon] of expected.entries()) {
    assert(
      Math.abs(actual[index].x - icon.x) < 1 && Math.abs(actual[index].y - icon.y) < 1,
      `${message}: ${icon.id} at ${actual[index].x},${actual[index].y}, wanted ${icon.x},${icon.y}`
    );
  }
}

async function run() {
  const { server, baseUrl } = await startStaticServer(path.resolve(__dirname, '..', 'windoes'));
  let browser;
  try {
    browser = await launchBrowser();
    const page = await browser.newPage({ viewport: { width: 1000, height: 700 } });
    await waitForBoot(page, baseUrl);

    const defaults = await readLayout(page);
    assert(defaults.every(onGrid), 'default layout sits on the grid');

    await drag(page, 'iconMyComputer', 333, 191);
    await drag(page, 'iconPaint', 517, -263);
    await drag(page, 'iconWinamp', 401, 47);
    const dragged = await readLayout(page);
    assert(!dragged.every(onGrid), 'dragged icons are off the grid');

    await menuAction(page, 'Line Up Icons');
    const linedUp = await readLayout(page);
    assert(linedUp.every(onGrid), `Line Up puts every icon on a cell: ${JSON.stringify(linedUp)}`);
    const cells = linedUp.map((icon) => `${Math.round(icon.x)},${Math.round(icon.y)}`);
    assert.equal(new Set(cells).size, cells.length, 'no two icons share a cell');
    for (const icon of linedUp) {
      const before = dragged.find((other) => other.id === icon.id);
      assert(
        Math.abs(icon.x - before.x) <= icon.width && Math.abs(icon.y - before.y) <= icon.height,
        `${icon.id} moves to a nearby cell`
      );
    }

    await reload(page);
    assertSameLayout(await readLayout(page), linedUp, 'Line Up survives a reload');

    // by Name gives the default cells, top to bottom then left to right, to
    // the icons in label order.
    await menuAction(page, 'Arrange Icons', 'by Name');
    const names = defaults.map((icon) => icon.label);
    const sorted = [...names].sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: 'base' })
    );
    assert.notDeepEqual(sorted, names, 'the default order is not the name order');
    const byName = defaults.map((icon) => ({
      ...defaults[sorted.indexOf(icon.label)],
      id: icon.id,
    }));
    assertSameLayout(await readLayout(page), byName, 'by Name puts the icons in label order');

    await reload(page);
    assertSameLayout(await readLayout(page), byName, 'by Name survives a reload');

    // by Type is the default order: system icons, then programs.
    await menuAction(page, 'Arrange Icons', 'by Type');
    assertSameLayout(await readLayout(page), defaults, 'by Type restores the default order');

    await reload(page);
    assertSameLayout(await readLayout(page), defaults, 'by Type survives a reload');
    console.log('PASS: line up and arrange icons by name and type, with reload');
  } finally {
    await browser?.close();
    await server.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
