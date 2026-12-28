const test = require('node:test');
const assert = require('node:assert/strict');

test('committed wallpapers match a fresh build of wallpaper-src and wallpaper-art', async () => {
  const { buildWallpapers, checkWallpapers } = await import('../../scripts/build-wallpapers.mjs');
  assert.deepEqual(
    checkWallpapers(buildWallpapers()),
    [],
    'run node scripts/build-wallpapers.mjs and commit windoes/public/wallpapers/'
  );
});
