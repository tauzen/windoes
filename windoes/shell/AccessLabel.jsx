// Access keys, as in Windows 98: a menu or dialog label marks its access letter
// with `&` before it (`'&File'`, `'Shut &Down...'`); `&&` stands for a literal
// `&`. The letter draws underlined, inside a wrapper element, so the label's
// text content stays the plain text (`File`). A label without a mark draws
// plain; menus then match its first letter, as the 98 Start menu does.

/**
 * @param {string} label - Label with an optional `&` mark.
 * @returns {{ text: string, index: number }} Plain text, and the index of the
 *   access letter in it (-1 when unmarked).
 */
export function parseAccessLabel(label) {
  let text = '';
  let index = -1;
  for (let i = 0; i < label.length; i += 1) {
    if (label[i] === '&' && i + 1 < label.length) {
      i += 1;
      if (label[i] !== '&' && index < 0) index = text.length;
    }
    text += label[i];
  }
  return { text, index };
}

/** The label without its `&` marks. */
export function accessLabelText(label) {
  return parseAccessLabel(label).text;
}

/**
 * The lower-case letter that chooses this label: the marked letter, else the
 * first character.
 */
export function accessKeyOf(label) {
  const { text, index } = parseAccessLabel(label);
  return (text[Math.max(index, 0)] ?? '').toLowerCase();
}

/**
 * The label text with its access letter underlined. One span holds the whole
 * text, so a flex item row (the Start menu) lays it out as one item.
 *
 * @param {object} props
 * @param {string} props.label - Label with an optional `&` mark.
 */
export default function AccessLabel({ label }) {
  const { text, index } = parseAccessLabel(label);
  if (index < 0) return text;
  return (
    <span>
      {text.slice(0, index)}
      <span className="access-key">{text[index]}</span>
      {text.slice(index + 1)}
    </span>
  );
}
