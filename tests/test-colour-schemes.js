// The Appearance tab of Display Properties recolours the shell. Choosing a
// scheme redraws the tab's sample at once and leaves the shell alone; OK puts
// the scheme on the desktop, window captions, menus, dialogs, the taskbar,
// text fields and selected text (read here as computed colours). Cancel drops
// a choice, the applied scheme survives a reload, and Windows Standard brings
// back the shell pixel for pixel. Disabled combos emboss their drop arrows.
// The pressed task button and the scrollbar track follow 98's fill rule.
// Menus, the tooltip and flat greyed text draw in each scheme's own Menu,
// Info and Gray Text colours. A disabled button draws embossed grey, and
// flat green in High Contrast Black.
const assert = require('node:assert/strict');
const path = require('node:path');
const { launchBrowser, startStaticServer } = require('./launch-browser');
const { capturePixelRows, openDisplayProperties, waitForBoot } = require('./helpers/test-harness');

// 98 fills the pressed task button and the scrollbar track with a 2x2
// checkerboard of 3D highlight and face when the 3D highlight equals the
// window colour. In these schemes it does not, so they draw a solid colour.
const SOLID_FILL = new Set(['High Contrast Black', 'Rainy Day', 'Spruce']);

async function openAppearance(page) {
  await openDisplayProperties(page, 760, 300);
  await page.click('#displayProperties-tab-appearance');
}

async function chooseScheme(page, name) {
  await page.click('#displayScheme');
  await page.locator('#displayScheme-list [role="option"]', { hasText: name }).click();
}

// The colours the sample draws: desktop, active caption, window face, menu
// bar and Selected Items.
function sampleColours(page) {
  return page.evaluate(() => {
    const style = (selector) => getComputedStyle(document.querySelector(selector));
    return {
      desktop: style('.appearance-preview').backgroundColor,
      caption: style('.sample-active .sample-caption').backgroundImage,
      face: style('.sample-window').backgroundColor,
      menu: style('.sample-menu').backgroundColor,
      selected: style('.sample-menu-selected').backgroundColor,
    };
  });
}

// The colours the shell draws. My Computer is the active window; the Start
// menu is open for its reading.
async function shellColours(page) {
  await page.click('#startButton');
  await page.waitForSelector('#startMenu.open');
  const colours = await page.evaluate(() => {
    const style = (selector) => getComputedStyle(document.querySelector(selector));
    return {
      desktop: style('body').backgroundColor,
      caption: style('#myComputerWindow .titlebar').backgroundImage,
      menu: style('#startMenu').backgroundColor,
      taskbar: style('#theTaskbar').backgroundColor,
    };
  });
  await page.keyboard.press('Escape');
  await openAppearance(page);
  colours.dialog = await page.evaluate(
    () => getComputedStyle(document.querySelector('#displayProperties .dialog-box')).backgroundColor
  );
  colours.dialogCaption = await page.evaluate(
    () =>
      getComputedStyle(document.querySelector('#displayProperties .dialog-titlebar'))
        .backgroundImage
  );
  await page.click('#displayPropertiesCancelBtn');
  await page.click('#myComputerWindow .titlebar');
  return colours;
}

// A full-screen capture with the clock text masked, as it changes each minute.
function capture(page) {
  return page.screenshot({ mask: [page.locator('#clock')], maskColor: '#ff00ff' });
}

// The background of selected text in Notepad.
async function notepadSelection(page) {
  await page.evaluate(() => WindoesApp.open.notepad());
  await page.waitForSelector('#notepadText', { state: 'visible' });
  const colour = await page.$eval(
    '#notepadText',
    (el) => getComputedStyle(el, '::selection').backgroundColor
  );
  await page.evaluate(() => WindoesApp.WindowManager.close('notepad'));
  await page.waitForSelector('#notepadText', { state: 'hidden' });
  return colour;
}

// The two layers of a disabled combo's drop arrow: the highlight below
// (null when it is not drawn) and the shadow on top.
function dropArrow(page, field) {
  return page.$eval(`${field} + .combo-drop`, (drop) => {
    const below = getComputedStyle(drop, '::before');
    return {
      hilight: below.content === 'none' ? null : below.backgroundColor,
      shadow: getComputedStyle(drop, '::after').backgroundColor,
    };
  });
}

// What fills the 4x4 px patch at (x, y) on screen: 'solid', 'checkerboard'
// or 'other'.
async function fillKind(page, x, y) {
  const rows = await capturePixelRows(page, { x, y, width: 4, height: 4 });
  const colours = new Set(rows.flat());
  if (colours.size === 1) return 'solid';
  const alternates = rows.every((row, ry) =>
    row.every((colour, rx) => colour === rows[0][(rx + ry) % 2])
  );
  return colours.size === 2 && alternates ? 'checkerboard' : 'other';
}

