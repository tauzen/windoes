// The Windows 98 radio button: a round field edge around a well, with a dot
// when chosen. Pixel art drawn for Windoes; each part is filled from the
// palette (controls.css), so the radio follows the colour scheme. The real
// input sits under the drawing and keeps focus, keys and clicks.

/**
 * @param {object} props - Props of the `<input type="radio">`.
 */
export default function RadioButton(props) {
  return (
    <span className="radio">
      <input type="radio" {...props} />
      <svg className="radio-mark" width="12" height="12" aria-hidden={true}>
        <path
          className="radio-shadow"
          d="M4 0h4v1H4zM2 1h2v1H2zM8 1h2v1H8zM1 2h1v2H1zM0 4h1v4H0zM1 8h1v2H1z"
        />
        <path
          className="radio-dk-shadow"
          d="M4 1h4v1H4zM2 2h2v1H2zM8 2h2v1H8zM2 3h1v1H2zM1 4h1v4H1zM2 8h1v2H2z"
        />
        <path
          className="radio-hilight"
          d="M10 2h1v2h-1zM11 4h1v4h-1zM10 8h1v2h-1zM2 10h2v1H2zM8 10h2v1H8zM4 11h4v1H4z"
        />
        <path
          className="radio-light"
          d="M9 3h1v1H9zM10 4h1v4h-1zM9 8h1v1H9zM3 9h1v1H3zM8 9h2v1H8zM4 10h4v1H4z"
        />
        <path className="radio-well" d="M4 2h4v1H4zM3 3h6v1H3zM2 4h8v4H2zM3 8h6v1H3zM4 9h4v1H4z" />
        <path className="radio-dot" d="M5 4h2v1H5zM4 5h4v2H4zM5 7h2v1H5z" />
      </svg>
    </span>
  );
}
