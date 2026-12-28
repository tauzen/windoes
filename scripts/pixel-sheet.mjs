/**
 * The text pixel format and PNG codec shared by the pixel-art builds:
 * the Winamp skin (build-winamp-skin.mjs), the shell icons
 * (build-shell-icons.mjs) and the UI font preview (build-ui-font.mjs).
 *
 * Source format, one directive per line; `#` at line start is a comment:
 *
 *   mode background|mask   background: the sheet is a sprite background.
 *                          mask: the sheet is an alpha mask filled with
 *                          `currentColor` (text whose colour CSS picks).
 *   width N                frames pack left to right in file order and wrap
 *                          before they pass N pixels.
 *   size WxH               optional: every frame must have this size.
 *   color C #RRGGBB        palette entry: grid character C is this colour.
 *   color C none           grid character C is transparent.
 *   ramp C #RRGGBB #RRGGBB ...
 *                          grid character C takes a colour from these stops,
 *                          linearly, per frame of a `levels` set.
 *   frame NAME             a frame; its grid rows follow, all one width.
 *   glyph X                a font glyph for the single character X (or the
 *                          word `space`); its frame name is the code point.
 *   levels NAME N          a template grid drawn N times as NAME-0..NAME-(N-1);
 *                          ramp characters run from the first stop to the last.
 *
 */

import { deflateSync, inflateSync, crc32 } from 'node:zlib';

// ── Parsing ─────────────────────────────────────────────────────────────────

export class PixelSourceError extends Error {}

function fail(file, line, message) {
  throw new PixelSourceError(`${file}:${line}: ${message}`);
}

function parseColor(file, line, text) {
  if (text === 'none') return [0, 0, 0, 0];
  const m = /^#([0-9a-fA-F]{6})$/.exec(text);
  if (!m) fail(file, line, `colour must be #RRGGBB or none, got "${text}"`);
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
}

/**
 * Parse one source file into { name, mode, width, size, frames[] }.
 * With `layout: false` the file is a set of separate frames, not a packed
 * sheet, and `mode` and `width` are not required. `charsets` maps a font
 * sheet's name to the characters it must define, no more and no fewer; a
 * sheet not named there may hold no glyphs.
 */
export function parseSheet(file, text, { layout = true, charsets = {} } = {}) {
  const name = file.replace(/\.txt$/, '');
  const sheet = { name, mode: null, width: null, size: null, frames: [] };
  const palette = new Map();
  const ramps = new Map();
  const lines = text.split('\n');
  let block = null; // the frame, glyph or levels block whose rows are being read

  const closeBlock = () => {
    if (!block) return;
    if (block.rows.length === 0)
      fail(file, block.line, `${block.kind} "${block.label}" has no rows`);
    sheet.frames.push(...expandBlock(file, block, palette, ramps));
    block = null;
  };

  lines.forEach((raw, index) => {
    const line = index + 1;
    const text = raw.replace(/\r$/, '');
    if (text.startsWith('#')) return;
    if (text.trim() === '') {
      closeBlock();
      return;
    }
    const [word, ...args] = text.split(' ');
    if (block && !['frame', 'glyph', 'levels'].includes(word)) {
      block.rows.push({ text, line });
      return;
    }
    closeBlock();
    switch (word) {
      case 'mode':
        if (!['background', 'mask'].includes(args[0]))
          fail(file, line, 'mode is background or mask');
        sheet.mode = args[0];
        break;
      case 'width':
        sheet.width = Number(args[0]);
        if (!Number.isInteger(sheet.width) || sheet.width < 1) fail(file, line, 'bad width');
        break;
      case 'size': {
        const m = /^(\d+)x(\d+)$/.exec(args[0] || '');
        if (!m) fail(file, line, 'size is WxH');
        sheet.size = [Number(m[1]), Number(m[2])];
        break;
      }
      case 'color':
      case 'ramp': {
        const [char, ...values] = args;
        if ([...(char || '')].length !== 1) fail(file, line, 'palette key is one character');
        if (palette.has(char) || ramps.has(char)) fail(file, line, `"${char}" is defined twice`);
        if (word === 'color') {
          if (values.length !== 1) fail(file, line, 'color takes one value');
          palette.set(char, parseColor(file, line, values[0]));
        } else {
          if (values.length < 2) fail(file, line, 'ramp takes two or more stops');
          ramps.set(
            char,
            values.map((v) => parseColor(file, line, v))
          );
        }
        break;
      }
      case 'frame':
        if (!/^[a-z0-9][a-z0-9-]*$/.test(args.join(' ')))
          fail(file, line, 'frame names are lower-case letters, digits and "-"');
        block = { kind: 'frame', label: args[0], line, rows: [] };
        break;
      case 'glyph': {
        const label = text.slice('glyph '.length);
        const char = label === 'space' ? ' ' : label;
        if ([...char].length !== 1) fail(file, line, 'glyph takes one character or "space"');
        block = { kind: 'glyph', label, char, line, rows: [] };
        break;
      }
      case 'levels': {
        const count = Number(args[1]);
        if (!/^[a-z0-9][a-z0-9-]*$/.test(args[0] || '') || !Number.isInteger(count) || count < 2)
          fail(file, line, 'levels takes a name and a count of 2 or more');
        block = { kind: 'levels', label: args[0], count, line, rows: [] };
        break;
      }
      default:
        fail(file, line, `unknown directive "${word}"`);
    }
  });
  closeBlock();

  if (layout && !sheet.mode) fail(file, 1, 'missing "mode"');
  if (layout && !sheet.width) fail(file, 1, 'missing "width"');
  const seen = new Set();
  for (const frame of sheet.frames) {
    if (seen.has(frame.name)) fail(file, frame.line, `frame "${frame.name}" is defined twice`);
    seen.add(frame.name);
    if (sheet.size && (frame.w !== sheet.size[0] || frame.h !== sheet.size[1]))
      fail(
        file,
        frame.line,
        `frame is ${frame.w}x${frame.h}, sheet size is ${sheet.size.join('x')}`
      );
    if (layout && frame.w > sheet.width) fail(file, frame.line, `frame is wider than the sheet`);
  }
  checkCharset(file, sheet, charsets);
  return sheet;
}

