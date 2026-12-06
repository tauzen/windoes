#!/usr/bin/env node
/**
 * Builds the Windoes pixel fonts from text pixel sources: Windoes Sans (UI),
 * Windoes Mono (Notepad) and Windoes Text (BIOS and blue screens).
 *
 *   node scripts/build-ui-font.mjs                  write public/fonts/ from font-src/
 *   node scripts/build-ui-font.mjs --check          fail when public/fonts/ differs from a fresh build
 *   node scripts/build-ui-font.mjs --preview out.png
 *                                                   also draw every glyph and a sample line at 1x
 *
 * Every `windoes/font-src/<face>.txt` becomes `windoes/public/fonts/<face>.woff`.
 * The shell is served without a font build step, so the output is committed;
 * `--check` (run by the unit tests) keeps it in step with the source.
 *
 * Source format, one directive per line; `#` at line start is a comment:
 *
 *   family NAME     font family name, the same in every face of one family
 *   style NAME      Regular or Bold
 *   weight N        CSS / OS/2 weight class
 *   pitch fixed     optional: every glyph must have the same width, and the
 *                   font is marked monospaced
 *   charset ascii   optional: require only printable ASCII, not Latin-1
 *   grid R B E      optional: row count, last row above baseline and em pixels;
 *                   defaults to 13 10 11. Set before the glyphs. Text uses 16 13 16.
 *   glyph X         a glyph for the single character X, the word `space`, or
 *                   `U+XXXX`; R grid rows follow, all one width, '#' ink and
 *                   '.' empty. The width is the advance.
 *
 * One grid pixel is one CSS pixel at the face's native em size (11 px for
 * Sans and Mono, 16 px for Text). Every outline edge then falls on a device
 * pixel boundary and rasterizes with no partial coverage. Pixel squares are
 * merged into polygons; there are no curves and no hints. Each glyph is also
 * a COLR colour glyph in the text colour: browsers draw colour glyphs with
 * greyscale coverage, so sub-pixel (LCD, ClearType) filtering cannot add
 * coloured fringes to the hard edges.
 *
 * All glyphs in font-src/ are drawn for Windoes. No outline, bitmap or metric
 * table is taken from another font.
 */

import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync, inflateSync } from 'node:zlib';
import { encodePng } from './build-winamp-skin.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const SRC_DIR = join(ROOT, 'windoes/font-src');
export const OUT_DIR = join(ROOT, 'windoes/public/fonts');

const ROWS = 13;
const BASELINE_ROW = 10; // the last row above the baseline
const EM_PIXELS = 11;
const UNIT = 100; // font units per pixel
const VERSION = '1.000';
// head.created / head.modified: fixed so builds are reproducible (2026-11-29).
const BUILD_DATE = Math.floor(Date.UTC(2026, 10, 29) / 1000) + 2082844800;

const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
/** Code points every face must define: printable ASCII and Latin-1. */
export const REQUIRED = [...range(0x20, 0x7e), ...range(0xa0, 0xff)];

// ── Source ─────────────────────────────────────────────────────────────────

