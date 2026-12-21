#!/usr/bin/env node
/**
 * Builds the shell icons from their text pixel sources.
 *
 *   node scripts/build-shell-icons.mjs                 write the icons from icon-src/
 *   node scripts/build-shell-icons.mjs --check         fail when an icon differs from a fresh build
 *   node scripts/build-shell-icons.mjs --preview out.png
 *                                                      also draw every icon at 1x and 8x
 *
 * Every frame of `windoes/icon-src/<subject>.txt` becomes
 * `windoes/public/icons/<subject>-<frame>.png`. An icon has the frames `32`
 * (large icon, 32x32) and `16` (small icon, 16x16); each is drawn on its own
 * grid, never scaled from the other, as Windows 98 icons are. An icon the
 * shell shows only small (the Start flag, a tray icon, a Programs submenu
 * entry) has the frame `16` alone; one it shows only large (a Start menu
 * root item, the Run dialog) has the frame `32` alone.
 *
 * A toolbar button image has the frame `20` (a flat Explorer or Internet
 * Explorer toolbar button), and may add `16` (the same subject on a raised
 * dialog button). It is drawn once, in colour; the build derives the other
 * states Windows 98 shows:
 *
 *   <subject>-20.png            colour, shown on hover
 *   <subject>-20-grey.png       grey, shown at rest
 *   <subject>-<frame>-disabled.png
 *                               embossed: the dark pixels in the button
 *                               shadow, over a copy one pixel down and right
 *                               in the button highlight
 *
 * The last row and column of a toolbar frame stay transparent, so the
 * embossed copy fits. The shell reads each file at its natural size. The
 * output is committed; `--check` (run by the unit tests) keeps it in step
 * with the source.
 *
 * A brand box image (the flag at the right end of the Explorer and Internet
 * Explorer toolbar bands) has the frame `36`, the still image, then the
 * animation frames `36-1`, `36-2`, ... in the order they play. 36 is the
 * band's 38 px content height less the box's 1 px sunken edge. The build
 * writes them side by side, still frame first, as one strip
 * `<subject>-36.png`, so the box has every frame before it first animates.
 *
 * The source format is the one in scripts/pixel-sheet.mjs, shared with the
 * Winamp skin:
 * `color C #RRGGBB` or `color C none` lines, then `frame NAME` blocks of grid
 * rows. Every colour is one of the 16 standard VGA colours, the palette of a
 * 16-colour Windows 98 icon, and every pixel is fully opaque or fully
 * transparent.
 *
 * All icons in icon-src/ are drawn for Windoes, pixel by pixel. No Microsoft
 * icon is traced, extracted or converted; Windows 98 screenshots set only the
 * size, palette and style targets.
 */

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PixelSourceError, encodePng, parseSheet, pngMatches } from './pixel-sheet.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const SRC_DIR = join(ROOT, 'windoes/icon-src');
export const OUT_DIR = join(ROOT, 'windoes/public/icons');

const SIZES = { 36: 36, 32: 32, 20: 20, 16: 16 };

// The 16 standard VGA colours.
const VGA = new Set(
  [
    '000000',
    '800000',
    '008000',
    '808000',
    '000080',
    '800080',
    '008080',
    'c0c0c0',
    '808080',
    'ff0000',
    '00ff00',
    'ffff00',
    '0000ff',
    'ff00ff',
    '00ffff',
    'ffffff',
  ].map((hex) => parseInt(hex, 16))
);

// The frame lists a source may have: a full icon, a small-only or large-only
// icon, or a toolbar button image with an optional dialog-button size.
const FRAME_SETS = ['32 16', '16', '32', '20', '20 16'];

// A brand box: the still frame `36`, then one or more numbered animation frames.
const isBrandFrames = (names) =>
  names.length > 1 && names.every((name, i) => name === (i === 0 ? '36' : `36-${i}`));

const isToolbar = (sheet) => sheet.frames[0].name === '20';
const isBrand = (sheet) => sheet.frames[0].name === '36';

/** The frames of a brand box side by side, in source order. */
function stripImage(frames) {
  const { w, h } = frames[0];
  const strip = { w: w * frames.length, h, pixels: new Uint8Array(w * frames.length * h * 4) };
  frames.forEach((frame, n) => {
    for (let y = 0; y < h; y++) {
      strip.pixels.set(
        frame.pixels.subarray(y * w * 4, (y + 1) * w * 4),
        (y * strip.w + n * w) * 4
      );
    }
  });
  return strip;
}

