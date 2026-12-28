#!/usr/bin/env node
/**
 * Builds the desktop wallpapers: the small pixel wallpapers from their text
 * pixel sources, and the full-screen rendered ones from the code that draws
 * them.
 *
 *   node scripts/build-wallpapers.mjs                write public/wallpapers/
 *   node scripts/build-wallpapers.mjs --check        fail when a wallpaper differs from a fresh build
 *   node scripts/build-wallpapers.mjs --preview DIR  also draw every wallpaper and pattern
 *                                                    at 1x and 4x into DIR
 *
 * A pixel wallpaper's `windoes/wallpaper-src/<id>.txt` holds one frame,
 * `wallpaper`, and becomes `windoes/public/wallpapers/<id>.png`. The source
 * format is the one in scripts/pixel-sheet.mjs. A rendered wallpaper (marked
 * `rendered` in the list) is drawn by scripts/wallpaper-art.mjs instead and
 * has no text source. Every pixel is opaque. The ids are the ones the
 * Background tab lists (windoes/desktop-backgrounds.mjs); a source without a
 * list entry, or an entry without a source, fails the build. The output is
 * committed; `--check` (run by the unit tests) keeps it in step with the
 * sources.
 *
 * Every wallpaper and pattern is drawn for Windoes. None is a Windows
 * wallpaper or pattern, or traced, extracted or converted from one.
 */

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PixelSourceError, encodePng, parseSheet, pngMatches } from './pixel-sheet.mjs';
import { PATTERNS, WALLPAPERS } from '../windoes/desktop-backgrounds.mjs';
import { ART } from './wallpaper-art.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const SRC_DIR = join(ROOT, 'windoes/wallpaper-src');
export const OUT_DIR = join(ROOT, 'windoes/public/wallpapers');

function fail(file, message) {
  throw new PixelSourceError(`${file}: ${message}`);
}

/**
 * Build every wallpaper in memory: output file name → RGBA image, in id order.
 */
export function buildWallpapers(srcDir = SRC_DIR) {
  const sources = readdirSync(srcDir)
    .filter((f) => f.endsWith('.txt'))
    .sort();
  const pixelIds = new Set(WALLPAPERS.filter((w) => !w.rendered).map((w) => w.id));
  const renderedIds = WALLPAPERS.filter((w) => w.rendered).map((w) => w.id);
  for (const id of pixelIds) {
    if (!sources.includes(`${id}.txt`))
      fail(`${id}.txt`, 'listed in desktop-backgrounds.mjs, missing');
  }
  for (const id of renderedIds) {
    if (!ART[id]) fail(`${id}`, 'rendered in desktop-backgrounds.mjs, no art in wallpaper-art.mjs');
  }
  for (const id of Object.keys(ART)) {
    if (!renderedIds.includes(id))
      fail(`${id}`, 'art not listed as rendered in desktop-backgrounds.mjs');
  }
  const files = new Map();
  for (const file of sources) {
    const sheet = parseSheet(file, readFileSync(join(srcDir, file), 'utf8'), { layout: false });
    if (!pixelIds.has(sheet.name))
      fail(file, 'not listed as a pixel wallpaper in desktop-backgrounds.mjs');
    if (sheet.frames.length !== 1 || sheet.frames[0].name !== 'wallpaper')
      fail(file, 'holds one frame, "wallpaper"');
    const [frame] = sheet.frames;
    for (let i = 3; i < frame.pixels.length; i += 4) {
      if (frame.pixels[i] !== 255) fail(file, 'every pixel is opaque');
    }
    files.set(`${sheet.name}.png`, frame);
  }
  for (const id of renderedIds) files.set(`${id}.png`, ART[id]());
  return new Map([...files].sort(([a], [b]) => a.localeCompare(b)));
}

/** Whether the wallpaper file `name` is a rendered one, stored with row filters. */
function isRendered(name) {
  return WALLPAPERS.some((w) => w.rendered && `${w.id}.png` === name);
}

/** A wallpaper as PNG bytes. */
export function wallpaperPng(name, image) {
  return encodePng(image, { filtered: isRendered(name) });
}

/**
 * Every built wallpaper that is missing from `outDir` or differs from it,
 * and every other file there, as messages.
 */
export function checkWallpapers(files, outDir = OUT_DIR) {
  const problems = [];
  const present = existsSync(outDir) ? readdirSync(outDir).sort() : [];
  for (const name of present) {
    if (!files.has(name)) problems.push(`${name}: no source`);
  }
  for (const [name, image] of files) {
    const path = join(outDir, name);
    if (!existsSync(path)) problems.push(`${name}: missing`);
    else if (!pngMatches(readFileSync(path), image)) problems.push(`${name}: pixels differ`);
  }
  return problems;
}

