const test = require('node:test');
const assert = require('node:assert/strict');

test('committed shell icons match a fresh build of windoes/icon-src', async () => {
  const { buildIcons, checkIcons } = await import('../../scripts/build-shell-icons.mjs');
  assert.deepEqual(
    checkIcons(buildIcons().files),
    [],
    'run node scripts/build-shell-icons.mjs and commit windoes/public/icons/'
  );
});
