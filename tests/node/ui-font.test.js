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

test('text-mode font keeps an 8 by 16 cell for every printable ASCII glyph', async () => {
  const { buildFonts } = await import('../../scripts/build-ui-font.mjs');
  const font = buildFonts().find(({ face }) => face.family === 'Windoes Text');
  assert.ok(font, 'text-mode face is shipped');
  assert.deepEqual(
    font.face.glyphs.map((g) => g.cp),
    Array.from({ length: 95 }, (_, i) => i + 32)
  );
  assert.equal(font.tables.head.readUInt16BE(18), 1600, '16 px native em');
  assert.equal(font.tables.hhea.readInt16BE(4), 1400, '14 px ascent');
  assert.equal(font.tables.hhea.readInt16BE(6), -200, '2 px descent');
  for (let at = 0; at < font.tables.hmtx.length; at += 4)
    assert.equal(font.tables.hmtx.readUInt16BE(at), 800, '8 px advance, including colour layers');
});