// ── Owner preview ───────────────────────────────────────────────────────────

const ZOOM = 4;
// Patterns draw black over the default desktop colour, on a 4 by 4 patch of tiles.
const PATTERN_INK = [0, 0, 0, 255];
const PATTERN_PAPER = [0, 128, 128, 255];
const PATTERN_PATCH = 32;

/** A 32x32 patch of a pattern's 8x8 tile. */
export function patternImage(rows) {
  const w = PATTERN_PATCH;
  const pixels = new Uint8Array(w * w * 4);
  for (let y = 0; y < w; y++) {
    for (let x = 0; x < w; x++) {
      pixels.set(rows[y % 8][x % 8] === '#' ? PATTERN_INK : PATTERN_PAPER, (y * w + x) * 4);
    }
  }
  return { w, h: w, pixels };
}

function zoomed(image, zoom) {
  const w = image.w * zoom;
  const h = image.h * zoom;
  const pixels = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const src = (Math.floor(y / zoom) * image.w + Math.floor(x / zoom)) * 4;
      pixels.set(image.pixels.subarray(src, src + 4), (y * w + x) * 4);
    }
  }
  return { w, h, pixels };
}

// A rendered wallpaper's 4x preview zooms into this much of its centre.
const CROP_WIDTH = 256;
const CROP_HEIGHT = 192;

function centreCrop(image) {
  const left = (image.w - CROP_WIDTH) >> 1;
  const top = (image.h - CROP_HEIGHT) >> 1;
  const pixels = new Uint8Array(CROP_WIDTH * CROP_HEIGHT * 4);
  for (let y = 0; y < CROP_HEIGHT; y++) {
    const from = ((top + y) * image.w + left) * 4;
    pixels.set(image.pixels.subarray(from, from + CROP_WIDTH * 4), y * CROP_WIDTH * 4);
  }
  return { w: CROP_WIDTH, h: CROP_HEIGHT, pixels };
}

/**
 * Write `wallpaper-<id>-1x.png`, `-4x.png` and `pattern-<id>-1x.png`, `-4x.png`
 * into `dir`. A rendered wallpaper's 4x preview is its centre only.
 */
export function writePreviews(files, dir) {
  mkdirSync(dir, { recursive: true });
  const images = [
    ...[...files].map(([name, image]) => [
      `wallpaper-${name.replace(/\.png$/, '')}`,
      image,
      isRendered(name) ? centreCrop(image) : image,
    ]),
    ...PATTERNS.map((pattern) => {
      const image = patternImage(pattern.rows);
      return [`pattern-${pattern.id}`, image, image];
    }),
  ];
  for (const [name, image, zoomPart] of images) {
    writeFileSync(join(dir, `${name}-1x.png`), encodePng(image, { filtered: true }));
    writeFileSync(
      join(dir, `${name}-${ZOOM}x.png`),
      encodePng(zoomed(zoomPart, ZOOM), { filtered: true })
    );
  }
  return images.length;
}

// ── Command line ────────────────────────────────────────────────────────────

function main(argv) {
  const check = argv.includes('--check');
  const previewAt = argv.indexOf('--preview');
  let files;
  try {
    files = buildWallpapers();
  } catch (err) {
    if (!(err instanceof PixelSourceError)) throw err;
    console.error(`wallpaper-src error: ${err.message}`);
    return 1;
  }
  if (check) {
    const problems = checkWallpapers(files);
    if (problems.length) {
      console.error('public/wallpapers/ is out of date with wallpaper-src/ and wallpaper-art.mjs:');
      for (const p of problems) console.error(`  ${p}`);
      console.error('Run: node scripts/build-wallpapers.mjs');
      return 1;
    }
    console.log(
      `public/wallpapers/ matches wallpaper-src/ and wallpaper-art.mjs (${files.size} wallpapers)`
    );
  } else {
    mkdirSync(OUT_DIR, { recursive: true });
    for (const [name, image] of files)
      writeFileSync(join(OUT_DIR, name), wallpaperPng(name, image));
    console.log(`Wrote ${files.size} wallpapers to public/wallpapers/`);
  }
  if (previewAt !== -1) {
    const dir = argv[previewAt + 1];
    if (!dir) {
      console.error('--preview needs a directory');
      return 1;
    }
    console.log(`Wrote 1x and ${ZOOM}x previews of ${writePreviews(files, dir)} images to ${dir}`);
  }
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