function checkIcon(file, sheet) {
  const names = sheet.frames.map((f) => f.name);
  if (!FRAME_SETS.includes(names.join(' ')) && !isBrandFrames(names)) {
    throw new PixelSourceError(
      `${file}: frames must be "32" then "16", "16" or "32" alone, "20" with an optional "16", or "36" then "36-1", "36-2", ..., got "${names.join(' ')}"`
    );
  }
  for (const frame of sheet.frames) {
    const size = SIZES[frame.name.split('-')[0]];
    if (frame.w !== size || frame.h !== size) {
      throw new PixelSourceError(
        `${file}:${frame.line}: frame ${frame.name} is ${frame.w}x${frame.h}, must be ${size}x${size}`
      );
    }
    const p = frame.pixels;
    for (let i = 0; i < p.length; i += 4) {
      if (p[i + 3] === 0) continue;
      const at = i / 4;
      const x = at % size;
      const y = Math.floor(at / size);
      if (!VGA.has((p[i] << 16) | (p[i + 1] << 8) | p[i + 2])) {
        throw new PixelSourceError(
          `${file}:${frame.line}: frame ${frame.name} pixel ${x},${y} is not a VGA colour`
        );
      }
      if (isToolbar(sheet) && (x === size - 1 || y === size - 1)) {
        throw new PixelSourceError(
          `${file}:${frame.line}: frame ${frame.name} pixel ${x},${y} is in the last row or column, which the embossed state needs`
        );
      }
    }
  }
}

// The VGA greys of the rest state: black, dark grey, the button face and
// white.
const GREYS = [0, 128, 192, 255];

/**
 * The rest-state grey of the opaque pixel at byte `i`: the VGA grey nearest
 * the mean of its channels. Navy, maroon and dark green become black; red,
 * green, blue, olive, teal and purple dark grey; yellow, cyan and magenta the
 * button face.
 */
function restGrey(p, i) {
  const mean = (p[i] + p[i + 1] + p[i + 2]) / 3;
  return GREYS.reduce((a, b) => (Math.abs(b - mean) < Math.abs(a - mean) ? b : a));
}

/** The rest state: every pixel in its rest-state grey. */
function greyImage(frame) {
  const pixels = new Uint8Array(frame.pixels);
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] === 0) continue;
    const grey = restGrey(pixels, i);
    pixels.set([grey, grey, grey], i);
  }
  return { ...frame, pixels };
}

const SHADOW = [128, 128, 128, 255];
const HILIGHT = [255, 255, 255, 255];

/**
 * The disabled state: every pixel that is black or dark grey at rest, in the
 * button shadow, over a copy one pixel down and right in the button
 * highlight. Outlines and saturated fills keep their shape; light fills drop
 * out.
 */
function embossedImage(frame) {
  const { w, h } = frame;
  const pixels = new Uint8Array(w * h * 4);
  const dark = (x, y) => {
    const i = (y * w + x) * 4;
    return frame.pixels[i + 3] !== 0 && restGrey(frame.pixels, i) <= 128;
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (dark(x, y)) pixels.set(SHADOW, i);
      else if (x > 0 && y > 0 && dark(x - 1, y - 1)) pixels.set(HILIGHT, i);
    }
  }
  return { ...frame, pixels };
}

/**
 * Build every icon in memory.
 * Returns { icons, files }: parsed icons, and output file name → RGBA image,
 * each icon's files together in source order.
 */
export function buildIcons(srcDir = SRC_DIR) {
  const sources = readdirSync(srcDir)
    .filter((f) => f.endsWith('.txt'))
    .sort();
  const icons = sources.map((file) => {
    const sheet = parseSheet(file, readFileSync(join(srcDir, file), 'utf8'), { layout: false });
    checkIcon(file, sheet);
    return sheet;
  });
  const files = new Map();
  for (const icon of icons) {
    icon.outputs = [];
    if (isBrand(icon)) {
      const strip = stripImage(icon.frames);
      files.set(`${icon.name}-36.png`, strip);
      icon.outputs.push(strip);
      continue;
    }
    for (const frame of icon.frames) {
      const base = `${icon.name}-${frame.name}`;
      const add = (name, image) => {
        files.set(name, image);
        icon.outputs.push(image);
      };
      add(`${base}.png`, frame);
      if (!isToolbar(icon)) continue;
      if (frame.name === '20') add(`${base}-grey.png`, greyImage(frame));
      add(`${base}-disabled.png`, embossedImage(frame));
    }
  }
  return { icons, files };
}

