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
 * grid, never scaled from the other, as Windows 98 icons are. A glyph that
 * Windows 98 shows only small (the Start flag, a tray icon) has the frame
 * `16` alone. The shell reads each file at its natural size. The output is
 * committed; `--check` (run by the unit tests) keeps it in step with the
 * source.
 *
 * The source format is the Winamp skin's (scripts/build-winamp-skin.mjs):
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
import { SkinSourceError, encodePng, parseSheet, pngMatches } from './build-winamp-skin.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const SRC_DIR = join(ROOT, 'windoes/icon-src');
export const OUT_DIR = join(ROOT, 'windoes/public/icons');

const SIZES = { 32: 32, 16: 16 };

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

// The frame lists a source may have: a full icon, or a small-only glyph.
const FRAME_SETS = ['32 16', '16'];

function checkIcon(file, sheet) {
  const names = sheet.frames.map((f) => f.name).join(' ');
  if (!FRAME_SETS.includes(names)) {
    throw new SkinSourceError(
      `${file}: frames must be "32" then "16", or "16" alone, got "${names}"`
    );
  }
  for (const frame of sheet.frames) {
    const size = SIZES[frame.name];
    if (frame.w !== size || frame.h !== size) {
      throw new SkinSourceError(
        `${file}:${frame.line}: frame ${frame.name} is ${frame.w}x${frame.h}, must be ${size}x${size}`
      );
    }
    const p = frame.pixels;
    for (let i = 0; i < p.length; i += 4) {
      if (p[i + 3] === 0) continue;
      if (!VGA.has((p[i] << 16) | (p[i + 1] << 8) | p[i + 2])) {
        const at = i / 4;
        throw new SkinSourceError(
          `${file}:${frame.line}: frame ${frame.name} pixel ${at % size},${Math.floor(at / size)} is not a VGA colour`
        );
      }
    }
  }
}

/**
 * Build every icon in memory.
 * Returns { icons, files }: parsed icons, and output file name → RGBA image.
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
    for (const frame of icon.frames) files.set(`${icon.name}-${frame.name}.png`, frame);
  }
  return { icons, files };
}

/** Every built icon that is missing from `outDir` or differs from it, as messages. */
export function checkIcons(files, outDir = OUT_DIR) {
  const problems = [];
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

/** One image: per background, each icon's 32 and 16 at 1x, then at 8x. */
export function renderPreview(icons) {
  const cell = (size, zoom) => size * zoom + GAP;
  const rowW = (zoom) => GAP + icons.length * (cell(32, zoom) + cell(16, zoom));
  const w = rowW(ZOOM);
  const bandH = GAP + cell(32, 1) + cell(32, ZOOM);
  const h = bandH * BACKGROUNDS.length;
  const image = { w, h, pixels: new Uint8Array(w * h * 4) };
  BACKGROUNDS.forEach((bg, band) => {
    const top = band * bandH;
    for (let y = top; y < top + bandH; y++) {
      for (let x = 0; x < w; x++) image.pixels.set(bg, (y * w + x) * 4);
    }
    [1, ZOOM].forEach((zoom, row) => {
      let x = GAP;
      const y = top + GAP + (row ? cell(32, 1) : 0);
      for (const icon of icons) {
        for (const frame of icon.frames) {
          draw(image, frame, x, y, zoom);
          x += cell(frame.w, zoom);
        }
      }
    });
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
    if (!(err instanceof SkinSourceError)) throw err;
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
