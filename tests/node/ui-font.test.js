const test = require('node:test');
const assert = require('node:assert/strict');

test('committed UI font files match a fresh build of windoes/font-src', async () => {
  const { buildFonts, checkFonts } = await import('../../scripts/build-ui-font.mjs');
  assert.deepEqual(
    checkFonts(buildFonts()),
    [],
    'run node scripts/build-ui-font.mjs and commit windoes/public/fonts/'
  );
});