// The fills of the pressed task button (the active My Computer), read from
// its pixels, and of the scrollbar track, read from its computed style: the
// test browser hides scrollbars, so the track draws no pixels.
async function fills(page) {
  const button = await page.locator('.task-button.active').boundingBox();
  const taskButton = await fillKind(page, button.x + button.width - 8, button.y + 4);
  const track = await page.evaluate(() => {
    const style = getComputedStyle(document.body, '::-webkit-scrollbar-track');
    if (style.backgroundImage.includes('conic-gradient')) return 'checkerboard';
    const opaque = style.backgroundColor !== 'rgba(0, 0, 0, 0)';
    return style.backgroundImage === 'none' && opaque ? 'solid' : 'other';
  });
  return { taskButton, track };
}

// The flat thumb and track colours the Firefox scrollbar rule draws, resolved
// on the page in the applied scheme.
async function firefoxScrollbar(page) {
  return page.evaluate(() => {
    const probe = document.createElement('div');
    document.body.append(probe);
    const read = (name) => {
      probe.style.color = `var(${name})`;
      return getComputedStyle(probe).color;
    };
    const colours = { thumb: read('--scrollbar-thumb'), track: read('--scrollbar-track') };
    probe.remove();
    return colours;
  });
}

// Menus, window menu bars, the Start menu rail word, the tooltip and flat
// greyed text draw in the scheme's own Menu, Menu Text, Caption Text, Info
// Window, Info Text and Gray Text colours.
// Each part must draw the colour its scheme declares and follow its variable
// when the variable changes, so equal defaults cannot hide a part that reads
// another colour. Returns the parts that do not, as readable lines.
function schemeTextColours(page) {
  return page.evaluate(() => {
    const tooltip = document.createElement('div');
    tooltip.className = 'tooltip';
    tooltip.textContent = 'Tip';
    const list = document.createElement('ul');
    list.className = 'list-box';
    list.setAttribute('aria-disabled', 'true');
    const greyed = document.createElement('li');
    greyed.textContent = 'Greyed';
    list.append(greyed);
    const probe = document.createElement('div');
    document.body.append(tooltip, list, probe);
    const menu = document.getElementById('startMenu');
    const menubar = document.querySelector('#myComputerWindow .menubar');
    const menubarItem = menubar.querySelector('.menubar-item');
    const rail = menu.querySelector('.start-rail');
    // A part that inherits its colour names the element it inherits from.
    const parts = [
      ['menu', menu, 'backgroundColor', '--menu'],
      ['menu', menu, 'color', '--menu-text'],
      ['menu bar', menubar, 'backgroundColor', '--menu'],
      ['menu bar item', menubarItem, 'color', '--menu-text', menubar],
      ['rail word', rail.querySelector('.rail-windoes'), 'color', '--caption-text', rail],
      ['rail XD', rail.querySelector('strong'), 'color', '--caption-text', rail],
      ['tooltip', tooltip, 'backgroundColor', '--info-window'],
      ['tooltip', tooltip, 'color', '--info-text'],
      ['greyed text', greyed, 'color', '--gray-text'],
    ];
    const marker = 'rgb(1, 2, 3)';
    const wrong = [];
    for (const [part, el, property, name, holder = el] of parts) {
      if (!getComputedStyle(document.documentElement).getPropertyValue(name).trim()) {
        wrong.push(`the scheme declares no ${name}`);
        continue;
      }
      probe.style.color = `var(${name})`;
      const declared = getComputedStyle(probe).color;
      const drawn = getComputedStyle(el)[property];
      if (drawn !== declared)
        wrong.push(`${part} ${property} is ${drawn}, not ${name} ${declared}`);
      // The marker goes on the element the part takes its colour from.
      holder.style.setProperty(name, marker);
      const followed = getComputedStyle(el)[property];
      holder.style.removeProperty(name);
      if (followed !== marker) wrong.push(`${part} ${property} does not read ${name}`);
    }
    tooltip.remove();
    list.remove();
    probe.remove();
    return wrong;
  });
}

