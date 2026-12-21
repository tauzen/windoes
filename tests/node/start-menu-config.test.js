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

test('SUBMENUS lists each submenu of the tree once, parent first, with its derived place', async () => {
  const { SUBMENUS } = await loadConfig();

  assert.deepEqual(
    SUBMENUS.map(({ key, id, label, parentKey }) => ({ key, id, label, parentKey })),
    [
      { key: 'programs', id: 'programsSubmenu', label: '&Programs', parentKey: null },
      { key: 'games', id: 'gamesSubmenu', label: 'Games', parentKey: 'programs' },
      { key: 'favorites', id: 'favoritesSubmenu', label: 'F&avorites', parentKey: null },
      { key: 'documents', id: 'documentsSubmenu', label: '&Documents', parentKey: null },
      { key: 'settings', id: 'settingsSubmenu', label: '&Settings', parentKey: null },
      { key: 'find', id: 'findSubmenu', label: '&Find', parentKey: null },
    ]
  );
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
