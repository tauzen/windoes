import { useRef } from 'react';
import AccessLabel, { accessKeyOf } from './AccessLabel.jsx';
import { useDialogFocus } from './dialog-focus.js';

// The frame every shell dialog shares: overlay, caption, close button, focus
// trap and the button row with its default button. Callers supply the body;
// it sits in `.dialog-content`, the part that scrolls when the dialog is
// taller or wider than the screen.
//
// `buttons` is a list of `{ id, label, onClick, isDefault, disabled }`. The
// default button takes initial focus unless `initialFocusRef` names another
// control. A disabled button draws greyed, as Apply does before a change.
//
// A body label is a `DialogLabel`: its access letter, marked with `&`, draws
// underlined. As in 98, Alt and the letter, or the letter alone when focus is
// not in a text field, focuses the label's control; a radio button is chosen
// too. Escape that the body has not handled closes the dialog, as Cancel does.

function isTextField(element) {
  return (
    element instanceof HTMLTextAreaElement ||
    (element instanceof HTMLInputElement && element.type === 'text')
  );
}

/** The control of the dialog label whose access letter `event` types, if any. */
function accessKeyControl(event, box) {
  if (event.ctrlKey || event.metaKey || (!event.altKey && isTextField(event.target))) return null;
  // With Alt, some layouts change `key` (Alt+O types `ø` on a Mac); `code` keeps the letter.
  const letter = (
    event.altKey && /^Key[A-Z]$/.test(event.code) ? event.code.slice(3) : event.key
  ).toLowerCase();
  if (letter.length !== 1) return null;
  const label = [...box.querySelectorAll('label[data-access-key]')].find(
    (element) => element.dataset.accessKey === letter
  );
  return label ? (label.control ?? document.getElementById(label.htmlFor)) : null;
}

/**
 * A dialog body label with an access letter.
 *
 * @param {object} props
 * @param {string} props.label - Label text with its `&` mark, for example '&Open:'.
 * @param {import('react').ReactNode} [props.children] - Content that replaces the
 *   plain label text, for a label that wraps its control; it draws the text
 *   with `AccessLabel` itself.
 */
export function DialogLabel({ label, children, ...props }) {
  return (
    <label {...props} data-access-key={accessKeyOf(label)}>
      {children ?? <AccessLabel label={label} />}
    </label>
  );
}

export default function Dialog({
  id,
  open,
  className = '',
  boxClassName = '',
  title,
  titleId,
  closeId,
  onClose,
  onKeyDown,
  initialFocusRef,
  onInitialFocus,
  buttons = [],
  children,
}) {
  const boxRef = useRef(null);
  const defaultButtonRef = useRef(null);

  useDialogFocus({
    isOpen: open,
    dialogRef: boxRef,
    initialFocusRef: initialFocusRef ?? defaultButtonRef,
    onInitialFocus,
  });

  return (
    <div
      className={['dialog-overlay', className, open && 'active'].filter(Boolean).join(' ')}
      id={id}
    >
      <div
        ref={boxRef}
        className={['dialog-box', boxClassName].filter(Boolean).join(' ')}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented) return;
          if (event.key === 'Escape') {
            event.preventDefault();
            onClose?.();
            return;
          }
          const control = accessKeyControl(event, event.currentTarget);
          if (!control) return;
          event.preventDefault();
          control.focus();
          if (control instanceof HTMLInputElement && control.type === 'radio') control.click();
        }}
      >
        <div className="dialog-titlebar">
          <span id={titleId}>{title}</span>
          <button
            className="ctrl-btn ctrl-close"
            id={closeId}
            aria-label="Close"
            onClick={onClose}
          />
        </div>
        <div className="dialog-content">{children}</div>
        {buttons.length > 0 && (
          <div className="dialog-buttons">
            {buttons.map(({ id: buttonId, label, onClick, isDefault, disabled }) => (
              <button
                key={label}
                ref={isDefault ? defaultButtonRef : undefined}
                className={isDefault ? 'dialog-btn default' : 'dialog-btn'}
                id={buttonId}
                onClick={onClick}
                disabled={disabled}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
