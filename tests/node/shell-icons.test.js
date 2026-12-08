const test = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');

test('committed shell icons match a fresh build of windoes/icon-src', async () => {
  const { buildIcons, checkIcons } = await import('../../scripts/build-shell-icons.mjs');
  assert.deepEqual(
    checkIcons(buildIcons().files),
    [],
    'run node scripts/build-shell-icons.mjs and commit windoes/public/icons/'
  );
});

test('icon check names a built PNG whose source frame is gone, not a hand-made file', async () => {
  const { buildIcons, checkIcons } = await import('../../scripts/build-shell-icons.mjs');
  const { encodePng } = await import('../../scripts/pixel-sheet.mjs');
  const { files } = buildIcons();
  const dir = mkdtempSync(join(tmpdir(), 'shell-icons-'));
  try {
    for (const [name, image] of files) writeFileSync(join(dir, name), encodePng(image));
    writeFileSync(join(dir, 'gone-16.png'), encodePng(files.values().next().value));
    writeFileSync(join(dir, 'hand-made.png'), '');
    writeFileSync(join(dir, 'hand-made.svg'), '');
    assert.deepEqual(checkIcons(files, dir), ['gone-16.png: no source frame']);
  } finally {
    rmSync(dir, { recursive: true });
  }
});