// A disabled push button: its text colour and shadow, and the scheme's 3D
// shadow and hilight colours, which the embossed look draws from.
function greyedButton(page) {
  return page.evaluate(() => {
    const button = document.createElement('button');
    button.className = 'dialog-btn';
    button.disabled = true;
    button.textContent = 'Greyed';
    const probe = document.createElement('div');
    document.body.append(button, probe);
    const read = (name) => {
      probe.style.color = `var(${name})`;
      return getComputedStyle(probe).color;
    };
    const seen = {
      color: getComputedStyle(button).color,
      textShadow: getComputedStyle(button).textShadow,
      shadow: read('--button-shadow'),
      hilight: read('--button-hilight'),
    };
    button.remove();
    probe.remove();
    return seen;
  });
}

// 98 embosses greyed text in grey over a hilight copy; High Contrast Black
// draws it flat in its green Gray Text, so it does not read as white text.
async function assertGreyedButton(page, name) {
  const { color, textShadow, shadow, hilight } = await greyedButton(page);
  const expected =
    name === 'High Contrast Black'
      ? { color: 'rgb(0, 255, 0)', textShadow: 'none' }
      : { color: shadow, textShadow: `${hilight} 1px 1px 0px` };
  assert.deepEqual({ color, textShadow }, expected, `${name}: a disabled button draws greyed`);
}

// The Appearance sample's menu bar draws in the chosen scheme's Menu and Menu
// Text: its "Normal" item follows both variables when they change.
function sampleMenuFollows(page) {
  return page.evaluate(() => {
    const bar = document.querySelector('.sample-menu');
    const normal = bar.querySelector(':scope > span:first-child');
    bar.style.setProperty('--menu', 'rgb(1, 2, 3)');
    bar.style.setProperty('--menu-text', 'rgb(4, 5, 6)');
    const seen = {
      background: getComputedStyle(bar).backgroundColor,
      text: getComputedStyle(normal).color,
    };
    bar.style.removeProperty('--menu');
    bar.style.removeProperty('--menu-text');
    return seen;
  });
}

