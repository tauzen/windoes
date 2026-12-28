/**
 * The full-screen wallpapers, drawn by code at 1024x768: a cloudy sky, a
 * ray-traced still life of glossy spheres on a checker floor, and a deep blue
 * with a soft light. scripts/build-wallpapers.mjs builds them beside the pixel
 * wallpapers. Each is our own picture, drawn here from numbers alone; none is
 * traced or converted from another image.
 *
 * The art uses only + - * /, Math.sqrt, Math.floor and integer hashing, which
 * JavaScript defines exactly, so every machine draws the same pixels and
 * `--check` holds.
 */

export const ART_WIDTH = 1024;
export const ART_HEIGHT = 768;

// ── Shared helpers ──────────────────────────────────────────────────────────

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0, edge1, v) {
  const t = clamp01((v - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function mix(a, b, t) {
  return a + (b - a) * t;
}

function mixColour(a, b, t) {
  return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
}

/** An opaque image whose pixel colour (0..255 floats) is `shade(x, y)`. */
function paint(shade) {
  const w = ART_WIDTH;
  const h = ART_HEIGHT;
  const pixels = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const [r, g, b] = shade(x, y);
      const at = (y * w + x) * 4;
      pixels[at] = Math.floor(clamp01(r / 255) * 255 + 0.5);
      pixels[at + 1] = Math.floor(clamp01(g / 255) * 255 + 0.5);
      pixels[at + 2] = Math.floor(clamp01(b / 255) * 255 + 0.5);
      pixels[at + 3] = 255;
    }
  }
  return { w, h, pixels };
}

/** A number in 0..1 for a lattice point, from an integer hash. */
function lattice(ix, iy, seed) {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  n ^= n >>> 16;
  return (n >>> 0) / 4294967296;
}

/** Smooth value noise in 0..1. */
function noise(x, y, seed) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const top = mix(lattice(ix, iy, seed), lattice(ix + 1, iy, seed), sx);
  const bottom = mix(lattice(ix, iy + 1, seed), lattice(ix + 1, iy + 1, seed), sx);
  return mix(top, bottom, sy);
}

/** Fractal noise in about 0..1: `octaves` layers, each twice as fine and half as strong. */
function fractal(x, y, octaves, seed) {
  let sum = 0;
  let weight = 0;
  let amplitude = 1;
  let scale = 1;
  for (let i = 0; i < octaves; i++) {
    sum += amplitude * noise(x * scale, y * scale, seed + i * 17);
    weight += amplitude;
    amplitude *= 0.5;
    scale *= 2;
  }
  return sum / weight;
}

// ── Fair Weather: soft clouds in a blue sky ─────────────────────────────────

const SKY_TOP = [38, 92, 178];
const SKY_HORIZON = [150, 192, 230];
const CLOUD_LIGHT = [250, 250, 252];
const CLOUD_SHADE = [168, 180, 202];

function fairWeather() {
  return paint((x, y) => {
    const v = y / ART_HEIGHT;
    const sky = mixColour(SKY_TOP, SKY_HORIZON, v * v);
    // The cloud layer recedes: lower clouds are flatter and smaller.
    const depth = 1 + 1.6 * v;
    let u = (x / ART_WIDTH) * 2.6 * depth;
    let w = (y / ART_HEIGHT) * 3.4 * depth * depth;
    // Warp the noise so the clouds billow instead of lining up on its grid.
    u += 0.9 * (fractal(u * 0.7, w * 0.7, 3, 31) - 0.5);
    w += 0.9 * (fractal(u * 0.7 + 5.3, w * 0.7, 3, 47) - 0.5);
    const density = fractal(u, w, 6, 11);
    const cover = smoothstep(0.47, 0.68, density) * (1 - 0.3 * v);
    // Light from above: a cloud is darker where the noise thins upward.
    const above = fractal(u, w - 0.08, 6, 11);
    const lit = clamp01(0.6 + (density - above) * 7);
    const cloud = mixColour(CLOUD_SHADE, CLOUD_LIGHT, lit);
    return mixColour(sky, cloud, cover);
  });
}

// ── Blue Hour: deep blue with a soft light ──────────────────────────────────

const DEEP_TOP = [2, 6, 34];
const DEEP_BOTTOM = [12, 30, 92];
const GLOW = [60, 120, 225];
const BEAM = [24, 52, 120];

function blueHour() {
  return paint((x, y) => {
    const v = y / ART_HEIGHT;
    const base = mixColour(DEEP_TOP, DEEP_BOTTOM, v);
    // A wide soft light low in the picture.
    const dx = (x - ART_WIDTH * 0.42) / ART_WIDTH;
    const dy = (y - ART_HEIGHT * 0.7) / ART_WIDTH;
    const glow = 1 / (1 + 9 * dx * dx + 60 * dy * dy);
    // Faint beams fanning down from beyond the top left corner; the share of
    // right in each step picks a beam, so they spread evenly.
    const bx = x + 0.2 * ART_WIDTH;
    const by = y + 0.3 * ART_HEIGHT;
    const reach = (bx + by) / (ART_WIDTH + ART_HEIGHT);
    const beam =
      smoothstep(0.45, 0.95, noise((bx / (bx + by)) * 14, 0.5, 5)) * smoothstep(1.2, 0.15, reach);
    const light = glow * glow;
    return [
      base[0] + GLOW[0] * light + BEAM[0] * beam,
      base[1] + GLOW[1] * light + BEAM[1] * beam,
      base[2] + GLOW[2] * light + BEAM[2] * beam,
    ];
  });
}

