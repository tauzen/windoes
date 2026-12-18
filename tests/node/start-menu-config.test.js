const test = require('node:test');
const assert = require('node:assert/strict');

let configModulePromise;
function loadConfig() {
  if (!configModulePromise) {
    configModulePromise = import('../../windoes/shell/start-menu-config.js');
  }
  return configModulePromise;
}

test('every menu item has a unique DOM id', async () => {
  const { ROOT_ITEMS, SUBMENUS } = await loadConfig();
  const ids = [];
  const collect = (items) => {
    for (const item of items) {
      if (item.separator) continue;
      ids.push(item.id);
    }
  };
  collect(ROOT_ITEMS);
  for (const submenu of SUBMENUS) collect(submenu.items);

  assert.equal(new Set(ids).size, ids.length, `duplicate menu ids: ${ids.join(', ')}`);
  // Ids the integration tests hover/click must keep existing.
  for (const id of ['menuPrograms', 'subGames', 'subPaint']) {
    assert.ok(ids.includes(id), `expected menu id "${id}" to exist`);
  }
});

test('items are an action XOR a submenu with one icon source, or a bare greyed row', async () => {
  const { ROOT_ITEMS, SUBMENUS } = await loadConfig();
  const { appById } = await import('../../windoes/apps.js');
  const allItems = [...ROOT_ITEMS, ...SUBMENUS.flatMap((s) => s.items)];
  for (const item of allItems) {
    if (item.separator) continue;
    assert.ok(item.label, `item ${item.id} missing label`);
    if (item.disabled) {
      const extras = ['icon', 'app', 'action', 'submenu'].filter((key) => key in item);
      assert.deepEqual(extras, [], `greyed item ${item.id} has no icon, action or submenu`);
      continue;
    }
    assert.ok(Boolean(item.icon) !== Boolean(item.app), `item ${item.id} needs icon XOR app`);
    if (item.app) assert.ok(appById(item.app), `item ${item.id} names unknown app ${item.app}`);
    const hasAction = Boolean(item.action);
    const hasSubmenu = Boolean(item.submenu);
    assert.ok(hasAction !== hasSubmenu, `item ${item.id} must be action XOR submenu`);
  }
});

test('each submenu is opened by one arrow item in its parent panel', async () => {
  const { ROOT_ITEMS, SUBMENUS } = await loadConfig();
  const panels = [{ key: null, items: ROOT_ITEMS }, ...SUBMENUS];
  const arrows = panels.flatMap((panel) =>
    panel.items.filter((i) => i.submenu).map((item) => ({ panel, item }))
  );

  assert.equal(arrows.length, SUBMENUS.length, 'one arrow item per submenu');
  assert.equal(new Set(arrows.map(({ item }) => item.submenu)).size, SUBMENUS.length);
  for (const { panel, item } of arrows) {
    assert.ok(SUBMENUS.includes(item.submenu), `arrow ${item.id} must open a listed submenu`);
    assert.equal(
      item.submenu.parentKey,
      panel.key,
      `${item.submenu.key} parentKey must name the panel of arrow ${item.id}`
    );
  }
});

test('each chain ends with its own key and extends its parent chain', async () => {
  const { SUBMENUS } = await loadConfig();
  const byKey = new Map(SUBMENUS.map((s) => [s.key, s]));

  for (const submenu of SUBMENUS) {
    assert.equal(
      submenu.chain[submenu.chain.length - 1],
      submenu.key,
      `chain for ${submenu.key} must end with its own key`
    );
    const parentChain = submenu.parentKey ? byKey.get(submenu.parentKey).chain : [];
    // Dropping the last element yields exactly the parent's chain — this is the
    // invariant the unified hover/leave logic relies on.
    assert.deepEqual(
      submenu.chain.slice(0, -1),
      parentChain,
      `chain for ${submenu.key} must extend its parent's chain`
    );
  }
});

test('submenuKeyFromControlsId maps an arrow item back to its submenu key', async () => {
  const { submenuKeyFromControlsId } = await loadConfig();

  assert.equal(submenuKeyFromControlsId('programsSubmenu'), 'programs');
  assert.equal(submenuKeyFromControlsId('gamesSubmenu'), 'games');
  assert.equal(submenuKeyFromControlsId('notARealSubmenu'), null);
  assert.equal(submenuKeyFromControlsId(null), null);
});

test('chainForSubmenu opens ancestors; parentChainForSubmenu drops the own key', async () => {
  const { chainForSubmenu, parentChainForSubmenu } = await loadConfig();

  assert.deepEqual(chainForSubmenu('programs'), ['programs']);
  assert.deepEqual(chainForSubmenu('games'), ['programs', 'games']);

  assert.deepEqual(parentChainForSubmenu('programs'), []);
  assert.deepEqual(parentChainForSubmenu('games'), ['programs']);

  assert.equal(chainForSubmenu('mystery'), null);
  assert.equal(parentChainForSubmenu('mystery'), null);
});
