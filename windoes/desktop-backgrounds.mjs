// The wallpapers and patterns the Display Properties Background tab offers,
// and how the desktop draws a choice. Every wallpaper and pattern here is
// drawn for Windoes; none is a Windows wallpaper or pattern, or traced from
// one. `scripts/build-wallpapers.mjs` writes each wallpaper to
// `public/wallpapers/<id>.png`: a small pixel wallpaper from its text pixel
// file in `windoes/wallpaper-src/`, a rendered one from the code that draws
// it in `scripts/wallpaper-art.mjs`.

/**
 * @typedef {'center' | 'tile' | 'stretch'} WallpaperDisplay
 *
 * @typedef {Object} DesktopBackground
 * @property {string | null} wallpaper - Wallpaper id, or null for (None).
 * @property {WallpaperDisplay} display - How the wallpaper covers the screen.
 * @property {string | null} pattern - Pattern id, or null for (None).
 *
 * @typedef {Object} Wallpaper
 * @property {string} id
 * @property {string} name
 * @property {boolean} [rendered] - A full-screen picture drawn by code: it
 *   scales smoothly and starts stretched when chosen.
 */

/** @type {DesktopBackground} */
export const NO_BACKGROUND = { wallpaper: null, display: 'center', pattern: null };

/** @type {Wallpaper[]} */
export const WALLPAPERS = [
  { id: 'blue-hour', name: 'Blue Hour', rendered: true },
  { id: 'confetti', name: 'Confetti' },
  { id: 'fair-weather', name: 'Fair Weather', rendered: true },
  { id: 'green-hills', name: 'Green Hills' },
  { id: 'lattice', name: 'Lattice' },
  { id: 'night-sky', name: 'Night Sky' },
  { id: 'pebbles', name: 'Pebbles' },
  { id: 'still-life', name: 'Still Life', rendered: true },
];

/** @type {{ id: WallpaperDisplay, name: string }[]} */
export const WALLPAPER_DISPLAYS = [
  { id: 'center', name: 'Center' },
  { id: 'tile', name: 'Tile' },
  { id: 'stretch', name: 'Stretch' },
];

// An 8x8 two-colour pattern, as in 98: `#` draws in the pattern colour
// (`--desktop-pattern`), `.` shows the desktop colour.
export const PATTERNS = [
  {
    id: 'chevrons',
    name: 'Chevrons',
    rows: [
      '...##...',
      '..#..#..',
      '.#....#.',
      '#......#',
      '........',
      '........',
      '........',
      '........',
    ],
  },
  {
    id: 'diagonals',
    name: 'Diagonals',
    rows: [
      '#.......',
      '.#......',
      '..#.....',
      '...#....',
      '....#...',
      '.....#..',
      '......#.',
      '.......#',
    ],
  },
  {
    id: 'dots',
    name: 'Dots',
    rows: [
      '#.......',
      '........',
      '........',
      '........',
      '....#...',
      '........',
      '........',
      '........',
    ],
  },
  {
    id: 'grid',
    name: 'Grid',
    rows: [
      '########',
      '#.......',
      '#.......',
      '#.......',
      '#.......',
      '#.......',
      '#.......',
      '#.......',
    ],
  },
  {
    id: 'hearts',
    name: 'Hearts',
    rows: [
      '.##.##..',
      '#..#..#.',
      '#.....#.',
      '.#...#..',
      '..#.#...',
      '...#....',
      '........',
      '........',
    ],
  },
];

/**
 * The wallpaper with `id`, if there is one.
 *
 * @param {string} id
 */
export function wallpaperById(id) {
  return WALLPAPERS.find((wallpaper) => wallpaper.id === id);
}

/**
 * The pattern with `id`, if there is one.
 *
 * @param {string} id
 */
export function patternById(id) {
  return PATTERNS.find((pattern) => pattern.id === id);
}

/**
 * The background a stored value names: known ids and a known display only,
 * anything else as its (None) or Center default.
 *
 * @param {unknown} stored
 * @returns {DesktopBackground}
 */
export function validBackground(stored) {
  const value =
    stored && typeof stored === 'object' ? /** @type {Record<string, unknown>} */ (stored) : {};
  const display = WALLPAPER_DISPLAYS.find((mode) => mode.id === value.display);
  return {
    wallpaper:
      typeof value.wallpaper === 'string' && wallpaperById(value.wallpaper)
        ? value.wallpaper
        : null,
    display: display ? display.id : NO_BACKGROUND.display,
    pattern: typeof value.pattern === 'string' && patternById(value.pattern) ? value.pattern : null,
  };
}

/**
 * The background after a change from the Background tab. Picking a different
 * rendered wallpaper starts it stretched to fill the screen unless the change
 * names a display; picking the wallpaper already chosen, or a pixel
 * wallpaper, keeps the display there was.
 *
 * @param {DesktopBackground} current
 * @param {Partial<DesktopBackground>} change
 * @returns {DesktopBackground}
 */
export function changedBackground(current, change) {
  const picked =
    change.wallpaper && change.wallpaper !== current.wallpaper
      ? wallpaperById(change.wallpaper)
      : undefined;
  const display = picked?.rendered && !change.display ? { display: 'stretch' } : {};
  return validBackground({ ...current, ...display, ...change });
}

/**
 * Whether two backgrounds draw the same.
 *
 * @param {DesktopBackground} a
 * @param {DesktopBackground} b
 */
export function sameBackground(a, b) {
  return a.wallpaper === b.wallpaper && a.display === b.display && a.pattern === b.pattern;
}

/**
 * The URL of a wallpaper's picture, from the shell page.
 *
 * @param {string} id
 */
export function wallpaperUrl(id) {
  return `wallpapers/${id}.png`;
}

/**
 * A pattern as a CSS mask image: opaque where the pattern draws.
 *
 * @param {string[]} rows
 */
export function patternMask(rows) {
  const path = rows
    .flatMap((row, y) => [...row].map((cell, x) => (cell === '#' ? `M${x} ${y}h1v1h-1z` : '')))
    .join('');
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='8' height='8' shape-rendering='crispEdges'><path d='${path}'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