function expectFills(name) {
  const kind = SOLID_FILL.has(name) ? 'solid' : 'checkerboard';
  return { taskButton: kind, track: kind };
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
    await page.dblclick('#iconMyComputer');
    await page.waitForSelector('#myComputerWindow:not(.hidden)');
    const standard = await shellColours(page);
    assert.deepEqual(
      await fills(page),
      expectFills('Windows Standard'),
      'Windows Standard: the pressed task button and the scrollbar track are a checkerboard'
    );
    assert.deepEqual(
      await schemeTextColours(page),
      [],
      'Windows Standard: menus, the tooltip and greyed text take its colours'
    );
    await assertGreyedButton(page, 'Windows Standard');
    await page.mouse.move(790, 300);
    const standardCapture = await capture(page);

    // The Scheme list, in order, apart from the applied Windows Standard.
    await openAppearance(page);
    const standardName = await page.textContent('#displayScheme');
    await page.click('#displayScheme');
    const schemes = (
      await page.$$eval('#displayScheme-list [role="option"]', (options) =>
        options.map((option) => option.textContent)
      )
    ).filter((name) => name !== standardName);
    // A list that failed to render must fail here, not skip every check below.
    assert.ok(schemes.length > 0, 'The Scheme list offers schemes besides Windows Standard');
    await page.keyboard.press('Escape');
    await page.click('#displayPropertiesCancelBtn');

    for (const name of schemes) {
      await openAppearance(page);
      // The sample opens in the applied scheme.
      const before = await sampleColours(page);
      await chooseScheme(page, name);
      assert.equal(
        await page.textContent('#displayScheme'),
        name,
        `${name} shows in the Scheme list`
      );
      const sample = await sampleColours(page);
      assert.deepEqual(
        await sampleMenuFollows(page),
        { background: 'rgb(1, 2, 3)', text: 'rgb(4, 5, 6)' },
        `${name}: the sample menu bar draws in the Menu colours`
      );
      for (const part of ['desktop', 'caption', 'face']) {
        assert.notEqual(
          sample[part],
          before[part],
          `${name}: the sample ${part} changes before Apply`
        );
      }
      assert.equal(
        await page.evaluate(() => getComputedStyle(document.body).backgroundColor),
        before.desktop,
        `${name}: choosing leaves the desktop as it was`
      );
      await page.click('#displayPropertiesOkBtn');

      const shell = await shellColours(page);
      assert.equal(shell.desktop, sample.desktop, `${name}: the desktop takes the scheme`);
      assert.equal(shell.caption, sample.caption, `${name}: the window caption takes the scheme`);
      assert.equal(
        shell.dialogCaption,
        sample.caption,
        `${name}: the dialog caption takes the scheme`
      );
      assert.equal(shell.menu, sample.menu, `${name}: the Start menu takes the scheme's Menu`);
      for (const surface of ['dialog', 'taskbar']) {
        assert.equal(shell[surface], sample.face, `${name}: the ${surface} takes the scheme`);
      }
      for (const [surface, colour] of Object.entries(shell)) {
        assert.notEqual(
          colour,
          standard[surface],
          `${name}: the ${surface} leaves Windows Standard`
        );
      }
      assert.deepEqual(
        await fills(page),
        expectFills(name),
        `${name}: the pressed task button and the scrollbar track follow the 98 rule`
      );
      const firefox = await firefoxScrollbar(page);
      assert.notEqual(
        firefox.thumb,
        firefox.track,
        `${name}: Firefox's flat scrollbar thumb stands out from its track`
      );
      assert.deepEqual(
        await schemeTextColours(page),
        [],
        `${name}: menus, the tooltip and greyed text take its colours`
      );
      await assertGreyedButton(page, name);
      assert.equal(
        await notepadSelection(page),
        sample.selected,
        `${name}: selected text in Notepad takes Selected Items`
      );
    }

    // Cancel drops a choice; the last applied scheme stays.
    const applied = await shellColours(page);
    await openAppearance(page);
    await chooseScheme(page, schemes[0]);
    await page.click('#displayPropertiesCancelBtn');
    assert.deepEqual(await shellColours(page), applied, 'Cancel leaves the shell as it was');

    // The applied scheme survives a reload.
    await page.reload();
    await page.waitForFunction(
      () => document.getElementById('theDesktop')?.style.display !== 'none'
    );
    await page.dblclick('#iconMyComputer');
    await page.waitForSelector('#myComputerWindow:not(.hidden)');
    assert.deepEqual(await shellColours(page), applied, 'The scheme survives a reload');
    await openAppearance(page);
    assert.equal(await page.textContent('#displayScheme'), schemes.at(-1), 'The sheet shows it');

    // Windows Standard restores today's shell, pixel for pixel.
    await chooseScheme(page, standardName);
    const standardSample = await sampleColours(page);
    await page.click('#displayPropertiesApplyBtn');
    await page.click('#displayPropertiesOkBtn');
    assert.deepEqual(await shellColours(page), standard, 'Windows Standard restores the colours');
    await page.mouse.move(790, 300);
    assert(standardCapture.equals(await capture(page)), 'Windows Standard restores every pixel');
    assert.equal(
      await notepadSelection(page),
      standardSample.selected,
      'Windows Standard: selected text in Notepad takes Selected Items'
    );

    // The disabled combos on the Appearance and Settings tabs draw the
    // embossed grey arrow: button shadow over button highlight.
    const embossed = { hilight: 'rgb(255, 255, 255)', shadow: 'rgb(128, 128, 128)' };
    await openAppearance(page);
    assert.deepEqual(await dropArrow(page, '#displayItem'), embossed, 'Item arrow embosses');
    await page.click('#displayProperties-tab-settings');
    assert.deepEqual(await dropArrow(page, '#displayColors'), embossed, 'Colors arrow embosses');

    // In High Contrast Black the fields and the Go button draw white text.
    await page.click('#displayProperties-tab-appearance');
    await chooseScheme(page, 'High Contrast Black');
    await page.click('#displayPropertiesOkBtn');
    const textColour = (selector) => page.$eval(selector, (el) => getComputedStyle(el).color);
    const white = 'rgb(255, 255, 255)';
    await page.evaluate(() => WindoesApp.open.internetExplorer());
    await page.waitForSelector('#ieWindow', { state: 'visible' });
    for (const field of ['#addressInput', '#goBtn', '#explorerAddress']) {
      assert.equal(await textColour(field), white, `High Contrast Black: ${field} text is white`);
    }
    await page.evaluate(() => WindoesApp.state.dispatch({ type: 'RUN_DIALOG_OPEN' }));
    await page.waitForSelector('#runInput', { state: 'visible' });
    assert.equal(await textColour('#runInput'), white, 'High Contrast Black: Run Open is white');
    await page.press('#runInput', 'Escape');
    await page.evaluate(() => {
      WindoesApp.fileChooser.open({ mode: 'save', startPath: '/C:/My Documents/note.txt' });
    });
    await page.waitForSelector('#fileChooserNameInput', { state: 'visible' });
    assert.equal(
      await textColour('#fileChooserNameInput'),
      white,
      'High Contrast Black: File name is white'
    );

    console.log(
      `Colour schemes (${schemes.join(', ')}): sample, OK, Cancel, reload, Windows Standard, fields, selection and disabled arrows passed`
    );
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
