/**
 * A button of the Internet Explorer and Explorer toolbars: a 20x20 icon over
 * its label.
 *
 * @param {object} props
 * @param {string} props.id - Id of the button.
 * @param {string} props.icon - Name of the icon; picks the `tb-icon-<icon>` class.
 * @param {string} props.label - Text under the icon.
 * @param {boolean} [props.disabled] - The button is greyed and takes no clicks.
 * @param {() => void} [props.onClick]
 * @param {boolean} [props.drop] - A drop arrow follows the icon.
 */
export default function ToolbarButton({ id, icon, label, disabled, onClick, drop = false }) {
  const iconSpan = <span className={`tb-icon tb-icon-${icon}`}></span>;
  return (
    <button className="tb-btn" id={id} disabled={disabled} onClick={onClick}>
      {drop ? (
        <span className="tb-icon-row">
          {iconSpan}
          <span className="tb-drop-arrow" aria-hidden="true"></span>
        </span>
      ) : (
        iconSpan
      )}
      {label}
    </button>
  );
}
