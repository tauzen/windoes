// Pipes, the Windoes screensaver: tubes grow across a grid in straight runs
// and right-angle turns, one bright colour per pipe, with a ball joint at each
// bend and at both ends. When the grid is full the screen clears and the
// pipes start again. Drawn for Windoes; no Windows screensaver art is copied.
//
// Every pixel is a whole-pixel rectangle or a sprite built from computed
// pixels, and the only randomness is a seeded generator, so a given size and
// seed draws the same picture, crisp at 1x, in every browser. Empty screen is
// transparent: the element under the canvas paints the black.

/** The pipe colours: bright primaries and secondaries, as RGB. */
const PIPE_COLOURS = [
  [255, 32, 32],
  [32, 224, 32],
  [48, 96, 255],
  [255, 224, 32],
  [255, 48, 255],
  [32, 224, 255],
  [255, 144, 16],
  [232, 232, 232],
];

// A pipe goes straight on this often when it may; otherwise it turns.
const STRAIGHT_CHANCE = 0.7;
// The screen clears when this share of the grid holds pipe.
const FULL_SHARE = 0.55;

const DIRECTIONS = [
  { dx: 1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 },
  { dx: 0, dy: -1 },
];

/**
 * A seeded generator of numbers in [0, 1) (mulberry32).
 *
 * @param {number} seed
 */
function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * The colour of a lit point of a pipe: dark where it faces away from the
 * light, the pipe colour where it faces it, white in the highlight.
 *
 * @param {number[]} colour
 * @param {number} lit - How directly the surface faces the light, 0 to 1.
 */
function shade(colour, lit) {
  const diffuse = 0.18 + 0.82 * lit;
  const shine = Math.pow(lit, 24) * 0.85;
  return colour.map((c) => Math.min(255, Math.round(c * diffuse * (1 - shine) + 255 * shine)));
}