function lerpStops(stops, t) {
  const pos = t * (stops.length - 1);
  const i = Math.min(Math.floor(pos), stops.length - 2);
  const f = pos - i;
  return stops[i].map((c, k) => Math.round(c + (stops[i + 1][k] - c) * f));
}

/** Turn one parsed block into frames with RGBA pixels. */
function expandBlock(file, block, palette, ramps) {
  const width = [...block.rows[0].text].length;
  for (const row of block.rows) {
    if ([...row.text].length !== width)
      fail(file, row.line, `row is ${[...row.text].length} wide, first row is ${width}`);
    for (const char of row.text) {
      if (!palette.has(char) && !ramps.has(char))
        fail(file, row.line, `"${char}" is not in the palette`);
    }
  }
  const draw = (t) => {
    const pixels = new Uint8Array(width * block.rows.length * 4);
    block.rows.forEach((row, y) => {
      [...row.text].forEach((char, x) => {
        const rgba = palette.get(char) ?? lerpStops(ramps.get(char), t);
        pixels.set(rgba, (y * width + x) * 4);
      });
    });
    return pixels;
  };
  const base = { w: width, h: block.rows.length, line: block.line };
  if (block.kind === 'levels') {
    return Array.from({ length: block.count }, (_, i) => ({
      ...base,
      name: `${block.label}-${i}`,
      pixels: draw(i / (block.count - 1)),
    }));
  }
  if (block.kind === 'glyph') {
    return [
      { ...base, name: String(block.char.codePointAt(0)), char: block.char, pixels: draw(0) },
    ];
  }
  return [{ ...base, name: block.label, pixels: draw(0) }];
}

function checkCharset(file, sheet, charsets) {
  const expected = charsets[sheet.name];
  const glyphs = sheet.frames.filter((f) => f.char !== undefined).map((f) => f.char);
  if (!expected) {
    const fonts = Object.keys(charsets);
    if (glyphs.length)
      fail(file, 1, `glyphs belong in a font sheet${fonts.length ? ` (${fonts})` : ''}`);
    return;
  }
  const missing = expected.filter((c) => !glyphs.includes(c));
  const extra = glyphs.filter((c) => !expected.includes(c));
  if (missing.length) fail(file, 1, `missing glyphs: ${JSON.stringify(missing.join(''))}`);
  if (extra.length) fail(file, 1, `glyphs outside the charset: ${JSON.stringify(extra.join(''))}`);
  if (glyphs.length !== sheet.frames.length) fail(file, 1, 'a font sheet holds only glyphs');
}

// ── PNG ─────────────────────────────────────────────────────────────────────

function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'latin1');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