// The file names the build writes: `<subject>-<frame>.png`, with `-grey` or
// `-disabled` for a toolbar state. Other files in public/icons/ are not built.
const BUILT_NAME = /^[a-z0-9-]+-(36|32|20|16)(-grey|-disabled)?\.png$/;

/**
 * Every built icon that is missing from `outDir` or differs from it, and
 * every file there with a built name whose source frame no longer exists,
 * as messages.
 */
export function checkIcons(files, outDir = OUT_DIR) {
  const problems = [];
  for (const name of readdirSync(outDir).sort()) {
    if (BUILT_NAME.test(name) && !files.has(name)) problems.push(`${name}: no source frame`);
  }
  for (const [name, image] of files) {
    const path = join(outDir, name);
    if (!existsSync(path)) problems.push(`${name}: missing`);
    else if (!pngMatches(readFileSync(path), image)) problems.push(`${name}: pixels differ`);
  }
  return problems;
}

// ── Owner preview ───────────────────────────────────────────────────────────

const ZOOM = 8;
const GAP = 8;
// Each icon is drawn on the desktop teal and on the window grey.
const BACKGROUNDS = [
  [0, 128, 128, 255],
  [192, 192, 192, 255],
];

/**
 * One image: a row per icon, a column per background; each holds every file
 * of the icon at 1x, then at 8x.
 */
export function renderPreview(icons) {
  const cell = (size, zoom) => size * zoom + GAP;
  const rowW = (outputs, zoom) => outputs.reduce((sum, f) => sum + cell(f.w, zoom), 0);
  const columnW = GAP + Math.max(...icons.map((i) => rowW(i.outputs, 1) + rowW(i.outputs, ZOOM)));
  const rowH = (icon) => GAP + Math.max(...icon.outputs.map((f) => f.h)) * ZOOM;
  const w = columnW * BACKGROUNDS.length;
  const h = GAP + icons.reduce((sum, icon) => sum + rowH(icon), 0);
  const image = { w, h, pixels: new Uint8Array(w * h * 4) };
  BACKGROUNDS.forEach((bg, column) => {
    const left = column * columnW;
    for (let y = 0; y < h; y++) {
      for (let x = left; x < left + columnW; x++) image.pixels.set(bg, (y * w + x) * 4);
    }
    let y = GAP;
    for (const icon of icons) {
      let x = left + GAP;
      for (const zoom of [1, ZOOM]) {
        for (const frame of icon.outputs) {
          draw(image, frame, x, y, zoom);
          x += cell(frame.w, zoom);
        }
      }
      y += rowH(icon);
    }
  });
  return image;
}

function draw(image, frame, left, top, zoom) {
  for (let y = 0; y < frame.h * zoom; y++) {
    for (let x = 0; x < frame.w * zoom; x++) {
      const src = (Math.floor(y / zoom) * frame.w + Math.floor(x / zoom)) * 4;
      if (frame.pixels[src + 3] === 0) continue;
      image.pixels.set(frame.pixels.subarray(src, src + 4), ((top + y) * image.w + left + x) * 4);
    }
  }
}

// ── Command line ────────────────────────────────────────────────────────────

function main(argv) {
  const check = argv.includes('--check');
  const previewAt = argv.indexOf('--preview');
  let built;
  try {
    built = buildIcons();
  } catch (err) {
    if (!(err instanceof PixelSourceError)) throw err;
    console.error(`icon-src error: ${err.message}`);
    return 1;
  }
  const names = built.icons.map((icon) => icon.name).join(', ');
  if (check) {
    const problems = checkIcons(built.files);
    if (problems.length) {
      console.error('public/icons/ is out of date with icon-src/:');
      for (const p of problems) console.error(`  ${p}`);
      console.error('Run: node scripts/build-shell-icons.mjs');
      return 1;
    }
    console.log(`public/icons/ matches icon-src/ (${names})`);
  } else {
    for (const [name, image] of built.files) writeFileSync(join(OUT_DIR, name), encodePng(image));
    console.log(`Wrote ${built.files.size} icons to public/icons/ (${names})`);
  }
  if (previewAt !== -1) {
    const out = argv[previewAt + 1];
    if (!out) {
      console.error('--preview needs a file path');
      return 1;
    }
    writeFileSync(out, encodePng(renderPreview(built.icons)));
    console.log(`Wrote preview ${out}`);
  }
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