/** @param {number[]} rgb */
function css(rgb) {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

/**
 * The colour of each pixel line across a tube `width` pixels wide, lit from
 * the top (horizontal tube) or the left (vertical tube).
 *
 * @param {number[]} colour
 * @param {number} width
 */
function tubeLines(colour, width) {
  const lines = [];
  for (let i = 0; i < width; i++) {
    const u = ((i + 0.5) / width) * 2 - 1;
    const z = Math.sqrt(1 - u * u);
    lines.push(css(shade(colour, Math.max(0, Math.min(1, 0.8 * z - 0.6 * u)))));
  }
  return lines;
}

/**
 * A ball `size` pixels across, lit from the top left, drawn into a canvas made
 * by `makeCanvas`. Pixels outside the ball stay transparent.
 *
 * @param {number[]} colour
 * @param {number} size
 * @param {(width: number, height: number) => HTMLCanvasElement | OffscreenCanvas} makeCanvas
 */
function ballSprite(colour, size, makeCanvas) {
  const canvas = makeCanvas(size, size);
  const ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
  const image = ctx.createImageData(size, size);
  const light = [-0.5, -0.5, Math.SQRT1_2];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = ((x + 0.5) / size) * 2 - 1;
      const v = ((y + 0.5) / size) * 2 - 1;
      const r2 = u * u + v * v;
      if (r2 > 1) continue;
      const z = Math.sqrt(1 - r2);
      const lit = Math.max(0, u * light[0] + v * light[1] + z * light[2]);
      const [red, green, blue] = shade(colour, lit);
      const i = (y * size + x) * 4;
      image.data[i] = red;
      image.data[i + 1] = green;
      image.data[i + 2] = blue;
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

/**
 * Start Pipes on `canvas`. Each `step()` grows the current pipe by one grid
 * cell, starts a new pipe, or clears a full screen.
 *
 * @param {HTMLCanvasElement} canvas
 * @param {{ cell: number, seed?: number }} options - `cell`: grid cell size in pixels.
 */
export function createPipes(canvas, { cell, seed = 1 }) {
  const ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
  const { width, height } = canvas;
  const random = seededRandom(seed);
  const cols = Math.max(1, Math.floor(width / cell));
  const rows = Math.max(1, Math.floor(height / cell));
  const originX = Math.floor((width - cols * cell) / 2);
  const originY = Math.floor((height - rows * cell) / 2);
  const tube = Math.max(2, Math.round(cell * 0.45));
  const ball = Math.max(tube + 2, Math.round(cell * 0.7));
  const filled = new Uint8Array(cols * rows);
  const makeCanvas = (w, h) => {
    const sprite = canvas.ownerDocument.createElement('canvas');
    sprite.width = w;
    sprite.height = h;
    return sprite;
  };
  const looks = PIPE_COLOURS.map((colour) => ({
    lines: tubeLines(colour, tube),
    ball: ballSprite(colour, ball, makeCanvas),
  }));

  let filledCount = 0;
  /** @type {{ x: number, y: number, dir: number, look: (typeof looks)[number], start: boolean } | null} */
  let pipe = null;

  const centreX = (x) => originX + x * cell + Math.floor(cell / 2);
  const centreY = (y) => originY + y * cell + Math.floor(cell / 2);
  const isFree = (x, y) => x >= 0 && y >= 0 && x < cols && y < rows && !filled[y * cols + x];
  const fill = (x, y) => {
    filled[y * cols + x] = 1;
    filledCount += 1;
  };

  function drawBall(x, y, look) {
    const half = Math.floor(ball / 2);
    ctx.drawImage(look.ball, centreX(x) - half, centreY(y) - half);
  }

  // The tube from the centre of cell (x, y) to the centre of the next cell in
  // `dir`, one rectangle per pixel line across it.
  function drawTube(x, y, dir, look) {
    const { dx, dy } = DIRECTIONS[dir];
    const half = Math.floor(tube / 2);
    const left = Math.min(centreX(x), centreX(x + dx));
    const top = Math.min(centreY(y), centreY(y + dy));
    const length = cell + 1;
    look.lines.forEach((colour, i) => {
      ctx.fillStyle = colour;
      if (dy === 0) ctx.fillRect(left, top - half + i, length, 1);
      else ctx.fillRect(left - half + i, top, 1, length);
    });
  }

  function clear() {
    ctx.clearRect(0, 0, width, height);
    filled.fill(0);
    filledCount = 0;
  }

  // A pipe starts in a random free cell, or in the first free cell after it.
  function startPipe() {
    if (filledCount >= cols * rows * FULL_SHARE) clear();
    const first = Math.floor(random() * cols * rows);
    for (let n = 0; n < cols * rows; n++) {
      const index = (first + n) % (cols * rows);
      if (filled[index]) continue;
      const x = index % cols;
      const y = Math.floor(index / cols);
      const look = looks[Math.floor(random() * looks.length)];
      fill(x, y);
      pipe = { x, y, dir: Math.floor(random() * DIRECTIONS.length), look, start: true };
      return;
    }
    clear();
  }

  function step() {
    if (!pipe) {
      startPipe();
      return;
    }
    const { x, y, dir, look, start } = pipe;
    const open = (d) => isFree(x + DIRECTIONS[d].dx, y + DIRECTIONS[d].dy);
    const turns = [(dir + 1) % 4, (dir + 3) % 4].filter(open);
    let next = dir;
    if (!open(dir) || (turns.length && random() >= STRAIGHT_CHANCE)) {
      if (!turns.length) {
        drawBall(x, y, look);
        pipe = null;
        return;
      }
      next = turns[Math.floor(random() * turns.length)];
    }
    const nx = x + DIRECTIONS[next].dx;
    const ny = y + DIRECTIONS[next].dy;
    drawTube(x, y, next, look);
    // The joint goes over the tubes that meet in it: at a bend and at the start.
    if (next !== dir || start) drawBall(x, y, look);
    fill(nx, ny);
    pipe = { x: nx, y: ny, dir: next, look, start: false };
  }

  clear();
  return { step };
}
