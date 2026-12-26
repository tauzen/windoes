// The colour schemes of the Appearance tab, in the order of its Scheme list.
// The colours live in styles/base.css, one block per `data-scheme` id.

/** @typedef {{ id: string, name: string }} ColourScheme */

/** @type {ColourScheme[]} */
export const COLOUR_SCHEMES = [
  { id: 'desert', name: 'Desert' },
  { id: 'high-contrast-black', name: 'High Contrast Black' },
  { id: 'lilac', name: 'Lilac' },
  { id: 'rainy-day', name: 'Rainy Day' },
  { id: 'spruce', name: 'Spruce' },
  { id: 'standard', name: 'Windows Standard' },
];

/** The scheme of a fresh desktop. */
export const STANDARD_SCHEME = 'standard';

/**
 * A known scheme id from saved or untrusted input; Windows Standard for
 * anything else.
 *
 * @param {unknown} value
 * @returns {string}
 */
export function validScheme(value) {
  return COLOUR_SCHEMES.some((scheme) => scheme.id === value)
    ? /** @type {string} */ (value)
    : STANDARD_SCHEME;
}