export function parseFace(file, text) {
  const face = {
    file,
    family: null,
    style: null,
    weight: null,
    fixed: false,
    glyphs: [],
    rows: ROWS,
    baseline: BASELINE_ROW,
    em: EM_PIXELS,
    ascii: false,
  };
  const fail = (line, msg) => {
    throw new Error(`${file}:${line}: ${msg}`);
  };
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trimEnd();
    if (line === '' || line.startsWith('#')) continue;
    const [word, ...rest] = line.split(' ');
    const arg = rest.join(' ');
    if (word === 'family') face.family = arg;
    else if (word === 'style') face.style = arg;
    else if (word === 'weight') face.weight = Number(arg);
    else if (line === 'pitch fixed') face.fixed = true;
    else if (line === 'charset ascii') face.ascii = true;
    else if (word === 'grid') {
      const [rows, baseline, em] = rest.map(Number);
      if (
        rest.length !== 3 ||
        ![rows, baseline, em].every(Number.isInteger) ||
        rows < 1 ||
        baseline < 0 ||
        baseline >= rows ||
        em < 1
      )
        fail(i + 1, 'grid needs row count, baseline row and em pixels');
      Object.assign(face, { rows, baseline, em });
    } else if (word === 'glyph') {
      const cp =
        arg === 'space'
          ? 0x20
          : /^U\+[0-9A-F]{4,6}$/.test(arg)
            ? parseInt(arg.slice(2), 16)
            : [...arg].length === 1
              ? arg.codePointAt(0)
              : fail(i + 1, `glyph needs one character, 'space' or U+XXXX, not '${arg}'`);
      const rows = lines.slice(i + 1, i + 1 + face.rows).map((r) => r.trimEnd());
      if (rows.length < face.rows || rows.some((r) => !/^[#.]+$/.test(r)))
        fail(i + 1, `glyph ${arg} needs ${face.rows} rows of '#' and '.'`);
      if (rows.some((r) => r.length !== rows[0].length))
        fail(i + 1, `glyph ${arg} rows differ in width`);
      if (face.glyphs.some((g) => g.cp === cp)) fail(i + 1, `glyph ${arg} is defined twice`);
      face.glyphs.push({ cp, rows, width: rows[0].length });
      i += face.rows;
    } else fail(i + 1, `unknown directive '${word}'`);
  }
  if (!face.family || !face.style || !(face.weight > 0))
    fail(1, 'family, style and weight are required');
  const missing = (face.ascii ? range(0x20, 0x7e) : REQUIRED).filter(
    (cp) => !face.glyphs.some((g) => g.cp === cp)
  );
  if (missing.length)
    fail(1, `missing glyphs: ${missing.map((cp) => String.fromCodePoint(cp)).join(' ')}`);
  if (face.fixed) {
    const wide = face.glyphs.filter((g) => g.width !== face.glyphs[0].width);
    if (wide.length)
      fail(
        1,
        `pitch fixed needs width ${face.glyphs[0].width}: ${wide.map((g) => String.fromCodePoint(g.cp)).join(' ')}`
      );
  }
  face.glyphs.sort((a, b) => a.cp - b.cp);
  return face;
}

export function readFaces(srcDir = SRC_DIR) {
  const faces = readdirSync(srcDir)
    .filter((f) => f.endsWith('.txt'))
    .sort()
    .map((f) => parseFace(f, readFileSync(join(srcDir, f), 'utf8')));
  const charset = (face) => face.glyphs.map((g) => g.cp).join();
  for (const face of faces) {
    const first = faces.find((f) => f.family === face.family);
    if (charset(face) !== charset(first))
      throw new Error(`${face.file}: character set differs from ${first.file}`);
    if (face.fixed !== first.fixed)
      throw new Error(`${face.file}: pitch differs from ${first.file}`);
  }
  return faces;
}

// ── Outlines ───────────────────────────────────────────────────────────────

/**
 * Trace the ink pixels of a glyph into closed polygons, clockwise around ink
 * (TrueType winding), in font units with y up and the baseline at 0.
 */
export function traceContours(rows, baseline = BASELINE_ROW) {
  const ink = (x, r) => r >= 0 && r < rows.length && x >= 0 && rows[r][x] === '#';
  const edges = [];
  for (let r = 0; r < rows.length; r++) {
    for (let x = 0; x < rows[r].length; x++) {
      if (!ink(x, r)) continue;
      const yb = baseline - r;
      const yt = yb + 1;
      if (!ink(x - 1, r)) edges.push([x, yb, x, yt]);
      if (!ink(x, r - 1)) edges.push([x, yt, x + 1, yt]);
      if (!ink(x + 1, r)) edges.push([x + 1, yt, x + 1, yb]);
      if (!ink(x, r + 1)) edges.push([x + 1, yb, x, yb]);
    }
  }
  const from = new Map();
  for (const e of edges) {
    const key = `${e[0]},${e[1]}`;
    if (!from.has(key)) from.set(key, []);
    from.get(key).push(e);
  }
  const used = new Set();
  const contours = [];
  for (const start of edges) {
    if (used.has(start)) continue;
    const points = [];
    let e = start;
    while (!used.has(e)) {
      used.add(e);
      points.push([e[0], e[1]]);
      const dx = e[2] - e[0];
      const dy = e[3] - e[1];
      const next = from.get(`${e[2]},${e[3]}`).filter((n) => !used.has(n) || n === start);
      // Where two ink pixels touch only at a corner, turn right so each
      // keeps its own contour.
      const turn = (n) => {
        const cross = dx * (n[3] - n[1]) - dy * (n[2] - n[0]);
        return cross < 0 ? 0 : cross === 0 ? 1 : 2;
      };
      next.sort((a, b) => turn(a) - turn(b));
      e = next[0];
    }
    // Drop points in the middle of straight runs.
    const n = points.length;
    const kept = points.filter((p, i) => {
      const a = points[(i + n - 1) % n];
      const b = points[(i + 1) % n];
      return (p[0] - a[0]) * (b[1] - p[1]) !== (p[1] - a[1]) * (b[0] - p[0]);
    });
    contours.push(kept.map(([x, y]) => [x * UNIT, y * UNIT]));
  }
  return contours;
}

// ── Binary helpers ─────────────────────────────────────────────────────────

class Writer {
  constructor() {
    this.bytes = [];
  }
  u8(v) {
    this.bytes.push(v & 0xff);
    return this;
  }
  u16(v) {
    return this.u8(v >> 8).u8(v);
  }
  i16(v) {
    return this.u16(v < 0 ? v + 0x10000 : v);
  }
  u32(v) {
    return this.u16(Math.floor(v / 0x10000)).u16(v % 0x10000);
  }
  tag(s) {
    for (const c of s) this.u8(c.charCodeAt(0));
    return this;
  }
  buf(b) {
    for (const v of b) this.u8(v);
    return this;
  }
  done() {
    return Buffer.from(this.bytes);
  }
}

const pad4 = (b) => (b.length % 4 ? Buffer.concat([b, Buffer.alloc(4 - (b.length % 4))]) : b);

function checksum(buf) {
  const b = pad4(buf);
  let sum = 0;
  for (let i = 0; i < b.length; i += 4) sum = (sum + b.readUInt32BE(i)) >>> 0;
  return sum;
}

function binarySearchFields(n, unitSize) {
  let entrySelector = 0;
  while (1 << (entrySelector + 1) <= n) entrySelector++;
  const searchRange = (1 << entrySelector) * unitSize;
  return [searchRange, entrySelector, n * unitSize - searchRange];
}

// ── Tables ─────────────────────────────────────────────────────────────────

function encodeGlyph(contours) {
  if (contours.length === 0) return { data: Buffer.alloc(0), bbox: null, points: 0 };
  const all = contours.flat();
  const bbox = [
    Math.min(...all.map((p) => p[0])),
    Math.min(...all.map((p) => p[1])),
    Math.max(...all.map((p) => p[0])),
    Math.max(...all.map((p) => p[1])),
  ];
  const w = new Writer().i16(contours.length);
  for (const v of bbox) w.i16(v);
  let end = -1;
  for (const c of contours) w.u16((end += c.length));
  w.u16(0); // no instructions
  const flags = [];
  const xs = new Writer();
  const ys = new Writer();
  let px = 0;
  let py = 0;
  for (const [x, y] of all) {
    const dx = x - px;
    const dy = y - py;
    px = x;
    py = y;
    let f = 0x01; // on curve
    if (dx === 0) f |= 0x10;
    else if (Math.abs(dx) < 256) {
      f |= 0x02 | (dx > 0 ? 0x10 : 0);
      xs.u8(Math.abs(dx));
    } else xs.i16(dx);
    if (dy === 0) f |= 0x20;
    else if (Math.abs(dy) < 256) {
      f |= 0x04 | (dy > 0 ? 0x20 : 0);
      ys.u8(Math.abs(dy));
    } else ys.i16(dy);
    flags.push(f);
  }
  for (const f of flags) w.u8(f);
  w.buf(xs.done()).buf(ys.done());
  return { data: w.done(), bbox, points: all.length, contours: contours.length };
}

const NOTDEF_ROWS = [
  '......',
  '......',
  '......',
  '#####.',
  '#...#.',
  '#...#.',
  '#...#.',
  '#...#.',
  '#...#.',
  '#...#.',
  '#####.',
  '......',
  '......',
];

function nameTable(face) {
  const full = face.style === 'Regular' ? face.family : `${face.family} ${face.style}`;
  const ps = `${face.family.replace(/ /g, '')}-${face.style}`;
  const strings = [
    [0, 'Copyright (c) 2026 Krzysztof Mioduszewski. Original design drawn for Windoes.'],
    [1, face.family],
    [2, face.style],
    [3, `${VERSION};${ps}`],
    [4, full],
    [5, `Version ${VERSION}`],
    [6, ps],
    [13, 'Licensed under the MIT License; see LICENSE.txt beside the font files.'],
  ];
  const storage = new Writer();
  const records = new Writer();
  for (const [id, s] of strings) {
    const start = storage.bytes.length;
    for (const c of s) storage.u16(c.charCodeAt(0));
    records
      .u16(3)
      .u16(1)
      .u16(0x409)
      .u16(id)
      .u16(storage.bytes.length - start)
      .u16(start);
  }
  return new Writer()
    .u16(0)
    .u16(strings.length)
    .u16(6 + strings.length * 12)
    .buf(records.done())
    .buf(storage.done())
    .done();
}

function cmapTable(glyphs) {
  // Format 4: one segment per run of consecutive code points and glyph ids.
  const segs = [];
  glyphs.forEach((g, i) => {
    const delta = i + 1 - g.cp; // glyph id minus code point; glyph 0 is .notdef
    const last = segs[segs.length - 1];
    if (last && g.cp === last.end + 1 && delta === last.delta) last.end = g.cp;
    else segs.push({ start: g.cp, end: g.cp, delta });
  });
  segs.push({ start: 0xffff, end: 0xffff, delta: 1 }); // maps 0xFFFF to glyph 0
  const [searchRange, entrySelector, rangeShift] = binarySearchFields(segs.length, 2);
  const sub = new Writer()
    .u16(4)
    .u16(16 + segs.length * 8)
    .u16(0)
    .u16(segs.length * 2)
    .u16(searchRange)
    .u16(entrySelector)
    .u16(rangeShift);
  for (const s of segs) sub.u16(s.end);
  sub.u16(0);
  for (const s of segs) sub.u16(s.start);
  for (const s of segs) sub.u16((s.delta + 0x10000) % 0x10000);
  for (let i = 0; i < segs.length; i++) sub.u16(0);
  return new Writer()
    .u16(0)
    .u16(2)
    .u16(0)
    .u16(3)
    .u32(20)
    .u16(3)
    .u16(1)
    .u32(20)
    .buf(sub.done())
    .done();
}

/** Build the TrueType (sfnt) tables of one face. */
export function buildTables(face) {
  const upm = face.em * UNIT;
  const ascent = (face.baseline + 1) * UNIT;
  const descent = (face.rows - face.baseline - 1) * UNIT;
  // A fixed-pitch face draws .notdef in its one cell width.
  const cell = face.fixed ? face.glyphs[0].width : NOTDEF_ROWS[0].length;
  const notdef = Array.from({ length: face.rows }, (_, r) =>
    (NOTDEF_ROWS[r] || '').padEnd(cell, '.').slice(0, cell)
  );
  const glyphs = [{ rows: notdef, width: cell }, ...face.glyphs];
  const base = glyphs.map((g) => ({
    ...encodeGlyph(traceContours(g.rows, face.baseline)),
    advance: g.width * UNIT,
  }));
  // Every inked glyph is also a one-layer colour glyph (COLR) painted in the
  // text colour. Browsers draw colour glyphs with greyscale coverage, never
  // sub-pixel (LCD / ClearType) filtering, so pixel-aligned edges stay hard.
  // The layer is a copy of the outline; the base glyph keeps its own outline
  // for renderers without COLR support.
  const colour = base.flatMap((g, gid) => (gid > 0 && g.bbox ? [gid] : []));
  const encoded = [...base, ...colour.map((gid) => base[gid])];
  const bold = face.weight >= 700;

  const glyf = new Writer();
  const loca = new Writer();
  for (const g of encoded) {
    loca.u32(glyf.bytes.length);
    glyf.buf(pad4(g.data));
  }
  loca.u32(glyf.bytes.length);

  const inked = encoded.filter((g) => g.bbox);
  const xMin = Math.min(...inked.map((g) => g.bbox[0]));
  const yMin = Math.min(...inked.map((g) => g.bbox[1]));
  const xMax = Math.max(...inked.map((g) => g.bbox[2]));
  const yMax = Math.max(...inked.map((g) => g.bbox[3]));
  const advanceMax = Math.max(...encoded.map((g) => g.advance));

  const head = new Writer()
    .u32(0x00010000)
    .u32(Math.round(Number(VERSION) * 0x10000))
    .u32(0) // checkSumAdjustment, set after assembly
    .u32(0x5f0f3cf5)
    .u16(0b1001) // baseline at y=0, integer ppem
    .u16(upm)
    .u32(0)
    .u32(BUILD_DATE)
    .u32(0)
    .u32(BUILD_DATE)
    .i16(xMin)
    .i16(yMin)
    .i16(xMax)
    .i16(yMax)
    .u16(bold ? 1 : 0)
    .u16(face.em)
    .i16(2)
    .i16(1) // long loca offsets
    .i16(0)
    .done();

  const hhea = new Writer()
    .u32(0x00010000)
    .i16(ascent)
    .i16(-descent)
    .i16(0)
    .u16(advanceMax)
    .i16(Math.min(...inked.map((g) => g.bbox[0])))
    .i16(Math.min(...inked.map((g) => g.advance - g.bbox[2])))
    .i16(xMax)
    .i16(1)
    .i16(0)
    .i16(0)
    .i16(0)
    .i16(0)
    .i16(0)
    .i16(0)
    .i16(0)
    .u16(encoded.length)
    .done();

  const hmtx = new Writer();
  for (const g of encoded) hmtx.u16(g.advance).i16(g.bbox ? g.bbox[0] : 0);

  const maxp = new Writer()
    .u32(0x00010000)
    .u16(encoded.length)
    .u16(Math.max(...encoded.map((g) => g.points)))
    .u16(Math.max(...inked.map((g) => g.contours)))
    .u16(0)
    .u16(0)
    .u16(2)
    .u16(0)
    .u16(0)
    .u16(0)
    .u16(0)
    .u16(0)
    .u16(0)
    .u16(0)
    .u16(0)
    .done();

  const inkHeight = (cp) => {
    const bbox = base[face.glyphs.findIndex((g) => g.cp === cp) + 1].bbox;
    return bbox[3] - bbox[1];
  };
  const xHeight = inkHeight(0x78);
  const capHeight = inkHeight(0x48);
  const os2 = new Writer()
    .u16(4)
    .i16(Math.round(base.reduce((s, g) => s + g.advance, 0) / base.length))
    .u16(face.weight)
    .u16(5)
    .u16(0) // fsType: installable embedding
    .i16(7 * UNIT)
    .i16(7 * UNIT)
    .i16(0)
    .i16(2 * UNIT)
    .i16(7 * UNIT)
    .i16(7 * UNIT)
    .i16(0)
    .i16(4 * UNIT)
    .i16(UNIT)
    .i16(3 * UNIT)
    .i16(0)
    // panose: sans, regular/bold, monospaced (9) or any proportion (0)
    .buf([2, 11, bold ? 8 : 5, face.fixed ? 9 : 0, 0, 0, 0, 0, 0, 0])
    .u32(0x80000003) // Basic Latin, Latin-1 Supplement, General Punctuation
    .u32(0)
    .u32(0)
    .u32(0)
    .tag('WNDS')
    .u16((bold ? 0x20 : 0x40) | 0x80) // BOLD or REGULAR, USE_TYPO_METRICS
    .u16(face.glyphs[0].cp)
    .u16(Math.min(0xffff, face.glyphs[face.glyphs.length - 1].cp))
    .i16(ascent)
    .i16(-descent)
    .i16(0)
    .u16(ascent)
    .u16(descent)
    .u32(1) // code page 1252, Latin 1
    .u32(0)
    .i16(xHeight)
    .i16(capHeight)
    .u16(0)
    .u16(0x20)
    .u16(1)
    .done();

  const post = new Writer()
    .u32(0x00030000)
    .u32(0) // italicAngle
    .i16(-UNIT)
    .i16(UNIT)
    .u32(face.fixed ? 1 : 0) // isFixedPitch
    .u32(0)
    .u32(0)
    .u32(0)
    .u32(0)
    .done();

  return {
    COLR: colrTable(colour, base.length),
    CPAL: CPAL,
    'OS/2': os2,
    cmap: cmapTable(face.glyphs),
    glyf: glyf.done(),
    head,
    hhea,
    hmtx: hmtx.done(),
    loca: loca.done(),
    maxp,
    name: nameTable(face),
    post,
  };
}

/** COLR v0: base glyph `colour[i]` has one layer, glyph `firstLayer + i`, in the text colour. */
function colrTable(colour, firstLayer) {
  const w = new Writer()
    .u16(0)
    .u16(colour.length)
    .u32(14)
    .u32(14 + colour.length * 6)
    .u16(colour.length);
  colour.forEach((gid, i) => w.u16(gid).u16(i).u16(1));
  colour.forEach((_, i) => w.u16(firstLayer + i).u16(0xffff)); // 0xFFFF: the current text colour
  return w.done();
}

/** CPAL v0: one palette with one entry (black); COLR layers use the text colour instead. */
const CPAL = new Writer().u16(0).u16(1).u16(1).u16(1).u32(14).u16(0).buf([0, 0, 0, 255]).done();

/** Assemble tables into a TrueType file and fix head.checkSumAdjustment. */
export function assembleSfnt(tables) {
  const tags = Object.keys(tables).sort();
  const [searchRange, entrySelector, rangeShift] = binarySearchFields(tags.length, 16);
  const dir = new Writer()
    .u32(0x00010000)
    .u16(tags.length)
    .u16(searchRange)
    .u16(entrySelector)
    .u16(rangeShift);
  let offset = 12 + tags.length * 16;
  for (const tag of tags) {
    dir.tag(tag).u32(checksum(tables[tag])).u32(offset).u32(tables[tag].length);
    offset += pad4(tables[tag]).length;
  }
  const font = Buffer.concat([dir.done(), ...tags.map((t) => pad4(tables[t]))]);
  const headOffset = font.readUInt32BE(12 + tags.indexOf('head') * 16 + 8);
  font.writeUInt32BE((0xb1b0afba - checksum(font)) >>> 0, headOffset + 8);
  tables.head = font.subarray(headOffset, headOffset + tables.head.length);
  return font;
}

/** Wrap a TrueType file as WOFF 1.0, each table zlib-compressed. */
export function encodeWoff(sfnt) {
  const numTables = sfnt.readUInt16BE(4);
  const entries = [];
  for (let i = 0; i < numTables; i++) {
    const at = 12 + i * 16;
    const tag = sfnt.subarray(at, at + 4).toString('latin1');
    const sum = sfnt.readUInt32BE(at + 4);
    const off = sfnt.readUInt32BE(at + 8);
    const len = sfnt.readUInt32BE(at + 12);
    const data = sfnt.subarray(off, off + len);
    const packed = deflateSync(data, { level: 9 });
    entries.push({ tag, sum, len, data: packed.length < len ? packed : data });
  }
  let offset = 44 + numTables * 20;
  const dir = new Writer();
  for (const e of entries) {
    dir.tag(e.tag).u32(offset).u32(e.data.length).u32(e.len).u32(e.sum);
    offset += pad4(e.data).length;
  }
  const header = new Writer()
    .tag('wOFF')
    .u32(0x00010000)
    .u32(offset)
    .u16(numTables)
    .u16(0)
    .u32(sfnt.length)
    .u16(1)
    .u16(0)
    .u32(0)
    .u32(0)
    .u32(0)
    .u32(0)
    .u32(0);
  return Buffer.concat([header.done(), dir.done(), ...entries.map((e) => pad4(e.data))]);
}

/** Table bytes of a WOFF file, decompressed. */
export function decodeWoffTables(woff) {
  const tables = {};
  for (let i = 0; i < woff.readUInt16BE(12); i++) {
    const at = 44 + i * 20;
    const tag = woff.subarray(at, at + 4).toString('latin1');
    const off = woff.readUInt32BE(at + 4);
    const comp = woff.readUInt32BE(at + 8);
    const orig = woff.readUInt32BE(at + 12);
    const data = woff.subarray(off, off + comp);
    tables[tag] = comp < orig ? inflateSync(data) : Buffer.from(data);
  }
  return tables;
}

export const outName = (face) => `${basename(face.file, '.txt')}.woff`;

/** Every output file: name and bytes. */
export function buildFonts(srcDir = SRC_DIR) {
  return readFaces(srcDir).map((face) => {
    const tables = buildTables(face);
    const sfnt = assembleSfnt(tables);
    return { face, name: outName(face), tables, woff: encodeWoff(sfnt) };
  });
}

/**
 * Compare fresh builds with the committed files table by table, after
 * decompression, so another zlib version cannot fail the check.
 * Returns the names of files that differ.
 */
export function checkFonts(fonts, outDir = OUT_DIR) {
  const stale = [];
  for (const { name, tables } of fonts) {
    let committed;
    try {
      committed = decodeWoffTables(readFileSync(join(outDir, name)));
    } catch {
      stale.push(name);
      continue;
    }
    const same =
      Object.keys(committed).sort().join() === Object.keys(tables).sort().join() &&
      Object.keys(tables).every((t) => committed[t].equals(tables[t]));
    if (!same) stale.push(name);
  }
  const expected = new Set(fonts.map((f) => f.name));
  for (const f of readdirSync(outDir).filter((f) => f.endsWith('.woff')))
    if (!expected.has(f)) stale.push(f);
  return stale;
}

// ── Preview ────────────────────────────────────────────────────────────────

/** Draw every glyph of every face and a sample line from the source grids. */
export function renderPreview(faces) {
  const sample = 'The quick brown fox jumps over the lazy dog. 0123456789';
  const lines = [];
  for (const face of faces) {
    const cps = face.glyphs.map((g) => g.cp);
    for (let i = 0; i < cps.length; i += 48)
      lines.push({ face, cps: cps.slice(i, i + 48), gap: 1 });
    lines.push({ face, cps: [...sample].map((c) => c.codePointAt(0)), gap: 0 });
  }
  const byCp = (face) => new Map(face.glyphs.map((g) => [g.cp, g]));
  const widthOf = (l) => {
    const map = byCp(l.face);
    return l.cps.reduce((s, cp) => s + map.get(cp).width + l.gap, 0);
  };
  const w = Math.max(...lines.map(widthOf)) + 8;
  const h = lines.reduce((sum, l) => sum + l.face.rows + 2, 8);
  const pixels = new Uint8Array(w * h * 4).fill(255);
  let top = 4;
  lines.forEach((l) => {
    const map = byCp(l.face);
    let x = 4;
    for (const cp of l.cps) {
      const g = map.get(cp);
      g.rows.forEach((row, r) =>
        [...row].forEach((c, cx) => {
          if (c !== '#') return;
          const at = ((top + r) * w + x + cx) * 4;
          pixels.set([0, 0, 0, 255], at);
        })
      );
      x += g.width + l.gap;
    }
    top += l.face.rows + 2;
  });
  return { w, h, pixels };
}

// ── CLI ────────────────────────────────────────────────────────────────────

function main(argv) {
  const fonts = buildFonts();
  const previewAt = argv.indexOf('--preview');
  if (previewAt >= 0) {
    writeFileSync(argv[previewAt + 1], encodePng(renderPreview(fonts.map((f) => f.face))));
    console.log(`preview: ${argv[previewAt + 1]}`);
  }
  if (argv.includes('--check')) {
    const stale = checkFonts(fonts);
    if (stale.length) {
      console.error(
        `out of date: ${stale.join(', ')}; run node scripts/build-ui-font.mjs and commit`
      );
      process.exit(1);
    }
    console.log(`${fonts.length} font files match font-src/`);
    return;
  }
  mkdirSync(OUT_DIR, { recursive: true });
  for (const { name, woff } of fonts) writeFileSync(join(OUT_DIR, name), woff);
  console.log(`wrote ${fonts.map((f) => f.name).join(', ')}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2));
}