// ── Still Life: a ray-traced scene ──────────────────────────────────────────

function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function sub(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function add(a, b) {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function scale(a, s) {
  return [a[0] * s, a[1] * s, a[2] * s];
}

function normalize(a) {
  return scale(a, 1 / Math.sqrt(dot(a, a)));
}

function reflect(d, n) {
  return sub(d, scale(n, 2 * dot(d, n)));
}

/** `base` raised to a whole power, by squaring. */
function power(base, exponent) {
  let result = 1;
  let b = base;
  for (let e = exponent; e > 0; e >>= 1) {
    if (e & 1) result *= b;
    b *= b;
  }
  return result;
}

// Units: the floor is y = 0; colours are 0..1.
const SPHERES = [
  { centre: [-1.35, 0.9, 5.4], radius: 0.9, colour: [0.06, 0.06, 0.08], mirror: 0.85, shine: 64 },
  { centre: [0.75, 0.7, 4.6], radius: 0.7, colour: [0.85, 0.12, 0.1], mirror: 0.25, shine: 48 },
  { centre: [2.1, 0.5, 6.6], radius: 0.5, colour: [0.15, 0.3, 0.85], mirror: 0.3, shine: 48 },
  { centre: [-0.1, 0.35, 3.4], radius: 0.35, colour: [0.95, 0.78, 0.18], mirror: 0.2, shine: 32 },
];
const LIGHT = normalize([-0.55, 0.8, -0.35]);
const EYE = [0, 1.55, -1.2];
const FLOOR_DARK = [0.08, 0.32, 0.34];
const FLOOR_LIGHT = [0.92, 0.88, 0.76];
const HAZE_TOP = [0.12, 0.2, 0.42];
const HAZE_HORIZON = [0.78, 0.72, 0.84];
const BOUNCES = 3;

function backdrop(d) {
  return mixColour(HAZE_HORIZON, HAZE_TOP, clamp01(d[1] * 2.2));
}

/** The nearest hit along a ray: { t, sphere } or the floor, or null. */
function hit(origin, d) {
  let best = null;
  for (const sphere of SPHERES) {
    const oc = sub(origin, sphere.centre);
    const b = dot(oc, d);
    const c = dot(oc, oc) - sphere.radius * sphere.radius;
    const disc = b * b - c;
    if (disc <= 0) continue;
    const t = -b - Math.sqrt(disc);
    if (t > 1e-4 && (!best || t < best.t)) best = { t, sphere };
  }
  if (d[1] < 0) {
    const t = -origin[1] / d[1];
    if (t > 1e-4 && (!best || t < best.t)) best = { t, sphere: null };
  }
  return best;
}

function inShadow(point) {
  const found = hit(point, LIGHT);
  return found !== null && found.sphere !== null;
}

function trace(origin, d, depth) {
  const found = hit(origin, d);
  if (!found) return backdrop(d);
  const point = add(origin, scale(d, found.t));
  const lit = inShadow(point) ? 0 : 1;
  if (!found.sphere) {
    // The checker fades to its mean colour with distance, so it does not shimmer.
    const check = (Math.floor(point[0]) + Math.floor(point[2])) & 1;
    const fade = clamp01((found.t - 6) / 22);
    const tile = mixColour(
      check ? FLOOR_LIGHT : FLOOR_DARK,
      mixColour(FLOOR_DARK, FLOOR_LIGHT, 0.5),
      fade
    );
    const light = 0.35 + 0.65 * lit * clamp01(LIGHT[1]);
    let colour = scale(tile, light);
    if (depth < BOUNCES) {
      const mirrored = trace(point, reflect(d, [0, 1, 0]), depth + 1);
      colour = mixColour(colour, mirrored, 0.18);
    }
    // Haze towards the horizon.
    return mixColour(colour, backdrop(d), clamp01((found.t - 4) / 40));
  }
  const { sphere } = found;
  const n = scale(sub(point, sphere.centre), 1 / sphere.radius);
  const diffuse = clamp01(dot(n, LIGHT)) * lit;
  let colour = scale(sphere.colour, 0.22 + 0.78 * diffuse);
  if (depth < BOUNCES && sphere.mirror > 0) {
    const mirrored = trace(point, reflect(d, n), depth + 1);
    colour = mixColour(colour, mirrored, sphere.mirror);
  }
  const highlight = power(clamp01(dot(reflect(LIGHT, n), d) * -1), sphere.shine) * lit;
  return add(colour, [highlight, highlight, highlight]);
}

// Four rays a pixel, on a rotated grid, smooth the edges.
const SAMPLES = [
  [0.375, 0.125],
  [0.875, 0.375],
  [0.125, 0.625],
  [0.625, 0.875],
];

function stillLife() {
  const focal = 1.25;
  return paint((x, y) => {
    let sum = [0, 0, 0];
    for (const [sx, sy] of SAMPLES) {
      const px = ((x + sx) * 2 - ART_WIDTH) / ART_HEIGHT;
      const py = (ART_HEIGHT - (y + sy) * 2) / ART_HEIGHT;
      const d = normalize([px, py - 0.32, focal]);
      sum = add(sum, trace(EYE, d, 0));
    }
    return scale(sum, 255 / SAMPLES.length);
  });
}

/** Wallpaper id → function that draws it. */
export const ART = {
  'blue-hour': blueHour,
  'fair-weather': fairWeather,
  'still-life': stillLife,
};
