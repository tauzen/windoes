const test = require('node:test');
const assert = require('node:assert/strict');

let modulePromise;
function loadModule() {
  if (!modulePromise) {
    modulePromise = import('../../windoes/shell/menu-keyboard.js');
  }
  return modulePromise;
}

test('ArrowDown/ArrowUp move and wrap within a panel', async () => {
  const { nextRovingIndex } = await loadModule();
  const len = 4;

  assert.equal(nextRovingIndex('ArrowDown', 0, len), 1);
  assert.equal(nextRovingIndex('ArrowDown', len - 1, len), 0, 'wraps to the top');
  assert.equal(nextRovingIndex('ArrowUp', 1, len), 0);
  assert.equal(nextRovingIndex('ArrowUp', 0, len), len - 1, 'wraps to the bottom');
});

test('Arrow keys pick an end when nothing is focused yet (index -1)', async () => {
  const { nextRovingIndex } = await loadModule();

  assert.equal(nextRovingIndex('ArrowDown', -1, 3), 0);
  assert.equal(nextRovingIndex('ArrowUp', -1, 3), 2);
});

test('Home/End jump to the panel ends, other keys do not move focus', async () => {
  const { nextRovingIndex } = await loadModule();

  assert.equal(nextRovingIndex('Home', 2, 4), 0);
  assert.equal(nextRovingIndex('End', 1, 4), 3);
  assert.equal(nextRovingIndex('ArrowRight', 1, 4), null);
  assert.equal(nextRovingIndex('Enter', 1, 4), null);
});

test('returns null for an empty panel', async () => {
  const { nextRovingIndex } = await loadModule();
  assert.equal(nextRovingIndex('ArrowDown', -1, 0), null);
});

test('A letter chooses its one item; a shared letter only moves focus among its items', async () => {
  const { accessKeyTarget } = await loadModule();
  const keys = ['n', 'o', 's', 'a', 's', ''];

  assert.deepEqual(accessKeyTarget('O', keys, -1), { index: 1, choose: true }, 'case-insensitive');
  assert.deepEqual(accessKeyTarget('s', keys, -1), { index: 2, choose: false }, 'first of two');
  assert.deepEqual(accessKeyTarget('s', keys, 2), { index: 4, choose: false }, 'then the next');
  assert.deepEqual(accessKeyTarget('s', keys, 4), { index: 2, choose: false }, 'and wraps');
  assert.equal(accessKeyTarget('q', keys, 0), null, 'no item has the letter');
  assert.equal(accessKeyTarget('Enter', keys, 0), null, 'not a letter');
});