function ihdr(w, h) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(w, 0);
  header.writeUInt32BE(h, 4);
  header.set([8, 6, 0, 0, 0], 8); // 8-bit RGBA, deflate, adaptive filtering, no interlace
  return header;
}

/** Scanlines as stored in IDAT before compression: filter byte 0, then RGBA. */
function scanlines({ w, h, pixels }) {
  const raw = Buffer.alloc(h * (w * 4 + 1));
  for (let y = 0; y < h; y++) {
    raw.set(pixels.subarray(y * w * 4, (y + 1) * w * 4), y * (w * 4 + 1) + 1);
  }
  return raw;
}

// PNG filter predictors on one byte: a = left, b = above, c = above left.
function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

function predict(type, a, b, c) {
  if (type === 1) return a;
  if (type === 2) return b;
  if (type === 3) return (a + b) >> 1;
  if (type === 4) return paeth(a, b, c);
  return 0;
}

/**
 * Scanlines with each row's filter chosen by the smallest sum of signed
 * differences, the usual PNG heuristic. Smooth pictures compress far better
 * than with filter 0.
 */
function filteredScanlines({ w, h, pixels }) {
  const stride = w * 4;
  const raw = Buffer.alloc(h * (stride + 1));
  const row = new Uint8Array(stride);
  for (let y = 0; y < h; y++) {
    let best = Infinity;
    for (let type = 0; type <= 4; type++) {
      let sum = 0;
      for (let i = 0; i < stride; i++) {
        const at = y * stride + i;
        const a = i >= 4 ? pixels[at - 4] : 0;
        const b = y > 0 ? pixels[at - stride] : 0;
        const c = i >= 4 && y > 0 ? pixels[at - stride - 4] : 0;
        const value = (pixels[at] - predict(type, a, b, c)) & 255;
        row[i] = value;
        sum += value < 128 ? value : 256 - value;
      }
      if (sum < best) {
        best = sum;
        raw[y * (stride + 1)] = type;
        raw.set(row, y * (stride + 1) + 1);
      }
    }
  }
  return raw;
}

/** The RGBA pixels of inflated scanlines, or null when they do not fit. */
function unfilter(raw, w, h) {
  const stride = w * 4;
  if (raw.length !== h * (stride + 1)) return null;
  const pixels = new Uint8Array(h * stride);
  for (let y = 0; y < h; y++) {
    const type = raw[y * (stride + 1)];
    if (type > 4) return null;
    for (let i = 0; i < stride; i++) {
      const at = y * stride + i;
      const a = i >= 4 ? pixels[at - 4] : 0;
      const b = y > 0 ? pixels[at - stride] : 0;
      const c = i >= 4 && y > 0 ? pixels[at - stride - 4] : 0;
      pixels[at] = (raw[y * (stride + 1) + 1 + i] + predict(type, a, b, c)) & 255;
    }
  }
  return pixels;
}

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

/**
 * Encode an RGBA image { w, h, pixels } as a PNG. `filtered` picks a filter
 * per row, for smooth pictures; without it every row has filter 0.
 */
export function encodePng(image, { filtered = false } = {}) {
  const raw = filtered ? filteredScanlines(image) : scanlines(image);
  return Buffer.concat([
    PNG_SIGNATURE,
    chunk('IHDR', ihdr(image.w, image.h)),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/**
 * Whether PNG `bytes` hold exactly the RGBA image { w, h, pixels }. This
 * compares the header and the decoded pixels, not the file bytes, so another
 * zlib version or row filter cannot fail a `--check`.
 */
export function pngMatches(bytes, image) {
  if (!bytes.subarray(0, 8).equals(PNG_SIGNATURE)) return false;
  let header = null;
  const idat = [];
  for (let at = 8; at + 12 <= bytes.length; ) {
    const length = bytes.readUInt32BE(at);
    const type = bytes.toString('latin1', at + 4, at + 8);
    const data = bytes.subarray(at + 8, at + 8 + length);
    if (type === 'IHDR') header = Buffer.from(data);
    if (type === 'IDAT') idat.push(data);
    at += 12 + length;
  }
  if (!header || !header.equals(ihdr(image.w, image.h))) return false;
  let pixels;
  try {
    pixels = unfilter(inflateSync(Buffer.concat(idat)), image.w, image.h);
  } catch {
    return false;
  }
  return pixels !== null && Buffer.from(pixels.buffer).equals(Buffer.from(image.pixels));
}
